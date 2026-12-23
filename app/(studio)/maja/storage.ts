import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Row } from "./service";

const store = () => getStore({ name: "maja-inbox", consistency: "strong" });
export const onNetlify = () => process.env.MAJA_STORAGE === "netlify";
const key = () => Buffer.from(process.env.MAJA_STORE_SECRET || "", "base64url");
export const configured = () => key().length === 32;

// Site-level blobs survive deploys. Only the production runtime is given the data key.
function seal(name: string, value: unknown) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), nonce);
  cipher.setAAD(Buffer.from(name));
  const body = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([nonce, cipher.getAuthTag(), body]).toString("base64");
}
function open<T>(name: string, text: string): T {
  const b = Buffer.from(text, "base64");
  const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
  d.setAAD(Buffer.from(name));
  d.setAuthTag(b.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"),
  );
}

const inbox = "conversations-v1";
async function snapshot() {
  const b = await store().getWithMetadata(inbox, { type: "text" });
  return { etag: b?.etag, rows: b ? open<Row[]>(inbox, b.data) : [] };
}
export async function allRows() {
  return (await snapshot()).rows;
}
export async function saveRow(row: Row) {
  const target = store();
  for (let attempt = 0; attempt < 4; attempt++) {
    const { etag, rows } = await snapshot();
    const old = rows.find((r) => r.id === row.id);
    if ((old?.revision ?? 0) !== row.revision) return false;
    const updated = [
      { ...row, revision: row.revision + 1, updated: new Date().toISOString() },
      ...rows.filter((r) => r.id !== row.id),
    ];
    const write = await target.set(
      inbox,
      seal(inbox, updated),
      etag ? { onlyIfMatch: etag } : { onlyIfNew: true },
    );
    if (write.modified) return true;
  }
  return false;
}
export async function putImage(id: string, content: string) {
  const name = "photo/" + id;
  await store().set(name, seal(name, { content }), { onlyIfNew: true });
}
export async function readImage(id: string) {
  const name = "photo/" + id;
  const b = await store().get(name, { type: "text" });
  return b ? open<{ content: string }>(name, b) : null;
}
