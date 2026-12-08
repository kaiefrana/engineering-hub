import { listProjects } from "@/lib/queries";
import { Grid } from "@/components/ui";
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }) { return { title: `#${dec((await params).tag)}` }; }
export default async function Tag({ params }: { params: Promise<{ tag: string }> }) { const tag = dec((await params).tag).toLowerCase();
  return <div className="wrap page"><p className="m acc">Tag</p><h1 style={{ margin: "12px 0 40px" }}>#{tag}</h1><Grid items={await listProjects({ tags: { has: tag } })} /></div>; }
