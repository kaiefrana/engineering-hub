const supa = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", dev = process.env.NODE_ENV !== "production";
// Next.js needs inline scripts, so script-src keeps 'unsafe-inline'. The CSP still blocks framing, plugins, base-tag hijacking and cross-origin form posts/connections.
const csp = ["default-src 'self'", `script-src 'self' 'unsafe-inline' https://www.gstatic.com${dev ? " 'unsafe-eval'" : ""}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https:", "media-src 'self' blob: https:",
  `connect-src 'self' ${supa} https://www.gstatic.com blob: data:`, "worker-src 'self' blob:", "font-src 'self' data:", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", "form-action 'self'"].join("; ");
const headers = [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "DENY" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: process.env.CSP_ENFORCE === "1" ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only", value: csp }]; // report-only until you've checked the browser console
export default { poweredByHeader: false, async headers() { return [{ source: "/:path*", headers }]; } };
