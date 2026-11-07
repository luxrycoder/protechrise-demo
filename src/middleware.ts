import { NextResponse, type NextRequest } from "next/server";
import { evaluateGate } from "@/lib/dev-gate";
import { parseEnv } from "@/lib/env";

const env = parseEnv(process.env);

export function middleware(request: NextRequest) {
  const decision = evaluateGate(
    { noindex: env.noindex, basicAuth: env.basicAuth },
    request.headers.get("authorization"),
    request.nextUrl.pathname,
  );

  if (!decision.allow) {
    const denied = new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="ProTech Rise dev", charset="UTF-8"' },
    });
    if (decision.noindex) denied.headers.set("X-Robots-Tag", "noindex, nofollow");
    return denied;
  }

  const response = NextResponse.next();
  if (decision.noindex) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
