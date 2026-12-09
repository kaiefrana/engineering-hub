import Link from "next/link";
import { prisma } from "@/lib/db";
import { listProjects, visibleRepos } from "@/lib/queries";
import { fmt, CAT } from "@/lib/cat";
import Globe from "@/components/Globe";
import Owner from "@/components/Owner";
import Charts from "@/components/Charts";
import SectionAnim from "@/components/SectionAnim";
import { getProfile, getOwner } from "@/lib/profile";
import { Grid, RepoRow } from "@/components/ui";

export const revalidate = 0;

export default async function Home() {
  const [featuredRaw, recent, repos, activityRaw, total, done, ongoing, repoCount] = await Promise.all([
    listProjects({ featured: true }, 3),
    prisma.project.findMany({ where: { publication: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, take: 4 }),
    visibleRepos(5),
    prisma.activity.findMany({ orderBy: { occurredAt: "desc" }, take: 25 }),
    prisma.project.count({ where: { publication: "PUBLISHED" } }),
    prisma.project.count({ where: { publication: "PUBLISHED", status: "COMPLETED" } }),
    prisma.project.count({ where: { publication: "PUBLISHED", status: "ONGOING" } }),
    prisma.repo.count({ where: { visible: true } }),
  ]);

  const [profile, owner, lg, ct] = await Promise.all([
    getProfile(),
    getOwner(),
    prisma.repo.groupBy({ by: ["language"], where: { visible: true }, _count: { _all: true } }),
    prisma.project.groupBy({ by: ["category"], where: { publication: "PUBLISHED" }, _count: { _all: true } }),
  ]);

  const top = (d: { name: string; count: number }[]) => d.sort((a, b) => b.count - a.count).slice(0, 6);
  const langs = top(lg.map((x: any) => ({ name: x.language ?? "Other", count: x._count._all })));
  const cats = top(ct.map((x: any) => ({ name: CAT[x.category as keyof typeof CAT], count: x._count._all })));

  // Fallback to latest published projects if none are explicitly marked featured
  const featured = featuredRaw.length > 0 ? featuredRaw : recent.slice(0, 3);

  // Filter out counter cards that currently have 0 value
  const stats = (
    [
      [total, "Projects published"],
      [done, "Completed"],
      [ongoing, "Ongoing"],
      [repoCount, "Public repos"],
    ] as [number, string][]
  ).filter(([n]) => n > 0);

  // Deduplicate repeated activity messages (e.g. "Published 3d", "Published kaiefrana")
  const seenMsg = new Set<string>();
  const activity = activityRaw
    .filter((a) => {
      const key = a.message.trim().toLowerCase();
      if (seenMsg.has(key)) return false;
      seenMsg.add(key);
      return true;
    })
    .slice(0, 6);

  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-wm" aria-hidden="true">KAIEF</div>

        <div className="hero-left">
          <p className="m acc">Engineering · Robotics · AI · Software</p>
          <h1 style={{ margin: "12px 0 0" }}>{profile.headline}</h1>
          <p className="lead">
            {profile.intro || "A working lab notebook: what I’m building, what broke, and what I learned from it."}
          </p>
          <p style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn f" href="/projects">Explore projects</Link>
            <Link className="btn" href="/ai">AI Lab</Link>
            <Link className="btn" href="/robotics">Robotics Lab</Link>
          </p>
        </div>

        <div className="hero-center">
          <Globe />
        </div>

        {stats.length > 0 && (
          <div className="hero-right">
            {stats.map(([n, l]) => (
              <div key={l} className="hero-stat">
                <span className="lbl">{l}</span>
                <b>{n}</b>
              </div>
            ))}
          </div>
        )}

        <div className="discover-bar">
          <span>DISCOVER</span>
          <span className="discover-track" />
        </div>
      </section>

      <div style={{ marginTop: 36 }}>
        <Owner owner={owner} profile={profile} />
      </div>
      <Charts langs={langs} cats={cats} />

      <section className="sec">
        <div className="sech">
          <h2>Featured</h2>
          <Link className="m acc" href="/projects">All projects →</Link>
        </div>
        <SectionAnim kind="mesh" tag="Architecture · Selected Builds" label="NEURAL MESH" />
        {featured.length > 0 && <Grid items={featured} />}
      </section>

      <section className="sec">
        <div className="sech">
          <h2>Recently published</h2>
          <Link className="m acc" href="/work">My work →</Link>
        </div>
        <SectionAnim kind="wave" tag="Field Notes · Live Log" label="TELEMETRY" />
        {recent.length > 0 && <Grid items={recent} />}
      </section>

      <section className="sec" style={{ marginBottom: 90 }}>
        <div className="sech">
          <h2>From GitHub</h2>
        </div>
        <SectionAnim kind="stream" tag="Open Source · Synced" label="COMMIT STREAM" />
        {repos.length > 0 && repos.map((r) => <RepoRow key={r.id} r={r} />)}
        {activity.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <p className="m dim" style={{ marginBottom: 14 }}>RECENT ACTIVITY</p>
            <div className="tl">
              {activity.map((a) => (
                <div key={a.id}>
                  <span className="m dim">{fmt(a.occurredAt)}</span>
                  <br />
                  {a.url ? (
                    <a href={a.url} target={a.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
                      {a.message}
                    </a>
                  ) : (
                    a.message
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
