import { z } from "zod";
import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
export const PATCH = guard(async (req, { params }) => { const { id } = await params; const { visible } = z.object({ visible: z.boolean() }).parse(await req.json());
  return Response.json(await prisma.repo.update({ where: { id }, data: { visible } })); });
