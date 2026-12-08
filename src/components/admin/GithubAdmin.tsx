"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/adminFetch";
import { fmt } from "@/lib/cat";
import { Confirm } from "./Confirm";
export default function GithubAdmin() {
  const [d, setD] = useState<any>(null), [err, setErr] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(""), [disc, setDisc] = useState(false);
  const load = useCallback(() => api("/api/admin/github").then(setD).catch(e => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const run = async (key: string, fn: () => Promise<any>, ok?: (r: any) => string) => { setBusy(key); setErr(""); setMsg(""); try { const r = await fn(); if (ok) setMsg(ok(r)); await load(); } catch (e: any) { setErr(e.message); } setBusy(""); };
  if (!d) return err ? <p className="err m" role="alert">{err}</p> : <div className="sk b" aria-busy="true" />;
  const repos: any[] = d.repos, vis = repos.filter(r => r.visible).length;
  return <div>
    <div className="bar" style={{ alignItems: "center" }}>{d.connected ? <><img src={d.account.avatarUrl} alt="" width={40} height={40} style={{ borderRadius: "50%" }} /><div><b style={{ fontWeight: 400 }}>@{d.account.login}</b><br /><span className="m dim">connected · {repos.length} public repos · {vis} shown</span></div></> : <span className="dim">GitHub is not connected.</span>}
      <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>{d.connected ? <><button className="b pri" disabled={busy === "sync"} onClick={() => run("sync", () => api("/api/admin/github", "POST"), r => `Synced ${r.repos} repositories, ${r.events} activity events.`)}>{busy === "sync" ? "Syncing…" : "Sync now"}</button><button className="b danger" onClick={() => setDisc(true)}>Disconnect</button></> : <a className="b pri" href="/api/auth/github/login">Connect GitHub</a>}</span></div>
    {msg && <p className="m acc">{msg}</p>}{err && <p className="err m" role="alert">{err}</p>}
    {!repos.length ? <div className="empty m">{d.connected ? "No repositories yet. Press “Sync now”." : "Connect GitHub to load repositories."}</div> :
      <table className="tb"><thead><tr><th>Show</th><th>Repository</th><th>Language</th><th>★</th><th>Pushed</th><th /></tr></thead><tbody>{repos.map(r => <tr key={r.id}>
        <td><input type="checkbox" checked={r.visible} aria-label={`Show ${r.name} publicly`} onChange={e => run(r.id, () => api(`/api/admin/repos/${r.id}`, "PATCH", { visible: e.target.checked }))} /></td>
        <td><a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a><br /><span className="dim" style={{ fontSize: 14 }}>{r.description}</span></td><td className="m dim">{r.language ?? "—"}</td><td className="m">{r.stars}</td><td className="m dim">{fmt(r.pushedAt)}</td>
        <td style={{ textAlign: "right" }}>{r.projectId ? <Link className="m acc" href={`/admin/projects/${r.projectId}`}>imported → edit</Link> : <button className="b sm" disabled={busy === r.id} onClick={() => run(r.id, () => api(`/api/admin/repos/${r.id}/import`, "POST"), () => `Imported ${r.name} as a draft project.`)}>Import as project</button>}</td></tr>)}</tbody></table>}
    {disc && <Confirm title="Disconnect GitHub?" yes="Disconnect" body="Your stored access token is deleted and sync stops. Repositories and imported projects stay. You can reconnect by signing in again." onYes={() => { setDisc(false); run("disc", () => api("/api/admin/github", "DELETE"), () => "Disconnected."); }} onNo={() => setDisc(false)} />}</div>;
}
