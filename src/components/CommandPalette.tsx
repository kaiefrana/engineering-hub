"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const QUICK = [
  { label: "Home · Orbital Hub", href: "/", tag: "PAGE" },
  { label: "All Projects", href: "/projects", tag: "PAGE" },
  { label: "AI Lab · Machine Learning & Agents", href: "/ai", tag: "LAB" },
  { label: "Robotics Lab · Hardware & Kinematics", href: "/robotics", tag: "LAB" },
  { label: "My Work · Archive & Logs", href: "/work", tag: "PAGE" },
  { label: "About KAIEF", href: "/about", tag: "PAGE" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    go(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const filtered = QUICK.filter((item) =>
    item.label.toLowerCase().includes(q.trim().toLowerCase())
  );

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 14, 10, 0.72)",
        backdropFilter: "blur(8px)",
        display: "grid",
        placeItems: "start center",
        paddingTop: "14vh",
        paddingInline: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 560,
          background: "#1c2219",
          border: "1px solid rgba(185, 232, 130, 0.35)",
          borderRadius: 18,
          boxShadow: "0 28px 80px rgba(0, 0, 0, 0.65)",
          overflow: "hidden",
        }}
      >
        <form onSubmit={submit} style={{ display: "flex", alignItems: "center", borderBottom: "1px solid rgba(220,235,205,.12)", padding: "14px 18px", gap: 10 }}>
          <span className="m acc" style={{ fontSize: 13 }}>⌘K</span>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects, tech stack, or jump to a lab..."
            style={{
              flex: 1,
              background: "transparent",
              border: 0,
              outline: 0,
              color: "#f0eee6",
              fontSize: 16,
            }}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="m"
            style={{ background: "rgba(220,235,205,.08)", border: "1px solid rgba(220,235,205,.16)", color: "#c4d1b8", borderRadius: 6, padding: "2px 8px", fontSize: 11, cursor: "pointer" }}
          >
            ESC
          </button>
        </form>

        <div style={{ padding: 10, display: "grid", gap: 4 }}>
          {q.trim() && (
            <button
              type="button"
              onClick={() => go(`/search?q=${encodeURIComponent(q.trim())}`)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                padding: "11px 14px",
                borderRadius: 11,
                border: "1px solid rgba(185,232,130,.25)",
                background: "rgba(185,232,130,.1)",
                color: "#eef5e6",
                cursor: "pointer",
                textAlign: "left",
                fontSize: 15,
              }}
            >
              <span>Search database for “{q.trim()}”</span>
              <span className="m acc" style={{ fontSize: 11 }}>ENTER ↵</span>
            </button>
          )}

          {filtered.map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => go(item.href)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                padding: "10px 14px",
                borderRadius: 11,
                border: "1px solid transparent",
                background: "transparent",
                color: "#dce6d2",
                cursor: "pointer",
                textAlign: "left",
                fontSize: 15,
              }}
            >
              <span>{item.label}</span>
              <span className="m" style={{ fontSize: 10, color: "rgba(210,225,200,.55)", border: "1px solid rgba(210,225,200,.15)", padding: "2px 7px", borderRadius: 99 }}>
                {item.tag}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
