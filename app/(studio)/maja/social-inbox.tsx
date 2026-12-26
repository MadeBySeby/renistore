"use client";
import { useInboxLanguage, LanguageButton } from "./language";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiExternalLink,
  FiInbox,
  FiImage,
  FiLogOut,
  FiMail,
  FiMessageCircle,
  FiRefreshCw,
  FiSearch,
  FiSend,
  FiUser,
  FiWatch,
  FiZap,
} from "react-icons/fi";
import { ChatPhoto, type PhotoLookup } from "./chat-photo";
import { FaFacebookMessenger, FaInstagram } from "react-icons/fa";
import type { SocialData, SocialHistory } from "./social";
import { boundary, summarize, withReview, reasons, type Review, type Summary } from "./triage";

const chatDate = (ka: boolean) =>
  new Intl.DateTimeFormat(ka ? "ka-GE" : "en-GB", {
    day: ka ? "2-digit" : "numeric",
    month: ka ? "2-digit" : "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tbilisi",
  });
const chatDates = { ka: chatDate(true), en: chatDate(false) };
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Tbilisi",
});
const elapsed = (at: number, now: number, ka: boolean) => {
  const mins = Math.max(0, Math.floor((now - at) / 60000));
  if (ka && at)
    return mins < 1
      ? "ახლახან"
      : mins < 60
        ? mins + " წთ"
        : mins < 1440
          ? Math.floor(mins / 60) + " სთ" + (mins % 60 ? " " + (mins % 60) + " წთ" : "")
          : Math.floor(mins / 1440) + " დღე";
  return !at
    ? "–"
    : mins < 1
      ? "Just now"
      : mins < 60
        ? mins + "m"
        : mins < 1440
          ? Math.floor(mins / 60) + "h " + (mins % 60) + "m"
          : Math.floor(mins / 1440) + "d";
};
const states: Record<string, string> = {
  ok: "Connected",
  recent: "Latest 30 chats",
  error: "Check connection",
  unlinked: "Not linked",
};
const overdueMs = 15 * 60_000;
type Row = SocialData["rows"][number];
type Draft = {
  text: string;
  requestId: string;
  support?: boolean;
  note?: string;
  busy?: boolean;
  generating?: boolean;
  basedOn?: string;
};
type Loaded = { history?: SocialHistory; summary?: Summary; error?: boolean; checked: number; stamp: string };
const empty: Draft = { text: "", requestId: "" };
const endpoint = "/maja/api?social=";
const version = (r: Row) => r.at + "|" + r.preview;
const marksKey = "maja-seen-v1";
function seenBefore(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(marksKey) || "{}") || {};
  } catch {
    return {};
  }
}
function avatar(row: Row) {
  const letters = row.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => Array.from(x)[0])
    .join("");
  return (
    <span aria-hidden="true" className={"portrait p" + (row.ref.charCodeAt(0) % 5)}>
      {letters}
      <i className={row.channel}>{row.channel === "Instagram" ? <FaInstagram /> : <FaFacebookMessenger />}</i>
    </span>
  );
}
type Filter = "All" | "New" | "Needs reply" | "Review" | "Done";
export function SocialInbox({
  logo,
  suite,
  initial,
  direct,
  lookup,
  logout,
}: {
  logo: ReactNode;
  suite: string;
  initial: SocialData;
  direct: string;
  lookup?: PhotoLookup;
  logout: () => Promise<void>;
}) {
  const { ka, tr } = useInboxLanguage();
  const date = ka ? chatDates.ka : chatDates.en;
  const [focus, select] = useState(direct);
  const [data, setData] = useState(initial);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retry, reload] = useState(0);
  const [cache, setCache] = useState<Record<string, Loaded>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [seen, setSeen] = useState(seenBefore);
  const [clockNow, setNow] = useState(Date.now);
  const [marking, setMarking] = useState("");
  const pending = useRef(new Set<string>());
  const reads = useRef(new Map<string, AbortController>());
  const selected = data.rows.find((t) => t.ref === focus);
  const draft = drafts[focus] ?? empty;
  const entry = cache[focus];
  const history = entry?.history;
  const chatPanel = useRef<HTMLDivElement>(null);
  const active = useRef(direct);
  const previous = useRef(initial);
  const update = (id: string, change: Partial<Draft>) =>
    setDrafts((old) => ({ ...old, [id]: { ...(old[id] ?? empty), ...change } }));
  function flag(id: string, review: Review) {
    setData((d) => ({ ...d, rows: d.rows.map((r) => (r.ref === id ? { ...r, review } : r)) }));
  }

  async function load(row: Row, force = false, lite = false) {
    const id = row.ref;
    const prev = reads.current.get(id);
    if (prev && !force) return;
    prev?.abort();
    const controller = new AbortController();
    const signal = controller.signal;
    reads.current.set(id, controller);
    try {
      const after = boundary(row.review);
      const res = await fetch(endpoint + encodeURIComponent(id), {
        headers: {
          "X-Maja-Thread": row.handle,
          ...(lite ? { "X-Maja-Summary": "1" } : {}),
          ...(lite && after ? { "X-Maja-After": after } : {}),
        },
        cache: "no-store",
        signal,
        redirect: "error",
      });
      if (res.status === 401) {
        location.reload();
        return;
      }
      if (!res.ok) throw Error("Unavailable");
      const result = await res.json();
      if (!signal.aborted && (result.history || result.summary)) {
        const summary: Summary = result.summary ?? summarize(result.history.messages, after);
        setCache((old) => ({
          ...old,
          [id]: { history: result.history, summary, checked: Date.now(), stamp: version(row) },
        }));
      }
    } catch {
      if (!signal.aborted)
        setCache((old) => ({
          ...old,
          [id]: { ...old[id], error: true, checked: Date.now(), stamp: version(row) },
        }));
    } finally {
      if (reads.current.get(id) === controller) reads.current.delete(id);
    }
  }

  useEffect(() => {
    const requests = reads.current;
    active.current = direct;
    select(direct);
    previous.current = initial;
    setData(initial);
    const row = initial.rows.find((t) => t.ref === direct);
    if (row) void load(row, true);
    return () => {
      for (const c of requests.values()) c.abort();
      requests.clear();
    };
  }, [initial, direct]);

  // The provider's unread count includes already-answered turns. Read direction
  // and topic only for new/changed rows, with two background reads at most.
  useEffect(() => {
    if (document.hidden) return;
    for (const row of data.rows) {
      if (reads.current.size >= 2) break;
      const item = cache[row.ref];
      if (row.ref === focus && !item?.history && (!item?.error || Date.now() - item.checked > 15000)) {
        void load(row);
      } else if (
        row.ref !== focus &&
        (!item || item.stamp !== version(row) || (item.error && Date.now() - item.checked > 30000))
      )
        void load(row, false, true);
    }
  }, [data, cache, focus]);
  useEffect(() => {
    const key = history?.messages.at(-1)?.key;
    if (!key || !focus || !selected || entry?.error) return;
    function mark() {
      if (document.hidden || !key) return;
      const stored = { ...seenBefore(), [focus]: key };
      setSeen(stored);
      try {
        localStorage.setItem(
          marksKey,
          JSON.stringify(Object.fromEntries(Object.entries(stored).slice(-250))),
        );
      } catch {}
    }
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [focus, history?.revision, entry?.error, selected?.ref]);

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    let running = false;
    let ticks = 0;
    async function check(force = false) {
      if (running || document.hidden) return;
      running = true;
      if (force) setLoading(true);
      try {
        const result = await fetch(endpoint, { cache: "no-store", signal, redirect: "error" });
        if (result.status === 401) {
          location.reload();
          return;
        }
        if (!result.ok) throw Error("Unavailable");
        const next: SocialData = await result.json();
        if (signal.aborted) return;
        // Keep the last working view if a single provider disconnects.
        for (const channel of next.channels) {
          if (channel.state === "error")
            next.rows.push(...previous.current.rows.filter((r) => r.channel === channel.channel));
        }
        const row = next.rows.find((t) => t.ref === active.current);
        const old = previous.current.rows.find((t) => t.ref === active.current);
        previous.current = next;
        setData(next);
        setError(false);
        if (row && (force || row.at !== old?.at || row.preview !== old.preview || ++ticks >= 3)) {
          ticks = 0;
          void load(row, force || row.at !== old?.at);
        }
      } catch {
        if (!signal.aborted) setError(true);
      } finally {
        running = false;
        if (!signal.aborted) {
          setLoading(false);
          setNow(Date.now());
        }
      }
    }
    const onVisible = () => void check(true);
    if (retry) void check(true);
    const timer = window.setInterval(() => void check(), 8000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [retry]);

  function open(row?: Row) {
    active.current = row?.ref ?? "";
    select(active.current);
    window.history.replaceState(null, "", row ? "#social/" + row.ref : "#social");
    if (row && (!cache[row.ref]?.history || Date.now() - (cache[row.ref]?.checked || 0) > 2000))
      void load(row, true);
  }
  const disconnected =
    error || data.channels.some((c) => c.channel === selected?.channel && c.state === "error");
  const needsSupport = history?.mode === "support";
  const editable = !!(data.manual && history && ["standard", "support"].includes(history.mode));
  const stale = !!draft.basedOn && draft.basedOn !== history?.revision;
  const canDraft = data.gpt && history?.mode === "standard" && history.messages.at(-1)?.out === false;
  const canSend =
    !disconnected &&
    !stale &&
    !draft.generating &&
    editable &&
    !draft.busy &&
    !entry?.error &&
    !!draft.text.trim() &&
    (!needsSupport || !!draft.support);
  async function markDone(done: boolean) {
    if (!selected || !history || marking) return;
    setMarking(focus);
    try {
      const res = await fetch("/maja/api", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          socialReview: { ref: focus, handle: selected.handle, revision: history.revision, done },
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.review) throw Error();
      flag(focus, result.review);
      update(focus, { note: done ? "Marked done · no message sent" : "Reopened" });
    } catch {
      update(focus, { note: "Refresh this chat and try again." });
      reload((n) => n + 1);
    } finally {
      setMarking("");
    }
  }
  async function suggest() {
    if (!selected || !canDraft || !history || draft.text || pending.current.has(focus)) return;
    const ref = selected.ref;
    const revision = history.revision;
    pending.current.add(ref);
    update(ref, { generating: true, note: "" });
    try {
      const res = await fetch("/maja/api", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socialDraft: { ref, handle: selected.handle, revision } }),
      });
      const result = await res.json();
      if (!res.ok || !result.text) {
        if (result.review) flag(ref, result.review);
        update(ref, { note: result.error || "No draft available." });
        if (res.status === 409) void load(selected, true);
      } else {
        update(ref, {
          text: result.text,
          requestId: crypto.randomUUID(),
          basedOn: revision,
          note: "Review before sending · " + result.left + " drafts left today",
        });
      }
    } catch {
      update(ref, { note: "Draft unavailable. You can still write a reply." });
    } finally {
      pending.current.delete(ref);
      update(ref, { generating: false });
    }
  }
  async function send() {
    if (!canSend || !selected || !history || pending.current.has(focus)) return;
    const ref = selected.ref;
    pending.current.add(ref);
    update(ref, { busy: true, note: "" });
    try {
      const res = await fetch("/maja/api", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          socialReply: {
            ref,
            handle: selected.handle,
            revision: history.revision,
            requestId: draft.requestId,
            text: draft.text.trim(),
            support: !!draft.support,
          },
        }),
      });
      const answer = await res.json();
      if (!res.ok || !answer.accepted) {
        update(ref, { note: answer.error || "Check Business Suite before retrying." });
      } else {
        update(ref, { ...empty, basedOn: undefined, support: false, note: "Reply accepted" });
        void load(selected, true);
      }
    } catch {
      update(ref, { note: "Send unconfirmed. Check Business Suite before retrying." });
    } finally {
      pending.current.delete(ref);
      update(ref, { busy: false });
      reload((n) => n + 1);
    }
  }
  const link = (
    <a target="_blank" rel="noreferrer" href={suite || "https://business.facebook.com/latest/inbox/all"}>
      Business Suite <FiExternalLink />
    </a>
  );
  const all = data.rows
    .map((row) => {
      const entry = cache[row.ref];
      const summary =
        entry?.summary && entry.stamp === version(row) ? withReview(entry.summary, row.review) : undefined;
      const waiting = !!summary?.pending;
      const fresh = waiting && !!summary?.last && seen[row.ref] !== summary.last;
      const overdue = waiting && !!summary?.since && clockNow - summary.since >= overdueMs;
      const review = !!summary?.reason;
      const label = tr(
        entry?.error
          ? "Check chat"
          : !summary
            ? "Checking…"
            : !summary.last
              ? "No messages"
              : !waiting
                ? summary.done
                  ? "Done"
                  : "Replied"
                : reasons[summary.reason ?? summary.topic!][0],
      );
      const rank = entry?.error ? 0 : overdue ? 1 : review ? 2 : waiting ? 3 : !summary ? 4 : 5;
      return { row, summary, waiting, fresh, overdue, review, label, rank };
    })
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        (a.waiting && b.waiting ? a.summary!.since - b.summary!.since : b.row.at - a.row.at),
    );
  const work = all.filter((t) => t.waiting);
  const current = all.find((t) => t.row.ref === focus);
  const urgent = work.filter((t) => t.overdue);
  const groups = {
    All: all,
    New: work.filter((t) => t.fresh),
    "Needs reply": work,
    Review: work.filter((t) => t.review),
    Done: all.filter((t) => t.summary?.last && !t.waiting),
  };
  const visible = groups[filter].filter((t) =>
    [t.row.name, t.row.channel, t.row.preview, t.label]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const upNext = work.find((t) => t.row.ref !== focus);
  const hasTrouble =
    error || data.reviewError || data.channels.some((s) => !["ok", "recent"].includes(s.state));
  const notChecked = all.filter((t) => !t.summary || cache[t.row.ref]?.error);
  const summary = current?.summary;
  const help = summary?.reason || summary?.topic;
  const lead = urgent.length
    ? ka
      ? urgent.length + " დაგვიანებული პასუხი"
      : urgent.length + (urgent.length === 1 ? " overdue reply" : " overdue replies")
    : work.length
      ? tr("Waiting for a reply")
      : hasTrouble || notChecked.length
        ? tr("Checking conversations")
        : tr("All caught up");
  useEffect(() => {
    const original = document.title;
    document.title = (work.length ? "(" + work.length + ") " : "") + tr("Maja · Inbox");
    return () => {
      document.title = original;
    };
  }, [work.length, tr]);
  function tile(item: (typeof all)[number]) {
    const { row, summary, waiting, fresh, overdue, review, label } = item;
    const writing = drafts[row.ref]?.text;
    return (
      <button
        key={row.ref}
        className={"thread" + (focus === row.ref ? " selected" : "") + (fresh ? " new-thread" : "")}
        onClick={() => open(row)}
        aria-current={focus === row.ref ? "true" : undefined}
      >
        {avatar(row)}
        <span className="rest">
          <span className="person">
            <strong>{row.name}</strong>
            {fresh && <span className="new-dot" aria-label={tr("New message")} />}
            <time className={overdue ? "late" : ""}>
              {waiting && <FiClock />}
              {elapsed(waiting ? summary!.since : row.at, clockNow, ka)}
            </time>
          </span>
          <span className="snippet">
            {writing ? (
              <>
                <b>{tr("Draft ·")} </b>
                {writing}
              </>
            ) : summary?.photo ? (
              <>
                <FiImage /> {tr("Photo")}
              </>
            ) : (
              row.preview || (summary?.topic === "photo" ? tr("Attachment") : tr("View conversation"))
            )}
          </span>
          <span className="markers">
            <span
              className={
                "topic " + (review ? "attention" : waiting ? "waiting" : !summary ? "checking" : "resolved")
              }
            >
              {review ? <FiUser /> : waiting ? <FiMessageCircle /> : summary ? <FiCheck /> : null}
              {label}
            </span>
            {overdue && <b className="late">{tr("Overdue")}</b>}
            {fresh && <b className="new-count">{tr("New")}</b>}
          </span>
        </span>
      </button>
    );
  }
  return (
    <div className={"desk social" + (focus ? " detail" : "")}>
      <header>
        {logo}
        <span className="brand">{tr("Inbox")}</span>
        <div className="space" />
        <LanguageButton />
        <a href="#watch" className="lookup-link" title={tr("Watch lookup")} aria-label={tr("Watch lookup")}>
          <FiWatch />
          <span>{tr("Watch lookup")}</span>
        </a>
        <a href="#inbox">
          <FiInbox /> {tr("Sales inbox")}
        </a>
        <button aria-label={tr("Sign out")} title={tr("Sign out")} onClick={logout}>
          <FiLogOut />
        </button>
      </header>
      <main className="shell">
        <aside className="rail">
          <div className="rail-head">
            <div className="line">
              <h1>{tr("Conversations")}</h1>
              <button
                aria-label={tr("Refresh live messages")}
                title={tr("Refresh")}
                disabled={loading}
                onClick={() => reload((n) => n + 1)}
              >
                <FiRefreshCw />
              </button>
            </div>
            <label className="search">
              <FiSearch />
              <input
                type="search"
                aria-label={tr("Search conversations")}
                value={query}
                placeholder={tr("Search chats or topics")}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <nav aria-label={tr("Filter conversations")}>
              {(Object.keys(groups) as Filter[]).map((key) => (
                <button
                  key={key}
                  aria-pressed={filter === key}
                  className={filter === key ? "current" : ""}
                  onClick={() => setFilter(key)}
                >
                  {tr(key)}
                  {groups[key].length > 0 && <b>{groups[key].length}</b>}
                </button>
              ))}
            </nav>
          </div>
          {hasTrouble && (
            <small role="alert" className="disconnected">
              {tr("Some updates are unavailable. Refresh or check Business Suite.")}
            </small>
          )}
          <div className="threads">
            {visible.map(tile)}
            {!visible.length && (
              <div className="nothing">
                <FiInbox />
                <strong>
                  {notChecked.length && !query
                    ? tr("Checking messages…")
                    : data.rows.length
                      ? tr("No matching chats")
                      : tr("No recent chats")}
                </strong>
                {(query || filter !== "All") && (
                  <button
                    onClick={() => {
                      setQuery("");
                      setFilter("All");
                    }}
                  >
                    {tr("Show all conversations")}
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="rail-foot">
            <div className="sources">
              {data.channels.map((s) => (
                <span key={s.channel} title={tr(states[s.state])}>
                  <i className={!["ok", "recent"].includes(s.state) ? "bad" : ""} />
                  {s.channel}
                  {s.state === "recent" ? " · 30" : ""}
                </span>
              ))}
              <time>{clock.format(data.checked)}</time>
            </div>
            <small>
              {tr("Requests and other files in")} {link}
            </small>
          </div>
        </aside>
        {focus ? (
          <article>
            <div className="top">
              <button
                aria-label={tr("Back to messages")}
                title={tr("Back to messages")}
                onClick={() => open()}
              >
                <FiArrowLeft />
              </button>
              {selected && avatar(selected)}
              <div className="who">
                <h2>{selected?.name || tr("Conversation")}</h2>
                <small>{selected?.channel}</small>
              </div>
              <div className="space" />
              {upNext && (
                <button
                  className="next"
                  aria-label={tr("Next unanswered chat")}
                  title={tr("Next unanswered chat")}
                  onClick={() => open(upNext.row)}
                >
                  {tr("Next")} <FiArrowRight />
                </button>
              )}
              {link}
            </div>
            {current && summary && (summary.pending || summary.done) && (
              <div className={"task-bar" + (current.review ? " attention" : "")}>
                <div>
                  <strong>{current.label}</strong>
                  {summary.pending && (
                    <span className={current.overdue ? "late" : ""}>
                      {current.overdue ? tr("Overdue ·") + " " : ""}
                      {elapsed(summary.since, clockNow, ka)}
                    </span>
                  )}
                  {summary.pending && help && <p>{tr(reasons[help][1])}</p>}
                  {summary.pending && summary.pendingPhoto && (
                    <button
                      className="show-chat-photo"
                      onClick={() => {
                        const photos = chatPanel.current?.querySelectorAll(".bubble.in .chat-photo");
                        photos?.[photos.length - 1]?.scrollIntoView({ block: "center" });
                      }}
                    >
                      <FiImage />
                      {tr("Go to photo")}
                    </button>
                  )}
                  {summary.pending && summary.mail && (
                    <small>
                      <FiMail />{" "}
                      {summary.mail === "sent"
                        ? tr("Alert submitted")
                        : summary.mail === "pending"
                          ? tr("Sending alert…")
                          : tr("Email alert failed")}
                    </small>
                  )}
                </div>
                <button
                  disabled={!!marking || draft.busy || draft.generating || disconnected || entry?.error}
                  onClick={() => void markDone(!summary.done)}
                >
                  {summary.done ? (
                    tr("Reopen")
                  ) : (
                    <>
                      <FiCheck /> {tr("Mark done")}
                    </>
                  )}
                </button>
              </div>
            )}
            <div className="chat" ref={chatPanel}>
              <div
                className="history"
                key={focus}
                ref={(el) => {
                  const stamp = history?.messages.at(-1)?.key;
                  if (el && stamp && el.dataset.stamp !== stamp) {
                    el.scrollTop = el.scrollHeight;
                    el.dataset.stamp = stamp;
                  }
                }}
              >
                {!selected ? (
                  <p>{tr("Chat unavailable. Check Business Suite.")}</p>
                ) : (
                  !history && !entry?.error && <p>{tr("Loading…")}</p>
                )}
                {selected && history?.more && <small>{tr("Showing the latest 40 messages")}</small>}
                {selected && history?.messages.length === 0 && <p>{tr("No messages available.")}</p>}
                {selected &&
                  history?.messages.map((m) => (
                    <div key={m.key} className={"bubble " + (m.out ? "out" : "in")}>
                      <div>
                        {m.text && <p>{m.text}</p>}
                        {m.photos?.map((slot) => (
                          <ChatPhoto
                            key={slot}
                            thread={selected.ref}
                            handle={selected.handle}
                            message={m.key}
                            slot={slot}
                            lookup={lookup}
                            suite={suite}
                          />
                        ))}
                        {m.attachment && (!m.photos?.length || m.otherAttachment) && (
                          <p>{tr("Attachment · View in the original app")}</p>
                        )}
                        {!m.text && !m.attachment && <p>{tr("Open in the original app")}</p>}
                      </div>
                      <small>
                        {m.failed ? tr("Send failed") : m.out ? tr("Maja") : selected.name}{" "}
                        {m.at ? "· " + date.format(m.at) : ""}
                      </small>
                    </div>
                  ))}
              </div>
              {selected && (entry?.error || disconnected) && (
                <small role="alert">{tr("Refresh failed. Check Business Suite or refresh the chat.")}</small>
              )}
              {selected &&
                history &&
                (editable ? (
                  <form
                    key={"reply-" + focus}
                    className="compose"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void send();
                    }}
                  >
                    {canDraft && !summary?.done && !draft.text && (
                      <div className="line gpt-line">
                        <button
                          type="button"
                          disabled={draft.busy || draft.generating || entry?.error || disconnected}
                          onClick={() => void suggest()}
                        >
                          <FiZap />
                          {draft.generating ? tr("Drafting…") : tr("Draft with GPT")}
                        </button>
                        <small>{tr("Shares up to 4 recent texts with OpenAI. No photos. You send.")}</small>
                      </div>
                    )}
                    <textarea
                      aria-label={tr("Write a reply")}
                      placeholder={tr("Write a reply…")}
                      rows={2}
                      maxLength={1000}
                      value={draft.text}
                      disabled={draft.busy || draft.generating}
                      onChange={(e) =>
                        update(focus, {
                          text: e.target.value,
                          requestId: crypto.randomUUID(),
                          note: "",
                          basedOn: e.target.value ? history.revision : undefined,
                        })
                      }
                    />
                    {needsSupport && (
                      <label className="support-check">
                        <input
                          type="checkbox"
                          checked={!!draft.support}
                          disabled={draft.busy}
                          onChange={(e) => update(focus, { support: e.target.checked })}
                        />
                        {tr("This is a personal reply to an unresolved question, with no promotion.")}
                      </label>
                    )}
                    <div className="line">
                      <small role="status">
                        {stale
                          ? tr("New activity. Review and edit this draft.")
                          : tr(draft.note || "") ||
                            (needsSupport ? tr("Support only · 7 days") : draft.text.length + " / 1000")}
                      </small>
                      <button type="submit" className="primary" disabled={!canSend}>
                        <FiSend /> {draft.busy ? tr("Sending…") : tr("Send")}
                      </button>
                    </div>
                  </form>
                ) : (
                  <small>
                    {tr(draft.note || "") ||
                      (history.mode === "closed"
                        ? tr("The reply window has closed. Check Business Suite.")
                        : tr("Manual replies are disabled."))}
                  </small>
                ))}
            </div>
          </article>
        ) : (
          <section className="overview">
            <div className="overview-inner">
              <div className="overview-name">
                <span className={"live-dot" + (hasTrouble ? " bad" : "")} />
                {hasTrouble ? tr("Check sync") : tr("Live inbox")}
              </div>
              <h2>{lead}</h2>
              <div className="totals">
                <button onClick={() => setFilter("Needs reply")}>
                  <FiMessageCircle />
                  <strong>{work.length}</strong>
                  <span>{tr("Needs reply")}</span>
                </button>
                <button onClick={() => setFilter("Review")}>
                  <FiUser />
                  <strong>{groups.Review.length}</strong>
                  <span>{tr("Human review")}</span>
                </button>
                <button onClick={() => setFilter("New")}>
                  <FiMail />
                  <strong>{groups.New.length}</strong>
                  <span>{tr("With new messages")}</span>
                </button>
              </div>
              {work.length > 0 && (
                <div className="priorities">
                  <h3>{tr("Up next")}</h3>
                  {work.slice(0, 5).map((item) => (
                    <button key={item.row.ref} onClick={() => open(item.row)}>
                      <span className={"priority-icon" + (item.review ? " review" : "")}>
                        {item.review ? <FiUser /> : <FiMessageCircle />}
                      </span>
                      <span className="priority-text">
                        <strong>{item.label}</strong>
                        <small>
                          {item.row.name} · {item.row.channel}
                        </small>
                      </span>
                      <time className={item.overdue ? "late" : ""}>
                        <FiClock />
                        {elapsed(item.summary!.since, clockNow, ka)}
                      </time>
                      <FiChevronRight />
                    </button>
                  ))}
                </div>
              )}
              {notChecked.length > 0 && (
                <p className="queue-hint">
                  {notChecked.length} {tr("chats still to check. Open them for details.")}
                </p>
              )}
              {!work.length && !notChecked.length && !hasTrouble && (
                <p className="queue-hint">
                  <FiCheckCircle /> {tr("All recent conversations have replies or are marked done.")}
                </p>
              )}
              {data.faq && (
                <div className="routing">
                  <FiZap />
                  <span>
                    {tr(
                      "Only delivery estimates and ordering instructions are automatic. Review GPT drafts before sending.",
                    )}
                  </span>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
