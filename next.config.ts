import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Puppeteer loads Chromium at runtime — keep it external (don't bundle).
  serverExternalPackages: ["puppeteer"],
};

export default nextConfig;
