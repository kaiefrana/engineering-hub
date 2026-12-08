import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const b = process.env.APP_URL ?? "http://localhost:3000";
  const p = await prisma.project.findMany({ where: { publication: "PUBLISHED" }, select: { slug: true, updatedAt: true } });
  return [...["", "/projects", "/ai", "/robotics", "/work", "/about"].map(u => ({ url: b + u })), ...p.map(x => ({ url: `${b}/projects/${x.slug}`, lastModified: x.updatedAt }))]; }
