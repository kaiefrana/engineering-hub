import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
export const COOKIE = "hub_session";
const k = () => new TextEncoder().encode(process.env.SESSION_SECRET ?? "");
export async function verifyToken(t?: string) {
  if (!t || !process.env.SESSION_SECRET) return null;
  try { const { payload } = await jwtVerify(t, k()); return String(payload.login).toLowerCase() === (process.env.ADMIN_GITHUB_LOGIN ?? "").toLowerCase() ? payload : null; } catch { return null; }
}
export async function createSession(login: string) {
  const t = await new SignJWT({ login }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(k());
  (await cookies()).set(COOKIE, t, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 });
}
export async function requireAdmin() { const s = await verifyToken((await cookies()).get(COOKIE)?.value); if (!s) throw new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }); return s; }
