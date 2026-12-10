import { prisma } from "@/lib/db";
import { limit, ip } from "@/lib/ratelimit";
import { guard } from "@/lib/api";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await limit(`comment:${ip(req)}`, 20, 600))) {
    return Response.json({ error: "Too many comments, try again shortly." }, { status: 429 });
  }
  const raw = await req.json().catch(() => null);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return Response.json({ error: "Invalid request body." }, { status: 400 });
  const body = raw as Record<string, unknown>;
  // Honeypot spam trap: bots fill hidden 'website' field, humans leave it blank
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 201 });
  }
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

export const DELETE = guard(async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "Missing comment id" }, { status: 400 });
  await prisma.comment.delete({ where: { id } });
  return Response.json({ ok: true });
});
