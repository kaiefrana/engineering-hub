import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { enc } from "@/lib/crypto";
import { createSession } from "@/lib/session";
import { limit, ip } from "@/lib/ratelimit";
export async function GET(req: NextRequest) {
  if (!(await limit("callback:" + ip(req), 10, 600))) return new NextResponse("Too many attempts.", { status: 429 });
  const p = req.nextUrl.searchParams, jar = await cookies(), saved = jar.get("gh_state")?.value; jar.delete("gh_state");
  if (!p.get("code") || !saved || saved !== p.get("state")) return new NextResponse("Invalid OAuth state", { status: 400 });
  const t = await (await fetch("https://github.com/login/oauth/access_token", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code: p.get("code") }) })).json();
  if (!t.access_token) return new NextResponse("GitHub token exchange failed", { status: 400 });
  const u = await (await fetch("https://api.github.com/user", { headers: { Authorization: `Bearer ${t.access_token}`, Accept: "application/vnd.github+json" } })).json();
  if (String(u.login).toLowerCase() !== (process.env.ADMIN_GITHUB_LOGIN ?? "").toLowerCase()) return new NextResponse("This GitHub account is not allowed.", { status: 403 });
  await prisma.account.deleteMany({ where: { githubId: { not: u.id } } });
  await prisma.account.upsert({ where: { githubId: u.id }, create: { githubId: u.id, login: u.login, avatarUrl: u.avatar_url, tokenEnc: enc(t.access_token) }, update: { login: u.login, avatarUrl: u.avatar_url, tokenEnc: enc(t.access_token) } });
  await createSession(u.login);
  return NextResponse.redirect(new URL("/admin", process.env.APP_URL!));
}
