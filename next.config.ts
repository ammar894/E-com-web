import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
    ],
    // Product photos added from /admin
    remotePatterns: process.env.SUPABASE_URL
      ? [new URL("/storage/v1/object/public/products/**", process.env.SUPABASE_URL)]
      : [],
  },
  experimental: {
    // Just under Vercel's own limit. Photos are shrunk in the browser first.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default config;
