import "server-only";
import { createClient } from "@supabase/supabase-js";
import { prisma } from "./db";
export const BUCKET = process.env.SUPABASE_BUCKET ?? "media";
/** Service-role client. Server only: never import this from a client component. */
export const sb = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

const PREFIX = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
export const pathOf = (u?: string | null) => u && u.startsWith(PREFIX()) ? decodeURIComponent(u.slice(PREFIX().length).split("?")[0]) : null;
export const urlsOf = (p: { coverUrl?: string | null; media?: unknown }) => [p.coverUrl, ...(Array.isArray(p.media) ? p.media : []).map((m: any) => m?.url)].filter(Boolean) as string[];
/** Best-effort: deletes uploaded files that no OTHER project still references. Never throws. */
export async function removeUnused(candidates: string[], exceptProjectId: string) {
  try {
    const paths = [...new Set(candidates.map(pathOf).filter(Boolean))] as string[]; if (!paths.length) return;
    const used = new Set((await prisma.project.findMany({ where: { id: { not: exceptProjectId } }, select: { coverUrl: true, media: true } })).flatMap(urlsOf).map(pathOf));
    const del = paths.filter(p => !used.has(p)); if (del.length) await sb().storage.from(BUCKET).remove(del);
  } catch (e) { console.error("storage cleanup failed", e); }
}
