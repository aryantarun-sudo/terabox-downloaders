
import { tera } from "./lib/terabox";
import {
  isValidShareUrl,
  extractSurl,
  formatBytes
} from "./lib/utils";

interface Env {
  NDUS_COOKIE: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (url.pathname === "/") {
      return json({
        name: "TeraBox API",
        version: "3.0",
        status: "operational",
        endpoints: {
          "/api?url=": "Fetch TeraBox download link"
        },
        timestamp: new Date().toISOString()
      });
    }

    if (url.pathname !== "/api") {
      return json({ error: "Not Found" }, 404);
    }

    if (request.method !== "GET") {
      return json({ error: "Method Not Allowed" }, 405);
    }

    const started = Date.now();
    const targetUrl = url.searchParams.get("url");

    if (!targetUrl?.trim()) {
      return json({
        status: "error",
        message: "Missing required parameter: url"
      }, 400);
    }

    if (!isValidShareUrl(targetUrl)) {
      return json({
        status: "error",
        message: "Invalid TeraBox share URL"
      }, 400);
    }

    const surl = extractSurl(targetUrl);

    if (!surl) {
      return json({
        status: "error",
        message: "Could not extract share ID"
      }, 400);
    }

    if (!env.NDUS_COOKIE) {
      return json({
        status: "error",
        message: "NDUS_COOKIE is not configured"
      }, 500);
    }

    try {
      const data = await tera(surl, env.NDUS_COOKIE);

      const responseTime =
        ((Date.now() - started) / 1000).toFixed(3) + "s";

      if (data?.error) {
        return json({
          status: "error",
          error: data.error,
          response_time: responseTime
        }, 502);
      }

      if (!data?.list?.length) {
        return json({
          status: "error",
          message: "No files returned by TeraBox",
          response_time: responseTime
        }, 502);
      }

      const file = data.list[0];

      return json({
        status: file.dlink ? "success" : "partial",
        response_time: responseTime,
        filename: file.server_filename,
        size: formatBytes(file.size),
        download: file.dlink || null,
        thumbs: file.thumbs || null,
        message: file.dlink
          ? "Download link generated"
          : "TeraBox did not return a download link"
      });

    } catch (error) {
      return json({
        status: "error",
        message: error instanceof Error
          ? error.message
          : String(error)
      }, 500);
    }
  }
};
