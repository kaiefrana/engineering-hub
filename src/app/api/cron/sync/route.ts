import { timingSafeEqual } from "crypto";
import { syncGithub } from "@/lib/github";
export const dynamic = "force-dynamic";
/** Called by Vercel Cron (sends `Authorization: Bearer $CRON_SECRET`). */
export async function GET(req: Request) {
  const a = Buffer.from(req.headers.get("authorization") ?? ""), e = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  if (!process.env.CRON_SECRET || a.length !== e.length || !timingSafeEqual(a, e)) return new Response("Unauthorized", { status: 401 });
  try { return Response.json(await syncGithub()); } catch (err) { console.error(err); return Response.json({ error: "sync failed" }, { status: 500 }); }
}
