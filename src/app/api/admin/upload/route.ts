import { z } from "zod";
import { randomBytes } from "crypto";
import { guard } from "@/lib/api";
import { limit } from "@/lib/ratelimit";
import { sb, BUCKET } from "@/lib/supabase";
const TYPES: Record<string, { ext: string; max: number }> = {
  "image/png": { ext: "png", max: 10e6 }, "image/jpeg": { ext: "jpg", max: 10e6 }, "image/webp": { ext: "webp", max: 10e6 }, "image/gif": { ext: "gif", max: 10e6 }, "image/avif": { ext: "avif", max: 10e6 },
  "video/mp4": { ext: "mp4", max: 50e6 }, "video/webm": { ext: "webm", max: 50e6 }, "model/gltf-binary": { ext: "glb", max: 50e6 } }; // no SVG/HTML: they can carry scripts
/** Step 1 of a direct-to-storage upload: validate, then mint a one-time signed upload URL. The file itself never passes through this server. */
export const POST = guard(async (req) => {
  if (!(await limit("upload", 120, 3600))) return Response.json({ error: "Too many uploads this hour. Try again later." }, { status: 429 });
  const d = z.object({ name: z.string().max(200), type: z.string(), size: z.number().int().positive() }).parse(await req.json());
  const t = TYPES[d.type]; if (!t) return Response.json({ error: "Unsupported file type" }, { status: 400 });
  if (d.size > t.max) return Response.json({ error: `File too large (max ${t.max / 1e6} MB)` }, { status: 400 });
  const base = d.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const path = `${new Date().getUTCFullYear()}/${randomBytes(6).toString("hex")}-${base}.${t.ext}`; // extension comes from the validated MIME type, not the filename
  const s = sb().storage.from(BUCKET), { data, error } = await s.createSignedUploadUrl(path);
  if (error || !data) { console.error(error); return Response.json({ error: "Could not prepare upload. Check the Supabase bucket and keys." }, { status: 500 }); }
  return Response.json({ bucket: BUCKET, path, token: data.token, publicUrl: s.getPublicUrl(path).data.publicUrl });
});
