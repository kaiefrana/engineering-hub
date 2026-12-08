import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
export const DELETE = guard(async (_req, { params }) => { const { id } = await params; await prisma.update.delete({ where: { id } }); return Response.json({ ok: true }); });
