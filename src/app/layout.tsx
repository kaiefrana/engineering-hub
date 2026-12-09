import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import CommandPalette from "@/components/CommandPalette";

export const metadata: Metadata = {
  title: { default: "KAIEF", template: "%s · KAIEF" },
  description: "Robotics, AI and software projects, built in the open.",
  metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

const NAV = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/ai", "AI Lab"],
  ["/robotics", "Robotics Lab"],
  ["/work", "My Work"],
  ["/about", "About"],
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CommandPalette />
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">
              HUB<b>/</b>LAB
            </Link>
            <nav className="nav" aria-label="Primary">
              {NAV.map(([h, l]) => (
                <Link key={h} href={h}>
                  {l}
                </Link>
              ))}
            </nav>
            <form className="sbox" action="/search">
              <input name="q" placeholder="search… (Ctrl+K)" aria-label="Search" />
            </form>
          </div>
        </header>
        <main>{children}</main>
        <footer className="f m">
          <div className="wrap">
            <span>Built in the open.</span>
            <span>© 2026 KAIEF</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
