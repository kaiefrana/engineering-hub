"use client";
export default function Logout() { return <button className="b sm" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/"; }}>Sign out</button>; }
