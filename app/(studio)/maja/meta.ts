import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Channel, Input } from "./flow";
export function equal(a: string, b: string) {
  return (
    !!a &&
    !!b &&
    timingSafeEqual(
      createHash("sha256").update(a).digest(),
      createHash("sha256").update(b).digest(),
    )
  );
}
export function signed(body: string, signature: string, secret: string) {
  return (
    !!secret &&
    equal(
      signature,
      "sha256=" + createHmac("sha256", secret).update(body).digest("hex"),
    )
  );
}
type Event = {
  timestamp: number;
  sender?: { id: string };
  recipient?: { id: string };
  referral?: { ad_id?: string };
  message?: {
    mid: string;
    text?: string;
    is_echo?: boolean;
    is_self?: boolean;
    is_deleted?: boolean;
    is_unsupported?: boolean;
    referral?: { ad_id: string };
    attachments?: { type: string; payload?: { url?: string } }[];
  };
};
type Envelope = {
  object: string;
  entry?: { id: string; messaging?: Event[] }[];
};
export type Incoming = {
  id: string;
  channel: Channel;
  peer: string;
  input: Input;
};
export function parse(body: Envelope, account: string): Incoming[] {
  if (!account || !["page", "instagram"].includes(body.object)) return [];
  const channel = body.object === "page" ? "Messenger" : "Instagram";
  const jobs: Incoming[] = [];
  for (const entry of body.entry ?? []) {
    if (entry.id !== account) continue;
    for (const e of entry.messaging ?? []) {
      const peer = e.sender?.id,
        m = e.message;
      if (
        !peer ||
        !/^\d+$/.test(peer) ||
        peer === account ||
        e.recipient?.id !== account ||
        !m?.mid ||
        m.is_echo ||
        m.is_self ||
        m.is_deleted
      )
        continue;
      const id = createHash("sha256")
        .update([channel, account, peer].join("/"))
        .digest("hex");
      const media = m.attachments ?? [];
      const image = media.find((a) => a.type === "image")?.payload?.url;
      const other = !!(
        m.is_unsupported ||
        media.length > 1 ||
        (media.length && !image)
      );
      if (!image && !m.text && !other) continue;
      jobs.push({
        channel,
        id,
        peer,
        input: {
          mid: m.mid,
          at: Number(e.timestamp) || 0,
          text: (m.text ?? "").slice(0, 3000),
          image,
          ad: e.referral?.ad_id || m.referral?.ad_id,
          other,
        },
      });
    }
  }
  return jobs.sort((a, b) => a.input.at - b.input.at);
}
export function mediaAllowed(raw: string) {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /(^|\.)(fbcdn\.net|cdninstagram\.com|fbsbx\.com|facebook\.com|instagram\.com)$/.test(
        u.hostname,
      )
    );
  } catch {
    return false;
  }
}
export function sendSpec(
  ig: boolean,
  account: string,
  peer: string,
  text: string,
  image?: string,
  linkedPage?: string,
) {
  const message = image
    ? { attachment: { type: "image", payload: { url: image } } }
    : { text };
  return {
    // Instagram via Messenger uses the linked Page token and the Facebook Graph host.
    host: ig && !linkedPage ? "graph.instagram.com" : "graph.facebook.com",
    path: (ig && linkedPage ? linkedPage : account) + "/messages",
    payload: {
      recipient: { id: peer },
      message,
      ...(ig ? {} : { messaging_type: "RESPONSE" }),
    },
  };
}
