"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type SearchProject = {
  title: string;
  slug: string;
  category: string;
  summary: string;
  tags: string[];
};

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/projects", label: "Projects", icon: "◈" },
  { href: "/ai", label: "AI Lab", icon: "✦" },
  { href: "/robotics", label: "Robotics Lab", icon: "⚙" },
  { href: "/work", label: "My Work", icon: "▤" },
  { href: "/about", label: "About", icon: "◉" },
  { href: "/about#contact", label: "Contact", icon: "✉" },
];

const PAGES = [
  { title: "All Projects", href: "/projects", kind: "PAGE", hint: "Browse complete archive" },
  { title: "AI Lab", href: "/ai", kind: "LAB", hint: "Machine learning & agents" },
  { title: "Robotics Lab", href: "/robotics", kind: "LAB", hint: "Hardware & kinematics" },
  { title: "My Work", href: "/work", kind: "PAGE", hint: "Build logs & timeline" },
  { title: "About & Contact", href: "/about#contact", kind: "PAGE", hint: "Bio, email & links" },
];

export default function Navbar({ projects = [] }: { projects?: SearchProject[] }) {
  const path = usePathname();
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const lastY = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => {
      if (searchOpen) return;
      const y = window.scrollY;
      if (y <= 40) setHidden(false);
      else if (y > lastY.current + 8 && y > 110) setHidden(true);
      else if (y < lastY.current - 6) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setHidden(false);
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
        setQ("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 60);
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQ("");
  };

  const go = (href: string) => {
    closeSearch();
    router.push(href);
  };

  const term = q.trim().toLowerCase();
  const matchedProjects = projects.filter((p) =>
    !term
      ? true
      : p.title.toLowerCase().includes(term) ||
        p.summary.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term))
  );
  const matchedPages = PAGES.filter((pg) =>
    !term ? true : pg.title.toLowerCase().includes(term) || pg.hint.toLowerCase().includes(term)
  );
  const hasResults = matchedProjects.length > 0 || matchedPages.length > 0;
  return (
    <>
      {searchOpen && (
        <div
          onClick={closeSearch}
          style={{ position: "fixed", inset: 0, zIndex: 28, background: "rgba(10,14,10,.55)", backdropFilter: "blur(5px)" }}
        />
      )}
      <header className={`top ${hidden ? "nav-hidden" : "nav-visible"}`} style={{ zIndex: 40 }}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "auto", maxWidth: "100%" }}>
          <div
            className="wrap"
            style={{
              width: searchOpen ? "min(560px, 92vw)" : undefined,
              justifyContent: searchOpen ? "space-between" : undefined,
              borderColor: searchOpen ? "rgba(185,232,130,.55)" : undefined,
              boxShadow: searchOpen ? "0 16px 44px rgba(0,0,0,.55), 0 0 24px rgba(185,232,130,.22)" : undefined,
              transition: "all .35s cubic-bezier(.22,1,.36,1)",
            }}
          >
            {!searchOpen ? (
              <>
                <Link href="/" className="brand" title="KAIEF Lab">
                  <span className="brand-ico">⌘</span> KAIEF
                </Link>
                <nav className="nav" aria-label="Primary">
                  {NAV.map((item) => {
                    const base = item.href.split("#")[0];
                    const active = item.href === "/" ? path === "/" : path.startsWith(base) && !item.href.includes("#");
                    return (
                      <Link key={item.href} href={item.href} className={active ? "active" : undefined}>
                        <span className="nav-ico">{item.icon}</span>
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
                <button type="button" onClick={() => setSearchOpen(true)} className="search-trigger" aria-label="Open search" title="Search (Ctrl + K)">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (matchedProjects[0]) go(`/projects/${matchedProjects[0].slug}`);
                  else if (matchedPages[0]) go(matchedPages[0].href);
                }}
                style={{ display: "flex", alignItems: "center", width: "100%", gap: 10, paddingInline: 6 }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#b9e882" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Type to filter projects, tags, or labs..."
                  style={{ flex: 1, background: "transparent", border: 0, outline: 0, color: "#f0eee6", fontSize: 15 }}
                />
                {q && (
                  <button type="button" onClick={() => setQ("")} className="m" style={{ background: "transparent", border: 0, color: "#9fb094", cursor: "pointer", fontSize: 12 }}>
                    CLEAR
                  </button>
                )}
                <button type="button" onClick={closeSearch} className="m" style={{ background: "rgba(220,235,205,.1)", border: "1px solid rgba(220,235,205,.2)", color: "#eef5e6", borderRadius: 99, padding: "4px 11px", fontSize: 11, cursor: "pointer" }}>
                  ✕
                </button>
              </form>
            )}
          </div>

          {searchOpen && (
            <div style={{ position: "absolute", top: "calc(100% + 10px)", left: "50%", transform: "translateX(-50%)", width: "min(560px, 92vw)", zIndex: 50, background: "rgba(24,30,22,.96)", backdropFilter: "blur(18px)", border: "1px solid rgba(185,232,130,.32)", borderRadius: 18, boxShadow: "0 24px 60px rgba(0,0,0,.65)", padding: 12, maxHeight: "65vh", overflowY: "auto" }}>
              {!hasResults ? (
                <div style={{ padding: "26px 16px", textAlign: "center" }}>
                  <p className="m" style={{ color: "#ff9b9b", fontSize: 13 }}>NOT FOUND · No matching projects or pages for “{q.trim()}”</p>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 6 }}>
                  {matchedProjects.length > 0 && (
                    <>
                      <span className="m dim" style={{ fontSize: 10, letterSpacing: ".1em", padding: "4px 10px" }}>
                        {term ? `MATCHING PROJECTS (${matchedProjects.length})` : "FEATURED & RECENT PROJECTS"}
                      </span>
                      {matchedProjects.slice(0, 5).map((p) => (
                        <button key={p.slug} type="button" onClick={() => go(`/projects/${p.slug}`)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(220,235,205,.08)", background: "rgba(240,238,230,.04)", color: "#eef5e6", cursor: "pointer", textAlign: "left" }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 500, color: "#c8f593" }}>{p.title}</div>
                            <div style={{ fontSize: 12.5, color: "rgba(220,235,205,.65)", marginTop: 2 }}>{p.summary.slice(0, 72)}{p.summary.length > 72 ? "…" : ""}</div>
                          </div>
                          <span className="m" style={{ fontSize: 10, padding: "3px 8px", borderRadius: 99, border: "1px solid rgba(185,232,130,.3)", color: "#b9e882", whiteSpace: "nowrap" }}>{p.category}</span>
                        </button>
                      ))}
                    </>
                  )}
                  {matchedPages.length > 0 && (
                    <>
                      <span className="m dim" style={{ fontSize: 10, letterSpacing: ".1em", padding: "6px 10px 2px" }}>QUICK NAVIGATION</span>
                      {matchedPages.map((pg) => (
                        <button key={pg.href} type="button" onClick={() => go(pg.href)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", padding: "9px 12px", borderRadius: 11, border: "1px solid transparent", background: "transparent", color: "#dce6d2", cursor: "pointer", textAlign: "left", fontSize: 14 }}>
                          <span>{pg.title} <span className="dim" style={{ fontSize: 12 }}>· {pg.hint}</span></span>
                          <span className="m" style={{ fontSize: 10, color: "rgba(210,225,200,.55)", border: "1px solid rgba(210,225,200,.15)", padding: "2px 7px", borderRadius: 99 }}>{pg.kind}</span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
