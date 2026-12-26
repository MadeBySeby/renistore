"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiImage, FiSearch, FiX } from "react-icons/fi";
import type { WatchResult } from "./watch-lookup";

type Report = { result: WatchResult; remaining: number };

async function preview(input: File | string) {
  if (
    typeof input !== "string" &&
    (!input.type.startsWith("image/") || input.size > 24000000)
  )
    throw new Error("Choose a photo under 24 MB.");
  const src = typeof input === "string" ? input : URL.createObjectURL(input);
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    const ratio = Math.min(
      1,
      1200 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.91);
  } catch {
    throw new Error("Cannot open this photo. Try a JPEG or a screenshot.");
  } finally {
    if (typeof input !== "string") URL.revokeObjectURL(src);
  }
}

function CopyLine({
  value,
  title,
  lang,
}: {
  value: string;
  title: string;
  lang: string;
}) {
  const [feedback, setFeedback] = useState("");
  return (
    <div className="lookup-text">
      <div className="line">
        <strong>{title}</strong>
        <button
          aria-label={"Copy " + title}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setFeedback("Copied");
            } catch {
              setFeedback("Select text to copy");
            }
          }}
        >
          {feedback === "Copied" ? <FiCheck /> : <FiCopy />}
          {feedback || "Copy"}
        </button>
      </div>
      <p lang={lang}>{value}</p>
    </div>
  );
}

export function WatchLookup({
  initial,
  close,
  run,
  limit,
}: {
  initial: string;
  close: () => void;
  run: (data: string) => Promise<Report>;
  limit: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report>();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
  const pending = useRef(false);

  async function select(input: File | string) {
    const id = ++requestId.current;
    setLoading(true);
    setReport(undefined);
    setImage("");
    setError("");
    try {
      const photo = await preview(input);
      if (id === requestId.current) setImage(photo);
    } catch (e) {
      if (id === requestId.current) setError((e as Error).message);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    if (initial) void select(initial);
    return () => el.close();
  }, [initial]);

  async function analyze() {
    if (!image || pending.current || report) return;
    pending.current = true;
    setError("");
    setBusy(true);
    try {
      setReport(await run(image));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      pending.current = false;
    }
  }

  const result = report?.result;
  return (
    <dialog
      ref={dialog}
      className="lookup"
      aria-labelledby="watch-title"
      onCancel={close}
    >
      <div className="lookup-top line">
        <h2 id="watch-title">
          <FiSearch /> Watch lookup
        </h2>
        <button aria-label="Close lookup" onClick={close}>
          <FiX />
        </button>
      </div>
      <div className="lookup-body">
        <div className={"lookup-preview" + (result ? " complete" : "")}>
          {/* Already resized in the browser. Keep this preview out of remote image loaders. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {image ? <img src={image} alt="Selected watch" /> : <FiImage />}
          {result ? (
            <div>
              <small>
                {result.candidate ? "Possible match" : "Model unclear"}
              </small>
              {result.candidate && <h3>{result.candidate}</h3>}
              <p lang="ka">{result.evidence}</p>
            </div>
          ) : (
            !image && (
              <strong>
                {loading ? "Preparing preview…" : "Choose a photo of the dial"}
              </strong>
            )
          )}
        </div>
        {!busy && (
          <label className="lookup-choose">
            <FiImage /> {image ? "Choose another photo" : "Choose photo"}
            <input
              aria-label="Select watch photo"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void select(file);
              }}
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        {!result && (
          <>
            <small>
              Analyze sends only this image to OpenAI. Crop out people, messages
              and personal details first. Nothing is sent to the customer.
            </small>
            <button
              className="primary"
              disabled={loading || !image || busy}
              onClick={analyze}
            >
              <FiSearch />
              {busy ? "Checking the photo…" : "Analyze photo"}
            </button>
            <small>
              {limit} checks per day across the team · Resets at midnight in
              Tbilisi
            </small>
          </>
        )}
        {report && result && (
          <>
            {result.query && (
              <CopyLine
                title="Pinduoduo search"
                lang="zh-Hans"
                value={result.query}
              />
            )}
            <CopyLine title="Reply draft" lang="ka" value={result.draft} />
            <small>
              Verify the exact model, size, seller reviews and packaging before
              quoting. A photo cannot establish authenticity.
            </small>
            <small>
              {report.remaining} team checks left today · No message sent
            </small>
          </>
        )}
      </div>
    </dialog>
  );
}
