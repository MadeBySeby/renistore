export type Product = {
  id: string;
  version: number;
  name: string;
  variants?: string[];
  seller: string;
  link: string;
  description: string;
  price: string;
  box: "yes" | "no" | "unknown";
  photo: string;
  updated: number;
};
export const stages = [
  "new",
  "purchased",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type Order = {
  id: string;
  version: number;
  customer: string;
  customerInfo?: string;
  customerChannel?: "Instagram" | "Messenger";
  product: string;
  model: string;
  link: string;
  seller: string;
  box: Product["box"];
  price: string;
  note: string;
  variant?: string;
  paid: boolean;
  halfPaid?: boolean;
  stage: (typeof stages)[number];
  updated: number;
  created: number;
};
export type TeamEvent = {
  seq: number;
  order: string;
  action: "created" | "paid" | "halfPaid" | "unpaid" | "stage" | "deleted";
  actor: string;
};
export type State = {
  terminal?: import("./purchases").Ticket[];
  products: Product[];
  orders: Order[];
  events: TeamEvent[];
  revision: number;
};
export const empty = (): State => ({
  products: [],
  orders: [],
  events: [],
  revision: 0,
});
export class Invalid extends Error {
  status: number;
  constructor(status = 400) {
    super("Invalid record");
    this.status = status;
  }
}
export function check(ok: unknown, status = 400): asserts ok {
  if (!ok) throw new Invalid(status);
}
function field(v: unknown, n: number, required = false) {
  check(typeof v === "string" && v.length <= n && (!required || v.trim()));
  return v.trim();
}
export function identifier(v: unknown): string {
  check(typeof v === "string" && /^[a-f0-9-]{36}$/.test(v));
  return v;
}
function amount(v: unknown) {
  const price = field(v, 12);
  check(!price || /^\d{1,8}(\.\d{1,2})?$/.test(price));
  return price;
}
function url(v: unknown) {
  const link = field(v, 3000, true);
  let u: URL;
  try {
    u = new URL(link);
  } catch {
    throw new Invalid();
  }
  check(
    u.protocol === "https:" &&
      u.hostname.includes(".") &&
      !u.username &&
      !u.password &&
      !/\s/.test(link),
  );
  return link;
}
function options(v: unknown) {
  check(Array.isArray(v) && v.length <= 24);
  const items = v.map((x) => field(x, 80, true));
  check(
    items.every((x) => !/[\r\n]/.test(x)) &&
      new Set(items.map((x) => x.toLowerCase())).size === items.length,
  );
  return items;
}
export function change(
  old: State,
  b: Record<string, unknown>,
  actor: string,
  photo?: string,
) {
  const state = { ...old, revision: old.revision + 1 };
  const id = identifier(b.id),
    now = Date.now();
  let obsolete = "",
    event: TeamEvent | undefined;
  if (b.op === "product" || b.op === "deleteProduct") {
    const p = old.products.find((v) => v.id === id);
    check((p?.version ?? 0) === b.version, 409);
    state.products = old.products.filter((v) => v.id !== id);
    if (b.op === "deleteProduct") {
      check(p, 404);
      check(
        !old.orders.some(
          (o) =>
            o.product === id && !["cancelled", "delivered"].includes(o.stage),
        ),
        422,
      );
      obsolete = p.photo;
    } else {
      check(b.box === "yes" || b.box === "no" || b.box === "unknown");
      if (photo || b.removePhoto === true) obsolete = p?.photo || "";
      state.products.unshift({
        id,
        version: (p?.version ?? 0) + 1,
        updated: now,
        name: field(b.name, 100, true),
        variants: options(
          b.variants ?? (p?.link === b.link ? p?.variants : undefined) ?? [],
        ),
        seller: field(b.seller ?? "", 100),
        link: url(b.link),
        box: b.box,
        description: field(b.description, 1000),
        price: amount(b.price),
        photo: photo || (b.removePhoto === true ? "" : p?.photo || ""),
      });
    }
  } else {
    const o = old.orders.find((v) => v.id === id);
    check((o?.version ?? 0) === b.version, 409);
    state.orders = old.orders.filter((v) => v.id !== id);
    let action: TeamEvent["action"] | undefined;
    if (b.op === "deleteOrder") {
      check(o, 404);
      action = "deleted";
    } else if (b.op === "order") {
      const p = old.products.find((v) => v.id === b.product);
      check((o && o.product === b.product) || p, 409);
      check(typeof b.paid === "boolean" && stages.some((s) => s === b.stage));
      check(b.halfPaid === undefined || typeof b.halfPaid === "boolean");
      // Older clients only know paid. Preserve deposits on a stage-only edit.
      const halfPaid = !b.paid && (b.halfPaid ?? o?.halfPaid ?? false);
      const customer = field(b.customer, 120, true);
      const customerChannel =
        b.customerChannel ??
        (o?.customer === customer ? o.customerChannel : undefined);
      check(
        customerChannel === undefined ||
          customerChannel === "Instagram" ||
          customerChannel === "Messenger",
      );
      const original = o || {
        product: p!.id,
        model: p!.name,
        seller: p!.seller,
        link: p!.link,
        box: p!.box,
        created: now,
      };
      state.orders.unshift({
        ...original,
        id,
        version: (o?.version ?? 0) + 1,
        customer,
        customerChannel,
        customerInfo: field(b.customerInfo ?? o?.customerInfo ?? "", 600),
        price: amount(b.price),
        note: field(b.note, 600),
        variant: field(b.variant ?? o?.variant ?? "", 80),
        paid: b.paid,
        halfPaid,
        stage: b.stage as Order["stage"],
        updated: now,
      });
      action = !o
        ? "created"
        : o.paid !== b.paid || !!o.halfPaid !== halfPaid
          ? b.paid
            ? "paid"
            : halfPaid
              ? "halfPaid"
              : "unpaid"
          : o.stage !== b.stage
            ? "stage"
            : undefined;
    } else throw new Invalid();
    if (action) {
      event = { seq: state.revision, order: id, action, actor };
      state.events = [event, ...old.events].slice(0, 80);
    }
  }
  check(JSON.stringify(state).length < 3000000, 413);
  return { state, obsolete, event };
}
