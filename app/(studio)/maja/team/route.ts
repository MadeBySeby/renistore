import {
  purchaseQueue,
  terminalQueue,
  visibleTickets,
  updateTicket,
  testTicket,
  repairTicket,
  fromDevice,
  type Repair,
  type Ticket,
} from "./purchases";
import { diagnose } from "./terminal-ai";
import { mobileChat } from "./chat";
import { NextRequest, NextResponse, after } from "next/server";
import { createHmac, randomUUID } from "node:crypto";
import {
  teamRead,
  teamWrite,
  removeTeamImage,
  onNetlify,
  configured,
} from "../storage";
import { equal } from "../meta";
import { watchLookup, watchLookupEnabled } from "../watch-lookup";
import {
  change,
  check,
  empty,
  identifier,
  options,
  Invalid,
  type State,
  type TeamEvent,
} from "./model";
export const runtime = "nodejs";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { headers, status });
const keys = () =>
  [process.env.MAJA_OWNER_KEY, process.env.MAJA_SECOND_KEY].map((k) =>
    k && k.length >= 32 ? k : "",
  );
function auth(r: NextRequest) {
  const h = r.headers.get("authorization") || "";
  check(onNetlify() && configured(), 503);
  const index = keys().findIndex((k) => k && equal(h, "Bearer " + k));
  check(index !== -1, 401);
  return index === 0 ? "owner" : "partner";
}
function fail(e: unknown) {
  return json(
    { error: "request failed" },
    e instanceof Invalid ? e.status : 503,
  );
}
const mac = (key: string, msg: string) =>
  createHmac("sha256", key).update(msg).digest("hex");
type Device = { actor: string; token: string; at: number };
async function notify(event: TeamEvent) {
  const devices = (await teamRead<Device[]>("devices"))?.value || [];
  const messages = devices
    .filter((d) => d.actor !== event.actor && Date.now() - d.at < 90 * 86400000)
    .map((d) => ({
      to: d.token,
      title: "მაჯა",
      body: {
        created: "ახალი შეკვეთა",
        paid: "გადახდა დადასტურდა",
        halfPaid: "შეკვეთის ნახევარი გადახდილია",
        unpaid: "გადახდის სტატუსი შეიცვალა",
        stage: "შეკვეთის ეტაპი შეიცვალა",
        deleted: "შეკვეთა წაიშალა",
      }[event.action],
      sound: "default",
      channelId: "orders",
      data: { tab: "orders", seq: event.seq },
    }));
  if (!messages.length) return;
  const r = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messages),
    signal: AbortSignal.timeout(5000),
  });
  if (
    !r.ok ||
    ((await r.json()).data || []).some(
      (v: { status: string }) => v.status !== "ok",
    )
  )
    console.warn("Maja push not accepted");
}
// Status submission is bound to one queued task and expires. A device
// credential alone still cannot post to any endpoint.
function reportToken(owner: string, id: string, expires: string) {
  return (
    expires + "." + mac(owner, "maja/terminal/status/" + id + "/" + expires)
  );
}
function terminalAuth(req: NextRequest, id: string) {
  const [owner] = keys();
  check(onNetlify() && configured() && owner, 503);
  const auth = req.headers.get("authorization") || "";
  const until = /^Bearer (\d{13})\./.exec(auth)?.[1];
  check(
    until &&
      Number(until) > Date.now() &&
      equal(auth, "Bearer " + reportToken(owner, id, until)),
    401,
  );
}
async function terminalAlert(t: Ticket) {
  if (t.test) return;
  const body =
    t.status === "verification"
      ? "საჭიროა დადასტურება. შეამოწმე Xiaomi."
      : t.status === "matched"
        ? "ვარიანტი ემთხვევა. გადაამოწმე Xiaomi-ზე."
        : t.status === "mismatch"
          ? "შეამოწმე ფერი ან სამაჯური Xiaomi-ზე."
          : t.status === "options"
            ? "აირჩიე საათის ვარიანტი Xiaomi-ზე."
            : t.status === "payment"
              ? "გადაამოწმე გადახდა ოფიციალურ აპში."
              : "საათის შესაძენად საჭიროა შენი ჩარევა. გახსენი „მაჯა“.";
  const devices = (await teamRead<Device[]>("devices"))?.value || [];
  const messages = devices
    .filter((d) => Date.now() - d.at < 90 * 86400000)
    .map((d) => ({
      to: d.token,
      title: "მაჯა · Xiaomi",
      body,
      sound: "default",
      channelId: "orders",
      data: { tab: "orders" },
    }));
  if (!messages.length) return;
  const r = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messages),
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error("push");
}

// The restricted device can only advance a valid ticket, never create a
// product, edit an order, call AI or return a team snapshot.
async function terminalMutation(b: Record<string, unknown>, actor?: string) {
  const id = identifier(b.id);
  const task = randomUUID();
  let action: Repair | undefined;
  for (let attempt = 0; attempt < 4; attempt++) {
    const snap = await teamRead<State>("state");
    check(snap, 409);
    const s = snap.value;
    let t: Ticket | null;
    if (!actor) {
      check(Object.keys(b).length === 2 && typeof b.status === "string");
      const old = visibleTickets(s).find((x) => x.id === id);
      if (old && old.status === b.status) return json({ ok: true });
      t = fromDevice(s, id, b.status, Date.now());
    } else if (b.op === "purchase.test") {
      check(
        s.products.some((p) => p.id === id && p.version === b.productVersion),
        409,
      );
      t = testTicket(s, id, task, Date.now(), b.position);
      // Allow a seller row to be tested before it is saved as a product default.
      if (t && b.probe && b.position === 0)
        t.variant = options([b.probe], 0).variants[0];
    } else {
      const ticket = visibleTickets(s).find((x) => x.id === id);
      check(ticket && ticket.at === b.at, 409);
      action = action || (await diagnose(ticket));
      t = repairTicket(ticket, action, task, Date.now());
    }
    check(t, 409);
    const state = updateTicket(s, t);
    check(JSON.stringify(state).length < 3000000, 413);
    if (await teamWrite("state", state, snap.etag)) {
      if (!actor && t.status !== "opening" && !t.test) {
        const alert = t;
        after(() =>
          terminalAlert(alert).catch(() =>
            console.warn("Terminal push failed"),
          ),
        );
      }
      return json(
        actor ? { ...state, actor, ai: watchLookupEnabled() } : { ok: true },
      );
    }
  }
  throw new Invalid(409);
}
export async function GET(req: NextRequest) {
  try {
    // Read-only device credential. It cannot authenticate to auth(), including POST.
    const params = req.nextUrl.searchParams;
    if (params.get("view") === "purchases") {
      const [owner] = keys();
      check(onNetlify() && configured() && owner, 503);
      check(
        equal(
          req.headers.get("authorization") || "",
          "Bearer " + mac(owner, "maja/purchases/mi9t/v1"),
        ),
        401,
      );
      const state = (await teamRead<State>("state"))?.value || empty();
      if (params.get("since") === String(state.revision))
        return new Response(null, { status: 204, headers });
      if (params.get("format") === "2") {
        const next = terminalQueue(state, Date.now());
        const expires = String(Date.now() + 12 * 60000);
        return json({
          ...next,
          orders: next.orders.map((o) => ({
            ...o,
            receipt: reportToken(owner, o.id, expires),
          })),
        });
      }
      return json(purchaseQueue(state));
    }
    // The webview receives a short-lived handoff, never the operator's key.
    const ticket = req.headers.get("x-maja-handoff");
    if (ticket) {
      const [until, sig] = ticket.split(".");
      check(Number(until) > Date.now() && !!sig, 401);
      const k = keys().find(
        (key) => key && equal(mac(key, "app-inbox/" + until), sig),
      );
      check(k, 401);
      const exp = String(Date.now() + 43200000);
      const res = NextResponse.redirect("https://madebyseby.com/maja", {
        status: 303,
        headers,
      });
      res.cookies.set("maja_access", exp + "." + mac(k, "maja/" + exp), {
        secure: true,
        httpOnly: true,
        sameSite: "strict",
        path: "/maja",
        maxAge: 43200,
      });
      return res;
    }
    const actor = auth(req);
    const q = req.nextUrl.searchParams;
    if (q.has("photo")) {
      const file = await teamRead<string>(
        "image/" + identifier(q.get("photo")),
      );
      check(file, 404);
      return json({ image: file.value });
    }
    const s = (await teamRead<State>("state"))?.value || empty();
    if (q.get("since") === String(s.revision))
      return new Response(null, { status: 204, headers });
    if (q.has("events"))
      return json({ events: s.events, revision: s.revision, actor });
    return json({ ...s, actor, ai: watchLookupEnabled() });
  } catch (e) {
    return fail(e);
  }
}
export async function POST(req: NextRequest) {
  try {
    if (req.nextUrl.searchParams.get("view") === "terminal") {
      check(
        req.headers.get("content-type")?.startsWith("application/json"),
        415,
      );
      check(Number(req.headers.get("content-length")) <= 200, 413);
      const raw = await req.text();
      check(raw.length <= 200, 413);
      const body = JSON.parse(raw);
      check(body && typeof body === "object" && !Array.isArray(body));
      terminalAuth(req, identifier(body.id));
      return await terminalMutation(body);
    }
    const actor = auth(req);
    check(req.headers.get("content-type")?.startsWith("application/json"), 415);
    check(Number(req.headers.get("content-length")) <= 2500000, 413);
    const raw = await req.text();
    check(raw.length <= 2500000, 413);
    const b = JSON.parse(raw) as Record<string, unknown>;
    check(b && typeof b === "object");
    if (b.op === "purchase.test" || b.op === "purchase.help")
      return await terminalMutation(b, actor);
    if (typeof b.op === "string" && b.op.startsWith("chat.")) {
      const result = await mobileChat(b);
      return json(result.body, result.status);
    }
    if (b.op === "inbox") {
      const until = String(Date.now() + 30000);
      return json({
        ticket:
          until +
          "." +
          mac(keys()[actor === "owner" ? 0 : 1], "app-inbox/" + until),
      });
    }
    if (b.op === "lookup") {
      const answer = await watchLookup(b.image);
      return json(answer.body, answer.status);
    }
    if (b.op === "device") {
      const token = b.token;
      check(
        typeof token === "string" &&
          /^(ExponentPushToken|ExpoPushToken)\[[\w-]{10,200}\]$/.test(token),
      );
      for (let t = 0; t < 4; t++) {
        const snap = await teamRead<Device[]>("devices");
        const devices = (snap?.value || []).filter((d) => d.token !== token);
        if (!b.remove) devices.unshift({ actor, token, at: Date.now() });
        if (await teamWrite("devices", devices.slice(0, 10), snap?.etag))
          return json({ ok: true });
      }
      throw new Invalid(409);
    }
    let photo: string | undefined;
    if (b.op === "product" && b.image) {
      check(
        typeof b.image === "string" &&
          /^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(b.image),
      );
      const sharp = (await import("sharp")).default;
      const bytes = await sharp(Buffer.from(b.image.split(",")[1], "base64"), {
        limitInputPixels: 4000000,
      })
        .rotate()
        .resize(800, 800, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer()
        .catch(() => null);
      check(bytes);
      photo = randomUUID();
      await teamWrite(
        "image/" + photo,
        "data:image/jpeg;base64," + bytes.toString("base64"),
      );
    }
    let committing = false;
    try {
      for (let t = 0; t < 4; t++) {
        const snap = await teamRead<State>("state");
        const { state, event, obsolete } = change(
          snap?.value || empty(),
          b,
          actor,
          photo,
        );
        committing = true;
        if (await teamWrite("state", state, snap?.etag)) {
          if (obsolete)
            after(() =>
              removeTeamImage(obsolete).catch(() =>
                console.warn("Maja image cleanup failed"),
              ),
            );
          if (event)
            after(() =>
              notify(event).catch(() => console.warn("Maja push failed")),
            );
          return json({ ...state, actor, ai: watchLookupEnabled() });
        }
        committing = false;
      }
      throw new Invalid(409);
    } catch (e) {
      if (photo && !committing) await removeTeamImage(photo).catch(() => {});
      throw e;
    }
  } catch (e) {
    return fail(e instanceof SyntaxError ? new Invalid() : e);
  }
}
