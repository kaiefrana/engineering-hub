import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/db";
import { sb, BUCKET, pathOf, urlsOf } from "@/lib/supabase";
export const dynamic = "force-dynamic";
/** Deletes bucket files older than 24h that no project references. `?dry=1` lists candidates only. Refuses suspicious runs. */
export async function GET(req: Request) {
  const a = Buffer.from(req.headers.get("authorization") ?? ""), e = Buffer.from(`Bearer ${process.env.CRON_SECRET ?? ""}`);
  if (!process.env.CRON_SECRET || a.length !== e.length || !timingSafeEqual(a, e)) return new Response("Unauthorized", { status: 401 });
  const q = new URL(req.url).searchParams, dry = q.has("dry");
  const refs = (await prisma.project.findMany({ select: { coverUrl: true, media: true } })).flatMap(urlsOf), used = new Set(refs.map(pathOf).filter(Boolean));
  if (refs.length && !used.size) return Response.json({ error: "Aborted: no project URLs matched this bucket. Check NEXT_PUBLIC_SUPABASE_URL / SUPABASE_BUCKET." }, { status: 409 }); // protects against deleting everything on a config mismatch
  const s = sb().storage.from(BUCKET), cutoff = Date.now() - 24 * 3600e3, stale: string[] = [], { data: top } = await s.list("", { limit: 1000 });
  for (const d of top ?? []) { if (d.id !== null) continue; const { data: files } = await s.list(d.name, { limit: 1000 });
    for (const f of files ?? []) { const p = `${d.name}/${f.name}`; if (!used.has(p) && f.created_at && new Date(f.created_at).getTime() < cutoff) stale.push(p); } }
  if (stale.length > 50 && !q.has("force")) return Response.json({ error: `Aborted: ${stale.length} files would be deleted (limit 50). Review with ?dry=1, then add &force=1.`, candidates: stale }, { status: 409 });
  if (!dry) for (let i = 0; i < stale.length; i += 100) await s.remove(stale.slice(i, i + 100));
  await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  return Response.json({ dry, removed: dry ? 0 : stale.length, candidates: stale });
}
