import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
/** Raw HTML is NOT rendered (react-markdown default), and javascript: URLs are stripped. */
export default function Markdown({ children }: { children: string }) {
  return <div className="prose md"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{
    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="acc">{children}</a>,
    img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" style={{ maxWidth: "100%", border: "1px solid var(--line)" }} /> }}>{children}</ReactMarkdown></div>;
}
