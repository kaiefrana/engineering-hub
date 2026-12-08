"use client";
import { useEffect } from "react";
export function Confirm({ title, body, yes = "Delete", onYes, onNo }: { title: string; body: string; yes?: string; onYes: () => void; onNo: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onNo(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onNo]);
  return <div className="modal" onClick={onNo}><div role="alertdialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><h3>{title}</h3><p className="dim" style={{ margin: "12px 0 24px", fontSize: 16 }}>{body}</p>
    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}><button className="b" onClick={onNo} autoFocus>Cancel</button><button className="b danger" onClick={onYes}>{yes}</button></div></div></div>;
}
