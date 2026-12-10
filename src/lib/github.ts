import { prisma } from "./db";
import { dec } from "./crypto";
import { rewriteReadme } from "./readme";
async function gh(path: string, token: string) {
  const r = await fetch("https://api.github.com" + path, { headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!r.ok) throw new Error(`GitHub ${r.status} for ${path}`);
  return r.json();
}
const eventMsg = (e: any) => e.type === "PushEvent" ? `Pushed to ${e.repo.name}` : e.type === "CreateEvent" ? `Created ${e.payload?.ref_type} in ${e.repo.name}` : e.type === "ReleaseEvent" ? `Released ${e.payload?.release?.tag_name} in ${e.repo.name}` : null;
/** Pulls all PUBLIC repos you own, upserts them, drops ones deleted/made private, refreshes linked projects, stores recent activity. */
export async function syncGithub() {
  const acc = await prisma.account.findFirst(); if (!acc) throw new Error("GitHub not connected");
  let token = ""; try { token = dec(acc.tokenEnc); } catch { throw new Error("Please sign out and sign in with GitHub again"); } const all: any[] = [];
  for (let p = 1; p <= 10; p++) { const page = await gh(`/user/repos?visibility=public&affiliation=owner&per_page=100&sort=updated&page=${p}`, token); all.push(...page); if (page.length < 100) break; }
  for (const r of all) { const d = { name: r.name, fullName: r.full_name, description: r.description, language: r.language, stars: r.stargazers_count, url: r.html_url, topics: r.topics ?? [], pushedAt: new Date(r.pushed_at) };
    await prisma.repo.upsert({ where: { githubId: r.id }, create: { githubId: r.id, ...d }, update: d }); }
  await prisma.repo.deleteMany({ where: { githubId: { notIn: all.map(r => r.id) } } });
  for (const r of await prisma.repo.findMany({ where: { projectId: { not: null } } })) await prisma.project.update({ where: { id: r.projectId! }, data: { githubUrl: r.url } });
  let events = 0;
  try {
  for (const e of await gh(`/users/${acc.login}/events/public?per_page=30`, token)) { const m = eventMsg(e); if (!m) continue;
    await prisma.activity.upsert({ where: { githubEventId: e.id }, create: { type: "github", message: m, url: `https://github.com/${e.repo.name}`, githubEventId: e.id, occurredAt: new Date(e.created_at) }, update: {} }); events++; }
    } catch {}
  return { repos: all.length, events };
}

/** Fetches a repo README as Markdown and rewrites relative image/link paths so they work outside GitHub. */
export async function fetchReadme(fullName: string) {
  const acc = await prisma.account.findFirst(), h: Record<string, string> = { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (acc) h.Authorization = `Bearer ${dec(acc.tokenEnc)}`;
  const r = await fetch(`https://api.github.com/repos/${fullName}/readme`, { headers: h, cache: "no-store" }); if (!r.ok) return "";
  return rewriteReadme((await r.text()).slice(0, 100000), fullName);
}
