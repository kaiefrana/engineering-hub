import { searchProjects, visibleRepos } from "@/lib/queries";
import { Grid, RepoRow, Empty } from "@/components/ui";
export const metadata = { title: "Search" };
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80); const [p, r] = q ? await Promise.all([searchProjects(q), visibleRepos(20, q)]) : [[], []];
  return <div className="wrap page"><p className="m acc">Search</p><h1 style={{ marginTop: 12 }}>{q ? `“${q}”` : "Search"}</h1>
    {!q ? <p className="lead">Type in the box above to search projects and repositories.</p> : <><section className="sec"><h2>Projects</h2><div style={{ marginTop: 22 }}><Grid items={p} /></div></section>
      <section className="sec"><h2>Repositories</h2><div style={{ marginTop: 22 }}>{r.length ? r.map(x => <RepoRow key={x.id} r={x} />) : <Empty>No matching repositories.</Empty>}</div></section></>}</div>;
}
