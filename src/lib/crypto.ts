import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
const key = () => { const k = Buffer.from(process.env.TOKEN_ENC_KEY ?? "", "base64"); if (k.length !== 32) throw new Error("TOKEN_ENC_KEY must be 32 bytes, base64"); return k; };
export function enc(t: string) { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv), b = Buffer.concat([c.update(t, "utf8"), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString("base64"); }
export function dec(s: string) { const b = Buffer.from(s, "base64"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"); }
