import { z } from "zod";
import { prisma } from "@/lib/db";
import { guard, projectInput } from "@/lib/api";
import { uniqueSlug } from "@/lib/util";

export const GET = guard(async () => Response.json(await prisma.project.findMany({ orderBy: { updatedAt: "desc" }, include: { repo: { select: { fullName: true } } } })));
export const POST = guard(async (req) => { const d = projectInput.parse(await req.json());
  const p = await prisma.project.create({ data: { ...d, slug: await uniqueSlug(d.title), publishedAt: d.publication === "PUBLISHED" ? new Date() : null } });
  if (p.publication === "PUBLISHED") await prisma.activity.create({ data: { type: "publish", message: `Published ${p.title}`, url: `/projects/${p.slug}` } });
  return Response.json(p, { status: 201 }); });
