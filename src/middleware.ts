import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
export async function middleware(req: NextRequest) {
  try { const { payload } = await jwtVerify(req.cookies.get("hub_session")?.value ?? "", new TextEncoder().encode(process.env.SESSION_SECRET ?? ""));
    if (String(payload.login).toLowerCase() === (process.env.ADMIN_GITHUB_LOGIN ?? "").toLowerCase()) return NextResponse.next(); } catch {}
  return NextResponse.redirect(new URL("/api/auth/github/login", req.url));
}
export const config = { matcher: ["/admin/:path*"] }; // /api/admin/* is guarded inside each handler
