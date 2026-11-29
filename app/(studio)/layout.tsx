import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import StudioNav from "./_components/studio-nav";
import "./studio.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://madebyseby.com"),
  title: { default: "Made by Seby", template: "%s · Made by Seby" },
  description: "Web and mobile projects by Dato Sebiskveradze.",
  icons: { icon: "/studio-assets/favicon.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="studio-body">
        <a className="studio-skip" href="#main">Skip to content</a>
        <header className="studio-header studio-wrap">
          <Link href="/" className="studio-brand" aria-label="BySeby home">
            <Image src="/studio-assets/byseby-wordmark.png" alt="" width={1564} height={1107} unoptimized />
          </Link>
          <StudioNav />
        </header>
        <main id="main" className="studio-main">{children}</main>
        <footer className="studio-footer studio-wrap">
          <span>Made by Seby</span>
          <div className="studio-footer-links">
            <a href="https://github.com/MadeBySeby">GitHub</a>
            <a href="mailto:sebiskveradzed@gmail.com">Email</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
