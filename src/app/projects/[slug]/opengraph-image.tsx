import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { CAT } from "@/lib/cat";
export const size = { width: 1200, height: 630 }; export const contentType = "image/png"; export const alt = "Project preview";
export default async function Img({ params }: { params: Promise<{ slug: string }> }) {
  const p = await prisma.project.findFirst({ where: { slug: (await params).slug, publication: "PUBLISHED" } }), t = p?.title ?? "Engineering Hub";
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#181c18", color: "#ebe9e1", padding: 72, border: "2px solid #2c352b" }}>
    <div style={{ display: "flex", color: "#98b882", fontSize: 28, letterSpacing: 3 }}>{(p ? CAT[p.category] : "PROJECT").toUpperCase()}</div><div style={{ display: "flex", fontSize: t.length > 40 ? 62 : 84, lineHeight: 1.05 }}>{t}</div><div style={{ display: "flex", fontSize: 26, color: "#98b882" }}>HUB / LAB</div></div>, size);
}
