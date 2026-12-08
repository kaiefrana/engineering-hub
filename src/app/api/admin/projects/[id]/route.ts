import { prisma } from "@/lib/db";
import { guard, projectInput } from "@/lib/api";
import { projectInput } from "../route";
import { removeUnused, urlsOf } from "@/lib/supabase";
export const PATCH = guard(async (req, { params }) => { const { id } = await params; const d = projectInput.partial().parse(await req.json());
  const cur = await prisma.project.findUniqueOrThrow({ where: { id } });
  const publishing = d.publication === "PUBLISHED" && cur.publication !== "PUBLISHED";
  const p = await prisma.project.update({ where: { id }, data: { ...d, ...(publishing ? { publishedAt: new Date() } : {}) } }); // slug stays stable so URLs never break
  await removeUnused(urlsOf(cur).filter(u => !urlsOf(p).includes(u)), id);
  if (publishing) await prisma.activity.create({ data: { type: "publish", message: `Published ${p.title}`, url: `/projects/${p.slug}` } });
  return Response.json(p); });
export const DELETE = guard(async (_req, { params }) => { const { id } = await params; const cur = await prisma.project.findUnique({ where: { id } }); if (!cur) return Response.json({ error: "Not found" }, { status: 404 });
  await prisma.project.delete({ where: { id } }); await removeUnused(urlsOf(cur), id); return Response.json({ ok: true }); });
export const GET = guard(async (_req, { params }) => { const { id } = await params;
  const p = await prisma.project.findUnique({ where: { id }, include: { updates: { orderBy: { createdAt: "desc" } } } });
  return p ? Response.json(p) : Response.json({ error: "Not found" }, { status: 404 }); });
