import { headers } from "next/headers";
import { studioPath, studioPaths } from "./locales";

// Netlify serves two domains from one build. Only use known canonical hosts.
export async function searchSite() {
  const host = (await headers()).get("host")?.split(":")[0];
  if (host === "renistore.ge" || host === "www.renistore.ge") {
    return {
      origin: "https://renistore.ge",
      pages: ["", "/shop", "/new-arrivals", "/contact"].map((suffix) => ({
        en: `/en${suffix}`, ka: `/ka${suffix}`,
      })),
    };
  }
  return {
    origin: "https://madebyseby.com",
    pages: studioPaths.map((path) => ({ en: studioPath("en", path), ka: studioPath("ka", path) })),
  };
}
