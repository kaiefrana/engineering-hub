import Link from "next/link";
import { listProjects, searchProjects } from "@/lib/queries";
import { CAT } from "@/lib/cat";
import { Grid } from "@/components/ui";
export const metadata = { title: "Projects" };
export default async function Projects({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams, cat = category && CAT[category] ? category : undefined;
  const items = q ? (await searchProjects(q)).filter(p => !cat || p.category === cat) : await listProjects(cat ? { category: cat } : {});
  return <div className="wrap page"><p className="m acc">Library</p><h1 style={{ marginTop: 12 }}>Projects</h1>
    <form action="/projects" className="sbox" style={{ marginTop: 26 }}>{cat && <input type="hidden" name="category" value={cat} />}<input name="q" defaultValue={q} placeholder="search projects…" style={{ width: 280 }} /></form>
    <div className="chips"><Link className={"chip" + (!cat ? " on" : "")} href="/projects">All</Link>{Object.entries(CAT).map(([k, v]) => <Link key={k} className={"chip" + (cat === k ? " on" : "")} href={`/projects?category=${k}`}>{v}</Link>)}</div>
    <Grid items={items} /></div>;
}
