import { ZodError } from "zod";
import { requireAdmin } from "./session";
type H = (req: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<Response>;
/** Admin guard: valid session + same-origin check on writes (CSRF) + uniform error handling. */
export const guard = (fn: H): H => async (req, ctx) => {
  try {
    await requireAdmin();
    if (req.method !== "GET") { const o = req.headers.get("origin"); if (!o || o !== new URL(process.env.APP_URL!).origin) return Response.json({ error: "Bad origin" }, { status: 403 }); }
    return await fn(req, ctx);
  } catch (e) {
    if (e instanceof Response) return e;
    if (e instanceof ZodError) return Response.json({ error: e.flatten() }, { status: 400 });
    console.error(e); return Response.json({ error: "Server error" }, { status: 500 });
  }
};
