import type { Metadata } from "next";
import { studioPath, type Locale, type StudioPath } from "./locales";
import { studioCopy } from "./studio-copy";

const siteName = "Made by Seby";
const socialLocales = { en: "en_US", ka: "ka_GE" };
const shareImage = {
  url: "/studio-assets/share-card.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "BySeby",
};

export function studioMetadata(locale: Locale, path: StudioPath, title?: string, description?: string): Metadata {
  const url = studioPath(locale, path);
  const summary = description ?? studioCopy[locale].siteDescription;
  const pageTitle = title ?? studioCopy[locale].homePageTitle;
  const shareTitle = `${pageTitle} · ${siteName}`;

  return {
    title: pageTitle,
    description: summary,
    alternates: {
      canonical: url,
      languages: { en: studioPath("en", path), ka: studioPath("ka", path) },
    },
    openGraph: {
      type: "website",
      siteName,
      title: shareTitle,
      description: summary,
      url,
      locale: socialLocales[locale],
      alternateLocale: [socialLocales[locale === "en" ? "ka" : "en"]],
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: summary,
      images: [{ url: shareImage.url, alt: shareImage.alt }],
    },
  };
}
