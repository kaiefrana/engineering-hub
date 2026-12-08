import { prisma } from "./db";
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "project";
export async function uniqueSlug(base: string, ignoreId?: string) {
  let slug = slugify(base), n = 1;
  while (await prisma.project.findFirst({ where: { slug, NOT: ignoreId ? { id: ignoreId } : undefined }, select: { id: true } })) slug = `${slugify(base)}-${++n}`;
  return slug;
}
