"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/projects", label: "Projects", icon: "◈" },
  { href: "/ai", label: "AI Lab", icon: "✦" },
  { href: "/robotics", label: "Robotics Lab", icon: "⚙" },
  { href: "/work", label: "My Work", icon: "▤" },
  { href: "/about", label: "About", icon: "◉" },
  { href: "/about#contact", label: "Contact", icon: "✉" },
];

export default function Navbar() {
  const path = usePathname();

  const openSearch = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  };

  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="brand" title="KAIEF Lab">
          <span className="brand-ico">⌘</span> KAIEF
        </Link>
        <nav className="nav" aria-label="Primary">
          {NAV.map((item) => {
            const base = item.href.split("#")[0];
            const active =
              item.href === "/" ? path === "/" : path.startsWith(base) && !item.href.includes("#");
            return (
              <Link key={item.href} href={item.href} className={active ? "active" : undefined}>
                <span className="nav-ico">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search"
          title="Search (Ctrl + K)"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "1px solid rgba(220,235,205,.22)",
            background: "rgba(16,20,14,.65)",
            color: "#c8f593",
            cursor: "pointer",
            marginLeft: 2,
            transition: "all .2s ease",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </div>
    </header>
  );
}
