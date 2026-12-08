import { LABS } from "@/lib/cat";
import { listProjects } from "@/lib/queries";
import { Grid } from "@/components/ui";
export const revalidate = 60;
export const metadata = { title: LABS.ai.title };
export default async function Lab() { const items = await listProjects({ category: { in: [...LABS.ai.cats] } });
  return <div className="wrap page"><p className="m acc">Lab</p><h1 style={{ marginTop: 12 }}>{LABS.ai.title}</h1><p className="lead">{LABS.ai.blurb}</p><div style={{ marginTop: 44 }}><Grid items={items} /></div></div>; }
