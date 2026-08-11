import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.1.69", "localhost:3000", "0.0.0.0"],
};

export default nextConfig;
