import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/uploads/**", search: "" },
    ],
  },
  experimental: {
    // Room for several full-size phone photos per product; they are shrunk on save.
    serverActions: { bodySizeLimit: "50mb" },
  },
};

export default config;
