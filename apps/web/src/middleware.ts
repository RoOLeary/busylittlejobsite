import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const TENANT_HEADER = "x-bljobsite-tenant";

/** Resolve tenant slug from host: acme.careers.example.com → acme */
function slugFromHost(host: string): string | null {
  const h = host.toLowerCase().split(":")[0];
  const parts = h.split(".");
  if (parts.length >= 3 && parts[0] !== "www") {
    return parts[0];
  }
  return null;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const fromHost = slugFromHost(host);
  const slug = fromHost ?? process.env.DEFAULT_TENANT_SLUG ?? "demo";

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(TENANT_HEADER, slug);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};