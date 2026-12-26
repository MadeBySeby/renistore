import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { portfolioHost, portfolioPath } from "./lib/site-path";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const basePath = process.env.BRANCH === "madebyseby" ? portfolioPath : "";

const nextConfig: NextConfig = {
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    STUDIO_STATIC_HTML: process.env.STUDIO_STATIC_HTML ?? "",
  },
  ...(basePath && {
    experimental: { serverActions: { allowedOrigins: [portfolioHost] } },
  }),
};

export default withNextIntl(nextConfig);
