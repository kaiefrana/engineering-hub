"use client";
import { useEffect, useState } from "react";

const BOOT_LOGS = [
  "INITIALIZING KINEMATIC SERVO MATRIX...",
  "LOADING NEURAL INFERENCE ENGINE [13.1ms]...",
  "CALIBRATING LIDAR & 3D TELEMETRY CORE...",
  "MOUNTING KAIEF ENGINEERING WORKSPACE...",
];

export default function EntryBoot() {
  const [stage, setStage] = useState<"hidden" | "active" | "opening">("hidden");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (sessionStorage.getItem("kaief_booted")) return;
    sessionStorage.setItem("kaief_booted", "1");
    setStage("active");

    let cur = 0;
    const iv = setInterval(() => {
      cur += Math.floor(Math.random() * 6) + 5;
      if (cur >= 100) {
        cur = 100;
        setPct(100);
        clearInterval(iv);
        setTimeout(() => setStage("opening"), 450);
        setTimeout(() => setStage("hidden"), 1350);
      } else {
        setPct(cur);
      }
    }, 170);

    return () => clearInterval(iv);
  }, []);

  if (stage === "hidden") return null;

  const activeLogs =
    pct < 28 ? BOOT_LOGS.slice(0, 1) : pct < 56 ? BOOT_LOGS.slice(0, 2) : pct < 84 ? BOOT_LOGS.slice(0, 3) : BOOT_LOGS;
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "radial-gradient(circle at 50% 42%, #1f2b1c 0%, #0b0f0a 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: stage === "opening" ? 0 : 1,
        transform: stage === "opening" ? "scale(1.06)" : "scale(1)",
        filter: stage === "opening" ? "blur(10px)" : "blur(0px)",
        transition: "opacity .9s cubic-bezier(.22,1,.36,1), transform .9s cubic-bezier(.22,1,.36,1), filter .9s ease",
        pointerEvents: stage === "opening" ? "none" : "auto",
        padding: 20,
      }}
    >
      {/* Blueprint Grid & Corner HUD Brackets */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(185,232,130,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(185,232,130,.045) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      <div style={{ position: "absolute", top: 24, left: 24, width: 28, height: 28, borderTop: "2px solid rgba(185,232,130,.45)", borderLeft: "2px solid rgba(185,232,130,.45)" }} />
      <div style={{ position: "absolute", top: 24, right: 24, width: 28, height: 28, borderTop: "2px solid rgba(185,232,130,.45)", borderRight: "2px solid rgba(185,232,130,.45)" }} />
      <div style={{ position: "absolute", bottom: 24, left: 24, width: 28, height: 28, borderBottom: "2px solid rgba(185,232,130,.45)", borderLeft: "2px solid rgba(185,232,130,.45)" }} />

      {/* Dual Robotic Gyroscope & AI Neural Core */}
      <div style={{ position: "relative", width: 146, height: 146, display: "grid", placeItems: "center" }}>
        <svg width="146" height="146" viewBox="0 0 146 146" style={{ position: "absolute", inset: 0, animation: "spinSlow 8s linear infinite" }}>
          <circle cx="73" cy="73" r="66" fill="none" stroke="rgba(185,232,130,0.28)" strokeWidth="1.5" strokeDasharray="24 10 4 10" />
          <circle cx="73" cy="73" r="56" fill="none" stroke="#c8f593" strokeWidth="2" strokeDasharray="75 260" strokeLinecap="round" />
        </svg>
        <svg width="104" height="104" viewBox="0 0 104 104" style={{ position: "absolute", animation: "spinSlow 5s linear infinite reverse" }}>
          <circle cx="52" cy="52" r="44" fill="none" stroke="rgba(185,232,130,0.45)" strokeWidth="1.5" strokeDasharray="14 8" />
          <polygon points="52,14 85,71 19,71" fill="none" stroke="rgba(200,245,147,0.35)" strokeWidth="1.2" />
        </svg>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(185,232,130,.12)", border: "1px solid rgba(185,232,130,.55)", display: "grid", placeItems: "center", boxShadow: "0 0 24px rgba(185,232,130,.45)" }}>
          <span className="m" style={{ fontSize: 18, color: "#d8ffaa" }}>⌘</span>
        </div>
      </div>

      {/* Title & Live Boot Logs */}
      <div style={{ position: "relative", marginTop: 26, width: "min(380px, 88vw)", textAlign: "center" }}>
        <div className="m" style={{ fontSize: 12, letterSpacing: ".22em", color: "#c8f593" }}>
          KAIEF // AI & ROBOTICS LAB
        </div>

        <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "rgba(12,16,11,.75)", border: "1px solid rgba(185,232,130,.18)", textAlign: "left", minHeight: 92 }}>
          {activeLogs.map((log, idx) => {
            const done = idx < activeLogs.length - 1 || pct === 100;
            return (
              <div key={log} className="m" style={{ fontSize: 11, lineHeight: 1.7, color: done ? "#b9e882" : "#eef5e6" }}>
                <span style={{ color: done ? "#8ec957" : "#ffd27d" }}>{done ? "[OK] " : "[..] "}</span>
                {log}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16, height: 4, width: "100%", background: "rgba(220,235,205,.12)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #8ec957, #d8ffaa)", boxShadow: "0 0 14px rgba(185,232,130,.8)", transition: "width .18s ease-out" }} />
        </div>

        <div className="m" style={{ marginTop: 8, display: "flex", justifyContent: "space-between", fontSize: 11, color: "rgba(210,225,200,.65)" }}>
          <span>SYSTEM BOOT SEQUENCE</span>
          <span>{pct}%</span>
        </div>
      </div>

      <button type="button" onClick={() => setStage("hidden")} className="m" style={{ position: "absolute", bottom: 26, right: 26, background: "rgba(220,235,205,.08)", border: "1px solid rgba(220,235,205,.22)", color: "#dce6d2", borderRadius: 99, padding: "6px 15px", fontSize: 11, cursor: "pointer" }}>
        SKIP →
      </button>
    </div>
  );
}
