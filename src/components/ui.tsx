import Link from "next/link";
import { CAT, STATUS } from "@/lib/cat";
export function Card({ p }: { p: any }) {
  return <Link href={`/projects/${p.slug}`} className="card"><div className="cov">{p.coverUrl ? <img src={p.coverUrl} alt="" loading="lazy" /> : <span>{CAT[p.category]}</span>}</div>
    <div className="bd"><div className="tags"><span className="tag a">{CAT[p.category]}</span><span className="tag">{STATUS[p.status]}</span>{p.featured && <span className="tag a">Featured</span>}</div>
      <h3>{p.title}</h3><p>{p.summary}</p><div className="tags">{p.tags.slice(0, 4).map((t: string) => <span key={t} className="tag">{t}</span>)}</div></div></Link>;
}
export function RepoRow({ r }: { r: any }) {
  return <a className="row" href={r.url} target="_blank" rel="noopener noreferrer"><span className="m acc">GitHub · {r.language ?? "n/a"}</span><span>{r.name}<span className="dim" style={{ fontSize: 15 }}> {r.description ? "— " + r.description : ""}</span></span><span className="m dim">★ {r.stars}</span></a>;
}
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="empty m">{children}</div>;
export const Grid = ({ items }: { items: any[] }) => items.length ? <div className="grid">{items.map(p => <Card key={p.id} p={p} />)}</div> : <Empty>Nothing published here yet.</Empty>;
