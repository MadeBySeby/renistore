export type Locale = "en" | "ka";
export type Localized = Record<Locale, string>;

export const navigationPaths = ["/", "/portfolio", "/skills", "/about"] as const;
export const studioPaths = [...navigationPaths, "/portfolio/mafia", "/portfolio/terminal", "/portfolio/vizrunot", "/portfolio/setflow", "/portfolio/spy", "/portfolio/renistore", "/mafia/support", "/mafia/privacy"] as const;
export type StudioPath = typeof studioPaths[number];

export function studioPath(locale: Locale, path: StudioPath) {
  if (locale === "en") return path;
  return path === "/" ? "/ka" : `/ka${path}`;
}

export function studioPathFromUrl(pathname: string): StudioPath {
  const path = pathname.replace(/^\/(ka|studio-ka)(?=\/|$)/, "") || "/";
  return studioPaths.find((candidate) => candidate === path) ?? "/";
}
