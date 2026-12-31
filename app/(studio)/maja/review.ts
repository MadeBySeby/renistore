import { randomUUID } from "node:crypto";
import { sendNotice } from "./service";
import { configured, onNetlify, updateReview } from "./storage";
import { socialThread, type SocialHistory } from "./social";
import { boundary, reasons, pendingTurn, type Reason, type Review } from "./triage";

function available() {
  return configured() && onNetlify() && process.env.MAJA_META_TEST_ONLY !== "on";
}

// A later customer message in the same unanswered run updates the flag, not the email count.
// A genuine response or a completed review starts a new run.
export async function handoff(ref: string, chat: SocialHistory, reason: Reason) {
  const last = chat.messages.at(-1);
  if (!available() || !last || last.out || !last.at) return;
  const claim = randomUUID();
  const entry = await updateReview(ref, (old) => {
    if (old && (old.at > last.at || (old.done && old.key === last.key))) return old;
    const after = boundary(old);
    const first = pendingTurn(chat.messages, after)[0];
    const continuing = old && !old.done && old.at >= first.at;
    const notified = continuing && old.mail && old.mail !== "failed";
    if (notified && old.key === last.key && (reason === old.reason || reason === "unclear")) return old;
    return {
      key: last.key,
      at: last.at,
      after,
      reason,
      mail: notified ? old.mail : "pending",
      claim: notified ? old.claim : claim,
    };
  });
  if (entry?.claim !== claim) return entry;
  let status: Review["mail"] = "sent";
  try {
    await sendNotice(reasons[reason][0], claim, "social/" + ref, "Inbox");
  } catch {
    status = "failed";
  }
  return updateReview(ref, (old) => (old?.claim === claim ? { ...old, mail: status } : old));
}

export async function reviewAction(input: unknown) {
  const fail = (status: number, error: string) => ({ status, body: { error } });
  if (!available() || !input || typeof input !== "object") return fail(403, "Review unavailable.");
  const { ref, handle, revision, done } = input as Record<string, unknown>;
  if (
    typeof ref !== "string" ||
    typeof handle !== "string" ||
    typeof revision !== "string" ||
    typeof done !== "boolean"
  )
    return fail(400, "Check this chat.");
  const chat = await socialThread(ref, handle);
  const last = chat?.messages.at(-1);
  if (!chat || !last || (done && last.out && !last.failed && !pendingTurn(chat.messages).length) || revision !== chat.revision)
    return fail(409, "New activity. Review the latest message.");
  const saved = await updateReview(ref, (old) => {
    if (old && old.at > last.at) return old;
    const previous = old?.key === last.key ? old : { after: boundary(old) };
    return { ...previous, key: last.key, at: last.at, done, sold: false, awaitingOrder: false };
  });
  if (saved?.key !== last.key) return fail(409, "Refresh this chat first.");
  return { status: 200, body: { review: saved } };
}
