
const ALLOWED_HOSTS = new Set([
  "terabox.app",
  "www.terabox.app",
  "teraboxshare.com",
  "www.teraboxshare.com",
  "terabox.com",
  "www.terabox.com",
  "1024terabox.com",
  "www.1024terabox.com",
  "teraboxlink.com",
  "www.teraboxlink.com",
  "dm.terabox.app"
]);

export function isValidShareUrl(value: string): boolean {
  try {
    const parsed = new URL(value);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return false;
    }

    if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
      return false;
    }

    return (
      parsed.pathname.includes("/s/") ||
      parsed.searchParams.has("surl")
    );

  } catch {
    return false;
  }
}

export function extractSurl(value: string): string | null {
  try {
    const parsed = new URL(value);

    const querySurl = parsed.searchParams.get("surl");

    if (querySurl) {
      return querySurl;
    }

    const match = parsed.pathname.match(
      /\/s\/([a-zA-Z0-9_-]+)/
    );

    return match?.[1] || null;

  } catch {
    return null;
  }
}

export function formatBytes(
  bytes: number | string,
  decimals = 2
): string {

  const value =
    typeof bytes === "string"
      ? parseInt(bytes, 10)
      : bytes;

  if (!Number.isFinite(value) || value <= 0) {
    return "0 Bytes";
  }

  const units = [
    "Bytes", "KB", "MB", "GB",
    "TB", "PB", "EB", "ZB", "YB"
  ];

  const index = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1
  );

  return `${parseFloat(
    (value / Math.pow(1024, index)).toFixed(decimals)
  )} ${units[index]}`;
}
