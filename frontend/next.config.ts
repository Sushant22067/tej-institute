import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.0.110",
    "192.168.0.111",
    "192.168.0.105",
    "192.168.0.110:3000",
    "10.220.226.225",
    "10.160.205.225",
    "localhost",
    "localhost:3000",
    "127.0.0.1",
    "127.0.0.1:3000",
  ],

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;