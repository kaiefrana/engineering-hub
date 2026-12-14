"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/adminFetch";
export default function ProfileForm() {
  const [f, setF] = useState<any>(null), [err, setErr] = useState(""), [ok, setOk] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { api("/api/admin/profile").then(p => setF(Object.fromEntries(["name", "headline", "intro", "bio", "email", "xUrl", "linkedinUrl"].map(k => [k, p[k] ?? ""])))).catch(e => setErr(e.message)); }, []);
      <a href="/admin/messages">Messages</a>
  const set = (k: string, v: string) => { setF((x: any) => ({ ...x, [k]: v })); setOk(false); };
  const save = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setErr(""); try { await api("/api/admin/profile", "PUT", f); setOk(true); } catch (x: any) { setErr(x.message); } setBusy(false); };
      <a href="/admin/messages">Messages</a>
  if (!f) return err ? <p className="err m" role="alert">{err}</p> : <div className="sk b" aria-busy="true" />;
  return <form className="fm" onSubmit={save}>
    <label>Your name<input className="in" maxLength={80} value={f.name} onChange={e => set("name", e.target.value)} /></label>
    <label>Home headline<input className="in" required maxLength={120} value={f.headline} onChange={e => set("headline", e.target.value)} /></label>
    <label>Home intro (one or two sentences)<textarea className="in" rows={3} maxLength={300} value={f.intro} onChange={e => set("intro", e.target.value)} /></label>
    <label>About page (Markdown)<textarea className="in" rows={12} value={f.bio} onChange={e => set("bio", e.target.value)} /></label>
    <div className="g3"><label>Public email<input className="in" type="email" value={f.email} onChange={e => set("email", e.target.value)} /></label><label>X / Twitter URL<input className="in" type="url" value={f.xUrl} onChange={e => set("xUrl", e.target.value)} /></label><label>LinkedIn URL<input className="in" type="url" value={f.linkedinUrl} onChange={e => set("linkedinUrl", e.target.value)} /></label></div>
    <p className="dim m">Your GitHub name and photo come from the connected account automatically.</p>
    {err && <p className="err m" role="alert">{err}</p>}<div><button className="b pri" disabled={busy}>{busy ? "Savingâ€¦" : "Save profile"}</button> {ok && <span className="m acc">Saved. The site updates within a minute.</span>}</div></form>;
}
