import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { limit, ip } from "@/lib/ratelimit";
export async function GET(req: Request) {
  if (!(await limit("login:" + ip(req), 10, 600))) return new NextResponse("Too many attempts. Try again in a few minutes.", { status: 429 });
  const state = randomBytes(16).toString("hex");
  (await cookies()).set("gh_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  const u = new URL("https://github.com/login/oauth/authorize");
  u.search = new URLSearchParams({ client_id: process.env.GITHUB_CLIENT_ID!, redirect_uri: `${process.env.APP_URL}/api/auth/github/callback`, scope: "read:user", state, allow_signup: "false" }).toString();
  return NextResponse.redirect(u);
}
