"use client";

import { useState, type ReactNode } from "react";
import type { Locale } from "../_lib/locales";
import { setflowCopy } from "../_lib/setflow";
import SetFlowScreens, { type Equipment } from "./setflow-screens";

const options: Equipment[] = ["body", "db", "bench"];

export default function SetFlowCompare({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [equipment, setEquipment] = useState<Equipment>("db");
  const copy = setflowCopy[locale];

  return (
    <header className="studio-hero case-intro setflow-intro">
      <div>
        {children}
        <h2 id="compare-title">{copy.compare}</h2>
        <p>{copy.prompt}</p>
        <div className="setflow-options" role="group" aria-labelledby="compare-title">
          {options.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={equipment === key}
              onClick={() => setEquipment(key)}
            >
              {copy.examples[key].label}
            </button>
          ))}
        </div>
        <p aria-live="polite">{copy.examples[equipment].result}</p>
      </div>
      <SetFlowScreens locale={locale} equipment={equipment} eager enlarge />
    </header>
  );
}
