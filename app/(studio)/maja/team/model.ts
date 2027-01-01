export type Variant = { position: number; label: string; match: string };
export type Product = {
  variants?: Variant[];
  defaultPosition?: number;
  id: string;
  version: number;
  name: string;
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
  variant?: Variant;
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
export function options(v: unknown, defaultChoice: unknown) {
  check(Array.isArray(v) && v.length <= 24);
  const variants: Variant[] = v.map((x) => {
    check(
      x && Number.isInteger(x.position) && x.position > 0 && x.position <= 24,
    );
    const label = field(x.label, 60, true),
      match = field(x.match ?? "", 80);
    check(!/[\r\n]/.test(label + match));
    return { position: x.position, label, match };
  });
  check(new Set(variants.map((x) => x.position)).size === variants.length);
  check(
    new Set(variants.map((x) => x.label.toLowerCase())).size ===
      variants.length,
  );
  const def =
    variants.length === 1 ? variants[0].position : (defaultChoice ?? 0);
  check(
    typeof def === "number" &&
      (def === 0 || variants.some((x) => x.position === def)),
  );
  return { variants, defaultPosition: def };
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
        ...options(
          b.variants ?? (p?.link === b.link ? p?.variants : undefined) ?? [],
          b.defaultPosition ??
            (!b.variants && p?.link === b.link ? p?.defaultPosition : 0),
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
      // Preserve the supplier, URL and picked variant even if the catalog is edited.
      // A different option must be selected explicitly, before the phone accepts the job.
      let variant = o?.variant;
      if (
        !o ||
        (b.position !== undefined && b.position !== (variant?.position ?? 0))
      ) {
        check(
          p &&
            (!o ||
              (p.link === o.link &&
                o.stage === "new" &&
                !old.terminal?.some((t) => !t.test && t.target === id))),
          409,
        );
        const pos = b.position ?? p.defaultPosition ?? 0;
        variant = p.variants?.find((x) => x.position === pos);
        check(variant || (!pos && !p.variants?.length));
        if (b.productVersion !== undefined)
          check(p.version === b.productVersion, 409);
      }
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
        variant,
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
