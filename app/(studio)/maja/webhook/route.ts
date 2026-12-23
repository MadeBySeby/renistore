import { equal, parse, signed } from "../meta";
import { receive } from "../service";

export const runtime = "nodejs";
export function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  if (
    params.get("hub.mode") === "subscribe" &&
    equal(
      params.get("hub.verify_token") || "",
      process.env.MAJA_VERIFY_TOKEN || "",
    )
  )
    return new Response(params.get("hub.challenge"), {
      headers: { "Content-Type": "text/plain" },
    });
  return new Response(null, { status: 403 });
}
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > 1500000)
    return new Response(null, { status: 413 });
  const raw = await req.text();
  const signature = req.headers.get("x-hub-signature-256") || "";
  const env = process.env;
  const fbSigned = signed(raw, signature, env.MAJA_FB_SECRET || "");
  const igSigned = env.MAJA_IG_LOGIN === "facebook"
    ? fbSigned
    : signed(raw, signature, env.MAJA_IG_SECRET || "");
  if (!(igSigned || fbSigned)) return new Response(null, { status: 403 });
  try {
    const body = JSON.parse(raw);
    const ig = body.object === "instagram";
    if (ig ? !igSigned : !fbSigned) return new Response(null, { status: 403 });
    const jobs = parse(
      body,
      (ig ? env.MAJA_IG_ACCOUNT : env.MAJA_FB_PAGE) || "",
    );
    for (const job of jobs) await receive(job);
    return new Response("EVENT_RECEIVED");
  } catch {
    return new Response(null, { status: 503 });
  }
}
