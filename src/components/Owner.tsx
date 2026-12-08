const ok = (u?: string | null) => (u && /^https?:\/\//.test(u) ? u : null);
export default function Owner({ owner, profile }: { owner: { login: string; avatarUrl: string } | null; profile: { name: string; email: string | null; xUrl: string | null; linkedinUrl: string | null } }) {
  if (!owner && !profile.name) return null;
  const links: [string, string][] = [owner && ["GitHub", `https://github.com/${owner.login}`], ok(profile.xUrl) && ["X", profile.xUrl!], ok(profile.linkedinUrl) && ["LinkedIn", profile.linkedinUrl!], profile.email && ["Email", `mailto:${profile.email}`]].filter(Boolean) as [string, string][];
  return <div className="owner">{owner && <img src={owner.avatarUrl} alt="" width={56} height={56} />}<div><b style={{ fontWeight: 400, fontSize: 20 }}>{profile.name || owner?.login}</b>{owner && <div className="m dim">@{owner.login}</div>}</div>
    <div className="tags" style={{ marginLeft: "auto" }}>{links.map(([l, h]) => <a key={l} className="tag a" href={h} target={h.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{l} ↗</a>)}</div></div>;
}
