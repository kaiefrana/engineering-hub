"use client";
import { useEffect, useState } from "react";

export default function EntryBoot() {
  const [stage, setStage] = useState<"hidden" | "active" | "opening">("hidden");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    // Only show once per browser session so returning clicks stay instant
    if (sessionStorage.getItem("kaief_booted")) return;
    sessionStorage.setItem("kaief_booted", "1");
    setStage("active");

    let cur = 0;
    const iv = setInterval(() => {
      cur += Math.floor(Math.random() * 18) + 14;
      if (cur >= 100) {
        cur = 100;
        setPct(100);
        clearInterval(iv);
        setTimeout(() => setStage("opening"), 260);
        setTimeout(() => setStage("hidden"), 950);
      } else {
        setPct(cur);
      }
    }, 95);

    return () => clearInterval(iv);
  }, []);

  if (stage === "hidden") return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "radial-gradient(circle at 50% 45%, #1d261a 0%, #0d110c 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: stage === "opening" ? 0 : 1,
        transform: stage === "opening" ? "scale(1.04)" : "scale(1)",
        filter: stage === "opening" ? "blur(8px)" : "blur(0px)",
        transition: "opacity .68s cubic-bezier(.22,1,.36,1), transform .68s cubic-bezier(.22,1,.36,1), filter .68s ease",
        pointerEvents: stage === "opening" ? "none" : "auto",
      }}
    >
      {/* Subtle Blueprint Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(185,232,130,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(185,232,130,.04) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      {/* Center Rotating AI Neural Ring */}
      <div style={{ position: "relative", width: 112, height: 112, display: "grid", placeItems: "center" }}>
        <svg
          width="112"
          height="112"
          viewBox="0 0 112 112"
          style={{ position: "absolute", inset: 0, animation: "spinSlow 6s linear infinite" }}
        >
          <circle
            cx="56"
            cy="56"
            r="50"
            fill="none"
            stroke="rgba(185,232,130,0.28)"
            strokeWidth="1.5"
            strokeDasharray="18 10 4 10"
          />
          <circle
            cx="56"
            cy="56"
            r="38"
            fill="none"
            stroke="#c8f593"
            strokeWidth="1.5"
            strokeDasharray="60 180"
            strokeLinecap="round"
          />
        </svg>
        <span className="m" style={{ fontSize: 22, color: "#c8f593", textShadow: "0 0 18px rgba(185,232,130,.6)" }}>
          ⌘
        </span>
      </div>

      {/* Telemetry Status & Progress */}
      <div style={{ position: "relative", marginTop: 26, width: "min(320px, 82vw)", textAlign: "center" }}>
        <div className="m" style={{ fontSize: 11, letterSpacing: ".18em", color: "#b9e882" }}>
          KAIEF // ENGINEERING LAB
        </div>
        <div className="m dim" style={{ fontSize: 11, marginTop: 6 }}>
          {pct < 45
            ? "BOOTING NEURAL & KINEMATIC CORE..."
            : pct < 85
              ? "SYNCING TELEMETRY & 3D WORKSPACE..."
              : "SYSTEM READY"}
        </div>

        <div
          style={{
            marginTop: 14,
            height: 3,
            width: "100%",
            background: "rgba(220,235,205,.12)",
            borderRadius: 99,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: "linear-gradient(90deg, #8ec957, #d8ffaa)",
              boxShadow: "0 0 12px rgba(185,232,130,.7)",
              transition: "width .12s ease-out",
            }}
          />
        </div>

        <div className="m" style={{ marginTop: 8, fontSize: 11, color: "rgba(210,225,200,.6)" }}>
          {pct}%
        </div>
      </div>

      <button
        type="button"
        onClick={() => setStage("hidden")}
        className="m"
        style={{
          position: "absolute",
          bottom: 28,
          right: 28,
          background: "rgba(220,235,205,.07)",
          border: "1px solid rgba(220,235,205,.18)",
          color: "rgba(220,235,205,.7)",
          borderRadius: 99,
          padding: "5px 14px",
          fontSize: 11,
          cursor: "pointer",
        }}
      >
        SKIP →
      </button>
    </div>
  );
}
