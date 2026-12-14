import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmt, CAT } from "@/lib/cat";
export default async function Overview() {
  const [total, done, ongoing, published, drafts, repos, shown, recent, activity] = await Promise.all([prisma.project.count(), prisma.project.count({ where: { status: "COMPLETED" } }), prisma.project.count({ where: { status: "ONGOING" } }),
    prisma.project.count({ where: { publication: "PUBLISHED" } }), prisma.project.count({ where: { publication: "DRAFT" } }), prisma.repo.count(), prisma.repo.count({ where: { visible: true } }),
    prisma.project.findMany({ orderBy: { updatedAt: "desc" }, take: 6 }), prisma.activity.findMany({ orderBy: { occurredAt: "desc" }, take: 8 })]);
  const S: [number, string][] = [[total, "Total projects"], [done, "Completed"], [ongoing, "Ongoing"], [published, "Published"], [drafts, "Drafts"], [repos, "GitHub repos"], [shown, "Repos shown"]];
  return <div><h1 style={{ fontSize: 44 }}>Overview</h1>
    <div className="stats m" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))" }}>{S.map(([n, l]) => <div key={l}><b>{n}</b><span className="dim">{l}</span></div>)}</div>
    <div style={{ display: "flex", gap: 10, margin: "28px 0", flexWrap: "wrap" }}><Link className="b pri" href="/admin/projects/new">+ New project</Link><Link className="b" href="/admin/projects/new?category=AI">+ New AI project</Link><Link className="b" href="/admin/github">Sync GitHub</Link></div>
    <section className="sec" style={{ marginTop: 40 }}><h2 style={{ fontSize: 28, marginBottom: 18 }}>Recently updated</h2>{recent.length ? recent.map(p => <Link key={p.id} href={`/admin/projects/${p.id}`} className="row"><span className="m dim">{fmt(p.updatedAt)}</span><span>{p.title}</span><span className="m acc">{CAT[p.category]} Â· {p.publication.toLowerCase()}</span></Link>) : <div className="empty m">No projects yet.</div>}</section>
    <section className="sec" style={{ marginTop: 40 }}><h2 style={{ fontSize: 28, marginBottom: 18 }}>Activity history</h2>{activity.length ? <div className="tl">{activity.map(a => <div key={a.id}><span className="m dim">{fmt(a.occurredAt)} Â· {a.type}</span><br />{a.message}</div>)}</div> : <div className="empty m">No activity yet. Publish a project or sync GitHub.</div>}</section></div>;
}
