import { prisma } from "@/lib/db";
export async function GET(_r: Request, { params }: { params: Promise<{ slug: string }> }) { const { slug } = await params;
  const p = await prisma.project.findFirst({ where: { slug, publication: "PUBLISHED" }, include: { updates: { orderBy: { createdAt: "desc" } } } });
  return p ? Response.json(p) : Response.json({ error: "Not found" }, { status: 404 }); }
