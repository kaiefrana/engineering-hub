import { prisma } from "./db";
export const getProfile = async () => (await prisma.profile.findUnique({ where: { id: "me" } })) ?? { id: "me", name: "", headline: "Code, robots & AI that grow.", intro: "", bio: "", email: null as string | null, xUrl: null as string | null, linkedinUrl: null as string | null, updatedAt: new Date() };
/** Public-safe GitHub identity only: never selects the token. */
export const getOwner = () => prisma.account.findFirst({ select: { login: true, avatarUrl: true } });
