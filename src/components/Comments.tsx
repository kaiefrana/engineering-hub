"use client";
import { useState } from "react";

type Item = { id: string; name: string; body: string; createdAt: string };

export default function Comments({
  slug,
  initial,
  isAdmin = false,
}: {
  slug: string;
  initial: Item[];
  isAdmin?: boolean;
}) {
  const [items, setItems] = useState<Item[]>(initial);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim() || busy) return;
    setBusy(true);
    setErr("");
    try {
      const r = await fetch(`/api/projects/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, body, website }),
      });
      const d = await r.json();
      if (!r.ok) {
        setErr(d.error || "Failed to post comment");
      } else if (d.id) {
        setItems([{ id: d.id, name: d.name, body: d.body, createdAt: "Just now" }, ...items]);
        setBody("");
      }
    } catch {
      setErr("Network error");
    }
    setBusy(false);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this comment?")) return;
    const r = await fetch(`/api/projects/${encodeURIComponent(slug)}/comments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (r.ok) {
      setItems((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <section style={{ marginTop: 68, paddingTop: 40, borderTop: "1px solid rgba(210,225,200,.14)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
        <h2 style={{ fontSize: 28, color: "#eef5e6", margin: 0 }}>Discussion & Comments</h2>
        <span className="m" style={{ color: "#b9e882", fontSize: 12 }}>
          {items.length} {items.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      <form onSubmit={submit} style={{ background: "rgba(24,30,23,.82)", border: "1px solid rgba(210,225,200,.14)", borderRadius: 16, padding: 20, marginBottom: 28 }}>
        <div style={{ display: "grid", gap: 14 }}>
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ display: "none" }}
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
            maxLength={60}
            style={{ background: "rgba(15,19,15,.85)", border: "1px solid rgba(210,225,200,.18)", borderRadius: 10, padding: "11px 14px", color: "#eef5e6", fontSize: 15 }}
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Share your thoughts, feedback, or questions..."
            required
            rows={3}
            maxLength={1200}
            style={{ background: "rgba(15,19,15,.85)", border: "1px solid rgba(210,225,200,.18)", borderRadius: 10, padding: "11px 14px", color: "#eef5e6", fontSize: 15, resize: "vertical", lineHeight: 1.6 }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="m" style={{ fontSize: 12, color: "#ff8a8a" }}>{err}</span>
            <button type="submit" disabled={busy} className="btn f" style={{ borderRadius: 10, padding: "10px 20px" }}>
              {busy ? "Posting..." : "Post comment"}
            </button>
          </div>
        </div>
      </form>

      <div style={{ display: "grid", gap: 14 }}>
        {items.length ? items.map((c) => (
          <div key={c.id} style={{ background: "rgba(22,27,21,.72)", border: "1px solid rgba(210,225,200,.11)", borderRadius: 14, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 10 }}>
              <strong style={{ color: "#b9e882", fontSize: 15 }}>{c.name}</strong>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="m" style={{ fontSize: 12, color: "rgba(210,225,200,.55)" }}>{c.createdAt}</span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => remove(c.id)}
                    className="m"
                    style={{
                      background: "rgba(255,110,110,.12)",
                      border: "1px solid rgba(255,110,110,.35)",
                      color: "#ff9b9b",
                      borderRadius: 6,
                      padding: "2px 8px",
                      fontSize: 11,
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
            <p style={{ margin: 0, color: "#dce6d2", fontSize: 15.5, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{c.body}</p>
          </div>
        )) : (
          <p style={{ color: "rgba(210,225,200,.55)", fontSize: 15 }}>No comments yet. Be the first to leave feedback!</p>
        )}
      </div>
    </section>
  );
}
