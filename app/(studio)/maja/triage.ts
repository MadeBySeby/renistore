// Shared by the webhook and inbox. No profile information goes into a review.
export type Reason = "unclear" | "photo" | "order" | "support" | "human" | "failed" | "gpt" | "unavailable";
export type Topic = Reason | "price" | "delivery" | "ordering" | "question" | "greeting";
export type Review = {
  key: string;
  at: number;
  after?: string;
  reason?: Reason;
  done?: boolean;
  mail?: "pending" | "sent" | "failed";
  claim?: string;
};
export const reasons: Record<Topic, [string, string]> = {
  unclear: ["Check request", "The request is unclear. Read the conversation and ask what they need."],
  human: ["Person requested", "The customer asked for a person. Reply directly."],
  gpt: ["GPT unsure", "GPT couldn’t understand the request. Take over and ask a clarifying question."],
  unavailable: ["No safe draft", "GPT couldn’t prepare a safe reply. Respond manually."],
  failed: ["Send failed", "Check Business Suite for delivery before replying."],
  photo: ["Check attachment", "Check the attachment and confirm the exact model."],
  support: ["Support", "Check the order or payment details before replying."],
  order: ["Order request", "Confirm the variant, final price and timing before accepting the order."],
  price: ["Check price", "Verify the variant, price and box before quoting."],
  delivery: ["Delivery", "Check whether this is a general question or an existing order."],
  ordering: ["How to order", "Explain how to agree on the model, price and timing."],
  question: ["Product question", "Check the details for this exact watch."],
  greeting: ["Greeting", "Ask which watch they have in mind."],
};
type Line = {
  out: boolean;
  at: number;
  key: string;
  text: string;
  attachment: boolean;
  photos?: number[];
  failed?: boolean;
};

// Mark done closes a turn even when the operator has no reply to send.
export const boundary = (review?: Review) => (review?.done ? review.key : review?.after);
export function pendingTurn(messages: Line[], after?: string) {
  let i = messages.length;
  while (i && (!messages[i - 1].out || messages[i - 1].failed)) {
    if (i < messages.length && messages[i - 1].key === after) break;
    i--;
  }
  return messages.slice(i);
}
export function classify(turn: Line[]): Topic {
  if (turn.some((x) => x.failed)) return "failed";
  const s = turn
    .map((m) => m.text)
    .join(" ")
    .toLowerCase()
    .trim();
  if (/ოპერატორ|ადამიან|მენეჯერ|დამაკავშირ|operator|human|manager|adamian|real person|speak to/.test(s))
    return "human";
  if (
    /ჩემი შეკვეთ|შევუკვეთე|გადავიხად|გადახდ|დაბრუნ|შეცვლ|დაგვიან|პრობლემ|დაზიან|თანხ|გადმოგირიცხ|უკვე შევუკვეთ|refund|complaint|my order|payment|paid|return|tracking|problem|gadavi[xkh]|chemi shek|daagvian|shevukvete/.test(
      s,
    )
  )
    return "support";
  if (turn.some((m) => m.attachment)) return "photo";
  if (
    /როგორ (?:შევუკვეთ|შეგიკვეთ|ხდება შეკვეთ)|შეკვეთის წესი|rogor (?:shevuk|xdeba shekv)|how (?:can|do) i (?:order|place)/.test(
      s,
    )
  )
    return "ordering";
  if (
    /შეკვეთ|ვადასტურებ|ვიყიდი|ყიდვა მინდა|შეგიკვეთ|shekv|sheukv|vadastureb|vikidi|viyidi|order|buy it|i.ll take/.test(
      s,
    )
  )
    return "order";
  if (/ფასი|ფასად|ღირს|ლარი|₾|price|how much|cost|fasi|(?:ra\s*)?girs|ramdeni lari/.test(s)) return "price";
  if (/ჩამო|მიწოდება|ჩამოსვლა|მიტანა|ვადა|რამდენ დღეში|deliver|arriv|shipping|chamo|mitana/.test(s))
    return "delivery";
  if (
    /ზომა|(?:^|[\s0-9])მმ(?![ა-ჰ])|ფერი|ფერის|ყუთი|გაქვთ|მარაგ|სამაჯურ|საათ|ორიგინალ|მექანიზმ|garantia|gaqvt|saati|quti|zoma|watch|size|\bmm\b|colou?r|available|box|stock|tissot|rolex|\bprx\b/.test(
      s,
    )
  )
    return "question";
  if (
    /^(?:hi|hello|hey|გამარჯობა[თ]?|სალამი|gamarjoba[t]?|salami|მადლობა|thanks?|thank you|ok|კარგი|კი|არა|👍)[!.,?\s]*$/u.test(
      s,
    )
  )
    return "greeting";
  return "unclear";
}
export function flagFor(topic: Topic): Reason | undefined {
  if (
    topic === "price" ||
    topic === "delivery" ||
    topic === "ordering" ||
    topic === "question" ||
    topic === "greeting"
  )
    return;
  return topic;
}

export function summarize(messages: Line[], after?: string) {
  const last = messages.at(-1);
  const turn = pendingTurn(messages, after);
  const open = turn.find((m) => !m.out) ?? turn[0];
  return {
    last: last?.key,
    photo: !!last?.photos?.length,
    pendingPhoto: turn.some((m) => !m.out && m.photos?.length),
    at: last?.at || 0,
    since: open?.at || 0,
    topic: open ? classify(turn) : undefined,
    count: turn.filter((m) => !m.out).length,
  };
}
export type Summary = ReturnType<typeof summarize>;
export function withReview(summary: Summary, review?: Review) {
  const match =
    summary.since &&
    review &&
    (!review.done || review.key === summary.last) &&
    review.at >= summary.since &&
    review.at <= summary.at
      ? review
      : undefined;
  const done = !!(match?.done && match.key === summary.last);
  const reason = done ? undefined : (match?.reason ?? (summary.topic && flagFor(summary.topic)));
  return { ...summary, pending: !!summary.topic && !done, done, reason, mail: match?.mail };
}
