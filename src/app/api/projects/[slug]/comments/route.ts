import { prisma } from "@/lib/db";
import { limit, ip } from "@/lib/ratelimit";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await limit(`comment:${ip(req)}`, 20, 600))) {
    return Response.json({ error: "Too many comments, try again shortly." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim().slice(0, 60);
  const text = String(body.body ?? "").trim().slice(0, 1200);
  if (!name || !text) {
    return Response.json({ error: "Name and comment are required." }, { status: 400 });
  }
  const project = await prisma.project.findFirst({ where: { slug, publication: "PUBLISHED" } });
  if (!project) {
    return Response.json({ error: "Project not found." }, { status: 404 });
  }
  const created = await prisma.comment.create({ data: { projectId: project.id, name, body: text } });
  return Response.json(created, { status: 201 });
}
