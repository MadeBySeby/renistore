import { searchSite } from "../_lib/search";

// A regular route also works under the shared deployment's (studio) route group.
export async function GET() {
  const { origin } = await searchSite();
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
