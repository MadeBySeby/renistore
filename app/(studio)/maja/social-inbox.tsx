"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FiArrowLeft, FiExternalLink, FiRefreshCw } from "react-icons/fi";
import { FaFacebookMessenger, FaInstagram } from "react-icons/fa";
import type { SocialData } from "./social";

const date = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tbilisi",
});
const states: Record<string, string> = {
  ok: "Connected", unlinked: "Not linked", error: "Check connection", recent: "Latest 30",
};

export function SocialInbox({ logo, suite }: { logo: ReactNode; suite: string }) {
  const [focus, select] = useState("");
  const [data, setData] = useState<SocialData | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retry, reload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    let pending = false;
    async function check() {
      if (pending || document.hidden) return;
      pending = true;
      setLoading(true);
      try {
        const result = await fetch("/maja/api?social=" + encodeURIComponent(focus),
          { cache: "no-store", signal, redirect: "error" });
        if (result.status === 401) { location.reload(); return; }
        if (!result.ok) throw Error("Unavailable");
        const next = await result.json();
        if (signal.aborted) return;
        setData(next);
        setError(false);
      } catch {
        if (!signal.aborted) { setData(null); setError(true); }
      } finally {
        pending = false;
        if (!signal.aborted) setLoading(false);
      }
    }
    void check();
    const timer = setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", check);
    };
  }, [focus, retry]);
  const selected = data?.rows.find(t => t.ref === focus);
  const open = (ref: string) => {
    if (ref === focus) return;
    setData(d => d && { ...d, history: null });
    setLoading(true);
    select(ref);
  };
  const link = <a target="_blank" rel="noreferrer" href={suite || "https://business.facebook.com/latest/inbox/all"}>
    Open Business Suite <FiExternalLink />
  </a>;
  return (
    <div className={"desk social" + (focus ? " detail" : "")}>
      <header>
        {logo}
        <span className="brand">Live messages</span>
        <div className="space" />
        <span className="mode">Read only</span>
        <button aria-label="Refresh live messages" disabled={loading} onClick={() => reload(n => n + 1)}>
          <FiRefreshCw />
        </button>
        <a href="#inbox">Sales inbox</a>
      </header>
      <main className="shell">
        <aside className="rail">
          <h1>Live messages</h1>
          <div className="ig-access" aria-live="polite">
            {data?.channels.map(s => (
              <div key={s.channel} className="line">
                <strong>{s.channel}</strong><small>{states[s.state]}</small>
              </div>
            ))}
            <small>{error ? "Refresh failed. Check Business Suite." : !data ? "Checking…" :
              "Checked " + date.format(data.checked) + " · Every 30s"}</small>
          </div>
          <div className="threads">
            {data?.rows.map(t => (
              <button className={"thread" + (t.ref === focus ? " selected" : "")} key={t.ref} onClick={() => open(t.ref)}>
                <span className={"channel " + t.channel}>
                  {t.channel === "Instagram" ? <FaInstagram /> : <FaFacebookMessenger />}
                </span>
                <span className="rest">
                  <strong>{t.name}</strong>
                  <span className="snippet">{t.preview || "View conversation"}</span>
                  <small>{t.channel} {t.at ? "· " + date.format(t.at) : ""}</small>
                </span>
              </button>
            ))}
            {data?.rows.length === 0 && <p>No recent conversations available.</p>}
          </div>
          <small>Check message requests and media in the original app.</small>
          {link}
        </aside>
        {focus ? (
          <article>
            <div className="top">
              <button aria-label="Back to messages" onClick={() => open("")}><FiArrowLeft /></button>
              <div><h2>{selected?.name || "Conversation"}</h2><small>{selected?.channel}</small></div>
              <div className="space" />
              <span className="stage">Read only</span>
            </div>
            <div className="chat">
              <div className="history" key={focus} ref={el => {
                const stamp = selected?.at + "/" + data?.history?.messages.length;
                if (el && el.dataset.stamp !== stamp) {
                  el.scrollTop = el.scrollHeight;
                  el.dataset.stamp = stamp;
                }
              }}>
                {!data?.history && <p>{loading ? "Loading…" : "Chat unavailable. Check Business Suite."}</p>}
                {data?.history?.more && <small>Showing the latest 40 messages</small>}
                {data?.history?.messages.length === 0 && <p>No messages available.</p>}
                {data?.history?.messages.map((m, i) => (
                  <div key={i} className={"bubble " + (m.out ? "out" : "in")}>
                    <div>
                      {m.text && <p>{m.text}</p>}
                      {m.attachment && <p>Attachment · View in the original app</p>}
                      {!m.text && !m.attachment && <p>Open in the original app</p>}
                    </div>
                    <small>{m.out ? "Maja" : selected?.name} {m.at ? "· " + date.format(m.at) : ""}</small>
                  </div>
                ))}
              </div>
              {link}
            </div>
          </article>
        ) : <div className="empty"><h2>Choose a message</h2><p>This view won’t send replies or create orders.</p></div>}
      </main>
    </div>
  );
}
