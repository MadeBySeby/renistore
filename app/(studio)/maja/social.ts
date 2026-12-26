import { createHash } from "node:crypto";

const accounts = () => [
  { channel: "Instagram", platform: "instagram", configured: process.env.MAJA_ZERNIO_IG },
  { channel: "Messenger", platform: "facebook", configured: process.env.MAJA_FB_PAGE },
] as const;

export function socialEnabled() {
  return !!process.env.MAJA_ZERNIO_READ_KEY && accounts().some(a => a.configured);
}

type Page = {
  id: string;
  platformUserId: string;
  platform: string;
  status: string;
};

// The read key belongs only to Maja. Never choose a Page by display name.
async function resolvePage(pageId: string) {
  if (!/^\d+$/.test(pageId)) throw Error("Invalid Page");
  const page = await read<Page>("accounts?platform=facebook&limit=100");
  const matches = page.data.filter(a => a.platform === "facebook" &&
    a.platformUserId === pageId && a.status === "connected");
  if (matches.length > 1 || page.pagination?.hasMore) throw Error("Ambiguous Page");
  return matches[0]?.id;
}

type Conversation = {
  accountId: string;
  platform: string;
  id: string | null;
  participantName: string | null;
  lastMessage: string | null;
  updatedTime: string;
};
type Message = Pick<Conversation, "accountId" | "platform"> & {
  conversationId: string;
  direction: "incoming" | "outgoing";
  message: string | null;
  createdAt?: string;
  attachments?: { type: string }[];
  isDeleted?: boolean;
  deliveryStatus?: string;
};
type List<T> = {
  data: T[];
  meta?: { accountsFailed: number; accountsQueried: number };
  pagination?: { hasMore: boolean };
};
async function read<T>(path: string) {
  const response = await fetch("https://api.zernio.com/v2/" + path, {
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

// This path never ingests tickets, sends replies or marks stored conversations read.
export async function socialInbox(focus: string | null) {
  if (!socialEnabled()) throw Error("Unavailable");
  const sources = await Promise.all(accounts().map(async ({ configured, platform, channel }) => {
    try {
      const accountId = platform === "facebook" && configured ? await resolvePage(configured) : configured;
      if (!accountId) return { channel, state: "unlinked", threads: [] };
      const belongs = (r: Message | Conversation) =>
        r.accountId === accountId && r.platform === platform;
      const page = await read<Conversation>("conversations?" + new URLSearchParams({
        accountId, platform, folder: "inbox", limit: "30", sort: "last-message-desc",
      }));
      if (page.meta?.accountsFailed || page.meta?.accountsQueried === 0) throw Error("Unavailable");
      const threads = page.data.filter(belongs).flatMap(t => {
        if (!t.id || !/^[\w-]{1,128}$/.test(t.id)) return [];
        const ref = createHash("sha256").update(accountId + "/" + t.id).digest("hex").slice(0, 32);
        return [{
          id: t.id, belongs, ref, channel, name: t.participantName || channel,
          preview: t.lastMessage?.slice(0, 180) || "", at: stamp(t.updatedTime),
        }];
      });
      return { channel, state: page.pagination?.hasMore ? "recent" : "ok", threads };
    } catch {
      return { channel, state: "error", threads: [] };
    }
  }));
  const rows = sources.flatMap(s => s.threads).sort((a, b) => b.at - a.at);
  // Resolve the requested thread from the approved accounts' current list only.
  const selected = rows.find(t => t.ref === focus);
  let history = null;
  if (selected) {
    try {
      const page = await read<Message>("conversations/" + selected.id + "/messages?limit=40&sort=sent-desc");
      const messages = page.data.filter(m =>
        selected.belongs(m) && m.conversationId === selected.id && !m.isDeleted &&
        m.deliveryStatus !== "deleted" && ["incoming", "outgoing"].includes(m.direction)
      ).map(m => ({
        out: m.direction === "outgoing", text: m.message || "", at: stamp(m.createdAt),
        attachment: !!m.attachments?.length,
      })).reverse();
      history = { messages, more: !!page.pagination?.hasMore };
    } catch {
      // Keep the list and surface the unavailable history separately.
    }
  }
  return {
    channels: sources.map(({ channel, state }) => ({ channel, state })),
    rows: rows.map(({ ref, channel, name, preview, at }) => ({ ref, channel, name, preview, at })),
    history, checked: Date.now(),
  };
}
export type SocialData = Awaited<ReturnType<typeof socialInbox>>;
