"use client";

import { useEffect, useState } from "react";
import { FiMessageCircle, FiShoppingBag, FiWatch } from "react-icons/fi";
import { useInboxLanguage } from "./language";

// iOS can pan the visual viewport independently of the layout viewport when a
// field receives focus. Keep the app inside it, without overriding pinch zoom.
export function useMobileLayout() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 920px)");
    const view = window.visualViewport;
    const root = document.documentElement;
    let frame = 0;
    function reset() {
      root.style.removeProperty("--maja-height");
      root.style.removeProperty("--maja-top");
      delete root.dataset.majaKeyboard;
    }
    function measure() {
      setMobile(query.matches);
      if (!query.matches || !view || Math.abs(view.scale - 1) > 0.02) {
        reset();
        return;
      }
      root.style.setProperty("--maja-height", Math.round(view.height) + "px");
      root.style.setProperty("--maja-top", Math.round(view.offsetTop) + "px");
      const editing = document.activeElement?.matches("input,textarea");
      if (editing && (window.innerHeight - view.height > 90 || view.height < 540))
        root.dataset.majaKeyboard = "open";
      else delete root.dataset.majaKeyboard;
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("resize", schedule);
    view?.addEventListener("resize", schedule);
    view?.addEventListener("scroll", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      view?.removeEventListener("resize", schedule);
      view?.removeEventListener("scroll", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
      reset();
    };
  }, []);
  return mobile;
}

export function MobileTabs({ sales = false, onLookup }: { sales?: boolean; onLookup?: () => void }) {
  const { tr } = useInboxLanguage();
  return (
    <div className="mobile-tabs" role="navigation" aria-label={tr("Main navigation")}>
      <a
        href="#social"
        aria-current={!sales ? "page" : undefined}
        onClick={
          sales
            ? undefined
            : (e) => {
                e.preventDefault();
                document.querySelector(".threads")?.scrollTo({ top: 0 });
              }
        }
      >
        <FiMessageCircle />
        {tr("Live messages")}
      </a>
      {onLookup && (
        <button type="button" onClick={onLookup}>
          <FiWatch />
          {tr("Watch lookup")}
        </button>
      )}
      <a
        href="#inbox"
        aria-current={sales ? "page" : undefined}
        onClick={
          !sales
            ? undefined
            : (e) => {
                e.preventDefault();
                document.querySelector(".threads")?.scrollTo({ top: 0 });
              }
        }
      >
        <FiShoppingBag />
        {tr("Sales inbox")}
      </a>
    </div>
  );
}
