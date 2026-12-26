"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationPaths, studioPath, studioPathFromUrl, type Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import ThemeToggle from "./theme-toggle";

export default function StudioNav({ locale }: { locale: Locale }) {
  const path = studioPathFromUrl(usePathname());
  const copy = studioCopy[locale];
  const otherLocale = locale === "en" ? "ka" : "en";

  return (
    <>
      <nav className="studio-nav" aria-label={copy.navigation}>
        {navigationPaths.map((item) => (
          <Link
            key={item}
            prefetch={item === "/portfolio" && item !== path ? null : false}
            href={studioPath(locale, item)}
            aria-current={path === item ? "page" : path.startsWith(`${item}/`) ? "location" : undefined}
          >
            {copy.nav[item]}
          </Link>
        ))}
      </nav>
      <div className="studio-header-actions">
        <Link
          prefetch={false}
          className="studio-language"
          href={studioPath(otherLocale, path)}
          lang={otherLocale}
          hrefLang={otherLocale}
        >
          {otherLocale === "ka" ? "ქართული" : "English"}
        </Link>
        <ThemeToggle locale={locale} />
      </div>
    </>
  );
}
