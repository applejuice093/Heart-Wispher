import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output for self-hosted / container deploys (see package.json build script).
  output: "standalone",
  // Prefer catching React side-effect bugs during development.
  reactStrictMode: true,
  // Type errors fail the build: `npm run typecheck` is clean, so there is no
  // longer a reason to ship code that doesn't type-check.
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
