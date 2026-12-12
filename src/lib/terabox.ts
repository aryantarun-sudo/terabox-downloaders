
export async function tera(
  surl: string,
  ndusCookie: string
): Promise<any> {

  const shortUrl = surl.startsWith("1")
    ? surl.substring(1)
    : surl;

  const cookieString = `ndus=${ndusCookie}`;

  const userAgent =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/145.0.0.0 Safari/537.36";

  try {
    const firstUrl = new URL(
      "https://dm.terabox.app/sharing/link"
    );

    firstUrl.searchParams.set("surl", surl);

    const firstResponse = await fetch(firstUrl.toString(), {
      headers: {
        "User-Agent": userAgent,
        "Cookie": cookieString
      },
      redirect: "follow"
    });

    if (!firstResponse.ok) {
      return {
        error: `Share page HTTP ${firstResponse.status}`
      };
    }

    const pageText = await firstResponse.text();

    const match =
      pageText.match(/fn%28%22(.*?)%22%29/) ||
      pageText.match(/fn\("([^"]+)"\)/);

    if (!match?.[1]) {
      return {
        error: "jsToken not found. TeraBox verification may be required."
      };
    }

    const jsToken = match[1];

    const apiUrl = new URL(
      "https://dm.terabox.app/share/list"
    );

    apiUrl.searchParams.set("app_id", "250528");
    apiUrl.searchParams.set("jsToken", jsToken);
    apiUrl.searchParams.set(
      "site_referer",
      "https://www.terabox.app/"
    );
    apiUrl.searchParams.set("shorturl", shortUrl);
    apiUrl.searchParams.set("root", "1");

    const apiResponse = await fetch(apiUrl.toString(), {
      headers: {
        "User-Agent": userAgent,
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9",
        "X-Requested-With": "XMLHttpRequest",
        "Referer":
          `https://dm.terabox.app/sharing/link?surl=${shortUrl}&clearCache=1`,
        "Origin": "https://dm.terabox.app",
        "Cookie": cookieString
      }
    });

    if (!apiResponse.ok) {
      return {
        error: `Share list HTTP ${apiResponse.status}`
      };
    }

    return await apiResponse.json();

  } catch (error) {
    return {
      error: error instanceof Error
        ? error.message
        : String(error)
    };
  }
}
