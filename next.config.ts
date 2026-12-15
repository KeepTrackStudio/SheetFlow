import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  // pdf.js 와 xlsx 는 브라우저에서만 쓰는 라이브러리라, 서버 번들에서 canvas 를 찾지 않도록 막아 둔다.
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
      encoding: false,
    };
    return config;
  },
};

export default nextConfig;
