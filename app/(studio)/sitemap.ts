import type { MetadataRoute } from "next";
import { searchSite } from "./_lib/search";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { origin, pages } = await searchSite();
  return pages.flatMap(({ en, ka }) => {
    const languages = { en: origin + en, ka: origin + ka };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
