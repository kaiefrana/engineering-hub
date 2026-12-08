import { prisma } from "./db";
/** DB-backed fixed-window limiter (works on serverless, unlike in-memory counters). Returns true if allowed. */
export async function limit(key: string, max: number, windowSec: number) {
  const now = new Date(), reset = new Date(now.getTime() + windowSec * 1000), row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || row.resetAt < now) { await prisma.rateLimit.upsert({ where: { key }, create: { key, count: 1, resetAt: reset }, update: { count: 1, resetAt: reset } }); return true; }
  if (row.count >= max) return false;
  await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } }); return true;
}
export const ip = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
