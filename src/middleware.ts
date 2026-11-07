import { NextResponse, type NextRequest } from "next/server";
import { proxyTarget } from "@/lib/api-proxy";
import { evaluateGate } from "@/lib/dev-gate";
import { parseEnv } from "@/lib/env";

const env = parseEnv(process.env);
const ROBOTS_NOINDEX = "noindex, nofollow";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const decision = evaluateGate(
    { noindex: env.noindex, basicAuth: env.basicAuth },
    request.headers.get("authorization"),
    pathname,
  );

  if (!decision.allow) {
    const denied = new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="ProTech Rise dev", charset="UTF-8"' },
    });
    if (decision.noindex) denied.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return denied;
  }

  // Same-origin proxy to this environment's waitlist-api, so cookies and CSRF stay same-origin.
  const target = proxyTarget(env.apiOrigin, pathname, search);
  const response = target ? NextResponse.rewrite(new URL(target)) : NextResponse.next();
  if (decision.noindex) response.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
