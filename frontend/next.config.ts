import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: "https://ai-it-support-copilot-1.onrender.com/:path*",
      },
    ];
  },
};

export default nextConfig;