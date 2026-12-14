import Link from "next/link";
import Logout from "@/components/admin/Logout";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const L = [["/admin", "Overview"], ["/admin/projects", "All projects"], ["/admin/projects?lab=ai", "AI Lab"], ["/admin/projects?lab=robotics", "Robotics Lab"], ["/admin/github", "GitHub"], ["/admin/profile", "Profile"]];
      <a href="/admin/messages">Messages</a>
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="wrap page" style={{ paddingTop: 30 }}><div className="atop"><p className="m acc">ADMIN</p><nav className="nav" aria-label="Admin">{L.map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</nav><Logout /></div>{children}</div>;
}
