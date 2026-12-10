import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { CAT, STATUS, fmt } from "@/lib/cat";
import Markdown from "@/components/Markdown";
import Model from "@/components/Model";
import RepoExplorer from "@/components/RepoExplorer";
import Fireflies from "@/components/Fireflies";
import Comments from "@/components/Comments";
import { Grid } from "@/components/ui";
import { requireAdmin } from "@/lib/session";

export const revalidate = 0;

const get = (slug: string) =>
  prisma.project.findFirst({
    where: { slug, publication: "PUBLISHED" },
    include: {
      updates: { orderBy: { createdAt: "desc" } },
      comments: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await get((await params).slug);
  if (!p) return { title: "Not found" };
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, images: p.coverUrl ? [p.coverUrl] : undefined },
  };
}

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug);
  if (!p) notFound();

  const moreProjects = await prisma.project.findMany({
    where: { publication: "PUBLISHED", NOT: { id: p.id } },
    take: 6,
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
  });

  const admin = await requireAdmin().then(() => true).catch(() => false);
  const media = (p.media as any[]) ?? [];
  const models = media.filter((m) => m.type === "model");
  const lab =
    p.category === "AI"
      ? ["/ai", "AI Lab"]
      : ["ROBOTICS", "MECHANICAL", "ELECTRONICS"].includes(p.category)
        ? ["/robotics", "Robotics Lab"]
        : ["/projects", "Projects"];
  const link = (u: string) => (/^https?:\/\//.test(u) ? u : "#");

  const specDoc = [
    `# ${p.title}`,
    `Category: ${CAT[p.category]} | Status: ${STATUS[p.status]}`,
    `Updated: ${fmt(p.updatedAt)}`,
    p.tags.length ? `Tech Stack & Tags: ${p.tags.join(", ")}` : "",
    p.githubUrl ? `Repository: ${p.githubUrl}` : "",
    p.liveUrl ? `Live Demo: ${p.liveUrl}` : "",
    "\n## Overview\n" + (p.summary || ""),
    "\n## Engineering Details & Design Notes\n" + (p.body || "Documentation in progress."),
    p.updates.length
      ? "\n## Build Progress & Logs\n" + p.updates.map((u) => `- [${fmt(u.createdAt)}] ${u.title}: ${u.body}`).join("\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n");
  const specHref = `data:text/markdown;charset=utf-8,${encodeURIComponent(specDoc)}`;

  const ghZipHref =
    p.githubUrl && /^https?:\/\/github\.com\/[^/]+\/[^/]+/.test(p.githubUrl)
      ? `${p.githubUrl.replace(/\/+$/, "").replace(/\.git$/, "")}/archive/refs/heads/main.zip`
      : null;

  return (
    <div style={{ position: "relative" }}>
      <Fireflies />
      <div className="wrap page" style={{ position: "relative", zIndex: 1, maxWidth: 1120 }}>
        <Link className="m" href={lab[0]} style={{ color: "#b9e882", fontSize: 13, letterSpacing: ".06em" }}>
          ← BACK TO {lab[1].toUpperCase()}
        </Link>

        <header style={{ marginTop: 28, paddingBottom: 32, borderBottom: "1px solid rgba(210,225,200,.14)" }}>
          <div className="tags" style={{ gap: 10 }}>
            <span className="tag a" style={{ background: "rgba(185,232,130,.14)", color: "#c8f593", borderColor: "rgba(185,232,130,.35)" }}>
              {CAT[p.category]}
            </span>
            <span className="tag" style={{ color: "#dce6d2" }}>{STATUS[p.status]}</span>
            <span className="tag" style={{ color: "rgba(210,225,200,.7)" }}>
              {p.source === "GITHUB" ? "From GitHub" : "Lab Build"}
            </span>
          </div>

          <h1 style={{ margin: "20px 0 14px", fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.15, color: "#f2f7ec", letterSpacing: "-.02em" }}>
            {p.title}
          </h1>

          {p.summary && (
            <p className="lead" style={{ fontSize: 19, lineHeight: 1.65, color: "#c4d1b8", maxWidth: 780, margin: 0 }}>
              {p.summary}
            </p>
          )}
        </header>

        {p.coverUrl && (
          <div style={{ marginTop: 36, borderRadius: 18, overflow: "hidden", border: "1px solid rgba(210,225,200,.16)", boxShadow: "0 24px 60px rgba(0,0,0,.45)" }}>
            <img src={p.coverUrl} alt={p.title} style={{ width: "100%", display: "block", maxHeight: 560, objectFit: "cover" }} />
          </div>
        )}

        <div className="two" style={{ marginTop: 44, gap: 48, alignItems: "start" }}>
          <div style={{ background: "rgba(22,27,21,.76)", border: "1px solid rgba(210,225,200,.12)", borderRadius: 18, padding: "32px 34px" }}>
            {p.body ? (
              <div style={{ color: "#e3ecd8", fontSize: 16.5, lineHeight: 1.82 }}>
                <Markdown>{p.body}</Markdown>
              </div>
            ) : (
              <div className="prose">
                <p style={{ color: "#b8c7aa", fontSize: 16.5, lineHeight: 1.75, margin: 0 }}>
                  Detailed engineering notes, schematics, and build logs for this project are being documented.
                </p>
              </div>
            )}

            {media.length > 0 && (
              <div className="media" style={{ marginTop: 36, display: "grid", gap: 24 }}>
                {media.map((m, i) => (
                  <figure key={i} style={{ margin: 0, borderRadius: 14, overflow: "hidden", border: "1px solid rgba(210,225,200,.15)", background: "#161b15" }}>
                    {m.type === "video" ? (
                      <video src={m.url} controls preload="metadata" style={{ width: "100%", display: "block" }} />
                    ) : m.type === "model" ? (
                      <Model src={m.url} alt={m.caption} />
                    ) : (
                      <img src={m.url} alt={m.caption ?? ""} loading="lazy" style={{ width: "100%", display: "block" }} />
                    )}
                    <figcaption className="m" style={{ padding: "12px 16px", fontSize: 12.5, color: "#b9e882", borderTop: "1px solid rgba(210,225,200,.1)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <span>{m.caption || (m.type === "model" ? `3D CAD / GLB Model #${i + 1}` : `Project Asset #${i + 1}`)}</span>
                      <a
                        href={m.url}
                        download={`${p.slug}-${m.type}-${i + 1}${m.type === "model" ? ".glb" : ""}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                        style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8 }}
                      >
                        ⬇ Download {m.type === "model" ? "3D Model (.glb)" : "File"}
                      </a>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {p.githubUrl && <RepoExplorer githubUrl={p.githubUrl} />}

            <div style={{ marginTop: 52, paddingTop: 36, borderTop: "1px solid rgba(210,225,200,.12)" }}>
              <h2 style={{ fontSize: 26, color: "#eef5e6", marginBottom: 24 }}>Build Progress & Logs</h2>
              <div className="tl" style={{ gap: 22 }}>
                {p.updates.map((u) => (
                  <div key={u.id} style={{ paddingBottom: 14 }}>
                    <span className="m" style={{ fontSize: 12, color: "#b9e882" }}>{fmt(u.createdAt)}</span>
                    <h3 style={{ fontSize: 19, color: "#eef5e6", margin: "6px 0" }}>{u.title}</h3>
                    <p style={{ fontSize: 15.5, color: "#c2cfb6", lineHeight: 1.7, margin: 0 }}>{u.body}</p>
                  </div>
                ))}
                <div>
                  <span className="m" style={{ fontSize: 12, color: "#b9e882" }}>{fmt(p.createdAt)}</span>
                  <h3 style={{ fontSize: 19, color: "#eef5e6", margin: "6px 0 0" }}>Project initialized</h3>
                </div>
              </div>
            </div>
          </div>

          <aside className="side m" style={{ background: "rgba(22,27,21,.82)", border: "1px solid rgba(210,225,200,.14)", borderRadius: 18, padding: 24, display: "grid", gap: 20 }}>
            <div>
              <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "rgba(210,225,200,.55)", marginBottom: 4 }}>LAST UPDATED</span>
              <span style={{ color: "#eef5e6", fontSize: 14 }}>{fmt(p.updatedAt)}</span>
            </div>
            <div>
              <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "rgba(210,225,200,.55)", marginBottom: 4 }}>STARTED</span>
              <span style={{ color: "#eef5e6", fontSize: 14 }}>{fmt(p.createdAt)}</span>
            </div>

            <div style={{ borderTop: "1px solid rgba(210,225,200,.12)", paddingTop: 18 }}>
              <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "#b9e882", marginBottom: 10 }}>
                PROJECT FILES & MODEL DOWNLOADS
              </span>
              <div style={{ display: "grid", gap: 10 }}>
                <a
                  className="btn f"
                  href={specHref}
                  download={`${p.slug}-details-and-specs.md`}
                  style={{ display: "inline-block", textAlign: "center", fontSize: 12.5, padding: "9px 14px", borderRadius: 10 }}
                >
                  ⬇ Download Project Details
                </a>
                {models.map((m, idx) => (
                  <a
                    key={idx}
                    className="btn"
                    href={m.url}
                    download={`${p.slug}-3d-model-${idx + 1}.glb`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-block", textAlign: "center", fontSize: 12.5, padding: "9px 14px", borderRadius: 10 }}
                  >
                    ⬇ Download 3D Model {models.length > 1 ? `#${idx + 1}` : "(.glb)"}
                  </a>
                ))}
                {ghZipHref && (
                  <a
                    className="btn"
                    href={ghZipHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-block", textAlign: "center", fontSize: 12.5, padding: "9px 14px", borderRadius: 10 }}
                  >
                    ⬇ Download Source Code (.zip)
                  </a>
                )}
              </div>
            </div>

            {p.githubUrl && (
              <div>
                <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "rgba(210,225,200,.55)", marginBottom: 6 }}>SOURCE CODE</span>
                <a className="btn" href={link(p.githubUrl)} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", fontSize: 13, padding: "8px 14px", borderRadius: 10 }}>
                  View on GitHub ↗
                </a>
              </div>
            )}

            {p.liveUrl && (
              <div>
                <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "rgba(210,225,200,.55)", marginBottom: 6 }}>LIVE DEMO</span>
                <a className="btn f" href={link(p.liveUrl)} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", fontSize: 13, padding: "8px 14px", borderRadius: 10 }}>
                  Launch Demo ↗
                </a>
              </div>
            )}

            {p.tags.length > 0 && (
              <div>
                <span style={{ display: "block", fontSize: 11, letterSpacing: ".1em", color: "rgba(210,225,200,.55)", marginBottom: 8 }}>TAGS</span>
                <span className="tags" style={{ gap: 8 }}>
                  {p.tags.map((t) => (
                    <Link key={t} className="tag" href={`/tags/${encodeURIComponent(t)}`}>
                      {t}
                    </Link>
                  ))}
                </span>
              </div>
            )}
          </aside>
        </div>

        <Comments
          slug={p.slug}
          isAdmin={admin}
          initial={p.comments.map((c) => ({
            id: c.id,
            name: c.name,
            body: c.body,
            createdAt: fmt(c.createdAt),
          }))}
        />

        {moreProjects.length > 0 && (
          <section className="sec" style={{ marginTop: 72, paddingTop: 40, borderTop: "1px solid rgba(210,225,200,.14)" }}>
            <div className="sech" style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 28, color: "#eef5e6" }}>Explore More</h2>
              <Link className="m" href="/projects" style={{ color: "#b9e882" }}>
                All projects →
              </Link>
            </div>
            <Grid items={moreProjects} />
          </section>
        )}
      </div>
    </div>
  );
}
