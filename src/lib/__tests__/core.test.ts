import { describe, it, expect, vi, beforeAll } from "vitest";
import { SignJWT } from "jose";
import { randomBytes } from "crypto";
vi.mock("@/lib/db", () => ({ prisma: { project: { findFirst: vi.fn() } } }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
beforeAll(() => { process.env.TOKEN_ENC_KEY = randomBytes(32).toString("base64"); process.env.SESSION_SECRET = "test-secret-test-secret-test-secret"; process.env.ADMIN_GITHUB_LOGIN = "Kaief"; });

describe("slugify / uniqueSlug", async () => {
  const { slugify, uniqueSlug } = await import("../util"); const { prisma } = await import("../db");
  it("makes clean URL slugs", () => { expect(slugify("Hexapod-6 Walker!")).toBe("hexapod-6-walker"); expect(slugify("  --  ")).toBe("project"); expect(slugify("Ünïcode Café")).toBe("unicode-cafe"); });
  it("caps length", () => { expect(slugify("a".repeat(200)).length).toBeLessThanOrEqual(60); });
  it("appends a counter on collision", async () => { (prisma.project.findFirst as any).mockResolvedValueOnce({ id: "x" }).mockResolvedValueOnce(null); expect(await uniqueSlug("My Robot")).toBe("my-robot-2"); });
});
describe("token encryption", async () => {
  const { enc, dec } = await import("../crypto");
  it("round-trips", () => { expect(dec(enc("gho_secret123"))).toBe("gho_secret123"); });
  it("uses a fresh IV each time", () => { expect(enc("same")).not.toBe(enc("same")); });
  it("rejects tampered ciphertext", () => { const b = Buffer.from(enc("hello"), "base64"); b[b.length - 1] ^= 1; expect(() => dec(b.toString("base64"))).toThrow(); });
  it("never contains the plaintext", () => { expect(Buffer.from(enc("gho_visible"), "base64").toString("utf8")).not.toContain("gho_visible"); });
});
describe("README rewriting", async () => {
  const { rewriteReadme } = await import("../readme");
  it("absolutizes relative images and links only", () => {
    const out = rewriteReadme("![a](img/x.png) [doc](./docs/a.md) [ok](https://x.com) ![b](https://y/z.png) [top](#top) [m](mailto:a@b.c)", "me/repo");
    expect(out).toBe("![a](https://raw.githubusercontent.com/me/repo/HEAD/img/x.png) [doc](https://github.com/me/repo/blob/HEAD/docs/a.md) [ok](https://x.com) ![b](https://y/z.png) [top](#top) [m](mailto:a@b.c)"); });
});
describe("admin session token", async () => {
  const { verifyToken } = await import("../session"), key = () => new TextEncoder().encode(process.env.SESSION_SECRET);
  const sign = (login: string, exp = "1h", k = key()) => new SignJWT({ login }).setProtectedHeader({ alg: "HS256" }).setExpirationTime(exp).sign(k);
  it("accepts the admin (case-insensitive)", async () => { expect(await verifyToken(await sign("kaief"))).toBeTruthy(); });
  it("rejects another GitHub user", async () => { expect(await verifyToken(await sign("someone-else"))).toBeNull(); });
  it("rejects garbage and empty", async () => { expect(await verifyToken("nope")).toBeNull(); expect(await verifyToken(undefined)).toBeNull(); });
  it("rejects a token signed with another secret", async () => { expect(await verifyToken(await sign("Kaief", "1h", new TextEncoder().encode("different-secret-different-secret-xx")))).toBeNull(); });
  it("rejects an expired token", async () => { expect(await verifyToken(await sign("Kaief", Math.floor(Date.now() / 1000) - 10 as any))).toBeNull(); });
});
