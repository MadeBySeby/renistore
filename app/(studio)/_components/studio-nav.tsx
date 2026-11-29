"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationPaths, studioPath, studioPathFromUrl, type Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";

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
            href={studioPath(locale, item)}
            aria-current={path === item ? "page" : path.startsWith(`${item}/`) ? "location" : undefined}
          >
            {copy.nav[item]}
          </Link>
        ))}
      </nav>
      <Link
        className="studio-language"
        href={studioPath(otherLocale, path)}
        lang={otherLocale}
        hrefLang={otherLocale}
      >
        {otherLocale === "ka" ? "ქართული" : "English"}
      </Link>
    </>
  );
}
