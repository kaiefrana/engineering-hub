"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/adminFetch";
import { CAT, STATUS, fmt } from "@/lib/cat";
import { Confirm } from "./Confirm";
export default function ProjectsAdmin({ cats }: { cats: string[] }) {
  const [items, setItems] = useState<any[] | null>(null), [err, setErr] = useState(""), [cat, setCat] = useState(""), [pub, setPub] = useState(""), [q, setQ] = useState(""), [del, setDel] = useState<any>(null), [busy, setBusy] = useState("");
  const load = useCallback(() => api("/api/admin/projects").then(setItems).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const patch = async (p: any, d: object) => { setBusy(p.id); setErr(""); try { await api(`/api/admin/projects/${p.id}`, "PATCH", d); await load(); } catch (e: any) { setErr(e.message); } setBusy(""); };
  const remove = async () => { const p = del; setDel(null); setBusy(p.id); try { await api(`/api/admin/projects/${p.id}`, "DELETE"); await load(); } catch (e: any) { setErr(e.message); } setBusy(""); };
  const shown = (items ?? []).filter(p => (!cats.length || cats.includes(p.category)) && (!cat || p.category === cat) && (!pub || p.publication === pub) && (!q || (p.title + p.summary + p.tags.join(" ")).toLowerCase().includes(q.toLowerCase())));
  const newHref = "/admin/projects/new" + (cats.length === 1 ? `?category=${cats[0]}` : "");
  return <div>
    <div className="bar"><input className="in" placeholder="Filter…" value={q} onChange={e => setQ(e.target.value)} aria-label="Filter projects" /><select className="in" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{Object.entries(CAT).filter(([k]) => !cats.length || cats.includes(k)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <select className="in" value={pub} onChange={e => setPub(e.target.value)} aria-label="Publication"><option value="">Drafts + published</option><option value="DRAFT">Drafts</option><option value="PUBLISHED">Published</option></select><Link className="b pri" href={newHref} style={{ marginLeft: "auto" }}>+ New project</Link></div>
    {err && <p className="err m" role="alert">{err}</p>}
    {!items ? <div className="sk b" aria-busy="true" /> : !shown.length ? <div className="empty m">{items.length ? "No projects match these filters." : "No projects yet. Create your first one."}</div> :
      <table className="tb"><thead><tr><th>Project</th><th>Category</th><th>Status</th><th>State</th><th>Updated</th><th /></tr></thead><tbody>{shown.map(p => <tr key={p.id} style={{ opacity: busy === p.id ? .5 : 1 }}>
        <td><Link href={`/admin/projects/${p.id}`}>{p.title}</Link>{p.source === "GITHUB" && <span className="tag" style={{ marginLeft: 8 }}>GitHub</span>}</td><td className="m dim">{CAT[p.category]}</td>
        <td><select className="in sm" value={p.status} onChange={e => patch(p, { status: e.target.value })} aria-label="Status">{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></td>
        <td><button className={"b sm" + (p.publication === "PUBLISHED" ? " on" : "")} onClick={() => patch(p, { publication: p.publication === "PUBLISHED" ? "DRAFT" : "PUBLISHED" })}>{p.publication === "PUBLISHED" ? "Published" : "Draft"}</button>
          <button className={"b sm" + (p.featured ? " on" : "")} onClick={() => patch(p, { featured: !p.featured })} aria-pressed={p.featured} title="Featured" style={{ marginLeft: 6 }}>★</button></td>
        <td className="m dim">{fmt(p.updatedAt)}</td><td style={{ textAlign: "right" }}>{p.publication === "PUBLISHED" && <Link className="m acc" href={`/projects/${p.slug}`} style={{ marginRight: 12 }}>view</Link>}<button className="b sm danger" onClick={() => setDel(p)}>Delete</button></td></tr>)}</tbody></table>}
    {del && <Confirm title={`Delete “${del.title}”?`} body="This permanently removes the project, its progress updates and its public page. This cannot be undone." onYes={remove} onNo={() => setDel(null)} />}</div>;
}
