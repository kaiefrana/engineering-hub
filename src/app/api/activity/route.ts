import { prisma } from "@/lib/db";
export async function GET() { return Response.json({ activity: await prisma.activity.findMany({ orderBy: { occurredAt: "desc" }, take: 20 }),
  repos: await prisma.repo.findMany({ where: { visible: true }, orderBy: { pushedAt: "desc" } }),
  stats: { projects: await prisma.project.count({ where: { publication: "PUBLISHED" } }), completed: await prisma.project.count({ where: { publication: "PUBLISHED", status: "COMPLETED" } }), repos: await prisma.repo.count({ where: { visible: true } }) } }); }
