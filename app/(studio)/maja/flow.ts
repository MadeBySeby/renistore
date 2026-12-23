export type Channel = "Instagram" | "Messenger" | "Marketplace";
export type Offer = {
  variant: string;
  price: number;
  box: boolean;
  boxUrl?: string;
};
export type Line = {
  side: "in" | "out";
  text: string;
  at: number;
  image?: string;
  draft?: boolean;
  recovered?: boolean;
  copied?: boolean;
};
export type Source = {
  link: string;
  reviews: boolean;
  identity: boolean;
  packaging: boolean;
};
export type Sale = {
  id: string;
  at: number;
  offer: Offer;
  source?: Source;
  state: "confirmed" | "processing" | "closed" | "cancelled";
};
export type Ticket = {
  id: string;
  channel: Channel;
  name: string;
  manual: boolean;
  instagramThreadId?: string;
  ad?: string;
  events: string[];
  messages: Line[];
  updated: number;
  lastInbound: number;
  stage: "check" | "reply" | "waiting" | "confirm" | "ordered" | "done";
  photo?: string;
  offer?: Offer;
  source?: Source;
  sales: Sale[];
  reason: string;
  confirmAfter?: number;
  quotedAt?: number;
};
export type Input = {
  mid: string;
  text: string;
  at: number;
  image?: string;
  ad?: string;
  other?: boolean;
};
export type Outcome = {
  reply?: string;
  image?: string;
  alert?: "photo" | "order" | "review";
};
export type InstagramLink = { kind: "linkInstagram"; url: string };

// This is an operator shortcut only. A Direct URL is not a Graph recipient.
export function linkInstagram(t: Ticket, url: string) {
  if (t.channel !== "Instagram" || !t.manual || typeof url !== "string")
    throw new Error("Select a manual Instagram chat.");
  if (!url.trim()) {
    delete t.instagramThreadId;
    return;
  }
  const match = /^https:\/\/(?:www\.)?instagram\.com\/direct\/t\/(\d{1,40})\/?(?:[?#].*)?$/i.exec(url.trim());
  if (!match) throw new Error("Paste the Instagram Direct conversation URL.");
  t.instagramThreadId = match[1];
}

export type ManualInput = {
  kind: "add";
  text: string;
  photo?: string;
  channel?: "Instagram" | "Marketplace";
  transcript?: boolean;
};

// Copied history is evidence for an operator, never a new sale or a live messaging identity.
export function copyTranscript(t: Ticket, text: string, now: number) {
  if (!t.manual || t.messages.length || t.channel !== "Instagram" || text.length > 30000)
    throw new Error("A transcript needs a new manual Instagram chat.");
  const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!lines.length || lines.length > 70 || lines.some(s => s.length > 3000))
    throw new Error("Use up to 70 messages of 3,000 characters each.");
  t.messages = lines.map(line => {
    const reply = /^Maja:\s*/i;
    const side = reply.test(line) ? "out" : "in";
    const message = line.replace(reply, "").trim();
    if (!message) throw new Error("Empty message.");
    return { side, text: message, at: now, copied: true };
  });
  if (!t.messages.some(m => m.side === "in")) throw new Error("Include a customer message.");
  t.updated = now;
  t.stage = t.messages.at(-1)?.side === "out" ? "waiting" : "reply";
  t.reason = "Manual copy · check Business Suite for new messages";
}
export type Action =
  | { kind: "approve"; offer: Offer; source: Source }
  | { kind: "reply"; text: string }
  | { kind: "decline" }
  | { kind: "ask" }
  | { kind: "copySent" }
  | { kind: "sale"; sale: string; state: Sale["state"] }
  | { kind: "resolve" };
export const duration = "სავარაუდო ჩამოსვლის ვადაა 10–12 დღე.";
export const quote = (o: Offer) =>
  o.variant +
  " — " +
  o.price +
  " ₾." +
  (o.box ? " ყუთი მოჰყვება." : " ყუთი არ მოჰყვება.");
export const promptText = (o: Offer) =>
  quote(o) + " " + duration + " ერთი ცალის შესაკვეთად მოგვწერე „ვადასტურებ“.";
export const available = (t: Ticket, now = Date.now()) =>
  t.offer && t.quotedAt && now - t.quotedAt < 24 * 3600000
    ? t.offer
    : undefined;
export function create(
  id: string,
  channel: Channel,
  name: string,
  manual = true,
): Ticket {
  return {
    id,
    channel,
    name,
    manual,
    events: [],
    messages: [],
    updated: 0,
    lastInbound: 0,
    stage: "reply",
    reason: "New conversation",
    sales: [],
  };
}
export function safeProductLink(link: string) {
  try {
    const u = new URL(link);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /(^|\.)(yangkeduo\.com|pinduoduo\.com)$/.test(u.hostname) &&
      (u.pathname !== "/" || u.search.length > 1)
    );
  } catch {
    return false;
  }
}
export function validOffer(o: Offer) {
  return (
    !!o &&
    typeof o.variant === "string" &&
    o.variant.trim().length >= 4 &&
    o.variant.length <= 100 &&
    Number.isInteger(o.price) &&
    o.price > 0 &&
    o.price <= 99999 &&
    typeof o.box === "boolean" &&
    (!o.boxUrl || /^https:\/\/[^ ]+$/i.test(o.boxUrl))
  );
}
function requireCheck(ok: unknown, error: string): asserts ok {
  if (!ok) throw new Error(error);
}
function ask(t: Ticket, o: Offer, at: number): Outcome {
  t.stage = "confirm";
  t.reason = "Waiting for explicit confirmation";
  t.confirmAfter = at;
  return { reply: promptText(o) };
}
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[!.,\s?]+$/g, "")
    .trim()
    .replace(/\s+/g, " ");
const price =
  /^(?:(?:გამარჯობა|hello|hi) ?)?(?:რა ღირს|რა ფასი აქვს|ფასი|ფასი რა არის|რა ღირს ეს საათი|ra girs|fasi|price|what price is this watch|what is the price of this watch|what(?: is|[’']s) the price|how much(?: is (?:it|this|this watch))?|რა ღირს ეს)$/;
const when =
  /^(?:(?:გამარჯობა|სალამი|gamarjoba)[,!. ]+)?(?:როდის ჩამოვა|როდის ჩამოდის|როდის მოვა|რამდენ ?ხანში ჩამოვა|რამდენ დღეში ჩამოვა|მიწოდების ვადა|rodis chamova|rodis mova|when will it come|when will it arrive|when does it arrive|delivery|how long does it take)$/;
const boxPic =
  /^(?:ყუთის ფოტო|ყუთის სურათი|ყუთის ფოტოს გამომიგზავნი[თ]?|ყუთის ფოტო გამომიგზავნე[თ]?|kutis foto|yutis foto|box photo|send (?:me )?(?:a )?(?:pic|picture|photo) of (?:the )?box)$/;
const order =
  /^(?:მინდა შეკვეთა|შეკვეთა მინდა|მინდა შევუკვეთო|მინდა ამის შეკვეთა|ვუკვეთავ|როგორ შევუკვეთო|შევუკვეთავ|minda shekveta|shekveta minda|i (?:want to|would like to) order(?: it)?|i['’]ll take it|order)$/;
const confirm = /^(?:ვადასტურებ|vadastureb|confirm|i confirm)$/;
export function inbound(
  t: Ticket,
  i: Input,
  now: number,
  mapped?: Offer,
): Outcome {
  requireCheck(!t.events.includes(i.mid), "Duplicate event");
  t.events = [...t.events.slice(-399), i.mid];
  t.messages.push({ side: "in", text: i.text, at: i.at, image: i.image });
  t.updated = now;
  const late =
    i.at < t.lastInbound || i.at > now + 60000 || now - i.at >= 24 * 3600000;
  t.lastInbound = Math.max(t.lastInbound, Math.min(now, i.at));
  const pending = t.confirmAfter;
  const hadCheck = t.stage === "check";
  delete t.confirmAfter;
  const review = (why: string): Outcome => {
    t.stage = "reply";
    t.reason = why;
    return { alert: "review" };
  };
  const waiting = (reply: string, image?: string): Outcome => {
    t.stage = "waiting";
    t.reason = "Answered";
    return { reply, image };
  };
  const changed = !!i.ad && i.ad !== t.ad;
  if (i.image || changed || i.other) {
    delete t.offer;
    delete t.quotedAt;
    delete t.source;
    delete t.photo;
    delete t.ad;
  }
  if (i.ad) t.ad = i.ad;
  if (i.image) {
    t.photo = i.image;
    t.stage = "check";
    t.reason = "Match the watch and verify the seller";
    return {
      alert: "photo",
      reply: late
        ? undefined
        : "ფოტო მივიღეთ. მოდელსა და ფასს გადავამოწმებთ და მოგწერთ.",
    };
  }
  if (i.other) {
    t.stage = "check";
    t.reason = "Check the original attachment in Meta";
    return { alert: "photo" };
  }
  if (late) {
    delete t.quotedAt;
    return review("Check the message timing before replying");
  }
  if (changed && mapped && validOffer(mapped)) {
    t.offer = { ...mapped };
    t.quotedAt = now;
  }
  if (!changed && hadCheck) {
    t.stage = "check";
    t.reason = "Photo still needs verification";
    return {};
  }
  const o = available(t, now);
  const q = clean(i.text);
  if (
    t.sales.some((x) => x.state === "confirmed" || x.state === "processing") &&
    !changed
  )
    return review("A customer with an open order wrote back");
  if (
    confirm.test(q) &&
    !i.text.includes("?") &&
    pending &&
    i.at > pending &&
    o &&
    now - pending < 24 * 3600000 &&
    !changed
  ) {
    if (
      t.sales.some((x) => x.state === "confirmed" || x.state === "processing")
    )
      return review("Possible duplicate order");
    const id = t.id.slice(0, 6) + "-" + (t.sales.length + 1);
    t.sales.push({
      id,
      at: now,
      offer: { ...o },
      source: t.source,
      state: "confirmed",
    });
    t.stage = "ordered";
    t.reason = "Customer confirmed one watch";
    return {
      alert: "order",
      reply:
        "შეკვეთის მოთხოვნა მივიღეთ. დეტალების შესათანხმებლად დაგიკავშირდებით.",
    };
  }
  if (/^(?:გაუქმება|გააუქმე[თ]?|cancel|არა|no)$/.test(q))
    return review("Check cancellation with the customer");
  if (
    when.test(q) &&
    !t.sales.some((x) => x.state === "confirmed" || x.state === "processing")
  )
    return waiting(duration);
  if (!o) {
    const greeting = /^(?:გამარჯობა|სალამი|gamarjoba|salami|hi|hello)$/.test(q);
    const needsModel = greeting || price.test(q) || order.test(q) ||
      /^(?:ეს გაქვთ|გაქვთ|ხელმისაწვდომია|es gaqvt|is this (?:still )?available)$/.test(q);
    const result = review("Confirm the exact variant before quoting");
    if (needsModel && !t.photo && !t.sales.length) {
      const request = "რომელი საათი გაინტერესებთ? გამოგვიგზავნეთ ფოტო ან მოდელის დასახელება და ფასს გადავამოწმებთ.";
      const recent = t.messages.some((m) =>
        m.side === "out" && m.text.endsWith(request) && now - m.at < 3600000);
      if (!recent) result.reply = (greeting ? "გამარჯობა! " : "") + request;
    }
    return result;
  }
  if (order.test(q)) {
    if (
      t.sales.some((x) => x.state === "confirmed" || x.state === "processing")
    )
      return review("Open order already exists");
    return ask(t, o, now);
  }
  if (boxPic.test(q)) {
    if (!o.box) return waiting("ამ ვარიანტს ყუთი არ მოჰყვება.");
    if (!o.boxUrl) return review("No approved box photo for this variant");
    return waiting("აი, ამ ვარიანტის ყუთი.", o.boxUrl);
  }
  if (/^(?:ყუთი მოჰყვება|ყუთითაა|ყუთით|does it come with a box)$/.test(q))
    return waiting(
      o.box ? "დიახ, ყუთი მოჰყვება." : "ამ ვარიანტს ყუთი არ მოჰყვება.",
    );
  if (price.test(q)) return waiting(quote(o));
  delete t.quotedAt;
  return review("Read and reply personally");
}
export function act(t: Ticket, a: Action, now: number): Outcome {
  t.updated = now;
  if (a.kind === "sale") {
    const sale = t.sales.find((x) => x.id === a.sale);
    requireCheck(
      sale &&
        ((sale.state === "confirmed" &&
          ["processing", "cancelled"].includes(a.state)) ||
          (sale.state === "processing" &&
            ["closed", "cancelled"].includes(a.state))),
      "Stale order",
    );
    sale.state = a.state;
    if (t.stage === "ordered" && ["closed", "cancelled"].includes(a.state)) {
      t.stage = "done";
      t.reason = "Order " + a.state;
    }
    return {};
  }
  if (a.kind === "copySent") {
    const last = t.messages.at(-1);
    requireCheck(t.manual && last?.draft, "No pending draft");
    last.draft = false;
    if (t.stage === "confirm") t.confirmAfter = now;
    return {};
  }
  delete t.confirmAfter;
  switch (a.kind) {
    case "approve": {
      const s = a.source;
      requireCheck(
        validOffer(a.offer) &&
          !a.offer.boxUrl &&
          s?.reviews === true &&
          s.identity === true &&
          s.packaging === true &&
          typeof s.link === "string" &&
          s.link.length <= 2000 &&
          safeProductLink(s.link),
        "Verify the variant, packaging, seller reviews and product link",
      );
      t.offer = { ...a.offer };
      t.source = s;
      t.quotedAt = now;
      t.stage = "waiting";
      t.reason = "Supplier checked";
      return { reply: quote(a.offer) + " " + duration };
    }
    case "ask": {
      const o = available(t, now);
      requireCheck(
        o &&
          !t.sales.some(
            (x) => x.state === "confirmed" || x.state === "processing",
          ),
        "Verify the offer and previous orders first",
      );
      return ask(t, o, now);
    }
    case "reply":
      requireCheck(
        typeof a.text === "string" &&
          a.text.trim().length > 0 &&
          a.text.length < 950,
        "Write a shorter reply",
      );
      if (t.stage !== "check") {
        t.stage = "waiting";
        t.reason = "Replied manually";
      }
      return { reply: a.text.trim() };
    case "decline":
      delete t.offer;
      delete t.source;
      t.stage = "done";
      t.reason = "Could not verify";
      return { reply: "ამ მოდელის მოწოდებას ამ ეტაპზე ვერ დაგიდასტურებთ." };
    case "resolve":
      t.stage = "done";
      t.reason = "Reviewed";
      return {};
    default:
      throw new Error("Invalid action");
  }
}
export function record(t: Ticket, r: Outcome, now: number, delivered: boolean) {
  if (!r.reply) return;
  t.messages.push({
    side: "out",
    text: r.reply,
    at: now,
    image: r.image,
    draft: !delivered,
  });
  if (!delivered) delete t.confirmAfter;
  else if (t.stage === "confirm") t.confirmAfter = now;
}
