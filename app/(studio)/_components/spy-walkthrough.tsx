"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import { caseCopy } from "../_lib/case-copy";

const shots = ["setup", "pass", "word", "spy", "vote", "result"] as const;

export default function SpyWalkthrough({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [step, setStep] = useState(0);
  const stages = caseCopy[locale].spy.stages;
  const src = `/studio-assets/spy/${shots[step]}.webp`;

  return (
    <header className="studio-hero case-intro spy-intro">
      <div>
        {children}
        <h2 id="stage-title">{studioCopy[locale].howToPlay}</h2>
        <div className="case-options" role="group" aria-labelledby="stage-title">
          {stages.map(([label], i) => (
            <button key={label} type="button" aria-pressed={i === step} onClick={() => setStep(i)}>
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite">{stages[step][1]}</p>
      </div>
      <div className="spy-preview">
        <a href={src} target="_blank" rel="noopener noreferrer">
          <Image src={src} alt={stages[step][1]} width={804} height={1748} unoptimized loading="eager" />
        </a>
      </div>
    </header>
  );
}
