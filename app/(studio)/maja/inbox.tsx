"use client";
import { useInboxLanguage, InboxLanguage, LanguageButton } from "./language";

import { useEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiSend,
  FiAlertCircle,
  FiCheck,
  FiClock,
  FiCopy,
  FiExternalLink,
  FiInbox,
  FiShoppingBag,
  FiImage,
  FiShare,
  FiRefreshCw,
  FiPlus,
  FiLogOut,
  FiX,
  FiSearch,
  FiMail,
} from "react-icons/fi";
import { FaFacebookMessenger, FaInstagram, FaStore } from "react-icons/fa";
import { WatchLookup } from "./lookup";
import { MobileTabs, useMobileLayout } from "./mobile";
import { SocialInbox, type Draft } from "./social-inbox";
import type { SocialData } from "./social";
import {
  act,
  available,
  create,
  copyTranscript,
  type ManualInput,
  linkInstagram,
  type InstagramLink,
  inbound,
  record,
  safeProductLink,
  type Ticket,
  type Action,
  type Outcome,
  type Channel,
  type Source,
} from "./flow";

type Row = { ticket: Ticket; rev: number; alert: boolean; sending: boolean };
type Op = Action | ManualInput | InstagramLink | { kind: "retry" | "unlock" };
const channels = {
  Instagram: FaInstagram,
  Messenger: FaFacebookMessenger,
  Marketplace: FaStore,
};
const stages = {
  reply: "Review",
  check: "Photo check",
  confirm: "Confirming",
  ordered: "Confirmed",
  waiting: "Replied",
  done: "Closed",
};
const tabs = ["Inbox", "Photo checks", "Orders"] as const;
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tbilisi",
  hour: "2-digit",
  minute: "2-digit",
});
const time = (ms: number) => clock.format(ms);
function channelIcon(channel: Channel) {
  const Icon = channels[channel];
  return (
    <span className={"channel " + channel}>
      <Icon />
    </span>
  );
}
function seed(photo: string): Row[] {
  const now = Date.now(),
    offer = {
      variant: "Tissot PRX · შავი · 40 მმ",
      price: 250,
      box: true,
      boxUrl: "https://example.invalid/approved-box.jpg",
    };
  const one = create("dea103", "Instagram", "nino.k", false);
  const two = create("b70931", "Messenger", "Luka G.", false);
  const three = create("d10a32", "Instagram", "tako.b", false);
  const four = create("afe047", "Marketplace", "Giorgi");
  const message = (
    t: Ticket,
    text: string,
    mins: number,
    image?: string,
    ad?: string,
  ) => {
    const at = now - mins * 60000;
    const o = inbound(
      t,
      { mid: String(mins), text, at, image, ad },
      at,
      ad ? offer : undefined,
    );
    if (o.image) o.image = photo;
    record(t, o, at + 200, !t.manual);
  };
  message(one, "გამარჯობა, ასეთი საათი გაქვთ?", 2, photo);
  message(two, "ფასი?", 39, undefined, "29145");
  message(two, "როდის ჩამოვა?", 30);
  message(two, "შეკვეთა მინდა", 21);
  message(two, "ვადასტურებ", 9);
  message(three, "რა ღირს?", 48, undefined, "29145");
  message(three, "ყუთის ფოტო", 16);
  message(four, "35 მმ ლურჯი გაქვთ?", 25);
  return [one, two, three, four].map((ticket) => ({
    ticket,
    rev: 1,
    sending: false,
    alert: false,
  }));
}
declare global {
  interface Window {
    majaOpening?: Promise<Response | null>;
  }
}
async function call(path = "", body?: object) {
  const opening = window.majaOpening;
  delete window.majaOpening;
  const early = opening && !body && path === "?focus=social" ? await opening : null;
  const res = early ?? await fetch("/maja/api" + path, {
    cache: "no-store",
    redirect: "error",
    ...(body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const data = await res.json().catch(() => {
    throw new Error("Server unavailable. Try again later.");
  });
  if (!res.ok) throw new Error(data.error || "Sign in again");
  return data;
}
function photoFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (
      file.size > 2200000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    )
      return reject(new Error("Choose a JPEG, PNG or WebP under 2.2 MB."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Cannot open image"));
    reader.readAsDataURL(file);
  });
}
function logo() {
  return (
    <svg
      width="91"
      height="28"
      viewBox="0 0 335 100"
      fill="currentColor"
      fillRule="evenodd"
      role="img"
      aria-label="მაჯა"
    >
      <path d="M3 28H0C0 7 20 0 44 0C69 0 85 12 85 34V64C85 86 68 100 43 100C17 100 0 87 0 66C0 46 13 34 33 34C43 34 51 37 56 42V31C56 24 51 20 44 20C37 20 32 23 32 28Z M43 54C34 54 29 59 29 67C29 75 34 79 43 79C51 79 56 75 56 67C56 59 51 54 43 54Z" />
      {[84, 251].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 0)"}
          d="M3 49H32C28 66 31 77 42 77C50 77 54 71 54 63C54 44 23 31 26 1H57C55 20 84 34 84 62C84 86 67 100 42 100C12 100 -7 82 3 49Z"
        />
      ))}
      <path
        transform="translate(167 0)"
        d="M1 7L26 11V1H56V16L82 20V42L56 38C57 49 84 51 84 72C84 89 68 100 42 100C11 100 -5 87 2 63H31C28 73 33 80 42 80C50 80 55 76 55 69C55 57 26 62 26 34L1 30Z"
      />
    </svg>
  );
}
function Stage({ t }: { t: Ticket }) {
  const { tr } = useInboxLanguage();
  return <span className={"stage " + t.stage}>{tr(stages[t.stage])}</span>;
}
const errorMsg = (e: unknown) => (e instanceof Error ? e.message : "Try again");
export default function Inbox({ sample = "" }: { sample?: string }) {
  return (
    <InboxLanguage>
      <InboxContent sample={sample} />
    </InboxLanguage>
  );
}
function InboxContent({ sample }: { sample: string }) {
  const { tr } = useInboxLanguage();
  const demo = !!sample;
  const mobile = useMobileLayout();
  const [starting, setStarting] = useState(!demo);
  const [directThread, setDirectThread] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [signed, setSigned] = useState(demo);
  const [rows, setRows] = useState<Row[]>(() => (demo ? seed(sample) : []));
  const [config, setConfig] = useState({
    testOnly: false,
    send: false,
    email: false,
    auto: false,
    instagram: false,
    igSync: false,
    nativeInstagram: false,
    suiteUrl: "",
    facebook: false,
    lookupLimit: 0,
    social: false,
  });
  const [social, setSocial] = useState<SocialData | null>(null);
  const [lookup, setLookup] = useState<string | null>(null);
  const [active, setActive] = useState(demo ? "dea103" : "");
  const [tab, setTab] = useState<number>(0);
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(false);
  const [modal, setModal] = useState(false);
  const [manualChannel, setManualChannel] = useState<
    "Instagram" | "Marketplace"
  >("Marketplace");
  const [transcript, setTranscript] = useState(false);
  function addChat(channel: "Instagram" | "Marketplace") {
    setManualChannel(channel);
    setTranscript(false);
    setModal(true);
  }
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [access, setAccess] = useState("");
  const refreshId = useRef(0);
  const syncing = useRef(false);
  const [syncInfo, setSyncInfo] = useState("");
  const [metaEmpty, setMetaEmpty] = useState(false);
  const selected = rows.find((x) => x.ticket.id === active);
  const t = selected?.ticket;
  const filters = [
    rows,
    rows.filter((x) => x.ticket.stage === "check"),
    rows.filter((x) => x.ticket.sales.length),
  ];
  const visible = filters[tab].filter(({ ticket: t }) =>
    [t.name, t.channel, t.ad, t.offer?.variant, ...t.sales.map((x) => x.id)]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const unable = busy || !!selected?.sending;
  function flash(m: string) {
    setMessage(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 6400);
  }
  const timer = useRef<number>(0);
  async function refresh(initial = false, login?: string) {
    if (demo) return;
    const n = ++refreshId.current;
    const hash = location.hash.slice(1);
    const focus =
      !hash || /^social\/[0-9a-f]{32}$/.test(hash) ? "social" : hash;
    try {
      const signedIn = login === undefined ? null : await call("", { login, openSocial: focus === "social" });
      if (signedIn) setAccess("");
      const data = signedIn?.inbox ?? await call("?focus=" + encodeURIComponent(focus));
      if (n !== refreshId.current) return;
      setRows(data.rows);
      setConfig(data.settings);
      setSigned(true);
      if (initial) {
        setSocial(data.socialPage ?? null);
        setDirectThread(/^social\/([a-f0-9]{32})$/.exec(hash)?.[1] || "");
        if (focus === "watch" && data.settings.lookupLimit) setLookup("");
        const direct =
          focus && data.rows.find((x: Row) => x.ticket.id === focus);
        setActive((direct || data.rows[0])?.ticket.id || "");
        setDetail(!!direct);
      } else if (tab === 0 && data.rows.length) {
        setActive((old) => old || data.rows[0].ticket.id);
      }
    } catch (e) {
      if (n === refreshId.current) {
        if (errorMsg(e).includes("Sign in")) {
          setSigned(false);
          setDrafts({});
          setRows([]);
        } else flash(errorMsg(e));
      }
    }
  }
  useEffect(() => {
    if (!demo) void refresh(true).finally(() => setStarting(false));
  }, [demo]);
  useEffect(() => {
    if (!signed || demo || busy) return;
    const reloadVisible = () => {
      if (!document.hidden && !social) void refresh();
    };
    const poll = setInterval(reloadVisible, 20000);
    document.addEventListener("visibilitychange", reloadVisible);
    const focus = () => {
      if (social && /^(?:#social(?:\/[a-f0-9]{32})?)?$/.test(location.hash))
        return;
      void refresh(true);
    };
    window.addEventListener("hashchange", focus);
    return () => {
      clearInterval(poll);
      document.removeEventListener("visibilitychange", reloadVisible);
      window.removeEventListener("hashchange", focus);
    };
  }, [busy, demo, signed, tab, social]);
  async function sync(manual = false) {
    if (syncing.current || busy || !signed || !config.igSync || demo) return;
    syncing.current = true;
    try {
      const report = await call("", { sync: "instagram" });
      setMetaEmpty(!report.checked || !!report.issue);
      const status = report.issue
        ? report.issue +
          (report.code ? " " + tr("Meta error") + " " + report.code : "")
        : !report.checked
          ? tr("Meta returned no Instagram chats. Check Business Suite.")
          : "Instagram · " +
            report.checked +
            " " +
            tr("recent chats ·") +
            " " +
            report.recovered +
            " " +
            tr("new messages") +
            (report.skipped
              ? " " + tr("· check Instagram for missing details")
              : "");
      setSyncInfo(time(report.at) + " · " + status);
      if (manual) flash(status);
      if (report.recovered || manual) await refresh();
    } catch {
      setSyncInfo(tr("Could not sync. Check Instagram directly."));
      if (manual) flash(tr("Could not sync. Check Instagram directly."));
    } finally {
      syncing.current = false;
    }
  }
  useEffect(() => {
    if (!signed || demo || !config.igSync) return;
    const check = () => {
      if (
        !document.hidden &&
        location.hash &&
        !location.hash.startsWith("#social")
      )
        void sync();
    };
    check();
    const id = window.setInterval(check, 90000);
    return () => window.clearInterval(id);
  }, [signed, demo, config.igSync]);
  function choose(row?: Row) {
    setActive(row?.ticket.id || "");
    setDetail(!!row);
  }
  async function change(a: Op, name?: string, test = false) {
    if (busy) return false;
    setBusy(true);
    ++refreshId.current;
    try {
      let row: Row;
      if (demo) {
        const current = name
          ? create(
              Math.random().toString(16).slice(2, 10),
              (a.kind === "add" && a.channel) || "Marketplace",
              name,
            )
          : structuredClone(t!);
        const now = Date.now();
        let o: Outcome = {};
        if (a.kind === "linkInstagram") {
          linkInstagram(current, a.url);
        } else if (a.kind === "add" && a.transcript) {
          copyTranscript(current, a.text, now);
        } else if (a.kind === "add") {
          o = inbound(
            current,
            { mid: String(now), text: a.text, at: now, image: a.photo },
            now,
          );
        } else if (a.kind !== "retry" && a.kind !== "unlock")
          o = act(current, a as Action, now);
        if (o.image) o.image = sample;
        if (
          a.kind === "approve" &&
          current.offer?.box &&
          current.offer.variant === "Tissot PRX · შავი · 40 მმ"
        )
          current.offer.boxUrl = "https://example.invalid/approved-box.jpg";
        record(current, o, now, !current.manual);
        if (o.alert)
          flash(
            tr("Demo ·") +
              " " +
              (o.alert === "order"
                ? tr("Order confirmed. Email preview ready.")
                : o.alert === "photo"
                  ? tr("Photo queued for review.")
                  : tr("Review requested.")),
          );
        row = {
          ticket: current,
          sending: false,
          alert: false,
          rev: (selected?.rev || 0) + 1,
        };
      } else {
        row = await call("", {
          ...(name ? { name } : { id: t?.id, rev: selected?.rev }),
          action: a,
        });
        if (row.ticket.messages.at(-1)?.draft && !row.ticket.manual)
          flash(tr("Draft only. Check the original conversation."));
      }
      setRows((old) => [
        row,
        ...old.filter((v) => v.ticket.id !== row.ticket.id),
      ]);
      if (name || test || (tab === 1 && row.ticket.stage !== "check")) {
        setTab(0);
        setSearch("");
      }
      choose(row);
      setModal(false);
      return true;
    } catch (e) {
      flash(errorMsg(e));
      return false;
    } finally {
      setBusy(false);
    }
  }
  const banner = message && (
    <button className="toast" role="status" onClick={() => setMessage("")}>
      {tr(message)}
      <FiX />
    </button>
  );
  if (starting)
    return (
      <main className="login checking-login" role="status">
        {logo()}
        <span>{tr("Loading…")}</span>
      </main>
    );
  if (!signed)
    return (
      <main className="login">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await refresh(true, access.trim());
            } catch (e) {
              flash(errorMsg(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="line login-head">
            {logo()}
            <LanguageButton />
          </div>
          <h1>{tr("Team inbox")}</h1>
          <label>
            {tr("Private access key")}
            <input
              type="password"
              name="maja-access"
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              value={access}
              onChange={(e) => setAccess(e.target.value)}
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            {busy ? tr("Signing in…") : tr("Sign in")}
          </button>
          <a href="/maja/privacy">{tr("Privacy & data deletion")}</a>
        </form>
        {banner}
      </main>
    );
  if (social && config.social && !demo)
    return (
      <SocialInbox
        logo={logo()}
        suite={config.suiteUrl}
        initial={social}
        lookup={
          config.lookupLimit
            ? {
                limit: config.lookupLimit,
                run: (watchPhoto) => call("", { watchPhoto }),
              }
            : undefined
        }
        direct={directThread}
        mobile={mobile}
        drafts={drafts}
        setDrafts={setDrafts}
        logout={async () => {
          await call("", { logout: true });
          location.reload();
        }}
      />
    );
  return (
    <div className={"desk sales " + (detail ? "detail" : "")}>
      <header>
        {logo()}
        <span className="brand">{tr("Sales inbox")}</span>
        <div className="space" />
        <LanguageButton />
        {demo ? (
          <>
            <span className="mode">{tr("Demo · offline")}</span>
            <button
              aria-label={tr("Reset demo")}
              title={tr("Reset demo")}
              onClick={() => location.reload()}
            >
              <FiRefreshCw />
            </button>
          </>
        ) : (
          <>
            <span className="mode">
              {config.testOnly
                ? tr("Meta test mode")
                : t?.manual && t.channel === "Instagram"
                  ? tr("Manual copy")
                  : config.auto && config.send
                    ? tr("Auto replies")
                    : config.send
                      ? tr("Manual sends")
                      : tr("Drafts only")}
            </span>
            <button
              aria-label={tr("Refresh inbox")}
              onClick={() =>
                config.igSync && !syncing.current ? sync(true) : refresh()
              }
            >
              <FiRefreshCw />
            </button>
            <button
              aria-label={tr("Sign out")}
              onClick={async () => {
                await call("", { logout: true });
                location.reload();
              }}
            >
              <FiLogOut />
            </button>
          </>
        )}
      </header>
      <main className="shell">
        <aside className="rail">
          <div className="section">
            <h1>{tr("Conversations")}</h1>
            <button
              aria-label={tr("New manual conversation")}
              title={tr("New manual conversation")}
              className="primary small"
              disabled={busy}
              onClick={() => addChat("Marketplace")}
            >
              <FiPlus />
            </button>
          </div>
          <nav>
            {tabs.map((name, i) => (
              <button
                className={tab === i ? "current" : ""}
                key={name}
                onClick={() => {
                  setTab(i);
                  setSearch("");
                  setActive(filters[i][0]?.ticket.id || "");
                  setDetail(false);
                }}
              >
                {tr(name)} <b>{filters[i].length}</b>
              </button>
            ))}
          </nav>
          <label className="search">
            <FiSearch />
            <input
              placeholder={tr("Name, watch or order")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {!demo && config.social && !mobile && (
            <a className="secondary social-open" href="#social">
              <FiInbox /> {tr("Live messages")} <FiExternalLink />
            </a>
          )}
          {!demo && !!config.lookupLimit && !(mobile && config.social) && (
            <button className="secondary" onClick={() => setLookup("")}>
              <FiSearch /> {tr("Watch lookup")}
            </button>
          )}
          {!demo && config.instagram && (
            <div className="ig-access">
              <a
                href={
                  config.suiteUrl ||
                  "https://business.facebook.com/latest/inbox/all"
                }
                target="_blank"
                rel="noreferrer"
              >
                <FaInstagram /> {tr("Open Business Suite")} <FiExternalLink />
              </a>
              {metaEmpty && (
                <small>
                  {tr("Meta returned no Instagram chats. Check new DMs there.")}
                </small>
              )}
            </div>
          )}
          <div className="threads">
            {visible.map((row) => {
              const item = row.ticket;
              return (
                <button
                  className={"thread " + (item.id === active ? "selected" : "")}
                  key={item.id}
                  disabled={busy}
                  onClick={() => choose(row)}
                >
                  {channelIcon(item.channel)}
                  <span className="rest">
                    <span className="line">
                      <strong>{item.name}</strong>
                      <time>{time(item.updated)}</time>
                    </span>
                    <span className="snippet">
                      {tab === 2
                        ? item.sales.at(-1)?.offer.variant
                        : item.messages.filter((m) => m.side === "in").at(-1)
                            ?.text || tr("Image")}
                    </span>
                    <span className="line">
                      <Stage t={item} />
                      <small>
                        {item.ad ? tr("Ad ·") + " " + item.ad : item.channel}
                        {item.manual &&
                          item.channel === "Instagram" &&
                          " " + tr("· Manual")}
                      </small>
                    </span>
                  </span>
                </button>
              );
            })}
            {!visible.length && (
              <p className="note">{tr("No matching conversations")}</p>
            )}
          </div>
          <div className="manual-actions">
            <button className="add" onClick={() => addChat("Instagram")}>
              <FaInstagram /> {tr("Add Instagram chat")}
            </button>
            <button className="add" onClick={() => addChat("Marketplace")}>
              <FaStore /> {tr("Add Marketplace chat")}
            </button>
          </div>
          {!demo && (
            <details className="connections">
              <summary>{tr("Connections & sync")}</summary>
              <div>
                {tr("Facebook Page")}{" "}
                <b>
                  {config.facebook ? tr("Configured") : tr("Not connected")}
                </b>
              </div>
              <div>
                Instagram{" "}
                <b>
                  {config.instagram ? tr("Configured") : tr("Not connected")}
                </b>
              </div>
              {config.igSync && (
                <>
                  <p aria-live="polite">
                    {syncInfo || tr("Checking Instagram…")}
                  </p>
                  <button
                    className="add"
                    disabled={busy}
                    onClick={() => sync(true)}
                  >
                    <FiRefreshCw /> {tr("Sync Instagram")}
                  </button>
                </>
              )}
              <div>
                {tr("Email alerts")}{" "}
                <b>{config.email ? tr("Configured") : tr("Off")}</b>
              </div>
              <p className="note">
                {config.testOnly &&
                  tr(
                    "Meta is in test mode. Live customer messages and sending are off.",
                  ) + " "}
                {config.nativeInstagram &&
                  tr("Check suggested questions in Business Suite.") + " "}
                {tr("Manual chats are saved here only.")}
              </p>
              <a
                href="https://developers.facebook.com/apps/"
                target="_blank"
                rel="noreferrer"
              >
                {tr("Meta app settings ↗")}
              </a>
            </details>
          )}
        </aside>
        {t && selected ? (
          <article key={t.id}>
            <div className="top">
              <button
                aria-label={tr("Back to inbox")}
                className="back"
                onClick={() => {
                  setMessage("");
                  setDetail(false);
                }}
              >
                <FiArrowLeft />
              </button>
              {channelIcon(t.channel)}
              <div>
                <h2>{t.name}</h2>
                <small>
                  {t.channel}
                  {t.ad
                    ? " " + tr("/ Ad") + " " + t.ad
                    : t.manual
                      ? " " + tr("/ Manual")
                      : ""}
                </small>
              </div>
              <div className="space" />
              <Stage t={t} />
            </div>
            {t.manual && t.channel === "Instagram" && (
              <InstagramSource t={t} locked={unable} onAction={change} />
            )}
            <div className="content">
              <div className="chat">
                <div
                  className="history"
                  ref={(el) => {
                    if (el && el.dataset.count !== String(t.messages.length)) {
                      el.scrollTop = el.scrollHeight;
                      el.dataset.count = String(t.messages.length);
                    }
                  }}
                >
                  {t.messages.map((m, i) => (
                    <div key={i} className={"bubble " + m.side}>
                      <div>
                        {m.image && (
                          <a href={m.image} target="_blank" rel="noreferrer">
                            <img src={m.image} alt={tr("Watch attachment")} />
                          </a>
                        )}
                        {m.text && <p lang="ka">{m.text}</p>}
                      </div>
                      <small>
                        {m.copied
                          ? tr("Copied from Instagram")
                          : m.side === "out"
                            ? m.draft
                              ? tr("Draft ·") + " "
                              : tr("Maja ·") + " "
                            : t.manual && t.channel === "Instagram"
                              ? tr("Added ·") + " "
                              : ""}
                        {!m.copied && time(m.at)}
                      </small>
                      {m.draft && (
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(m.text);
                              flash(tr("Copied"));
                            } catch {
                              flash(
                                tr("Select the message to copy it manually"),
                              );
                            }
                          }}
                        >
                          <FiCopy /> {tr("Copy")}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {t.manual && t.messages.at(-1)?.draft && (
                  <button
                    className="add"
                    disabled={unable}
                    onClick={() => change({ kind: "copySent" })}
                  >
                    <FiCheck /> {tr("I sent this draft in")} {t.channel}
                  </button>
                )}
                <Composer
                  key={t.id}
                  onAction={change}
                  send={demo || config.send}
                  locked={unable}
                  t={t}
                />
              </div>
              <section className="work">
                {selected.alert && (
                  <div className="alert">
                    <FiMail /> {tr("Alert pending")}{" "}
                    {config.email ? (
                      <button
                        disabled={unable}
                        onClick={() => change({ kind: "retry" })}
                      >
                        {tr("Retry")}
                      </button>
                    ) : (
                      tr("· Email off")
                    )}
                  </div>
                )}
                {selected.sending && (
                  <button onClick={() => change({ kind: "unlock" })}>
                    {tr("Sending · recover after 60s if stalled")}
                  </button>
                )}
                <p className="reason">
                  <FiClock /> {tr(t.reason)}
                </p>
                {t.sales
                  .slice()
                  .reverse()
                  .map((s) => (
                    <div className="panel" key={s.id}>
                      <h3>
                        <FiShoppingBag />
                        {tr("Order #")}
                        {s.id}
                      </h3>
                      <p>{s.offer.variant}</p>
                      <b>
                        {s.offer.price} ₾ · {tr(s.state)}
                      </b>
                      <p className="note">
                        {s.offer.box ? tr("With box") : tr("Without box")}{" "}
                        {tr("· 10–12 days · 1 watch")}
                      </p>
                      {s.source && (
                        <a
                          href={s.source.link}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {tr("Supplier")} <FiExternalLink />
                        </a>
                      )}
                      {demo && (
                        <details>
                          <summary>{tr("Email preview")}</summary>
                          <p>{tr("Maja · Confirmed order")}</p>
                          <small>
                            {tr("Open this conversation in the private inbox")}
                          </small>
                        </details>
                      )}
                      {(s.state === "confirmed" ||
                        s.state === "processing") && (
                        <>
                          <button
                            disabled={unable}
                            className="primary"
                            onClick={() =>
                              change({
                                kind: "sale",
                                sale: s.id,
                                state:
                                  s.state === "confirmed"
                                    ? "processing"
                                    : "closed",
                              })
                            }
                          >
                            {s.state === "confirmed"
                              ? tr("Start processing")
                              : tr("Mark completed")}
                          </button>
                          <button
                            className="quiet"
                            disabled={unable}
                            onClick={() => {
                              if (confirm(tr("Cancel this order record?")))
                                void change({
                                  kind: "sale",
                                  sale: s.id,
                                  state: "cancelled",
                                });
                            }}
                          >
                            {tr("Cancel order")}
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                {t.photo && (
                  <Photo
                    src={t.photo}
                    flash={flash}
                    lookup={!demo && config.lookupLimit ? setLookup : undefined}
                  />
                )}
                {t.offer && (
                  <div className="panel">
                    <h3>{tr("Offer")}</h3>
                    <b>{t.offer.variant}</b>
                    <p>
                      {t.offer.price} ₾ ·{" "}
                      {t.offer.box ? tr("With box") : tr("Without box")}{" "}
                      {tr("· 10–12 days")}
                    </p>
                    {t.source && (
                      <a href={t.source.link} target="_blank" rel="noreferrer">
                        {tr("Supplier")} <FiExternalLink />
                      </a>
                    )}
                    {available(t) &&
                      t.stage !== "confirm" &&
                      !t.sales.some((s) =>
                        ["confirmed", "processing"].includes(s.state),
                      ) && (
                        <button
                          className="primary"
                          disabled={unable}
                          onClick={() => change({ kind: "ask" })}
                        >
                          {t.manual || (!demo && !config.send)
                            ? tr("Draft confirmation request")
                            : tr("Ask customer to confirm")}
                        </button>
                      )}
                  </div>
                )}
                <Verify
                  key={t.id + t.lastInbound + t.stage}
                  t={t}
                  demo={demo}
                  live={config.send}
                  onAction={change}
                  locked={unable}
                />
                {t.stage !== "done" && t.stage !== "ordered" && (
                  <button
                    className="quiet"
                    disabled={unable}
                    onClick={() => change({ kind: "resolve" })}
                  >
                    {tr("Close conversation")}
                  </button>
                )}
              </section>
            </div>
            {demo && !t.manual && (
              <div className="sim">
                <strong>{tr("Simulate customer")}</strong>
                {[
                  "ფასი?",
                  "როდის ჩამოვა?",
                  "ყუთის ფოტო",
                  "შეკვეთა მინდა",
                  "ვადასტურებ",
                ].map((text) => (
                  <button
                    key={text}
                    disabled={busy}
                    onClick={() =>
                      change({ kind: "add", text }, undefined, true)
                    }
                  >
                    {text}
                  </button>
                ))}
                <button
                  onClick={() =>
                    change(
                      { kind: "add", text: "ასეთი გაქვთ?", photo: sample },
                      undefined,
                      true,
                    )
                  }
                >
                  <FiImage /> {tr("Photo")}
                </button>
              </div>
            )}
          </article>
        ) : (
          <div className="empty">
            <FiInbox />
            <h2>{tr("Choose a conversation")}</h2>
            <p>
              {tr("Choose a chat or add one from Instagram or Marketplace.")}
            </p>
          </div>
        )}
      </main>
      {mobile && !demo && config.social && !detail && (
        <MobileTabs
          sales
          onLookup={config.lookupLimit ? () => setLookup("") : undefined}
        />
      )}
      {!demo && lookup !== null && !!config.lookupLimit && (
        <WatchLookup
          initial={lookup}
          limit={config.lookupLimit}
          run={(watchPhoto) => call("", { watchPhoto })}
          close={() => {
            setLookup(null);
            if (location.hash === "#watch")
              history.replaceState(
                history.state,
                "",
                location.pathname + location.search,
              );
          }}
        />
      )}
      {modal && (
        <div className="overlay">
          <form
            className="modal"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const file = data.get("photo") as File;
              try {
                const text = String(data.get("text")).trim();
                if (!text && !file?.size)
                  return flash(tr("Add text or a watch photo."));
                await change(
                  {
                    kind: "add",
                    text,
                    channel: manualChannel,
                    transcript,
                    photo: file?.size ? await photoFile(file) : undefined,
                  },
                  String(data.get("name")).trim(),
                );
              } catch (e) {
                flash(errorMsg(e));
              }
            }}
          >
            <div className="line">
              <h2>{tr("Manual chat")}</h2>
              <button type="button" onClick={() => setModal(false)}>
                <FiX />
              </button>
            </div>
            <p>
              {tr("Replies stay as drafts. Send them in the original chat.")}
            </p>
            <label>
              {tr("Channel")}
              <select
                value={manualChannel}
                onChange={(e) => {
                  setManualChannel(
                    e.target.value === "Instagram"
                      ? "Instagram"
                      : "Marketplace",
                  );
                  setTranscript(false);
                }}
              >
                <option>Marketplace</option>
                <option>Instagram</option>
              </select>
            </label>
            {manualChannel === "Instagram" && (
              <label className="tick">
                <input
                  type="checkbox"
                  checked={transcript}
                  onChange={(e) => setTranscript(e.target.checked)}
                />
                {tr("Copy chat history without generating a reply")}
              </label>
            )}
            <label>
              {tr("Name or alias")}
              <input name="name" maxLength={65} required pattern=".*\S.*" />
            </label>
            <label>
              {transcript ? tr("Chat history") : tr("Customer message")}
              <textarea
                name="text"
                rows={transcript ? 5 : 2}
                maxLength={transcript ? 30000 : 2500}
              />
            </label>
            {transcript ? (
              <small>
                {tr(
                  "Enter one message per line, oldest first. Start replies you already sent with “Maja: ”. Up to 70 lines.",
                )}
              </small>
            ) : (
              <label>
                {tr("Watch photo")}
                <input
                  type="file"
                  name="photo"
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
            )}
            <button disabled={busy} className="primary">
              {tr("Add conversation")}
            </button>
          </form>
        </div>
      )}
      {banner}
    </div>
  );
}

type Props = {
  t: Ticket;
  locked: boolean;
  onAction: (a: Op) => Promise<boolean>;
};
function InstagramSource({ t, locked, onAction }: Props) {
  const { tr } = useInboxLanguage();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const chat = t.instagramThreadId
    ? "https://www.instagram.com/direct/t/" + t.instagramThreadId + "/"
    : "";
  return (
    <div className="ig-source">
      <div className="line">
        <span>{tr("New DMs stay on Instagram. This copy doesn’t sync.")}</span>
        <a
          href={chat || "https://www.instagram.com/direct/inbox/"}
          target="_blank"
          rel="noreferrer"
        >
          <FaInstagram /> {chat ? tr("Open live chat") : tr("Open Instagram")}{" "}
          <FiExternalLink />
        </a>
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            setEditing(!editing);
            setError("");
          }}
        >
          {editing ? tr("Cancel") : chat ? tr("Edit link") : tr("Link chat")}
        </button>
      </div>
      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const url = String(
              new FormData(e.currentTarget).get("url") || "",
            ).trim();
            try {
              linkInstagram({ ...t }, url);
            } catch {
              setError(
                tr(
                  "Use a link like https://www.instagram.com/direct/t/123456/.",
                ),
              );
              return;
            }
            if (await onAction({ kind: "linkInstagram", url }))
              setEditing(false);
          }}
        >
          <label>
            {tr("Instagram chat URL")} {chat && tr("(clear to remove)")}
            <input
              name="url"
              defaultValue={chat}
              required={!chat}
              autoComplete="off"
              maxLength={512}
              placeholder="https://www.instagram.com/direct/t/…"
            />
          </label>
          <button className="primary small" disabled={locked}>
            {tr("Save link")}
          </button>
          {error && <small role="alert">{tr(error)}</small>}
        </form>
      )}
    </div>
  );
}

function Composer({ t, locked, onAction, send }: Props & { send: boolean }) {
  const { tr } = useInboxLanguage();
  const [text, setText] = useState("");
  const [customer, setCustomer] = useState(t.manual);
  const [file, setFile] = useState<File>();
  const [warning, setWarning] = useState("");
  return (
    <form
      className="compose"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const action: Op = customer
            ? {
                kind: "add",
                text,
                photo: file ? await photoFile(file) : undefined,
              }
            : { kind: "reply", text };
          if (await onAction(action)) {
            setText("");
            setFile(undefined);
            setWarning("");
          }
        } catch (e) {
          setWarning(errorMsg(e));
        }
      }}
    >
      {t.manual && (
        <div className="line">
          <button
            type="button"
            className={customer ? "chosen" : ""}
            onClick={() => {
              setCustomer(true);
              setText("");
            }}
          >
            {tr("Customer message")}
          </button>
          <button
            type="button"
            className={!customer ? "chosen" : ""}
            onClick={() => {
              setCustomer(false);
              setText("");
              setFile(undefined);
            }}
          >
            {tr("Team draft")}
          </button>
        </div>
      )}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={
          customer
            ? tr("Paste the customer’s next message")
            : tr("Write a reply…")
        }
        maxLength={customer ? 2500 : 940}
      />
      {customer && (
        <input
          type="file"
          key={file?.name || "empty"}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      )}
      {warning && <small>{tr(warning)}</small>}
      <div className="line">
        <small>
          {t.manual
            ? tr("Manual chat")
            : send
              ? tr("Review before sending")
              : tr("Replies are drafts")}
        </small>
        <button
          className="primary"
          disabled={locked || (!text.trim() && !file)}
        >
          <FiSend />
          {customer ? tr("Add") : t.manual || !send ? tr("Draft") : tr("Reply")}
        </button>
      </div>
    </form>
  );
}
function Photo({
  src,
  flash,
  lookup,
}: {
  src: string;
  flash: (s: string) => void;
  lookup?: (url: string) => void;
}) {
  const { tr } = useInboxLanguage();
  async function share() {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const ext = blob.type.split("/")[1];
      const file = new File([blob], "watch." + ext, { type: blob.type });
      if (navigator.canShare?.({ files: [file] }))
        await navigator.share({ files: [file] });
      else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        flash(tr("Save the photo, then use image search in Pinduoduo."));
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        flash(
          tr("Open the photo in the original chat and share it from there."),
        );
    }
  }
  return (
    <div className="photo">
      <h3>
        <FiImage />
        {tr("Customer photo")}
      </h3>
      <button
        className="pic"
        aria-label={tr("Share customer photo")}
        onClick={share}
      >
        <img src={src} alt={tr("Customer watch")} />
      </button>
      {lookup && (
        <button className="primary" onClick={() => lookup(src)}>
          <FiSearch /> {tr("Identify this watch")}
        </button>
      )}
      <button className="secondary" onClick={share}>
        <FiShare />
        {tr("Share to Maja Search")}
      </button>
      <small>
        {tr(
          "On iPhone, run the shortcut and choose the saved photo in Pinduoduo.",
        )}
      </small>
    </div>
  );
}
function Verify({
  t,
  locked,
  demo,
  live,
  onAction,
}: Props & { demo: boolean; live: boolean }) {
  const { tr } = useInboxLanguage();
  const [variant, setVariant] = useState("");
  const [price, setPrice] = useState("");
  const [link, setLink] = useState("");
  const [box, setBox] = useState(true);
  const [checks, setChecks] = useState([false, false, false]);
  const can =
    checks.every(Boolean) &&
    variant.trim().length >= 4 &&
    Number.isInteger(+price) &&
    +price > 0 &&
    +price <= 99999 &&
    safeProductLink(link);
  const draft = t.manual || (!demo && !live);
  return (
    <details
      className="verify"
      open={t.stage === "check" || (!t.offer && t.stage === "reply")}
    >
      <summary>
        {t.offer ? tr("Recheck supplier") : tr("Verify supplier")}
      </summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!can) return;
          const src: Source = {
            link,
            reviews: checks[0],
            identity: checks[1],
            packaging: checks[2],
          };
          const result = await onAction({
            kind: "approve",
            source: src,
            offer: { variant: variant.trim(), price: +price, box },
          });
          if (result) setChecks([false, false, false]);
        }}
      >
        {demo && (
          <button
            type="button"
            className="example"
            onClick={() => {
              setVariant("Tissot PRX · შავი · 40 მმ");
              setPrice("250");
              setLink("https://mobile.yangkeduo.com/demo");
              setBox(true);
            }}
          >
            {tr("Fill demo PRX · 250 ₾")}
          </button>
        )}
        <label>
          {tr("Exact variant")}
          <input
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            maxLength={100}
            placeholder={tr("Model, size, dial, movement")}
          />
        </label>
        <div className="pair">
          <label>
            {tr("Price · GEL")}
            <input
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="₾"
            />
          </label>
          <label>
            {tr("Packaging")}
            <select
              value={box ? "yes" : "no"}
              onChange={(e) => setBox(e.target.value === "yes")}
            >
              <option value="yes">{tr("With box")}</option>
              <option value="no">{tr("No box")}</option>
            </select>
          </label>
        </div>
        <label>
          {tr("Supplier link")}
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value.trim())}
            placeholder="https://mobile.yangkeduo.com/…"
          />
        </label>
        {link && !safeProductLink(link) && (
          <small>
            {tr("Use a direct Pinduoduo or Yangkeduo product link.")}
          </small>
        )}
        {[
          tr("Credible buyer reviews"),
          tr("Exact variant and authenticity verified"),
          tr("Price, box and 10–12 days checked"),
        ].map((s, i) => (
          <label className="tick" key={i}>
            <input
              type="checkbox"
              checked={checks[i]}
              onChange={() =>
                setChecks(checks.map((x, j) => (j === i ? !x : x)))
              }
            />
            {s}
          </label>
        ))}
        <small>
          <FiAlertCircle /> {tr("Hidden logo or no reviews? Keep it on hold.")}
        </small>
        {variant && price && (
          <div className="preview" lang="ka">
            {variant} — {price} ₾.{" "}
            {box ? "ყუთი მოჰყვება." : "ყუთი არ მოჰყვება."} სავარაუდო ჩამოსვლის
            ვადაა 10–12 დღე.
          </div>
        )}
        <button disabled={locked || !can} className="primary">
          <FiCheck /> {draft ? tr("Approve & draft") : tr("Approve & reply")}
        </button>
        <button
          type="button"
          className="quiet"
          disabled={locked}
          onClick={() => {
            if (
              confirm(tr("Tell the customer this watch could not be verified?"))
            )
              void onAction({ kind: "decline" });
          }}
        >
          {draft ? tr("Draft unavailable reply") : tr("Reply unavailable")}
        </button>
      </form>
    </details>
  );
}
