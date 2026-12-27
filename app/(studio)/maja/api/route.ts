import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { syncInstagram } from "../instagram";
import { replySocial, socialEnabled, socialInbox, socialPhoto, socialSummaries, socialThread } from "../social";
import { summarize } from "../triage";
import { reviewAction } from "../review";
import { draftReply } from "../draft";
import { equal } from "../meta";
import { watchLookup, watchLookupEnabled } from "../watch-lookup";
import { dailyLookupLimit } from "../storage";
import { Conflict, getPhoto, list, operate, ready, settings } from "../service";

export const runtime = "nodejs";
const cookie = "maja_access";
const keys = () =>
  [process.env.MAJA_OWNER_KEY, process.env.MAJA_SECOND_KEY].filter(
    (k): k is string => !!k && k.length >= 32,
  );
const sign = (exp: string, key: string) =>
  createHmac("sha256", key)
    .update("maja/" + exp)
    .digest("hex");
function authorized(req: NextRequest) {
  const [exp, sig] = req.cookies.get(cookie)?.value.split(".") ?? [];
  return (
    Number(exp) > Date.now() && keys().some((k) => equal(sign(exp, k), sig))
  );
}
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers });
async function inbox(focus: string | null) {
  const live = focus === "social" && socialEnabled();
  return {
    rows: live ? [] : await list(focus),
    socialPage: live ? await socialInbox(null) : undefined,
    settings: {
      ...settings(),
      social: socialEnabled(),
      lookupLimit: watchLookupEnabled() ? dailyLookupLimit : 0,
    },
  };
}
export async function GET(req: NextRequest) {
  if (!authorized(req)) return json({ error: "Sign in" }, 401);
  try {
    if (req.nextUrl.searchParams.has("social")) {
      if (!socialEnabled()) return json({ error: "Social inbox disabled" }, 404);
      const batch = req.headers.get("x-maja-summaries");
      if (batch !== null) {
        const summaries = await socialSummaries(batch);
        return summaries ? json({ summaries }) : json({ error: "Invalid batch" }, 400);
      }
      const ref = req.nextUrl.searchParams.get("social");
      const handle = req.headers.get("x-maja-thread");
      const image = req.nextUrl.searchParams.get("image");
      if (image !== null) {
        if (!ref || !handle) return json({},404);
        const photo = await socialPhoto(ref, handle, image, req.nextUrl.searchParams.get("slot") || "").catch(()=>null);
        return photo ? new Response(new Uint8Array(photo), {headers:{
          ...headers, "Content-Type":"image/jpeg","Cross-Origin-Resource-Policy":"same-origin",
        }}) : json({error:"Photo unavailable"},404);
      }
      if (ref && handle) {
        const history = await socialThread(ref, handle);
        if (!history) return json({ error: "Refresh the chat list" }, 409);
        return req.headers.get("x-maja-summary")==="1" ? json({summary:summarize(history.messages,req.headers.get("x-maja-after") || undefined)}) : json({history});
      }
      return json(await socialInbox(ref));
    }
    const p = req.nextUrl.searchParams.get("photo");
    if (p) {
      const img = await getPhoto(p);
      return img
        ? new Response(new Uint8Array(img.bytes), {
            headers: { ...headers, "Content-Type": img.type },
          })
        : json({}, 404);
    }
    return json(await inbox(req.nextUrl.searchParams.get("focus")));
  } catch {
    return json({ error: "Inbox unavailable. Check storage." }, 503);
  }
}
export async function POST(req: NextRequest) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    req.headers.get("origin") !==
      (process.env.NODE_ENV === "production"
        ? "https://madebyseby.com"
        : req.nextUrl.origin)
  )
    return json({}, 403);
  if (Number(req.headers.get("content-length")) > 3300000) return json({}, 413);
  try {
    const text = await req.text();
    if (text.length > 3300000) return json({}, 413);
    const b = JSON.parse(text);
    if (b.login !== undefined) {
      const key = keys().find(
        (k) => typeof b.login === "string" && equal(k, b.login),
      );
      if (!key || !ready())
        return json({ error: "Access unavailable. Check setup or key." }, 401);
      const exp = String(Date.now() + 43200000);
      const res = json({
        ok: true,
        inbox: b.openSocial === true && socialEnabled() ? await inbox("social") : undefined,
      });
      res.cookies.set(cookie, exp + "." + sign(exp, key), {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/maja",
        maxAge: 43200,
      });
      return res;
    }
    if (b.logout) {
      const res = json({ ok: true });
      res.cookies.set(cookie, "", { maxAge: 0, path: "/maja" });
      return res;
    }
    if (!authorized(req)) return json({}, 401);
    if (b.socialReview !== undefined) {
      const result = await reviewAction(b.socialReview);
      return json(result.body, result.status);
    }
    if (b.socialDraft !== undefined) {
      const result = await draftReply(b.socialDraft);
      return json(result.body, result.status);
    }
    if (b.socialReply !== undefined) {
      const answer = await replySocial(b.socialReply);
      return json(answer.body, answer.status);
    }
    if (b.watchPhoto !== undefined) {
      const answer = await watchLookup(b.watchPhoto);
      return json(answer.body, answer.status);
    }
    if (b.sync === "instagram") return json(await syncInstagram());
    return json(await operate(b));
  } catch (e) {
    return e instanceof Conflict
      ? json(
          { error: "Inbox changed. Refresh and check before retrying." },
          409,
        )
      : json(
          {
            error:
              "Could not finish. Check inputs and refresh before retrying.",
          },
          400,
        );
  }
}
