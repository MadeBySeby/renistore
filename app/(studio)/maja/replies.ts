// Shop-approved wording for quick drafts and eligible automated replies.
export const replies = {
  ka: {
    greeting: "გამარჯობა 👋 რომელი საათი გაინტერესებთ? შეგიძლიათ ფოტო ან მოდელის სახელი გამოგვიგზავნოთ.",
    delivery: "შეკვეთის დადასტურებიდან საათი დაახლოებით 10–12 დღეში ჩამოვა.",
    ordering:
      "მოგვწერე მოდელის დასახელება ან გამოგვიგზავნე ფოტო. ფასსა და ჩამოსვლის ვადას შეგითანხმებთ, შემდეგ კი შეკვეთას აქვე, ჩატში დაადასტურებ.",
  },
  en: {
    delivery: "Estimated arrival is 10–12 days after order confirmation.",
    ordering:
      "Send us the watch model or a photo. We’ll check the price and estimated arrival, then you can confirm your order here in chat.",
  },
} as const;

// These titles also fit the 20-character quick reply limit on both channels.
// Keep IDs stable across wording changes and never dispatch arbitrary payloads.
export const prompts = [
  { title: "როგორ შევუკვეთო?", payload: "maja:faq:ordering:v1", topic: "ordering" },
  { title: "როდის ჩამოვა საათი?", payload: "maja:faq:delivery:v1", topic: "delivery" },
] as const;
