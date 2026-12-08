import Link from "next/link";
import { prisma } from "@/lib/db";
import { fmt, CAT } from "@/lib/cat";
import { RepoRow, Empty } from "@/components/ui";
import { visibleRepos } from "@/lib/queries";
export const revalidate = 60; export const metadata = { title: "My Work" };
export default async function Work() {
  const [all, repos] = await Promise.all([prisma.project.findMany({ where: { publication: "PUBLISHED" }, orderBy: { publishedAt: "desc" } }), visibleRepos()]);
  const groups: [string, typeof all][] = [["Completed", all.filter(p => p.status === "COMPLETED")], ["Ongoing", all.filter(p => p.status === "ONGOING")], ["Websites & applications", all.filter(p => (p.category === "WEB" || p.category === "SOFTWARE") && p.liveUrl)], ["Research", all.filter(p => p.category === "RESEARCH")]];
  const Row = (p: (typeof all)[number]) => <Link key={p.id} href={`/projects/${p.slug}`} className="row"><span className="m dim">{CAT[p.category]}</span><span>{p.title}</span><span className="m dim">{fmt(p.updatedAt)}</span></Link>;
  return <div className="wrap page"><p className="m acc">Everything shipped</p><h1 style={{ marginTop: 12 }}>My work</h1>
    {groups.map(([t, items]) => <section className="sec" key={t}><div className="sech"><h2>{t}</h2><span className="m dim">{items.length}</span></div>{items.length ? items.map(Row) : <Empty>Nothing here yet.</Empty>}</section>)}
    <section className="sec"><div className="sech"><h2>Open source</h2></div>{repos.length ? repos.map(r => <RepoRow key={r.id} r={r} />) : <Empty>No repositories selected.</Empty>}</section>
    <section className="sec"><div className="sech"><h2>Release history</h2></div>{all.length ? <div className="tl">{all.map(p => <div key={p.id}><span className="m dim">{fmt(p.publishedAt)}</span><br /><Link href={`/projects/${p.slug}`}>{p.title}</Link></div>)}</div> : <Empty>Published projects appear here in order.</Empty>}</section></div>;
}
