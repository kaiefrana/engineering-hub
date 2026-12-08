import { LABS } from "@/lib/cat";
import { listProjects } from "@/lib/queries";
import { Grid } from "@/components/ui";
export const revalidate = 60;
export const metadata = { title: LABS.robotics.title };
export default async function Lab() { const items = await listProjects({ category: { in: [...LABS.robotics.cats] } });
  return <div className="wrap page"><p className="m acc">Lab</p><h1 style={{ marginTop: 12 }}>{LABS.robotics.title}</h1><p className="lead">{LABS.robotics.blurb}</p><div style={{ marginTop: 44 }}><Grid items={items} /></div></div>; }
