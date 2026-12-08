import { z } from "zod";
import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
export const POST = guard(async (req, { params }) => { const { id } = await params;
  const d = z.object({ title: z.string().min(1).max(120), body: z.string().max(5000).default("") }).parse(await req.json());
  const u = await prisma.update.create({ data: { ...d, projectId: id } });
  await prisma.project.update({ where: { id }, data: { updatedAt: new Date() } });
  return Response.json(u, { status: 201 }); });
