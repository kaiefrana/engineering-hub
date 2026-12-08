import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { CAT, STATUS, fmt } from "@/lib/cat";
import Markdown from "@/components/Markdown";
import Model from "@/components/Model";
import { Grid } from "@/components/ui";
const get = (slug: string) => prisma.project.findFirst({ where: { slug, publication: "PUBLISHED" }, include: { updates: { orderBy: { createdAt: "desc" } } } });
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await get((await params).slug); if (!p) return { title: "Not found" };
  return { title: p.title, description: p.summary, openGraph: { title: p.title, description: p.summary, images: p.coverUrl ? [p.coverUrl] : undefined } };
}
export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug); if (!p) notFound();
  const related = await prisma.project.findMany({ where: { publication: "PUBLISHED", category: p.category, NOT: { id: p.id } }, take: 3, orderBy: { updatedAt: "desc" } });
  const media = (p.media as any[]) ?? [], lab = p.category === "AI" ? ["/ai", "AI Lab"] : ["ROBOTICS", "MECHANICAL", "ELECTRONICS"].includes(p.category) ? ["/robotics", "Robotics Lab"] : ["/projects", "Projects"];
  const link = (u: string) => /^https?:\/\//.test(u) ? u : "#";
  return <div className="wrap page"><Link className="m dim" href={lab[0]}>← {lab[1]}</Link>
    <div className="tags" style={{ marginTop: 26 }}><span className="tag a">{CAT[p.category]}</span><span className="tag">{STATUS[p.status]}</span><span className="tag">{p.source === "GITHUB" ? "From GitHub" : "Manual"}</span></div>
    <h1 style={{ margin: "16px 0 0" }}>{p.title}</h1><p className="lead">{p.summary}</p>
    {p.coverUrl && <img src={p.coverUrl} alt="" style={{ width: "100%", marginTop: 40, border: "1px solid var(--line)" }} />}
    <div className="two"><div>{p.body ? <Markdown>{p.body}</Markdown> : <div className="prose"><p className="dim">The write-up is coming.</p></div>}
      {media.length > 0 && <div className="media">{media.map((m, i) => <figure key={i}>{m.type === "video" ? <video src={m.url} controls preload="metadata" /> : m.type === "model" ? <Model src={m.url} alt={m.caption} /> : <img src={m.url} alt={m.caption ?? ""} loading="lazy" />}{m.caption && <figcaption className="m dim">{m.caption}</figcaption>}</figure>)}</div>}
      <h2 style={{ marginTop: 60, fontSize: 30 }}>Progress</h2><div className="tl" style={{ marginTop: 22 }}>
        {p.updates.map(u => <div key={u.id}><span className="m dim">{fmt(u.createdAt)}</span><h3 style={{ fontSize: 20 }}>{u.title}</h3><p className="dim" style={{ fontSize: 16 }}>{u.body}</p></div>)}
        <div><span className="m dim">{fmt(p.createdAt)}</span><h3 style={{ fontSize: 20 }}>Project started</h3></div></div></div>
      <aside className="side m"><div><span className="dim">Updated</span>{fmt(p.updatedAt)}</div><div><span className="dim">Created</span>{fmt(p.createdAt)}</div>
        {p.githubUrl && <div><span className="dim">Repository</span><a className="acc" href={link(p.githubUrl)} target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>}
        {p.liveUrl && <div><span className="dim">Live demo</span><a className="acc" href={link(p.liveUrl)} target="_blank" rel="noopener noreferrer">Open ↗</a></div>}
        {p.tags.length > 0 && <div><span className="dim">Tech</span><span className="tags">{p.tags.map(t => <Link key={t} className="tag" href={`/tags/${encodeURIComponent(t)}`}>{t}</Link>)}</span></div>}</aside></div>{related.length > 0 && <section className="sec"><h2 style={{ fontSize: 28, marginBottom: 20 }}>Related</h2><Grid items={related} /></section>}</div>;
}
