import { createHash, createHmac } from "node:crypto";
import { prompts, replies } from "./replies";
import { equal } from "./meta";
import { onNetlify, reviews } from "./storage";
import { summarize } from "./triage";

const base = "https://api.zernio.com/v2/";
const hour = 3600_000;
const accounts = () => [
  { channel: "Instagram", platform: "instagram", configured: process.env.MAJA_ZERNIO_IG },
  { channel: "Messenger", platform: "facebook", configured: process.env.MAJA_FB_PAGE },
] as const;
type Source = ReturnType<typeof accounts>[number];
type Target = Pick<Source, "platform"> & { accountId: string; id: string };

export function socialEnabled() {
  return !!process.env.MAJA_ZERNIO_READ_KEY && accounts().some(a => a.configured);
}
export function sendingEnabled() {
  return socialEnabled() && !!process.env.MAJA_ZERNIO_REPLY_KEY &&
    process.env.MAJA_SEND === "on" && process.env.MAJA_META_TEST_ONLY !== "on";
}

type Page = { id: string; platformUserId: string; platform: string; status: string };
type Conversation = {
  accountId: string;
  platform: string;
  id: string | null;
  participantName: string | null;
  participantUsername?: string | null;
  lastMessage: string | null;
  updatedTime: string;
};
type Attachment = { type: string; mimeType?: string; url?: string; payload?: { url?: string } };
const isPhoto = (file: Attachment) => file?.type === "image" ||
  (file?.type === "unsupported_type" && !!file.mimeType?.startsWith("image/"));
type Message = Pick<Conversation, "accountId" | "platform"> & {
  id: string;
  conversationId: string;
  direction: "incoming" | "outgoing";
  message: string | null;
  createdAt?: string;
  attachments?: Attachment[];
  isDeleted?: boolean;
  deliveryStatus?: string;
  sentVia?: string;
};
type List<T> = {
  data: T[];
  meta?: { accountsFailed: number; accountsQueried: number };
  pagination?: { hasMore: boolean };
};
async function read<T>(path: string) {
  const response = await fetch(base + path, {
    method: "GET",
    headers: { Authorization: "Bearer " + process.env.MAJA_ZERNIO_READ_KEY },
    signal: AbortSignal.timeout(7500), cache: "no-store", redirect: "error",
  });
  if (!response.ok) throw Error("Conversation read unavailable");
  const page: List<T> = await response.json();
  if (!Array.isArray(page.data)) throw Error("Missing conversations");
  return page;
}
const stamp = (s?: string) => Date.parse(s ?? "") || 0;
const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);
export const reference = (t: Target) => hash(t.accountId + "/" + t.id);
// Internal test conversations, scoped to the connected account. Never match by display name.
const skipped = new Set([
  "4f13efbe090e135e8fe33ad9aed45660",
  "c67826f49091c25e53cda6a7a9b5b007",
]);
const safeId = (id: unknown): id is string => typeof id === "string" && /^[\w-]{1,128}$/.test(id);

// Only the exact Page ID from the existing Meta setup may provide Messenger inboxes.
async function account({ configured, platform }: Source) {
  if (platform === "instagram" || !configured) return configured;
  if (!/^\d+$/.test(configured)) throw Error("Invalid Page");
  const page = await read<Page>("accounts?platform=facebook&limit=100");
  const matches = page.data.filter(a => {
    if (a.platform !== platform || a.status !== "connected") return false;
    // Facebook Login can return either a Page ID or <user ID>:page:<Page ID>.
    const pageId = /^(?:\d+:page:)?(\d+)$/.exec(a.platformUserId)?.[1];
    return pageId === configured;
  });
  if (matches.length > 1 || page.pagination?.hasMore) throw Error("Ambiguous Page");
  return matches[0]?.id;
}

// A short-lived signed selection skips listing both inboxes on every chat open.
// The authenticated route checks the session separately. No customer text in the handle.
function sign(body: string) {
  return createHmac("sha256", process.env.MAJA_ZERNIO_READ_KEY!)
    .update("maja-social-v1/" + body).digest("base64url");
}
function issue(target: Target) {
  const body = Buffer.from(JSON.stringify({ ...target, until: Date.now() + 15 * 60_000 })).toString("base64url");
  return body + "." + sign(body);
}
async function resolve(ref: string, handle: string, lookup = account): Promise<Target | null> {
  if (!socialEnabled() || skipped.has(ref) || typeof handle !== "string" || handle.length > 800) return null;
  const [body, signature, extra] = handle.split(".");
  if (!body || !signature || extra !== undefined || !equal(sign(body), signature)) return null;
  const t = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  const source = accounts().find(a => a.platform === t.platform);
  if (!source || !safeId(t.id) || !safeId(t.accountId) || !(t.until > Date.now()) ||
      ref !== reference(t) || (await lookup(source)) !== t.accountId) return null;
  return t;
}

const messageKey = (m: Message) => hash(m.id || JSON.stringify([m.createdAt, m.message]));
async function threadMessages(target: Target) {
  const page = await read<Message>("conversations/" + target.id + "/messages?limit=40&sort=sent-desc");
  const messages = page.data.filter(m =>
    m.accountId === target.accountId && m.platform === target.platform &&
    m.conversationId === target.id && !m.isDeleted && m.deliveryStatus !== "deleted" &&
    ["incoming", "outgoing"].includes(m.direction)
  );
  return {messages, more:!!page.pagination?.hasMore};
}

// Resolve the signed thread again for each photo, including deletion, account,
// platform and message ownership checks. The browser never supplies a URL.
export async function socialPhoto(ref:string,handle:string,key:string,slot:string) {
  if (!/^[0-9a-f]{32}$/.test(key) || !/^\d{1,3}$/.test(slot)) return null;
  const target=await resolve(ref, handle);
  if (!target) return null;
  const {messages}=await threadMessages(target);
  const m=messages.find(item=>messageKey(item)===key);
  const file=m?.attachments?.[Number(slot)];
  if (!m || !file || !isPhoto(file)) return null;
  const source=file.url || file.payload?.url;
  const { chatImage } = await import("./chat-image");
  const photo=await chatImage(source).catch(()=>null);
  if(photo || !safeId(m.id)) return photo;
  // Reissue an expired Meta link through the same account's read-only API.
  const res=await fetch(base+"conversations/"+target.id+"/messages/"+m.id+"/attachments/"+Number(slot),{
    method:"GET",headers:{Authorization:"Bearer "+process.env.MAJA_ZERNIO_READ_KEY},
    cache:"no-store", redirect:"error",signal:AbortSignal.timeout(5500)
  });
  if(!res.ok)return null;
  const fresh=await res.json();
  return chatImage(fresh.url);
}

async function history(target: Target) {
  const page = await threadMessages(target);
  const messages = page.messages.map(m => ({
    out: m.direction === "outgoing", text: m.message || "", at: stamp(m.createdAt),
    viaApi: m.sentVia === "api",
    viaWorkflow: m.sentVia === "workflow",
    // An Instagram FAQ can arrive as a platform echo without a sender tag.
    // Only flag the exact approved text. Triage also requires a matching tap.
    instagramFaqCandidate: target.platform === "instagram" && m.direction === "outgoing" &&
      m.sentVia !== "api" && m.sentVia !== "workflow" && prompts.some(p => replies.ka[p.topic] === m.message),
    failed:m.direction === "outgoing" && m.deliveryStatus === "failed",
    attachment: !!m.attachments?.length, key: messageKey(m),
    photos: m.attachments?.flatMap((file,i) => isPhoto(file) ? [i] : []) ?? [],
    otherAttachment: !!m.attachments?.some(file=>!isPhoto(file)),
  })).reverse();
  const lastIn = messages.reduce((n, m) => m.out ? n : Math.max(n, m.at), 0);
  const age = Date.now() - lastIn;
  const mode = !sendingEnabled() ? "disabled" : age < 0 || age >= 168 * hour ? "closed"
    : age >= 24 * hour ? "support" : "standard";
  return {
    messages, more: page.more, mode,
    revision: hash(JSON.stringify([reference(target), messages.at(-1), lastIn])),
  };
}
export const draftsEnabled = () => sendingEnabled() && onNetlify() && !!process.env.MAJA_OPENAI_API_KEY;
export const faqEnabled = () => sendingEnabled() && onNetlify() &&
  !!process.env.MAJA_ZERNIO_HOOK_SECRET && process.env.MAJA_FAQ === "on";
export type SocialHistory = Awaited<ReturnType<typeof history>>;
export async function socialThread(ref: string, handle: string) {
  const target = await resolve(ref, handle);
  return target ? history(target) : null;
}

// One authenticated request, one fresh Page check for all Messenger rows.
// Verify each signed selection independently and never return raw messages here.
export async function socialSummaries(raw: string) {
  if (raw.length > 4000) return null;
  let items: unknown;
  try {
    items = JSON.parse(raw);
  } catch {
    return null;
  }
  const validRef = (id: unknown) => typeof id === "string" && /^[a-f0-9]{32}$/.test(id);
  if (!Array.isArray(items) || !items.length || items.length > 4 ||
      !items.every(t => validRef(t?.ref) && typeof t.handle === "string" &&
        (t.after === undefined || validRef(t.after))) ||
      new Set(items.map(t => t.ref)).size !== items.length) return null;

  let page: ReturnType<typeof account> | undefined;
  const lookup = (source: Source) => source.platform === "facebook"
    ? (page ??= account(source)) : account(source);
  return Promise.all(items.map(async ({ ref, handle, after }) => {
    try {
      const target = await resolve(ref, handle, lookup);
      if (target) return { ref, summary: summarize((await history(target)).messages, after) };
    } catch {
      // An unavailable conversation must not hide the other results.
    }
    return { ref, summary: null };
  }));
}

export async function socialInbox(focus: string | null) {
  if (!socialEnabled()) throw Error("Unavailable");
  const marks = reviews().catch(() => null);
  const sources = await Promise.all(accounts().map(async source => {
    const { channel, platform } = source;
    try {
      const accountId = await account(source);
      if (!accountId) return { channel, state: "unlinked", threads: [] };
      const page = await read<Conversation>("conversations?" + new URLSearchParams({
        accountId, platform, folder: "inbox", limit: "30", sort: "last-message-desc",
      }));
      if (page.meta?.accountsFailed || page.meta?.accountsQueried === 0) throw Error("Unavailable");
      const threads = page.data.flatMap(t => {
        if (t.accountId !== accountId || t.platform !== platform || !safeId(t.id)) return [];
        const target = { accountId, platform, id: t.id };
        const ref = reference(target);
        if (skipped.has(ref)) return [];
        const username = t.participantUsername?.trim().replace(/^@/, "") ?? "";
        return [{
          target, ref, handle: issue(target), channel,
          username: /^[a-zA-Z0-9._-]{1,64}$/.test(username) ? username : undefined,
          name: t.participantName || channel, preview: t.lastMessage?.slice(0, 180) || "",
          at: stamp(t.updatedTime),
        }];
      });
      return { channel, state: page.pagination?.hasMore ? "recent" : "ok", threads };
    } catch {
      return { channel, state: "error", threads: [] };
    }
  }));
  const queue = await marks;
  const rows = sources.flatMap(s => s.threads).sort((a, b) => b.at - a.at);
  const selected = rows.find(t => t.ref === focus);
  return {
    channels: sources.map(({ channel, state }) => ({ channel, state })),
    reviewError: queue === null,
    rows: rows.map(({ ref, handle, channel, name, username, preview, at }) => ({
      ref, handle, channel, name, username, preview, at, review:queue?.[ref],
    })),
    history: selected ? await history(selected.target).catch(() => null) : null,
    checked: Date.now(), manual: sendingEnabled(), gpt: draftsEnabled(), faq: faqEnabled(),
  };
}
export type SocialData = Awaited<ReturnType<typeof socialInbox>>;

// One explicit operator action, one fixed existing thread. Never send on a timer or GET.
export async function replySocial(input: unknown) {
  const fail = (status: number, error: string) => ({ status, body: { error } });
  if (!sendingEnabled()) return fail(403, "Manual replies are disabled.");
  if (!input || typeof input !== "object") return fail(400, "Invalid reply.");
  const { ref, handle, revision, text, requestId, support } = input as Record<string, unknown>;
  if (typeof ref !== "string" || typeof handle !== "string" ||
      typeof revision !== "string" || typeof text !== "string" || !text.trim() ||
      text.trim().length > 1000 || typeof requestId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId))
    return fail(400, "Check your reply and refresh the conversation.");
  let target, latest;
  try {
    target = await resolve(ref, handle);
    if (!target) return fail(409, "Refresh this conversation before sending.");
    latest = await history(target);
  } catch {
    return fail(503, "Could not check this chat. No reply sent.");
  }
  if (latest.revision !== revision)
    return fail(409, "New activity. Read the latest messages before sending.");
  if (latest.mode === "closed" || latest.mode === "disabled")
    return fail(403, "The reply window has closed. Check Business Suite.");
  if (latest.mode === "support" && support !== true)
    return fail(403, "Only a manual response to an unresolved inquiry is available.");
  return deliver(target, text.trim(), "maja-" + ref + "-" + requestId, latest.mode === "support");
}

// Signed webhooks still need a configured channel, exact account and live message.
export async function verifiedTarget(platform: string, accountId: string, id: string) {
  const source = accounts().find(a => a.platform === platform);
  if (!source || !safeId(id) || !safeId(accountId) || (await account(source)) !== accountId) return null;
  const target = { platform: source.platform, accountId, id };
  if (skipped.has(reference(target))) return null;
  return { target, chat: await history(target) };
}
export function sendFaq(target: Target, text: string, eventKey: string) {
  if (!faqEnabled()) throw Error("Disabled");
  return deliver(target, text, "maja-faq-" + eventKey, false, text === replies.ka.greeting);
}

async function deliver(target: Target, text: string, idempotencyKey: string, support: boolean, offerPrompts = false) {
  const fail = (status: number, error: string) => ({ status, body: { error } });
  const unknown = () => fail(502, "Send unconfirmed. Check the chat in Business Suite before retrying.");
  try {
    const response = await fetch(base + "messages", {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: "Bearer " + process.env.MAJA_ZERNIO_REPLY_KEY,
        "Content-Type": "application/json", "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        conversationId: target.id, message: text.trim(),
        ...(offerPrompts ? { quickReplies: prompts.map(({ title, payload }) => ({ title, payload })) } : {}),
        ...(support ? { messagingType: "MESSAGE_TAG", messageTag: "HUMAN_AGENT" } : {}),
      }),
    });
    if (!response.ok) {
      if (response.status === 429) return fail(429, "Too many requests. Wait before trying again.");
      if (response.status === 409 || response.status >= 500) return unknown();
      return fail(422, "Reply declined. Check the messaging window and permissions in Business Suite.");
    }
    const sent = await response.json();
    if (sent.conversationId !== target.id || sent.partialFailure) return unknown();
    const id = sent.messageId || sent.messageIds?.[0];
    return { status: 200, body: { accepted: true, key: id ? hash(id) : null } };
  } catch {
    return unknown();
  }
}
