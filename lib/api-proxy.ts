import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export const apiOrigin = () => (process.env.API_ORIGIN ?? "http://localhost:4000").replace(/\/+$/, "");

export async function proxyRequest(request: NextRequest, targetPath: string): Promise<Response> {
  const target = `${apiOrigin()}${targetPath}${request.nextUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  // Only the server itself may send the internal throttle-bypass token.
  headers.delete("x-rv-internal-token");

  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    redirect: "manual",
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "HEAD" && request.body) {
    init.body = request.body;
    init.duplex = "half";
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, init);
  } catch {
    return NextResponse.json(
      { statusCode: 502, message: "Store API is unreachable", path: targetPath },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers(upstream.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");
  responseHeaders.delete("transfer-encoding");
  responseHeaders.delete("set-cookie");

  const response = new NextResponse(upstream.body, { status: upstream.status, headers: responseHeaders });

  if (upstream.ok && request.method === "PUT" && targetPath === "/api/admin/hero-slides") {
    revalidateTag("home-hero", { expire: 0 });
    revalidatePath("/", "layout");
  }

  const isBlogMutation =
    upstream.ok &&
    ["POST", "PATCH", "DELETE"].includes(request.method) &&
    /^\/api\/admin\/blog(?:\/[^/]+)?$/.test(targetPath) && !targetPath.endsWith("/generate-copy");

  if (isBlogMutation) {
    revalidateTag("blog-posts", { expire: 0 });
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/sitemap.xml");
  }

  const isContentMutation = upstream.ok && ["POST", "PATCH", "DELETE"].includes(request.method) &&
    /^\/api\/admin\/(?:products|categories|pages|site-content)(?:\/[^/]+)?$/.test(targetPath) && !targetPath.endsWith("/generate-copy");
  if (isContentMutation) {
    revalidateTag("home-hero", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  }

  const isLapidaryContentMutation = upstream.ok && ["POST", "PATCH", "DELETE"].includes(request.method) &&
    /^\/api\/admin\/lapidary\/content(?:\/(?:studio|process)|\/artists(?:\/[^/]+)?)?$/.test(targetPath);
  if (isLapidaryContentMutation) {
    revalidateTag("lapidary-content", { expire: 0 });
    revalidatePath("/lapidary/studio");
    revalidatePath("/lapidary/artists");
    revalidatePath("/lapidary/process");
  }

  for (const cookie of upstream.headers.getSetCookie?.() ?? []) {
    response.headers.append("set-cookie", cookie);
  }

  return response;
}
