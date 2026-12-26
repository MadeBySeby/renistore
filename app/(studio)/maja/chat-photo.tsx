"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { FiImage, FiMaximize2, FiRefreshCw, FiSearch, FiX } from "react-icons/fi";
import { useInboxLanguage } from "./language";
import { WatchLookup } from "./lookup";

export type PhotoLookup = Pick<ComponentProps<typeof WatchLookup>, "limit" | "run">;
type Props = {
  thread: string;
  handle: string;
  message: string;
  slot: number;
  lookup?: PhotoLookup;
  suite: string;
};

export function ChatPhoto({ thread, handle, message, slot, lookup, suite }: Props) {
  const { tr } = useInboxLanguage();
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [analyze, setAnalyze] = useState(false);
  const tile = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const latest = useRef(handle);
  // Thread handles rotate on every inbox refresh. Only retrying a photo or
  // switching to another attachment should fetch a new image.
  useEffect(() => {
    latest.current = handle;
  }, [handle]);
  useEffect(() => {
    let local = "";
    const controller = new AbortController();
    const { signal } = controller;
    const params = new URLSearchParams({ social: thread, image: message, slot: String(slot) });
    async function load() {
      try {
        const res = await fetch("/maja/api?" + params, {
          cache: "no-store",
          redirect: "error",
          signal,
          headers: { "X-Maja-Thread": latest.current },
        });
        if (res.status === 401) {
          location.reload();
          return;
        }
        if (!res.ok || !res.headers.get("content-type")?.startsWith("image/jpeg")) throw Error();
        const blob = await res.blob();
        if (signal.aborted) return;
        local = URL.createObjectURL(blob);
        setUrl(local);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }
    setFailed(false);
    setUrl("");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(tile.current!);
    return () => {
      observer.disconnect();
      controller.abort();
      if (local) URL.revokeObjectURL(local);
    };
  }, [thread, message, slot, attempt]);

  return (
    <div className="chat-photo" ref={tile}>
      {failed ? (
        <div className="photo-fallback">
          <FiImage />
          {tr("Photo unavailable")}
          <button type="button" onClick={() => retry((n) => n + 1)}>
            <FiRefreshCw />
            {tr("Retry")}
          </button>
          <a
            href={suite || "https://business.facebook.com/latest/inbox/all"}
            target="_blank"
            rel="noreferrer"
          >
            {tr("Open Business Suite")}
          </a>
        </div>
      ) : !url ? (
        <div className="photo-loading" role="status">
          <FiImage />
          {tr("Loading photo…")}
        </div>
      ) : (
        <>
          <button
            type="button"
            className="photo-thumbnail"
            onClick={() => viewer.current?.showModal()}
            aria-label={tr("Enlarge photo")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={tr("Chat photo")} src={url} onError={() => setFailed(true)} />
            <span>
              <FiMaximize2 />
            </span>
          </button>
          {createPortal(
            <>
              <dialog ref={viewer} className="chat-viewer" aria-label={tr("Chat photo")}>
                <header>
                  <strong>{tr("Chat photo")}</strong>
                  <button
                    type="button"
                    onClick={() => viewer.current?.close()}
                    aria-label={tr("Close photo")}
                  >
                    <FiX />
                  </button>
                </header>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={tr("Chat photo")} />
                {lookup && (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      viewer.current?.close();
                      setAnalyze(true);
                    }}
                  >
                    <FiSearch />
                    {tr("Identify this watch")}
                  </button>
                )}
              </dialog>
              {analyze && lookup && <WatchLookup initial={url} {...lookup} close={() => setAnalyze(false)} />}
            </>,
            document.body,
          )}
        </>
      )}
    </div>
  );
}
