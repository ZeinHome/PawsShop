const API_URL = (
  process.env.API_URL
  || (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000/api")
).replace(/\/+$/, "");

function getAdminAccessCookie(request) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return null;
  }

  return cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("adminAccessToken=")) || null;
}

export async function proxyAdminStats(request, endpoint, errorMessage) {
  try {
    const cookie = getAdminAccessCookie(request);
    const headers = cookie ? { Cookie: cookie } : undefined;
    const upstream = await fetch(`${API_URL}/admin/stats${endpoint}`, {
      headers,
      cache: "no-store",
    });
    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
      "Content-Type": upstream.headers.get("content-type") || "application/json",
    });

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(`Error fetching admin stats${endpoint}:`, error);
    return Response.json({ error: errorMessage }, { status: 502 });
  }
}
