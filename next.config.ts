import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Photo addresses never change their contents, so keep resized copies for a month.
    minimumCacheTTL: 2678400,
    // No photo is wider than 2000px; fewer sizes means more visits hit a ready copy.
    deviceSizes: [640, 828, 1080, 1440, 1920],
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
