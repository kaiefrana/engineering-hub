"use client";
import { createElement, useEffect } from "react";

/** Interactive 3D viewer for .glb files (orbit, zoom, auto-rotate). */
export default function Model({ src, alt }: { src: string; alt?: string }) {
  useEffect(() => {
    // @ts-ignore
    import("@google/model-viewer");
  }, []);

  return createElement("model-viewer", {
    src,
    alt: alt ?? "3D model",
    "camera-controls": "",
    "auto-rotate": "",
    "touch-action": "pan-y",
    "shadow-intensity": "1",
    style: {
      width: "100%",
      height: 420,
      background: "#1e231e",
      border: "1px solid rgba(210,225,200,.12)",
    },
  });
}
