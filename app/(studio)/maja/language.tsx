"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { georgian } from "./georgian";

const storageKey = "maja-language";
const Language = createContext({ ka: true, switchLanguage: () => {} });
export function InboxLanguage({ children }: { children: ReactNode }) {
  const [ka, setKa] = useState(true);
  useEffect(() => {
    try {
      setKa(localStorage.getItem(storageKey) !== "en");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = ka ? "ka" : "en";
  }, [ka]);
  function switchLanguage() {
    try {
      localStorage.setItem(storageKey, ka ? "en" : "ka");
    } catch {}
    setKa(!ka);
  }
  return <Language.Provider value={{ ka, switchLanguage }}>{children}</Language.Provider>;
}

export function useInboxLanguage() {
  const { ka } = useContext(Language);
  const tr = useCallback(
    (text: string) => {
      if (!ka || !text) return text;
      if (Object.hasOwn(georgian, text)) return georgian[text];
      const draft = text.match(/^Review before sending · (\d+) drafts left today$/);
      if (draft) return "გაგზავნამდე შეამოწმე · დღეს დარჩა " + draft[1] + " მონახაზი";
      return text;
    },
    [ka],
  );
  return { ka, tr };
}

export function LanguageButton() {
  const { ka, switchLanguage } = useContext(Language);
  const label = ka ? "Switch to English" : "ქართულად გადართვა";
  return (
    <button
      type="button"
      className="maja-language"
      aria-label={label}
      title={label}
      onClick={switchLanguage}
      lang={ka ? "en" : "ka"}
    >
      {ka ? "EN" : "ქარ"}
    </button>
  );
}
