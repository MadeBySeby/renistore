// Netlify's Next.js adapter copies public/ to the CDN after the build command.
// Only export the two public route groups. Store pages, Maja and APIs stay with Next.
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname } from "node:path";

const paths = JSON.parse(await readFile(".next/app-path-routes-manifest.json", "utf8"));
const { routes } = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
let count = 0;
for (const [page, route] of Object.entries(paths)) {
  if (!/^\/\(studio\)\/(\(english\)|studio-ka)\/.*page$/.test(page)) continue;
  if (routes[route]?.initialRevalidateSeconds !== false) {
    throw new Error(`Expected a fully static portfolio page at ${route}`);
  }
  const file = (route === "/" ? "/index" : route) + ".html";
  const target = "public/studio-pages" + file;
  await mkdir(dirname(target), { recursive: true });
  await copyFile(".next/server/app" + file, target);
  count++;
}
if (!count) throw new Error("Missing studio routes");
console.log(`Published ${count} static studio pages`);
