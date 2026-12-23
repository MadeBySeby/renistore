import { parse } from "./meta";
import { receive, settings } from "./service";

type Message = {
  id?: string;
  from?: { id: string; username?: string };
  to?: { data?: { id: string }[] };
  created_time?: string;
  message?: string;
  is_deleted?: boolean;
  attachments?: { data?: { image_data?: { url?: string } }[] };
};
type Result = {
  data?: { id: string; messages?: { data?: Message[] } }[];
  error?: { code?: number; error_subcode?: number };
};

// One bounded read. Never follow Graph pagination URLs carrying access tokens.
export async function syncInstagram() {
  const env = process.env;
  const account = env.MAJA_IG_ACCOUNT;
  const page = env.MAJA_FB_PAGE;
  const version = env.MAJA_GRAPH_VERSION;
  const token = env.MAJA_FB_TOKEN;
  const result = {
    checked: 0,
    incoming: 0,
    recovered: 0,
    skipped: 0,
    code: 0,
    subcode: 0,
    issue: "",
    at: Date.now(),
  };
  if (
    !account ||
    !page ||
    !token ||
    !version ||
    !/^v\d+\.\d+$/.test(version) ||
    !/^\d+$/.test(page) ||
    env.MAJA_IG_LOGIN !== "facebook" ||
    !settings().instagram ||
    settings().testOnly
  ) {
    return {
      ...result,
      issue: "Instagram sync is unavailable in this configuration.",
    };
  }
  async function read(fields: string): Promise<Result> {
    const params = new URLSearchParams({
      platform: "instagram",
      fields,
      limit: "12",
    });
    const url =
      "https://graph.facebook.com/" +
      version +
      "/" +
      page +
      "/conversations?" +
      params;
    const res = await fetch(url, {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6500),
    });
    const data: Result = await res.json();
    if (!res.ok || !Array.isArray(data.data)) {
      result.code = Number(data.error?.code) || res.status;
      result.subcode = Number(data.error?.error_subcode) || 0;
      result.issue = "Instagram could not return conversations.";
      return {};
    }
    return data;
  }

  let response: Result;
  try {
    const fields = "id,messages.limit(12){id,created_time,from,to,message";
    response = await read(fields + ",attachments}");
    if (result.code === 100) {
      result.issue = "";
      result.code = result.subcode = 0;
      response = await read(fields + "}");
    }
  } catch {
    return { ...result, issue: "Instagram did not respond. Try again later." };
  }
  for (const thread of response.data ?? []) {
    result.checked++;
    const messages = thread.messages?.data;
    if (!messages?.length) {
      result.skipped++;
      continue;
    }
    // Recover in sender order. Only the latest, fresh, unanswered turn may trigger a reply.
    const time = (m: Message) => Date.parse(m.created_time || "");
    const sorted = messages
      .slice()
      .reverse()
      .sort((a, b) => time(a) - time(b));
    for (const m of sorted) {
      const at = time(m);
      const peer = m.from?.id;
      if (
        peer === account ||
        peer === page ||
        m.is_deleted ||
        at < result.at - 86400000
      )
        continue;
      if (
        !peer ||
        !m.id ||
        !Number.isFinite(at) ||
        at > result.at + 60000 ||
        m.to?.data?.length !== 1 ||
        ![account, page].includes(m.to.data[0].id)
      ) {
        result.skipped++;
        continue;
      }
      const media = m.attachments?.data || [];
      const [job] = parse(
        {
          object: "instagram",
          entry: [
            {
              id: account,
              messaging: [
                {
                  sender: { id: peer },
                  recipient: { id: account },
                  timestamp: at,
                  message: {
                    mid: m.id,
                    text: m.message,
                    is_unsupported: !m.message && !media.length,
                    attachments: media.map((a) => ({
                      type: a.image_data?.url ? "image" : "other",
                      payload: { url: a.image_data?.url },
                    })),
                  },
                },
              ],
            },
          ],
        },
        account,
      );
      if (!job) {
        result.skipped++;
        continue;
      }
      result.incoming++;
      const latest =
        sorted.at(-1) === m &&
        sorted.every((other) => other === m || time(other) < at);
      const fresh = latest && result.at - at <= 120000;
      if (
        await receive(job, { recover: true, fresh, username: m.from?.username })
      )
        result.recovered++;
    }
  }
  return result;
}
