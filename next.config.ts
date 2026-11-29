import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const basePath = process.env.BRANCH === "madebyseby" ? "/projects/renistore" : "";

const nextConfig: NextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  ...(basePath && {
    experimental: { serverActions: { allowedOrigins: ["madebyseby.com"] } },
  }),
};

export default withNextIntl(nextConfig);
