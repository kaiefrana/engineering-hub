"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function CodeBlock({ children }: { children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const extract = (node: any): string => {
      if (typeof node === "string") return node;
      if (Array.isArray(node)) return node.map(extract).join("");
      if (node?.props?.children) return extract(node.props.children);
      return "";
    };
    navigator.clipboard.writeText(extract(children).replace(/\n$/, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div style={{ position: "relative", margin: "20px 0" }}>
      <button
        type="button"
        onClick={handleCopy}
        className="m"
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          zIndex: 2,
          padding: "4px 10px",
          fontSize: 11,
          borderRadius: 8,
          border: "1px solid rgba(185,232,130,.3)",
          background: copied ? "rgba(185,232,130,.22)" : "rgba(20,25,19,.88)",
          color: "#c8f593",
          cursor: "pointer",
        }}
      >
        {copied ? "Copied ✓" : "Copy"}
      </button>
      <pre style={{ margin: 0, paddingTop: 38 }}>{children}</pre>
    </div>
  );
}

/** Raw HTML is NOT rendered (react-markdown default), and javascript: URLs are stripped. */
export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="acc">
              {children}
            </a>
          ),
          img: ({ src, alt }) => (
            <img
              src={typeof src === "string" ? src : undefined}
              alt={alt ?? ""}
              loading="lazy"
              style={{ maxWidth: "100%", border: "1px solid var(--line)" }}
            />
          ),
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
