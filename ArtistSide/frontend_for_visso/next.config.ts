import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'twiliorecordings.blr1.digitaloceanspaces.com',
        pathname: '/orders/**',
      },
    ],
  },
};

export default nextConfig;
