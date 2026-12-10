"use client";
import { useEffect, useState } from "react";

type GhItem = {
  name: string;
  path: string;
  type: "file" | "dir";
  size: number;
  html_url: string;
  download_url: string | null;
};

export default function RepoExplorer({ githubUrl }: { githubUrl: string }) {
  const match = githubUrl.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)/i);
  const owner = match?.[1] ?? "";
  const repo = match?.[2]?.replace(/\.git$/, "") ?? "";
  const repoHome = owner && repo ? `https://github.com{owner}/${repo}` : githubUrl;

  const [path, setPath] = useState("");
  const [items, setItems] = useState<GhItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<GhItem | null>(null);
  const [fileCode, setFileCode] = useState("");
  const [loadingCode, setLoadingCode] = useState(false);

  useEffect(() => {
    if (!owner || !repo) return;
    setLoading(true);
    setSelectedFile(null);
    fetch(`https://github.com{owner}/${repo}/contents/${path}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          const sorted = [...data].sort((a, b) =>
            a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1
          );
          setItems(sorted);
        } else {
          setItems([]);
        }
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [owner, repo, path]);

  const openItem = async (item: GhItem) => {
    if (item.type === "dir") {
      setPath(item.path);
      return;
    }
    setSelectedFile(item);
    setFileCode("");
    const isPreviewable = /\.(py|cpp|c|h|ino|ts|tsx|js|jsx|json|md|txt|yml|yaml|sh|css|html|rs|go)$/i.test(item.name);
    if (!isPreviewable || !item.download_url || item.size > 150000) {
      setFileCode("// Binary, 3D/CAD, or large file — click Download or View on GitHub to inspect.");
      return;
    }
    setLoadingCode(true);
    try {
      const res = await fetch(item.download_url);
      setFileCode(await res.text());
    } catch {
      setFileCode("// Could not load preview. Click View on GitHub ↗ to open this file.");
    }
    setLoadingCode(false);
  };

  if (!owner || !repo) return null;
  const crumbs = path ? path.split("/") : [];
  return (
    <section style={{ marginTop: 40, borderRadius: 16, border: "1px solid rgba(185,232,130,.28)", background: "rgba(15,20,14,.9)", overflow: "hidden" }}>
      <div style={{ padding: "14px 18px", background: "rgba(185,232,130,.08)", borderBottom: "1px solid rgba(210,225,200,.14)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className="m" style={{ color: "#b9e882", fontSize: 12 }}>◈ REPOSITORY FILES</span>
          <span className="m dim" style={{ fontSize: 12 }}>· {owner}/{repo}</span>
        </div>
        <a href={repoHome} target="_blank" rel="noopener noreferrer" className="m" style={{ fontSize: 12, color: "#c8f593", border: "1px solid rgba(185,232,130,.35)", padding: "4px 10px", borderRadius: 8 }}>
          Open Full Repo ↗
        </a>
      </div>

      <div className="m" style={{ padding: "9px 18px", borderBottom: "1px solid rgba(210,225,200,.1)", fontSize: 12, color: "#c4d1b8", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        <button type="button" onClick={() => setPath("")} style={{ background: "none", border: 0, color: "#b9e882", cursor: "pointer", padding: 0, font: "inherit" }}>root</button>
        {crumbs.map((part, idx) => {
          const target = crumbs.slice(0, idx + 1).join("/");
          return (
            <span key={target} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span className="dim">/</span>
              <button type="button" onClick={() => setPath(target)} style={{ background: "none", border: 0, color: "#b9e882", cursor: "pointer", padding: 0, font: "inherit" }}>{part}</button>
            </span>
          );
        })}
      </div>

      <div style={{ maxHeight: 310, overflowY: "auto" }}>
        {loading ? (
          <div className="m dim" style={{ padding: 20, fontSize: 13 }}>Loading repository files...</div>
        ) : items.length === 0 ? (
          <div className="m dim" style={{ padding: 20, fontSize: 13 }}>No public files found in this path.</div>
        ) : (
          items.map((item) => (
            <div key={item.path} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 18px", borderBottom: "1px solid rgba(210,225,200,.07)", background: selectedFile?.path === item.path ? "rgba(185,232,130,.12)" : "transparent" }}>
              <button type="button" onClick={() => openItem(item)} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: 0, color: item.type === "dir" ? "#c8f593" : "#eef5e6", cursor: "pointer", fontSize: 14, textAlign: "left", padding: 0 }}>
                <span>{item.type === "dir" ? "📁" : "📄"}</span>
                <span>{item.name}</span>
              </button>
              <div className="m" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11 }}>
                {item.type === "file" && (
                  <>
                    <span className="dim">{(item.size / 1024).toFixed(1)} KB</span>
                    <button type="button" onClick={() => openItem(item)} style={{ background: "rgba(185,232,130,.14)", border: "1px solid rgba(185,232,130,.3)", color: "#c8f593", borderRadius: 6, padding: "3px 8px", cursor: "pointer", font: "inherit" }}>Preview</button>
                    {item.download_url && (
                      <a href={item.download_url} download={item.name} target="_blank" rel="noopener noreferrer" style={{ color: "#dce6d2", textDecoration: "underline" }}>⬇</a>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      {selectedFile && (
        <div style={{ borderTop: "1px solid rgba(185,232,130,.28)", background: "#0c100b" }}>
          <div className="m" style={{ padding: "10px 18px", background: "rgba(255,255,255,.04)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 12 }}>
            <span style={{ color: "#c8f593" }}>Previewing: {selectedFile.path}</span>
            <div style={{ display: "flex", gap: 10 }}>
              <a href={selectedFile.html_url} target="_blank" rel="noopener noreferrer" style={{ color: "#b9e882" }}>View on GitHub ↗</a>
              <button type="button" onClick={() => setSelectedFile(null)} style={{ background: "none", border: 0, color: "#ff9b9b", cursor: "pointer", font: "inherit" }}>Close ✕</button>
            </div>
          </div>
          <pre style={{ margin: 0, padding: 18, maxHeight: 340, overflow: "auto", fontSize: 13, lineHeight: 1.6, color: "#dce6d2", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
            {loadingCode ? "Loading code preview..." : fileCode}
          </pre>
        </div>
      )}

      <div style={{ padding: "16px 18px", background: "rgba(185,232,130,.06)", borderTop: "1px solid rgba(210,225,200,.14)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <p style={{ margin: 0, fontSize: 13.5, color: "#c4d1b8", maxWidth: 460 }}>
          Want to build or learn this project? Complete source code, schematics, and full files are maintained on GitHub.
        </p>
        <a href={repoHome} target="_blank" rel="noopener noreferrer" className="btn f" style={{ fontSize: 13, padding: "9px 16px", borderRadius: 10, whiteSpace: "nowrap" }}>
          Show More on GitHub ↗
        </a>
      </div>
    </section>
  );
}
