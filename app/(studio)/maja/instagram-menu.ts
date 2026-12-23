import { questions } from "./questions";

// The three destinations are fixed. No user, thread or tracking data in links.
const actions = questions.map(({ title, topic }) => ({
  type: "web_url",
  title,
  url: "https://madebyseby.com/maja/faq?topic=" + topic,
}));

type Profile = {
  data?: {
    persistent_menu?: {
      locale?: string;
      call_to_actions?: Partial<(typeof actions)[number]>[];
    }[];
  }[];
  error?: { code?: number; error_subcode?: number };
  result?: string;
  success?: boolean;
};

export async function instagramMenu(install: boolean) {
  const {
    MAJA_GRAPH_VERSION: version,
    MAJA_FB_TOKEN: token,
    MAJA_FB_PAGE: page,
    MAJA_IG_ACCOUNT: ig,
    MAJA_IG_LOGIN: login,
    MAJA_META_TEST_ONLY: test,
  } = process.env;
  if (
    !version ||
    !/^v\d+\.\d+$/.test(version) ||
    !token ||
    !page ||
    !/^\d+$/.test(page) ||
    !ig ||
    login !== "facebook" ||
    test === "on"
  )
    return { state: "unavailable" };

  const endpoint =
    "https://graph.facebook.com/" +
    version +
    "/" +
    page +
    "/messenger_profile?platform=instagram";
  async function profile(write = false) {
    const res = await fetch(
      endpoint + (write ? "" : "&fields=persistent_menu"),
      {
        method: write ? "POST" : "GET",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(5500),
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: write
          ? JSON.stringify({
              persistent_menu: [
                { locale: "default", call_to_actions: actions },
              ],
            })
          : undefined,
      },
    );
    const payload: Profile = await res.json();
    if (!res.ok || payload.error)
      return {
        state: "error",
        code: Number(payload.error?.code) || res.status,
        subcode: Number(payload.error?.error_subcode) || 0,
        step: write ? "write" : "read",
      };
    if (write)
      return {
        state:
          payload.success || payload.result === "success" ? "saved" : "unknown",
      };
    if (!Array.isArray(payload.data)) return { state: "unknown" };
    if (!payload.data.length) return { state: "empty" };
    const menus = payload.data[0]?.persistent_menu;
    if (payload.data.length !== 1 || !Array.isArray(menus))
      return { state: "unknown" };
    if (!menus.length) return { state: "empty" };
    const items = menus[0].call_to_actions;
    const match =
      menus.length === 1 &&
      menus[0].locale === "default" &&
      items?.length === actions.length &&
      actions.every(
        (a, i) =>
          items[i]?.type === a.type &&
          items[i]?.title === a.title &&
          items[i]?.url === a.url,
      );
    return { state: match ? "active" : "other", count: items?.length };
  }
  try {
    const before = await profile();
    // Never overwrite a pre-existing or unrecognised menu.
    if (!install || before.state !== "empty") return before;
    const result = await profile(true);
    if (result.state === "error") return result;
    return { ...(await profile()), submitted: true };
  } catch {
    return { state: "unavailable" };
  }
}
