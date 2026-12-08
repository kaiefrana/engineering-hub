import { z, ZodError } from "zod";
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

export const projectInput = z.object({
  title: z.string().min(1).max(120), summary: z.string().max(400).default(""), body: z.string().max(100000).default(""),
  category: z.enum(["ROBOTICS", "AI", "MECHANICAL", "SOFTWARE", "WEB", "ELECTRONICS", "RESEARCH"]),
  status: z.enum(["PLANNED", "ONGOING", "COMPLETED"]).default("ONGOING"), publication: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  featured: z.boolean().default(false), tags: z.array(z.string().max(30)).max(12).default([]),
  coverUrl: z.string().url().nullable().optional(), githubUrl: z.string().url().nullable().optional(), liveUrl: z.string().url().nullable().optional(),
  media: z.array(z.object({ type: z.enum(["image", "video", "diagram", "model"]), url: z.string().url(), caption: z.string().optional() })).default([]) });