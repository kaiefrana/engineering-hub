import { z } from "zod";
import { prisma } from "@/lib/db";
import { guard } from "@/lib/api";
import { getProfile } from "@/lib/profile";
const web = z.union([z.literal(""), z.string().url().refine(u => /^https?:\/\//.test(u), "Must start with http(s)://")]).transform(v => v || null); // blocks javascript: URLs
const input = z.object({ name: z.string().trim().max(80), headline: z.string().trim().min(1).max(120), intro: z.string().trim().max(300), bio: z.string().max(20000),
  email: z.union([z.literal(""), z.string().email()]).transform(v => v || null), xUrl: web, linkedinUrl: web });
export const GET = guard(async () => Response.json(await getProfile()));
export const PUT = guard(async (req) => { const d = input.parse(await req.json()); return Response.json(await prisma.profile.upsert({ where: { id: "me" }, create: { id: "me", ...d }, update: d })); });
