import type { State } from "./model";

// The assistant only needs an opaque order ID and enough to review one product.
// Never forward entire share URLs, customer data, order notes or retail prices.
export function purchaseLink(value: string) {
  try {
    const u = new URL(value);
    if (
      !["https://mobile.yangkeduo.com", "https://mobile.pinduoduo.com"].includes(u.origin) ||
      u.username || u.password || !/^\/goods2?\.html$/.test(u.pathname)
    ) return null;
    const k = u.searchParams.has("ps") ? "ps" : "goods_id";
    const [id, duplicate] = u.searchParams.getAll(k);
    if (!id || duplicate !== undefined ||
        !(k === "ps" ? /^[A-Za-z0-9_-]{1,128}$/ : /^\d{1,24}$/).test(id)) return null;
    return u.origin + u.pathname + "?" + k + "=" + id;
  } catch {
    return null;
  }
}

export function purchaseQueue(state: State) {
  const orders = state.orders
    .filter(o => o.stage === "new" && (o.paid === true || o.halfPaid === true))
    .sort((a, b) => a.created - b.created || a.id.localeCompare(b.id))
    .map(o => ({
      id: o.id,
      model: o.model,
      link: purchaseLink(o.link),
      box: o.box,
    }));
  return { revision: state.revision, orders };
}
