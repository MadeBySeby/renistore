import type { State, Variant } from "./model";

// The assistant only needs an opaque order ID and enough to review one product.
// Never forward entire share URLs, customer data, order notes or retail prices.
export function purchaseLink(value: string) {
  try {
    const u = new URL(value);
    if (
      ![
        "https://mobile.yangkeduo.com",
        "https://mobile.pinduoduo.com",
      ].includes(u.origin) ||
      u.username ||
      u.password ||
      !/^\/goods[12]?\.html$/.test(u.pathname)
    )
      return null;
    const k = u.searchParams.has("ps") ? "ps" : "goods_id";
    const [id, duplicate] = u.searchParams.getAll(k);
    if (
      !id ||
      duplicate !== undefined ||
      !(k === "ps" ? /^[A-Za-z0-9_-]{1,128}$/ : /^\d{1,24}$/).test(id)
    )
      return null;
    return u.origin + u.pathname + "?" + k + "=" + id;
  } catch {
    return null;
  }
}

export function purchaseQueue(state: State) {
  const orders = state.orders
    .filter(
      (o) => o.stage === "new" && (o.paid === true || o.halfPaid === true),
    )
    .sort((a, b) => a.created - b.created || a.id.localeCompare(b.id))
    .map((o) => ({
      id: o.id,
      model: o.model,
      link: purchaseLink(o.link),
      box: o.box,
    }));
  return { revision: state.revision, orders };
}

// Test tickets live outside the actual order list. Device responses are enums,
// never UI text. A retry gets a new ticket but still references the same item.
const failures = ["network", "timeout", "layout"] as const;
type Failure = (typeof failures)[number];
export type DeviceStatus =
  | "queued"
  | "opening"
  | "options"
  | "matched"
  | "mismatch"
  | "manual"
  | "verification"
  | "payment"
  | "permission"
  | "missing"
  | Failure;
export type Repair = "slow" | "reload" | "manual";
export type Ticket = {
  id: string;
  target: string;
  test: boolean;
  at: number;
  status: DeviceStatus;
  productVersion?: number;
  variant?: Variant;
  repair?: Repair;
  reason?: Failure;
};
const nextSteps: Record<DeviceStatus, DeviceStatus[]> = {
  queued: ["opening", "missing", "permission"],
  opening: [
    "options",
    "matched",
    "mismatch",
    "manual",
    "verification",
    "payment",
    "missing",
    "permission",
    ...failures,
  ],
  options: ["verification", "payment"],
  matched: ["verification", "payment"],
  mismatch: ["verification", "payment"],
  payment: ["verification"],
  manual: ["verification", "payment"],
  verification: [],
  permission: [],
  missing: [],
  network: [],
  layout: [],
  timeout: [],
};
export const retryable = (t: Ticket) =>
  !t.repair && failures.some((x) => x === t.status);
export const isLive = (o: State["orders"][number]) =>
  o.stage === "new" && (o.paid === true || o.halfPaid === true);

export function visibleTickets(s: State) {
  return (s.terminal || []).filter((t) =>
    t.test
      ? s.products.some(
          (p) => p.id === t.target && p.version === t.productVersion,
        )
      : s.orders.some((o) => o.id === t.target && isLive(o)),
  );
}

export function terminalQueue(s: State, now: number) {
  const tickets = visibleTickets(s);
  const queue = purchaseQueue(s);
  const orders = queue.orders.map((o) => {
    const t = tickets.find((t) => !t.test && t.target === o.id);
    return {
      ...o,
      variant: s.orders.find((x) => x.id === o.id)?.variant || null,
      id: t?.id || o.id,
      repair: t?.repair || "",
      test: false,
      handled: !!t && (t.status !== "queued" || now - t.at > 600000),
    };
  });
  for (const t of tickets) {
    if (!t.test || t.status !== "queued" || now - t.at > 600000) continue;
    const p = s.products.find((p) => p.id === t.target)!;
    orders.push({
      id: t.id,
      model: p.name,
      variant: t.variant || null,
      box: p.box,
      link: purchaseLink(p.link),
      repair: t.repair || "",
      test: true,
      handled: false,
    });
  }
  return { revision: s.revision, orders };
}

export function testTicket(
  s: State,
  target: string,
  id: string,
  now: number,
  position?: unknown,
): Ticket | null {
  const product = s.products.find((p) => p.id === target);
  if (!product || !purchaseLink(product.link)) return null;
  const pos = position ?? product.defaultPosition ?? 0;
  const variant = product.variants?.find((x) => x.position === pos);
  if (pos !== 0 && !variant) return null;
  const prior = visibleTickets(s).find((t) => t.test && t.target === target);
  if (
    prior &&
    (now - prior.at < 30000 ||
      (prior.status === "queued" && now - prior.at < 600000))
  )
    return null;
  return {
    id,
    target,
    productVersion: product.version,
    variant,
    test: true,
    status: "queued",
    at: now,
  };
}

export function repairTicket(
  t: Ticket,
  repair: Repair,
  id: string,
  now: number,
): Ticket | null {
  if (!retryable(t) || now - t.at > 86400000) return null;
  if (repair === "manual") return { ...t, repair, at: now };
  return {
    ...t,
    id,
    repair,
    status: "queued",
    reason: t.status as Failure,
    at: now,
  };
}

export function fromDevice(
  s: State,
  id: string,
  status: unknown,
  now: number,
): Ticket | null {
  if (typeof status !== "string") return null;
  const current = visibleTickets(s);
  let t = current.find((t) => t.id === id);
  if (!t) {
    const order = s.orders.find((o) => o.id === id && isLive(o));
    if (
      !order ||
      !purchaseLink(order.link) ||
      current.some((x) => !x.test && x.target === id)
    )
      return null;
    t = { id, target: id, at: now, test: false, status: "queued" };
  }
  if (now - t.at > 600000 || !nextSteps[t.status].some((x) => x === status))
    return null;
  return { ...t, status: status as DeviceStatus, at: now };
}

export function updateTicket(s: State, t: Ticket): State {
  const prior = visibleTickets(s).filter(
    (x) => x.target !== t.target || x.test !== t.test,
  );
  // Never lose the deduplication marker for an active order.
  return {
    ...s,
    revision: s.revision + 1,
    terminal: [
      t,
      ...prior.filter((x) => !x.test),
      ...prior.filter((x) => x.test).slice(0, 29),
    ],
  };
}
