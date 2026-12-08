export async function api<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { location.href = "/api/auth/github/login"; throw new Error("Session expired"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = j.error; throw new Error(typeof e === "string" ? e : e?.fieldErrors ? Object.entries(e.fieldErrors).map(([k, v]) => `${k}: ${v}`).join("; ") : `Request failed (${r.status})`); }
  return j;
}
