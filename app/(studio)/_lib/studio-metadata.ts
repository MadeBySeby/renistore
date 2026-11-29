import type { Metadata } from "next";
import { studioPath, type Locale, type StudioPath } from "./locales";
import { studioCopy } from "./studio-copy";

export function studioMetadata(locale: Locale, path: StudioPath, title?: string, description?: string): Metadata {
  return {
    title,
    description: description ?? studioCopy[locale].siteDescription,
    alternates: {
      canonical: studioPath(locale, path),
      languages: { en: studioPath("en", path), ka: studioPath("ka", path) },
    },
  };
}
