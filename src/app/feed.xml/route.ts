import { prisma } from "@/lib/db";
export const revalidate = 600;
const x = (s: string) => s.replace(/[<>&'"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!));
export async function GET() { const b = process.env.APP_URL ?? "http://localhost:3000";
  const p = await prisma.project.findMany({ where: { publication: "PUBLISHED" }, orderBy: { publishedAt: "desc" }, take: 20 });
  const items = p.map(a => `<item><title>${x(a.title)}</title><link>${b}/projects/${a.slug}</link><guid>${b}/projects/${a.slug}</guid><pubDate>${(a.publishedAt ?? a.createdAt).toUTCString()}</pubDate><description>${x(a.summary)}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Engineering Hub</title><link>${b}</link><description>New projects and updates</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } }); }
