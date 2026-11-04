import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**untappd.com',
      },
      {
        protocol: 'https',
        hostname: '**gravatar.com',
      },
      {
        protocol: 'https',
        hostname: '**images.untp.beer',
      },
    ],
  },
  output: 'standalone'
};

export default nextConfig;
