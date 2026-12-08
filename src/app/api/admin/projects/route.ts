import { z } from "zod";
import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
import { uniqueSlug } from "@/lib/util";
export const projectInput = z.object({
  title: z.string().min(1).max(120), summary: z.string().max(400).default(""), body: z.string().max(100000).default(""),
  category: z.enum(["ROBOTICS", "AI", "MECHANICAL", "SOFTWARE", "WEB", "ELECTRONICS", "RESEARCH"]),
  status: z.enum(["PLANNED", "ONGOING", "COMPLETED"]).default("ONGOING"), publication: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  featured: z.boolean().default(false), tags: z.array(z.string().max(30)).max(12).default([]),
  coverUrl: z.string().url().nullable().optional(), githubUrl: z.string().url().nullable().optional(), liveUrl: z.string().url().nullable().optional(),
  media: z.array(z.object({ type: z.enum(["image", "video", "diagram", "model"]), url: z.string().url(), caption: z.string().optional() })).default([]) });
export const GET = guard(async () => Response.json(await prisma.project.findMany({ orderBy: { updatedAt: "desc" }, include: { repo: { select: { fullName: true } } } })));
export const POST = guard(async (req) => { const d = projectInput.parse(await req.json());
  const p = await prisma.project.create({ data: { ...d, slug: await uniqueSlug(d.title), publishedAt: d.publication === "PUBLISHED" ? new Date() : null } });
  if (p.publication === "PUBLISHED") await prisma.activity.create({ data: { type: "publish", message: `Published ${p.title}`, url: `/projects/${p.slug}` } });
  return Response.json(p, { status: 201 }); });
