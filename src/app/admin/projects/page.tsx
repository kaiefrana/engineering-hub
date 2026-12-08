import ProjectsAdmin from "@/components/admin/ProjectsAdmin";
import { LABS } from "@/lib/cat";
export default async function P({ searchParams }: { searchParams: Promise<{ lab?: string }> }) {
  const { lab } = await searchParams, l = lab === "ai" || lab === "robotics" ? LABS[lab] : null;
  return <div><h1 style={{ fontSize: 44, marginBottom: 24 }}>{l ? `${l.title} management` : "Projects"}</h1><ProjectsAdmin key={lab ?? "all"} cats={l ? [...l.cats] : []} /></div>;
}
