import { georgian } from "./georgian";
import * as blobs from "./storage";
import { createHash, randomUUID } from "node:crypto";
import {
  act,
  create,
  copyTranscript,
  type ManualInput,
  linkInstagram,
  type InstagramLink,
  inbound,
  record,
  validOffer,
  type Action,
  type Offer,
  type Ticket,
  type Outcome,
  type Input,
} from "./flow";
import { mediaAllowed, sendSpec, type Incoming } from "./meta";

export type Row = {
  id: string;
  revision: number;
  peer: string;
  data: Ticket;
  notice: string | null;
  sending: boolean;
  updated: string;
};
export const ready = () =>
  blobs.onNetlify()
    ? blobs.configured()
    : !!(process.env.MAJA_DB_URL && process.env.MAJA_DB_KEY);
const env = process.env;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const allowedId = /^[a-f0-9]{64}$/;
const timeout = () => AbortSignal.timeout(5500);
export class Conflict extends Error {}
async function db(path: string, method = "GET", data?: unknown) {
  if (!ready()) throw new Error("No database");
  const key = env.MAJA_DB_KEY!;
  const r = await fetch(env.MAJA_DB_URL + "/rest/v1/maja_" + path, {
    method,
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
    signal: timeout(),
    redirect: "error",
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      Prefer:
        method === "POST"
          ? "return=representation,resolution=ignore-duplicates"
          : "return=representation",
    },
  });
  if (!r.ok) throw new Error("Storage unavailable");
  return r.json();
}
export async function load(id: string): Promise<Row | undefined> {
  if (!allowedId.test(id)) throw new Error("Invalid id");
  if (blobs.onNetlify())
    return (await blobs.allRows()).find((r) => r.id === id);
  return (await db("threads?id=eq." + id))[0];
}
async function persist(r: Row) {
  if (blobs.onNetlify()) {
    if (!(await blobs.saveRow(r))) throw new Conflict();
    r.revision++;
    return;
  }
  const v = r.revision;
  const rows = await db(
    "threads" + (v ? "?id=eq." + r.id + "&revision=eq." + v : ""),
    v ? "PATCH" : "POST",
    { ...r, revision: v + 1, updated: new Date().toISOString() },
  );
  if (!rows.length)
    throw new Conflict("Inbox changed. Refresh before retrying.");
  r.revision++;
}
function newRow(id: string, peer: string, data: Ticket): Row {
  return {
    id,
    peer,
    data,
    revision: 0,
    notice: null,
    sending: false,
    updated: "",
  };
}
export function view(row: Row) {
  return {
    ticket: row.data,
    rev: row.revision,
    alert: !!row.notice,
    sending: row.sending,
  };
}
export async function list(focus?: string | null) {
  const rows: Row[] = blobs.onNetlify()
    ? (await blobs.allRows()).slice(0, 100)
    : await db("threads?order=updated.desc&limit=100");
  if (focus && allowedId.test(focus) && !rows.some((r) => r.id === focus)) {
    const extra = await load(focus);
    if (extra) rows.push(extra);
  }
  return rows.map(view);
}
function safeImage(bytes: Buffer) {
  return (
    bytes.length <= 2200000 &&
    (bytes.subarray(0, 3).toString("hex") === "ffd8ff" ||
      bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ||
      (bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP"))
  );
}
async function photo(id: string, bytes: Buffer) {
  if (!safeImage(bytes)) throw new Error("Invalid photo");
  if (blobs.onNetlify()) await blobs.putImage(id, bytes.toString("base64"));
  else await db("photos", "POST", { id, content: bytes.toString("base64") });
  return "/maja/api?photo=" + id;
}
export async function getPhoto(id: string) {
  if (!allowedId.test(id)) return null;
  const row = blobs.onNetlify()
    ? await blobs.readImage(id)
    : (await db("photos?id=eq." + id))[0];
  if (!row) return null;
  const bytes = Buffer.from(row.content, "base64");
  const type =
    bytes[0] === 255
      ? "image/jpeg"
      : bytes[0] === 137
        ? "image/png"
        : "image/webp";
  return { bytes, type };
}
async function importPhoto(url: string, id: string) {
  if (!mediaAllowed(url)) throw new Error("Check photo in original inbox");
  const res = await fetch(url, {
    redirect: "error",
    signal: timeout(),
    cache: "no-store",
  });
  if (
    !res.ok ||
    !res.body ||
    Number(res.headers.get("content-length")) > 2200000
  )
    throw new Error("Photo unavailable");
  const reader = res.body.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2200000) {
      await reader.cancel();
      throw new Error("Image too large");
    }
    chunks.push(value);
  }
  return photo(id, Buffer.concat(chunks));
}
const linkedInstagram = () => env.MAJA_IG_LOGIN === "facebook";
export function settings() {
  const testOnly = env.MAJA_META_TEST_ONLY === "on";
  const facebook = !!(env.MAJA_FB_PAGE && env.MAJA_FB_TOKEN && env.MAJA_FB_SECRET);
  return {
    testOnly,
    auto: !testOnly && env.MAJA_AUTO_REPLY === "on" && env.MAJA_FAQ !== "on",
    send: !testOnly && env.MAJA_SEND === "on",
    email:
      env.MAJA_ALERT_FORM === "on" ||
      !!(env.MAJA_RESEND_KEY && env.MAJA_FROM && env.MAJA_NOTIFY),
    facebook,
    nativeInstagram: env.MAJA_IG_NATIVE === "on",
    suiteUrl: env.MAJA_FB_PAGE && /^\d+$/.test(env.MAJA_FB_PAGE)
      ? "https://business.facebook.com/latest/inbox/all?asset_id=" + env.MAJA_FB_PAGE
      : "",
    igSync: !testOnly && linkedInstagram() && facebook && !!env.MAJA_IG_ACCOUNT,
    instagram: !!env.MAJA_IG_ACCOUNT && (linkedInstagram()
      ? facebook
      : !!(env.MAJA_IG_TOKEN && env.MAJA_IG_SECRET)),
  };
}
function catalog(id?: string) {
  if (!id || !/^\d+$/.test(id)) return;
  const o = JSON.parse(env.MAJA_AD_OFFERS || "{}")[id] as Offer;
  if (validOffer(o)) return o;
}
async function notify(r: Row) {
  if (!r.notice || !settings().email) return;
  const [kind, uid] = r.notice.split("/");
  const subject =
    kind === "order"
      ? "Confirmed order"
      : kind === "photo"
        ? "Watch photo to check"
        : "Review a conversation";
  await sendNotice(subject, uid, r.id, r.data.channel);
  r.notice = null;
}

export async function sendNotice(category:string, uid:string, fragment:string, channel:string) {
  // Shared team alerts are bilingual, independent of each operator's browser.
  const subject = georgian[category] ? georgian[category] + " · " + category : category;
  if (!settings().email) throw Error("Email not configured");
  const url = "https://madebyseby.com/maja#" + fragment;
  if (env.MAJA_ALERT_FORM === "on") {
    const result = await fetch("https://madebyseby.com/maja-activity.html", {
      method: "POST",
      signal: timeout(),
      redirect: "manual",
      body: new URLSearchParams({
        "form-name": "maja-team-alerts",
        event: subject,
        inbox: url,
      }),
    });
    if (![200, 303].includes(result.status))
      throw new Error("Alert not accepted");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: timeout(),
    redirect: "error",
    headers: {
      Authorization: "Bearer " + env.MAJA_RESEND_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": "maja/" + uid,
    },
    body: JSON.stringify({
      from: env.MAJA_FROM,
      to: env.MAJA_NOTIFY!.split(",").map((s) => s.trim()),
      subject: "Maja · " + subject,
      text:
        subject +
        " · " +
        channel + "\n" + url,
    }),
  });
  if (!res.ok) throw new Error("Delivery failed");
}
async function graph(r: Row, o: Outcome) {
  const ig = r.data.channel === "Instagram";
  const account = ig ? env.MAJA_IG_ACCOUNT : env.MAJA_FB_PAGE;
  const viaPage = ig && linkedInstagram();
  const token = ig && !viaPage ? env.MAJA_IG_TOKEN : env.MAJA_FB_TOKEN;
  const version = env.MAJA_GRAPH_VERSION;
  if (
    !account ||
    (viaPage && !env.MAJA_FB_PAGE) ||
    !token ||
    !version ||
    !/^v\d+\.\d+$/.test(version) ||
    r.id !== sha([r.data.channel, account, r.peer].join("/")) ||
    Date.now() - r.data.lastInbound >= 86400000
  )
    throw new Error("Check permissions or reply window");
  const { host, path, payload } = sendSpec(
    ig,
    account,
    r.peer,
    o.reply!,
    o.image,
    viaPage ? env.MAJA_FB_PAGE : undefined,
  );
  const res = await fetch("https://" + host + "/" + version + "/" + path, {
    method: "POST",
    redirect: "error",
    signal: timeout(),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok || !(await res.json()).message_id)
    throw new Error("Check original inbox");
}
// Commit the event first. Webhook retries and concurrent admins must never repeat a send.
async function finish(r: Row, o: Outcome, automatic: boolean) {
  const t = r.data,
    now = Date.now();
  const deliver =
    !!o.reply &&
    !t.manual &&
    settings().send &&
    (!automatic || settings().auto) &&
    now - t.lastInbound < 86400000;
  if (o.reply) {
    record(t, o, now, false);
    if (!deliver && !t.manual) {
      t.stage = t.stage === "check" ? "check" : "reply";
      t.reason = "Draft only · check the original inbox";
      o.alert ??= "review";
    }
  }
  if (
    (o.alert === "order" || o.alert === "photo") &&
    (o.alert === "order" || !r.notice)
  )
    r.notice = o.alert + "/" + randomUUID();
  t.messages = t.messages.slice(-70);
  r.sending = deliver;
  await persist(r);
  if (!deliver && !r.notice) return view(r);
  if (deliver) {
    try {
      await graph(r, o);
      t.messages.at(-1)!.draft = false;
      if (t.stage === "confirm") t.confirmAfter = Date.now();
    } catch {
      if (t.stage !== "check") t.stage = "reply";
      t.reason = "Send unverified · check original chat";
      // Send failures stay visible in the inbox. Email only photo checks and confirmed orders.
    }
    r.sending = false;
  }
  const before = r.notice;
  try {
    await notify(r);
  } catch {
    /* operator can retry from the inbox */
  }
  if (deliver || before !== r.notice) {
    try {
      await persist(r);
    } catch (e) {
      if (!(e instanceof Conflict)) throw e;
    }
  }
  return view(r);
}
export async function receive(
  job: Incoming,
  sync?: { recover: true; fresh: boolean; username?: string },
) {
  const { id, channel, peer } = job,
    i = { ...job.input };
  const r =
    (await load(id)) ??
    newRow(
      id,
      peer,
      create(id, channel, channel + " · " + peer.slice(-5), false),
    );
  const t = r.data;
  if (t.events.includes(i.mid)) return false;
  // Graph reads round timestamps to seconds. Webhooks may arrive later with a different ID.
  if (channel === "Instagram" && t.messages.some(m => m.side === "in" &&
      (sync || m.recovered) && Math.floor(m.at / 1000) === Math.floor(i.at / 1000) &&
      m.text === i.text && !!m.image === !!i.image && (!!m.recovered !== !!sync))) return false;
  if (sync && sync.username && /^[A-Za-z0-9._]{1,30}$/.test(sync.username))
    t.name = "@" + sync.username;
  const historic = sync && i.at < t.lastInbound;
  if (historic && t.messages.length >= 70 && i.at < t.messages[0].at) return false;
  if (r.sending) throw new Conflict();
  if (i.image) {
    try {
      i.image = await importPhoto(i.image, sha(id + "/" + i.mid));
    } catch {
      i.image = undefined;
      i.other = true;
    }
  }
  if (i.other) i.image = undefined;
  if (historic) {
    t.events = [...t.events.slice(-399), i.mid];
    t.messages = [...t.messages, { side: "in" as const, at: i.at,
      text: i.text || (i.image ? "" : "Check attachment on Instagram"),
      image: i.image, recovered: true }].sort((a, b) => a.at - b.at).slice(-70);
    await persist(r);
    return true;
  }
  // History cannot create an order or repeat a reply to a customer.
  const replay = sync && (!sync.fresh || i.at <= t.lastInbound ||
    t.messages.some(m => m.side === "out" && m.at >= i.at));
  if (sync) delete t.confirmAfter;
  const first = !t.messages.length;
  const last = t.lastInbound;
  const o = inbound(t, i, Date.now(), catalog(i.ad));
  if (sync) t.messages.at(-1)!.recovered = true;
  if (replay) {
    if (t.stage !== "check") {
      t.stage = "reply";
      t.reason = "Recovered from Instagram · check the chat before replying";
    }
    delete t.confirmAfter;
    await finish(r, o.alert === "photo" ? { alert: "photo" } : {}, true);
    return true;
  }
  if (channel === "Instagram" && settings().nativeInstagram && o.reply) {
    // Business Suite already covers greetings and this exact phrase following inactivity.
    const greeting = first && o.reply.includes("რომელი საათი გაინტერესებთ?");
    const phrase = i.text.trim().toLowerCase().replace(/[?!.\s]+$/, "");
    const faq = ["რა ღირს საათი", "რა ვადაში ჩამოვა საათი", "როგორ შევუკვეთო"].includes(phrase);
    const delivery = i.at - last >= 15 * 60000 &&
      ["როდის ჩამოვა", "რამდენხანში ჩამოვა", "რამდენ ხანში ჩამოვა", "რამდენ დღეში ჩამოვა", "rodis chamova"]
        .some(keyword => phrase.includes(keyword));
    if (greeting || (first && faq) || delivery) {
      delete o.reply;
      t.stage = "reply";
      t.reason = "Check the Instagram auto-reply in Business Suite";
    }
  }
  await finish(r, o, true);
  return true;
}
export async function operate(body: {
  id?: string;
  rev?: number;
  name?: string;
  action:
    | Action
    | ManualInput
    | InstagramLink
    | { kind: "retry" | "unlock" };
}) {
  const { id, rev, action: a } = body;
  let r = id ? await load(id) : undefined;
  if (id && (!r || rev !== r.revision)) throw new Conflict();
  if (!r) {
    if (a.kind !== "add" || !body.name?.trim()) throw new Error("Missing name");
    if (a.channel && a.channel !== "Marketplace" && a.channel !== "Instagram")
      throw new Error("Unsupported channel");
    const key = sha(randomUUID());
    r = newRow(
      key,
      "",
      create(key, a.channel || "Marketplace", body.name.trim().slice(0, 65)),
    );
  }
  if (r.sending) {
    if (a.kind !== "unlock" || Date.now() - Date.parse(r.updated) < 60000)
      throw new Conflict();
    r.sending = false;
    r.data.stage = "reply";
    r.data.reason = "Check the last reply in Meta before retrying";
    await persist(r);
    return view(r);
  }
  if (a.kind === "linkInstagram") {
    linkInstagram(r.data, a.url);
    await persist(r);
    return view(r);
  }
  if (a.kind === "retry") {
    await notify(r);
    await persist(r);
    return view(r);
  }
  if (a.kind === "add") {
    if (!r.data.manual || (!a.photo && !a.text.trim()))
      throw new Error("Manual entry only");
    if (a.transcript) {
      if (id || a.photo) throw new Error("Copy history into a new chat only");
      copyTranscript(r.data, a.text, Date.now());
      await persist(r);
      return view(r);
    }
    const i: Input = {
      mid: randomUUID(),
      text: a.text.trim().slice(0, 3000),
      at: Date.now(),
    };
    if (a.photo)
      i.image = await photo(
        sha(i.mid),
        Buffer.from(a.photo.split(",")[1], "base64"),
      );
    return finish(r, inbound(r.data, i, i.at), true);
  }
  const outcome = act(r.data, a as Action, Date.now());
  if (a.kind === "approve" && r.data.offer?.box) {
    const photo = JSON.parse(env.MAJA_BOX_PHOTOS || "{}")[r.data.offer.variant];
    if (typeof photo === "string" && /^https:\/\/[^ ]+$/.test(photo))
      r.data.offer.boxUrl = photo;
  }
  return finish(r, outcome, false);
}
