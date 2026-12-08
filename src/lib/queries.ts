import { prisma } from "./db";
const pub = { publication: "PUBLISHED" as const };
export const listProjects = (where: object = {}, take?: number) => prisma.project.findMany({ where: { ...pub, ...where }, orderBy: [{ featured: "desc" }, { updatedAt: "desc" }], take });
export const searchProjects = (q: string) => listProjects({ OR: [{ title: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }, { tags: { has: q.toLowerCase() } }] });
export const visibleRepos = (take?: number, q?: string) => prisma.repo.findMany({ where: { visible: true, ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}) }, orderBy: { pushedAt: "desc" }, take });
