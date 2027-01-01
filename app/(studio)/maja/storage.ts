import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Row } from "./service";
import type { Review } from "./triage";

const store = () => getStore({ name: "maja-inbox", consistency: "strong" });
export const onNetlify = () => process.env.MAJA_STORAGE === "netlify";
// A missing blob GET can hang on the host while draining the 404 body.
// Probe optional records with HEAD. Never interpret a timeout as a missing record.
async function optionalRecord(name:string) {
  const db=store()
  const read=async()=>await db.getMetadata(name) ? db.getWithMetadata(name,{type:"text"}) : null
  let timer:ReturnType<typeof setTimeout>|undefined
  try {return await Promise.race([read(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error("Storage unavailable")),6000)})])}
  finally{clearTimeout(timer)}
}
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

// A single counter shared by all operators and function instances, without photos or IDs.
// Reserve each attempt before calling OpenAI, even when the provider later times out.
export const dailyLookupLimit = 20;
export const reserveLookup = () => reserve("watch-lookups/current", dailyLookupLimit);
export const reserveDraft = () => reserve("chat-drafts/current", 50);
export const reserveTerminal = () => reserve("terminal-help/current", 15);
export const reserveInsight = () => reserve("chat-insights/current", 50);
// Keep only today's opaque deduplication keys. Never store message text in this ledger.
const faqLedger = "faq-sends/current";
export const readFaqQuota = () => store().getWithMetadata(faqLedger, { type: "text" });
type QuotaSnapshot = Awaited<ReturnType<typeof readFaqQuota>>;
export const reserveFaq = (key: string, initial?: QuotaSnapshot) => reserve(faqLedger, 150, key, initial);
// Serialize local contenders (including concurrent first writes). Across instances
// the conditional blob write and Zernio's stable Idempotency-Key remain in effect.
const writing = new Map<string, Promise<void>>();
function reserve(name: string, limit: number, eventKey?: string, initial?: QuotaSnapshot) {
  const attempt = (writing.get(name) ?? Promise.resolve()).then(() => increment(name, limit, eventKey, initial));
  writing.set(name, attempt.then(() => {}, () => {}));
  return attempt;
}
async function increment(name: string, limit: number, eventKey?: string, initial?: QuotaSnapshot) {
  const target = store();
  const day = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tbilisi",
  }).format(new Date());
  for (let i = 0; i < 4; i++) {
    // An earlier read is valid only if its conditional write wins. Re-read
    // on conflict, including two workers racing to create the first ledger.
    const prior = i === 0 && initial !== undefined
      ? initial : (name==="chat-insights/current" || name==="terminal-help/current") ? await optionalRecord(name) : await target.getWithMetadata(name, { type: "text" });
    const usage = prior && JSON.parse(prior.data);
    if (prior && (!usage || typeof usage.day !== "string" || usage.day > day))
      throw new Error("Invalid quota date");
    const count = usage?.day === day ? usage.count : 0;
    if (!Number.isSafeInteger(count) || count < 0)
      throw new Error("Invalid count");
    if (count >= limit) return -1;
    const seen: string[] = usage?.day === day ? usage.seen ?? [] : [];
    if (eventKey && seen.includes(eventKey)) return -1;
    const write = await target.set(
      name,
      JSON.stringify({ day, count: count + 1, seen: eventKey ? [...seen, eventKey] : undefined }),
      prior ? { onlyIfMatch: prior.etag } : { onlyIfNew: true },
    );
    if (write.modified) return limit - count - 1;
  }
  throw new Error("Busy");
}

type Reviews = Record<string,Review>;
const reviewName = "social-review-v1";
async function reviewSnapshot() {
  const prior = await store().getWithMetadata(reviewName, {type:"text"});
  const entries = prior ? open<Reviews>(reviewName, prior.data) : {};
  for (const [id,item] of Object.entries(entries)) {
    if (!item.done && item.at < Date.now() - 30 * 86400000) delete entries[id];
  }
  return {entries, etag:prior?.etag};
}
export async function reviews() {
  return onNetlify() && configured() ? (await reviewSnapshot()).entries : {} as Reviews;
}
// Only hashed thread/message references, timestamps and workflow flags. No message content.
export function updateReview(ref:string, change:(old?:Review)=>Review|undefined) {
  const attempt = (writing.get(reviewName) ?? Promise.resolve()).then(async () => {
    for (let n=0;n<5;n++) {
      const {entries, etag} = await reviewSnapshot();
      const old = entries[ref];
      const next = change(old);
      if (next === old) return old;
      if (next) entries[ref] = next;
      else delete entries[ref];
      const result = await store().set(reviewName, seal(reviewName,entries),
        etag ? {onlyIfMatch:etag} : {onlyIfNew:true});
      if (result.modified) return next;
    }
    throw Error("Review updated concurrently");
  });
  writing.set(reviewName,attempt.then(()=>{},()=>{}));
  return attempt;
}

// Separate records for the mobile team. Reuse the inbox's authenticated encryption
// and strong reads without mixing catalogue data into the conversation ledger.
export async function teamRead<T>(id:string) {
  const name='team/v1/'+id;
  const record=await (id==='state' ? store().getWithMetadata(name,{type:'text'}) : optionalRecord(name));
  return record ? {value:open<T>(name,record.data),etag:record.etag}:null;
}
export async function teamWrite(id:string,value:unknown,etag?:string) {
  const name='team/v1/'+id;
  return (await store().set(name,seal(name,value),etag?{onlyIfMatch:etag}:{onlyIfNew:true})).modified;
}
export async function removeTeamImage(id:string) {
  await store().delete('team/v1/image/'+id);
}
