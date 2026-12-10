"use client";
import { useEffect, useState, useRef } from "react";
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
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 40) {
        setHidden(false);
      } else if (y > lastY.current + 8 && y > 110) {
        setHidden(true);
      } else if (y < lastY.current - 6) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openSearch = () => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  };

  return (
    <header className={`top ${hidden ? "nav-hidden" : "nav-visible"}`}>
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
          className="search-trigger"
          aria-label="Search"
          title="Search (Ctrl + K)"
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
