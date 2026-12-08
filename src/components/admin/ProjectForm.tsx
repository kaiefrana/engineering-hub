"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/adminFetch";
import { CAT, STATUS, fmt } from "@/lib/cat";
import { Confirm } from "./Confirm";
import Upload from "./Upload";
import Markdown from "../Markdown";
const blank = { title: "", summary: "", body: "", category: "SOFTWARE", status: "ONGOING", publication: "DRAFT", featured: false, tags: "", coverUrl: "", githubUrl: "", liveUrl: "", media: [] as any[] };
export default function ProjectForm({ id, category }: { id?: string; category?: string }) {
  const r = useRouter(), [f, setF] = useState<any>({ ...blank, category: category && CAT[category] ? category : "SOFTWARE" }), [ready, setReady] = useState(!id), [err, setErr] = useState(""), [saving, setSaving] = useState(false), [saved, setSaved] = useState(false), [prev, setPrev] = useState(false);
  const [slug, setSlug] = useState(""), [ups, setUps] = useState<any[]>([]), [ut, setUt] = useState(""), [ub, setUb] = useState(""), [delUp, setDelUp] = useState<any>(null);
  const loadP = () => api(`/api/admin/projects/${id}`).then(p => { setF({ ...p, tags: p.tags.join(", "), coverUrl: p.coverUrl ?? "", githubUrl: p.githubUrl ?? "", liveUrl: p.liveUrl ?? "" }); setSlug(p.slug); setUps(p.updates); setReady(true); }).catch(e => setErr(e.message));
  useEffect(() => { if (id) loadP(); /* eslint-disable-next-line */ }, [id]);
  const set = (k: string, v: any) => { setF((x: any) => ({ ...x, [k]: v })); setSaved(false); };
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setSaving(true); setErr("");
    const payload = { title: f.title, summary: f.summary, body: f.body, category: f.category, status: f.status, publication: f.publication, featured: f.featured, tags: f.tags.split(",").map((t: string) => t.trim().toLowerCase()).filter(Boolean),
      coverUrl: f.coverUrl.trim() || null, githubUrl: f.githubUrl.trim() || null, liveUrl: f.liveUrl.trim() || null, media: f.media.filter((m: any) => m.url.trim()).map((m: any) => ({ type: m.type, url: m.url.trim(), ...(m.caption ? { caption: m.caption } : {}) })) };
    try { if (id) { await api(`/api/admin/projects/${id}`, "PATCH", payload); setSaved(true); await loadP(); } else { const p = await api("/api/admin/projects", "POST", payload); r.push(`/admin/projects/${p.id}`); } } catch (e: any) { setErr(e.message); } setSaving(false); };
  const addUp = async () => { if (!ut.trim()) return; try { await api(`/api/admin/projects/${id}/updates`, "POST", { title: ut, body: ub }); setUt(""); setUb(""); await loadP(); } catch (e: any) { setErr(e.message); } };
  const rmUp = async () => { const u = delUp; setDelUp(null); try { await api(`/api/admin/updates/${u.id}`, "DELETE"); await loadP(); } catch (e: any) { setErr(e.message); } };
  if (!ready) return err ? <p className="err m" role="alert">{err}</p> : <div className="sk b" aria-busy="true" />;
  return <div><form onSubmit={submit} className="fm">
    <label>Title<input className="in" required maxLength={120} value={f.title} onChange={e => set("title", e.target.value)} /></label>
    <label>Summary<input className="in" maxLength={400} value={f.summary} onChange={e => set("summary", e.target.value)} /></label>
    <div className="g3"><label>Category<select className="in" value={f.category} onChange={e => set("category", e.target.value)}>{Object.entries(CAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Status<select className="in" value={f.status} onChange={e => set("status", e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>Publication<select className="in" value={f.publication} onChange={e => set("publication", e.target.value)}><option value="DRAFT">Draft (hidden)</option><option value="PUBLISHED">Published</option></select></label></div>
    <label className="ck"><input type="checkbox" checked={f.featured} onChange={e => set("featured", e.target.checked)} /> Featured on Home</label>
    <div style={{ display: "grid", gap: 8 }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span className="m dim">Description / documentation (Markdown)</span><button type="button" className="b sm" onClick={() => setPrev(!prev)}>{prev ? "Edit" : "Preview"}</button></div>{prev ? <div style={{ minHeight: 260, border: "1px solid var(--line2)", padding: "16px 18px" }}><Markdown>{f.body || "*Nothing to preview yet.*"}</Markdown></div> : <textarea className="in" rows={12} value={f.body} onChange={e => set("body", e.target.value)} placeholder="Headings, lists, code blocks, tables, links." />}</div>
    <label>Tags (comma separated)<input className="in" value={f.tags} onChange={e => set("tags", e.target.value)} placeholder="python, stm32, pid" /></label>
    <div className="g3"><label>Cover image URL<input className="in" type="url" value={f.coverUrl} onChange={e => set("coverUrl", e.target.value)} /><Upload label="Upload cover" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onDone={u => set("coverUrl", u)} /></label><label>GitHub URL<input className="in" type="url" value={f.githubUrl} onChange={e => set("githubUrl", e.target.value)} /></label><label>Live demo URL<input className="in" type="url" value={f.liveUrl} onChange={e => set("liveUrl", e.target.value)} /></label></div>
    <fieldset><legend className="m dim">Media (images, videos, diagrams)</legend>{f.media.map((m: any, i: number) => <div className="mrow" key={i}>
      <select className="in sm" value={m.type} onChange={e => set("media", f.media.map((x: any, j: number) => j === i ? { ...x, type: e.target.value } : x))}><option value="image">image</option><option value="video">video</option><option value="diagram">diagram</option><option value="model">3d model</option></select>
      <input className="in" type="url" placeholder="https://…" value={m.url} onChange={e => set("media", f.media.map((x: any, j: number) => j === i ? { ...x, url: e.target.value } : x))} />
      <Upload onDone={(u, k) => set("media", f.media.map((x: any, j: number) => j === i ? { ...x, url: u, type: k } : x))} />
      <input className="in" placeholder="caption" value={m.caption ?? ""} onChange={e => set("media", f.media.map((x: any, j: number) => j === i ? { ...x, caption: e.target.value } : x))} />
      <button type="button" className="b sm" onClick={() => set("media", f.media.filter((_: any, j: number) => j !== i))} aria-label="Remove media">✕</button></div>)}
      <button type="button" className="b sm" onClick={() => set("media", [...f.media, { type: "image", url: "", caption: "" }])}>+ Add media</button></fieldset>
    {err && <p className="err m" role="alert">{err}</p>}
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}><button className="b pri" disabled={saving}>{saving ? "Saving…" : id ? "Save changes" : "Create project"}</button><Link className="b" href="/admin/projects">Back</Link>
      {saved && <span className="m acc">Saved</span>}{id && f.publication === "PUBLISHED" && <Link className="m acc" href={`/projects/${slug}`}>View public page →</Link>}</div></form>
    {id && <section style={{ marginTop: 56 }}><h2 style={{ fontSize: 28 }}>Progress updates</h2><p className="dim" style={{ fontSize: 15, margin: "6px 0 18px" }}>Shown as the public timeline on this project’s page.</p>
      <div className="fm" style={{ maxWidth: 640 }}><input className="in" placeholder="Update title" value={ut} onChange={e => setUt(e.target.value)} maxLength={120} /><textarea className="in" rows={3} placeholder="What changed?" value={ub} onChange={e => setUb(e.target.value)} /><div><button type="button" className="b" onClick={addUp} disabled={!ut.trim()}>Add update</button></div></div>
      <div className="tl" style={{ marginTop: 28 }}>{ups.length ? ups.map(u => <div key={u.id}><span className="m dim">{fmt(u.createdAt)}</span><h3 style={{ fontSize: 19 }}>{u.title}</h3><p className="dim" style={{ fontSize: 15 }}>{u.body}</p><button className="b sm danger" onClick={() => setDelUp(u)}>Delete</button></div>) : <div className="dim m">No updates yet.</div>}</div></section>}
    {delUp && <Confirm title="Delete this update?" body={`“${delUp.title}” will be removed from the timeline.`} onYes={rmUp} onNo={() => setDelUp(null)} />}</div>;
}
