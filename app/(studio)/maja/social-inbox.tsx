"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FiArrowLeft, FiExternalLink, FiRefreshCw, FiSend, FiZap } from "react-icons/fi";
import { FaFacebookMessenger, FaInstagram } from "react-icons/fa";
import type { SocialData, SocialHistory } from "./social";

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi",
});
const states: Record<string, string> = {
  ok: "Connected", unlinked: "Not linked", error: "Check connection", recent: "Latest 30",
};
type Row = SocialData["rows"][number];
type Draft = { text: string; requestId: string; support?: boolean; note?: string; busy?: boolean; generating?: boolean; basedOn?: string };
type Loaded = { history?: SocialHistory; error?: boolean; checked: number };
const empty: Draft = { text: "", requestId: "" };
const endpoint = "/maja/api?social=";

export function SocialInbox({ logo, suite, initial }: {
  logo: ReactNode; suite: string; initial: SocialData;
}) {
  const [focus, select] = useState("");
  const [data, setData] = useState(initial);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retry, reload] = useState(0);
  const [cache, setCache] = useState<Record<string, Loaded>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const pending = useRef(new Set<string>());
  const reads = useRef(new Map<string, AbortController>());
  const selected = data.rows.find(t => t.ref === focus);
  const draft = drafts[focus] ?? empty;
  const entry = cache[focus];
  const history = entry?.history;
  const active = useRef("");
  const previous = useRef(initial);
  const update = (id: string, change: Partial<Draft>) =>
    setDrafts(old => ({...old, [id]: {...(old[id] ?? empty), ...change}}));

  async function load(row: Row, force = false) {
    const id = row.ref;
    const prev = reads.current.get(id);
    if (prev && !force) return;
    prev?.abort();
    const controller = new AbortController();
    const signal = controller.signal;
    reads.current.set(id, controller);
    try {
      const res = await fetch(endpoint + encodeURIComponent(id), {
        headers: { "X-Maja-Thread": row.handle }, cache: "no-store", signal, redirect: "error",
      });
      if (res.status === 401) { location.reload(); return; }
      if (!res.ok) throw Error("Unavailable");
      const result = await res.json();
      if (!signal.aborted && result.history) {
        setCache(old => ({...old, [id]: { history: result.history, checked: Date.now() }}));
      }
    } catch {
      if (!signal.aborted) setCache(old => ({...old, [id]: {...old[id], error: true, checked: 0}}));
    } finally {
      if (reads.current.get(id) === controller) reads.current.delete(id);
    }
  }

  useEffect(() => {
    const requests = reads.current;
    // Warm just the newest thread. Other chats load on pointer intent or selection.
    if (initial.rows[0] && !document.hidden) void load(initial.rows[0]);
    return () => {
      for (const c of requests.values()) c.abort();
      requests.clear();
    };
  }, [initial]);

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
        if (result.status === 401) { location.reload(); return; }
        if (!result.ok) throw Error("Unavailable");
        const next: SocialData = await result.json();
        if (signal.aborted) return;
        const row = next.rows.find(t => t.ref === active.current);
        const old = previous.current.rows.find(t => t.ref === active.current);
        previous.current = next;
        setData(next);
        setError(false);
        if (row && (force || row.at !== old?.at || row.preview !== old.preview || ++ticks >= 3)) {
          ticks = 0;
          void load(row, force);
        }
      } catch {
        if (!signal.aborted) setError(true);
      } finally {
        running = false;
        if (!signal.aborted) setLoading(false);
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
    if (row && Date.now() - (cache[row.ref]?.checked || 0) > 2000) void load(row);
  }
  const needsSupport = history?.mode === "support";
  const editable = !!(data.manual && history && ["standard", "support"].includes(history.mode));
  const stale = !!draft.basedOn && draft.basedOn !== history?.revision;
  const canDraft = data.gpt && history?.mode === "standard" && history.messages.at(-1)?.out === false;
  const canSend = !stale && !draft.generating && editable && !draft.busy && !entry?.error && !!draft.text.trim() &&
    (!needsSupport || !!draft.support);
  async function suggest() {
    if (!selected || !canDraft || !history || draft.text || pending.current.has(focus)) return;
    const ref = selected.ref;
    const revision = history.revision;
    pending.current.add(ref);
    update(ref, {generating: true, note: ""});
    try {
      const res = await fetch("/maja/api", {
        method: "POST", cache: "no-store", redirect: "error",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({socialDraft:{ref, handle:selected.handle, revision}}),
      });
      const result = await res.json();
      if (!res.ok || !result.text) {
        update(ref, {note:result.error || "No draft available."});
        if (res.status === 409) void load(selected, true);
      } else {
        update(ref, {text:result.text, requestId:crypto.randomUUID(), basedOn:revision,
          note:"Review before sending · " + result.left + " drafts left today"});
      }
    } catch {
      update(ref, {note:"Draft unavailable. You can still write a reply."});
    } finally {
      pending.current.delete(ref);
      update(ref, {generating:false});
    }
  }
  async function send() {
    if (!canSend || !selected || !history || pending.current.has(focus)) return;
    const ref = selected.ref;
    pending.current.add(ref);
    update(ref, {busy: true, note: ""});
    try {
      const res = await fetch("/maja/api", {
        method: "POST", cache: "no-store", redirect: "error",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({socialReply: {
          ref, handle: selected.handle, revision: history.revision,
          requestId: draft.requestId, text: draft.text.trim(), support: !!draft.support,
        }}),
      });
      const answer = await res.json();
      if (!res.ok || !answer.accepted) {
        update(ref, {note: answer.error || "Check Business Suite before retrying."});
      } else {
        update(ref, {...empty, basedOn:undefined, support: false, note: "Reply accepted"});
      }
    } catch {
      update(ref, {note: "Send unconfirmed. Check Business Suite before retrying."});
    } finally {
      pending.current.delete(ref);
      update(ref, {busy: false});
      reload(n => n + 1);
    }
  }
  const link = <a target="_blank" rel="noreferrer" href={suite || "https://business.facebook.com/latest/inbox/all"}>
    Business Suite <FiExternalLink />
  </a>;
  return (
    <div className={"desk social" + (focus ? " detail" : "")}>
      <header>
        {logo}
        <span className="brand">Live messages</span>
        <div className="space" />
        <span className="mode">{data.faq ? "2 auto replies" : data.manual ? "Manual replies" : "Read only"}</span>
        <button aria-label="Refresh live messages" disabled={loading} onClick={() => reload(n => n + 1)}>
          <FiRefreshCw />
        </button>
        <a href="#inbox">Sales inbox</a>
      </header>
      <main className="shell">
        <aside className="rail">
          <h1>Live messages</h1>
          <div className="ig-access" aria-live="polite">
            {data.channels.map(s => (
              <div key={s.channel} className="line">
                <strong>{s.channel}</strong><small>{states[s.state]}</small>
              </div>
            ))}
            <small>{error ? "Refresh failed. Showing previous messages." :
              "Checked " + date.format(data.checked) + " · Every 8s"}</small>
          </div>
          <div className="threads">
            {data.rows.map(t => (
              <button className={"thread" + (t.ref === focus ? " selected" : "")} key={t.ref}
                onPointerEnter={() => { if (!cache[t.ref]) void load(t); }}
                onClick={() => open(t)}>
                <span className={"channel " + t.channel}>
                  {t.channel === "Instagram" ? <FaInstagram /> : <FaFacebookMessenger />}
                </span>
                <span className="rest">
                  <strong>{t.name}</strong>
                  <span className="snippet">{drafts[t.ref]?.text ? "Draft · " + drafts[t.ref].text : t.preview || "View conversation"}</span>
                  <small>{t.channel} {t.at ? "· " + date.format(t.at) : ""}</small>
                </span>
              </button>
            ))}
            {data.rows.length === 0 && <p>No recent conversations available.</p>}
          </div>
          {data.faq && <small>Automatic replies only for delivery estimates and how to order. Review everything else.</small>}
          <small>Check message requests and media in the original app.</small>
          {link}
        </aside>
        {focus ? (
          <article>
            <div className="top">
              <button aria-label="Back to messages" onClick={() => open()}><FiArrowLeft /></button>
              <div><h2>{selected?.name || "Conversation"}</h2><small>{selected?.channel}</small></div>
              <div className="space" />
              {link}
            </div>
            <div className="chat">
              <div className="history" key={focus} ref={el => {
                const stamp = history?.messages.at(-1)?.key;
                if (el && stamp && el.dataset.stamp !== stamp) {
                  el.scrollTop = el.scrollHeight;
                  el.dataset.stamp = stamp;
                }
              }}>
                {!selected ? <p>Chat unavailable. Check Business Suite.</p> :
                  !history && !entry?.error && <p>Loading…</p>}
                {selected && history?.more && <small>Showing the latest 40 messages</small>}
                {selected && history?.messages.length === 0 && <p>No messages available.</p>}
                {selected && history?.messages.map(m => (
                  <div key={m.key} className={"bubble " + (m.out ? "out" : "in")}>
                    <div>
                      {m.text && <p>{m.text}</p>}
                      {m.attachment && <p>Attachment · View in the original app</p>}
                      {!m.text && !m.attachment && <p>Open in the original app</p>}
                    </div>
                    <small>{m.out ? "Maja" : selected.name} {m.at ? "· " + date.format(m.at) : ""}</small>
                  </div>
                ))}
              </div>
              {selected && (entry?.error || error) && <small role="alert">Refresh failed. Check Business Suite or refresh the chat.</small>}
              {selected && history && (editable ? (
                <form key={"reply-" + focus} className="compose" onSubmit={e => { e.preventDefault(); void send(); }}>
                  {canDraft && !draft.text && <div className="line gpt-line">
                    <button type="button" disabled={draft.busy || draft.generating || entry?.error || error}
                      onClick={() => void suggest()}><FiZap />{draft.generating ? "Drafting…" : "Draft with GPT"}</button>
                    <small>Shares up to 4 recent texts with OpenAI. No photos. You send.</small>
                  </div>}
                  <textarea aria-label="Write a reply" placeholder="Write a reply…" rows={2} maxLength={1000}
                    value={draft.text} disabled={draft.busy || draft.generating}
                    onChange={e => update(focus, {text:e.target.value, requestId:crypto.randomUUID(), note:"", basedOn:undefined})} />
                  {needsSupport && <label className="support-check">
                    <input type="checkbox" checked={!!draft.support} disabled={draft.busy}
                      onChange={e => update(focus, {support:e.target.checked})} />
                    This is a personal reply to an unresolved question, with no promotion.
                  </label>}
                  <div className="line">
                    <small role="status">{stale ? "New activity. Review and edit this draft." : draft.note || (needsSupport ? "Support only · 7 days" : draft.text.length + " / 1000")}</small>
                    <button type="submit" className="primary" disabled={!canSend}>
                      <FiSend /> {draft.busy ? "Sending…" : "Send"}
                    </button>
                  </div>
                </form>
              ) : <small>{draft.note || (history.mode === "closed" ?
                "The reply window has closed. Check Business Suite." : "Manual replies are disabled.")}</small>)}
            </div>
          </article>
        ) : <div className="empty"><h2>Choose a message</h2><p>{data.manual ? "Open a chat to write a reply." : "Read-only inbox"}</p></div>}
      </main>
    </div>
  );
}
