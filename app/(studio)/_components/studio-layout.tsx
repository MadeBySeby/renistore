import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { studioPath, type Locale } from "../_lib/locales";
import { studioCopy } from "../_lib/studio-copy";
import { studioThemeScript } from "../_lib/studio-theme";
import StudioNav from "./studio-nav";
import "../studio.css";

export const baseMetadata: Metadata = {
  metadataBase: new URL("https://madebyseby.com"),
  title: { default: "Made by Seby", template: "%s · Made by Seby" },
  icons: { icon: "/studio-assets/favicon.png" },
};

export default function StudioLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
  const copy = studioCopy[locale];

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: studioThemeScript }} />
      </head>
      <body className="studio-body">
        <a className="studio-skip" href="#main">{copy.skip}</a>
        <header className="studio-header studio-wrap">
          <Link prefetch={false} href={studioPath(locale, "/")} className="studio-brand" aria-label={copy.brandHome}>
            <Image src="/studio-assets/previews/wordmark.webp" alt="" width={332} height={235} loading="eager" unoptimized />
          </Link>
          <StudioNav locale={locale} />
        </header>
        <main id="main" className="studio-main">{children}</main>
        <footer className="studio-footer studio-wrap">
          <span>Made by Seby</span>
          <div className="studio-footer-links">
            <a href="https://github.com/MadeBySeby">GitHub</a>
            <a href="mailto:sebiskveradzed@gmail.com">{copy.email}</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
