"use client";
import { useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { api } from "@/lib/adminFetch";
let c: ReturnType<typeof createClient> | undefined;
const client = () => (c ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!));
export default function Upload({ onDone, accept = "image/png,image/jpeg,image/webp,image/gif,image/avif,video/mp4,video/webm,.glb,model/gltf-binary", label = "Upload file" }: { onDone: (url: string, kind: "image" | "video" | "model") => void; accept?: string; label?: string }) {
  const ref = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setBusy(true); setErr("");
    try { const type = f.type || (/\.glb$/i.test(f.name) ? "model/gltf-binary" : ""); const s = await api("/api/admin/upload", "POST", { name: f.name, type, size: f.size });
      const { error } = await client().storage.from(s.bucket).uploadToSignedUrl(s.path, s.token, f, { contentType: type }); if (error) throw error;
      onDone(s.publicUrl, type.startsWith("video") ? "video" : type.startsWith("model") ? "model" : "image"); } catch (x: any) { setErr(x.message ?? "Upload failed"); }
    setBusy(false); }
  return <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><input ref={ref} type="file" accept={accept} onChange={pick} hidden /><button type="button" className="b sm" disabled={busy} onClick={() => ref.current?.click()}>{busy ? "Uploading…" : label}</button>{err && <span className="err m" role="alert">{err}</span>}</span>;
}
