import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
import { syncGithub } from "@/lib/github";
export const GET = guard(async () => { const a = await prisma.account.findFirst({ select: { login: true, avatarUrl: true } }); return Response.json({ connected: !!a, account: a, repos: await prisma.repo.findMany({ orderBy: { pushedAt: "desc" } }) }); });
export const POST = guard(async () => Response.json(await syncGithub()));            // synchronize now
export const DELETE = guard(async () => { await prisma.account.deleteMany(); return Response.json({ ok: true }); }); // disconnect (removes stored token)
