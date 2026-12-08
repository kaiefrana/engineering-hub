import { getProfile, getOwner } from "@/lib/profile";
import Owner from "@/components/Owner";
import Markdown from "@/components/Markdown";
export const revalidate = 60; export const metadata = { title: "About" };
export default async function About() { const [p, o] = await Promise.all([getProfile(), getOwner()]);
  return <div className="wrap page"><p className="m acc">About</p><h1 style={{ margin: "12px 0 30px" }}>{p.name || o?.login || "About"}</h1><Owner owner={o} profile={p} />
    <div style={{ marginTop: 40 }}>{p.bio ? <Markdown>{p.bio}</Markdown> : <div className="empty m">Write your About text in Admin &rarr; Profile.</div>}</div></div>; }
