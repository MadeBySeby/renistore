import { prompts, replies } from "../replies";
import { createHash, createHmac } from "node:crypto";
import { equal } from "../meta";
import { handoff } from "../review";
import { boundary, classify, flagFor, pendingTurn } from "../triage";
import { faqEnabled, reference, sendFaq, verifiedTarget } from "../social";
import { readFaqQuota, reserveFaq, reviews } from "../storage";

export const runtime = "nodejs";
const { delivery, ordering, greeting } = replies.ka;
// Match the entire message before clean() strips introductory words.
const isHello = (text: string) =>
  /^(?:გამარჯობათ?|gamarjobat?)(?:[!.,?…\s]|👋(?:\p{Emoji_Modifier}|\uFE0F)?)*$/u.test(text.trim().toLowerCase());
const clean = (s: string) => s.toLowerCase().trim().replace(/[?!.,…？\s]+$/u, "")
  .replace(/^(?:გამარჯობა|სალამი|gamarjoba|salami|hello|hi)[,.!\s]+/u, "").replace(/\s+/g, " ");

// Match complete general questions only. Never let a keyword inside a price,
// existing order, complaint, photo, or compound question trigger a send.
function faq(text: string) {
  if (isHello(text)) return greeting;
  const q = clean(text);
  if (/^(?:როდის|რამდენ ?ხანში|რა ვადაში|რამდენ დღეში) (?:ჩამოვა|ჩამოდის|ჩამომივა)(?: საათი)?$|^(?:საათი )?(?:რამდენ ?ხანში|როდის) (?:ჩამოვა|ჩამოდის|ჩამომივა)$|^(?:ჩამოსვლის ვადა|რა დრო სჭირდება ჩამოსვლას|რამდენი დღე სჭირდება ჩამოსვლას|მიწოდების ვადა)$/.test(q) ||
      /^(?:rodis|ramden ?xanshi|ramden dgeshi|ra vadashi) (?:chamova|chamodis|chamomiva)(?: saati)?$/.test(q)) return delivery;
  if (/^როგორ (?:შევუკვეთო|შეგიკვეთოთ|შევუკვეთო თქვენთან|შევუკვეთოთ|შეიძლება შეკვეთა|ხდება შეკვეთა|ხდება შეკვეთის გაფორმება|გავაფორმო შეკვეთა|შევძლებ შეკვეთას)(?: საათი)?$|^შეკვეთის წესი$/.test(q) ||
      /^rogor (?:shevukveto|shegikvetot|xdeba shekveta|shevukveto saati)$/.test(q)) return ordering;
  if (/^(?:how long does (?:shipping|delivery) take|when will (?:the watch|it) arrive|delivery time)$/.test(q))
    return replies.en.delivery;
  if (/^how (?:can|do) i (?:order|place an order)(?: a watch)?$/.test(q))
    return replies.en.ordering;
}

// Zernio can place tap metadata on either the message or its event.
// Unknown and conflicting button IDs belong to a different workflow.
type TapMeta = {
  postbackPayload?: unknown; quickReplyPayload?: unknown; postbackTitle?: unknown;
  postback?: { payload?: unknown; title?: unknown }; quickReply?: { payload?: unknown };
};
function getPrompt(platform: string, text: string, ...sources: (TapMeta | undefined)[]) {
  const present = (value: unknown) => value != null && value !== "";
  const ids = sources.flatMap(meta => [
    meta?.postbackPayload, meta?.quickReplyPayload, meta?.postback?.payload, meta?.quickReply?.payload,
  ]).filter(present);
  const titles = sources.flatMap(meta => [meta?.postbackTitle, meta?.postback?.title]).filter(present);
  // Instagram's native FAQ has the same titles as our quick replies. Only
  // answer postbacks explicitly addressed to Maja. A plain DM has no tap.
  if (platform === "instagram" && !ids.length && (titles.length || sources.some(meta =>
    meta?.postback || meta?.postbackPayload === ""))) return null;
  if (ids.length || titles.length) {
    return prompts.find(p => ids.every(id => id === p.payload) && titles.every(t => t === p.title)) ?? null;
  }
  // Messenger and quick replies can carry a title without an ID.
  if (sources.some(meta => meta?.postback || meta?.quickReply ||
      meta?.postbackPayload === "" || meta?.quickReplyPayload === "")) {
    return prompts.find(p => p.title === text) ?? null;
  }
  return undefined;
}

function verified(req: Request, body: string) {
  const secret = process.env.MAJA_ZERNIO_HOOK_SECRET;
  const id = req.headers.get("webhook-id");
  const ts = req.headers.get("webhook-timestamp") || "";
  const signatures = req.headers.get("webhook-signature");
  if (!secret?.startsWith("whsec_") || !id || !signatures || !/^\d+$/.test(ts) ||
      Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = Buffer.from(secret.slice(6), "base64");
  if (key.length !== 32) return false;
  const mac = createHmac("sha256", key).update(id + "." + ts + "." + body).digest("base64");
  return signatures.split(/\s+/).some(s => equal(s, "v1," + mac));
}
const ack = () => new Response(null, { status: 204 });
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > 256000) return new Response(null, {status:413});
  const raw = await req.text();
  if (raw.length > 256000 || !verified(req, raw)) return new Response(null, { status: 403 });
  try {
    const event = JSON.parse(raw);
    if (event.id !== req.headers.get("webhook-id") || event.apiVersion !== 2) return new Response(null, {status:400});
    if (event.test || event.type !== "message.received" || !faqEnabled()) return ack();
    const m = event.data?.object;
    if (!m || m.direction !== "incoming" || !m.id || m.isDeleted || m.isEdited ||
        m.storyReply || m.isStoryMention || m.metadata?.isStandby || event.data.metadata?.isStandby ||
        event.data.conversation?.id !== m.conversationId || m.metadata?.standby || event.data.metadata?.standby) return ack();
    const text = m.message ?? "";
    const prompt = getPrompt(m.platform, text, m.metadata, event.data.metadata);
    if (prompt === null) return ack();
    // A postback may have only a payload. A typed question must still match in full.
    const matchesTap = (value: string) => value === "" || value === prompt?.title || value === prompt?.payload;
    const answer = !m.attachments?.length && typeof text === "string" && text.length <= 110
      ? prompt ? (matchesTap(text) ? replies.ka[prompt.topic] : undefined) : faq(text)
      : undefined;
    const age = Date.now() - Date.parse(m.createdAt);
    if (!Number.isFinite(age) || age < -10000 || age > 600000) return ack();
    // Button presses are complete choices. For typed questions, allow the
    // remainder of the short window for edits and consecutive messages.
    if (answer && !prompt && age < 1200)
      await new Promise(r => setTimeout(r, 1200 - Math.max(0, age)));
    const key = createHash("sha256").update(m.id).digest("hex").slice(0,32);
    const readThread = () => verifiedTarget(m.platform, m.accountId, m.conversationId);
    // Overlap independent reads. Never consume a send until all checks pass.
    const [initial, marks, quota] = await Promise.all([
      readThread(), reviews(), answer && age <= 120000 ? readFaqQuota() : undefined,
    ]);
    let thread = initial;
    if (!thread) return ack();
    // A fast callback can beat the message list. Only retry a missing
    // fresh tap, never a send or a message superseded by newer activity.
    if (prompt && answer && age < 3000 && !thread.chat.messages.some(line => line.key === key) &&
        (thread.chat.messages.at(-1)?.at ?? 0) < Date.parse(m.createdAt)) {
      await new Promise(r => setTimeout(r, 180));
      thread = await readThread();
    }
    if (!thread || thread.chat.mode !== "standard") return ack();
    const { messages } = thread.chat;
    const index = messages.findIndex(line => line.key === key);
    const last = messages[index];
    if (!last || last.out || Math.abs(Date.now() - last.at) > 610000) return ack();
    // Two different buttons may arrive before either webhook runs. A newer
    // free-form message, media, or operator reply always cancels a stale action.
    const newer = messages.slice(index + 1);
    if (newer.length && (!prompt || !answer || newer.some(line =>
      line.attachment || line.failed || !prompts.some(other => other !== prompt &&
        (line.out ? (line.viaApi || line.viaWorkflow) && line.text === replies.ka[other.topic]
          : line.text === other.title || line.text === other.payload))))) return ack();
    const ref = reference(thread.target);
    const review = marks[ref];
    if (review?.done && (review.key === last.key || newer.some(line => line.key === review.key))) return ack();
    const turn = pendingTurn(messages, boundary(review));
    if (!answer || Date.now() - last.at > 120000 || age > 120000 || last.attachment || (prompt ? !matchesTap(last.text) : last.text !== text)) {
      if (newer.length) return ack();
      const reason = flagFor(classify(turn));
      if (reason) await handoff(ref, thread.chat, reason);
      return ack();
    }
    const prev = turn.at(-2);
    const followsHello = prev && (isHello(prev.text) || /^(სალამი|hi|hello|salami)$/.test(clean(prev.text)));
    // A verified button is an independent choice. Only free-form text
    // needs the unanswered-turn guard. Never broaden a typed keyword match.
    if (!prompt && prev && (prev.failed || prev.attachment || !followsHello || turn.length > 2)) {
      await handoff(ref, thread.chat, flagFor(classify(turn)) ?? "unclear");
      return ack();
    }
    // A greeting is once per chat. Skip incomplete histories and do not greet
    // again in the middle of a live exchange with the team.
    const welcome = answer === greeting;
    if (welcome && (thread.chat.more || messages.some(x => x.out &&
        (x.text === greeting || last.at - x.at < 15 * 60000)))) return ack();
    if (!welcome && !prompt && messages.some(x => x.out && x.text === answer && last.at - x.at < 15 * 60000)) return ack();
    const scope = welcome ? ["greeting", m.accountId, m.conversationId] : [m.accountId, m.conversationId, m.id];
    const token = createHash("sha256").update(JSON.stringify(scope)).digest("hex");
    if (await reserveFaq(token, quota) < 0) return ack();
    const result = await sendFaq(thread.target, answer, token);
    if (result.status !== 200) await handoff(ref, thread.chat, "failed");
    return ack();
  } catch {
    return new Response(null, {status:503});
  }
}
