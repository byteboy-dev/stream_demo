import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Camsoda 媒体 CDN 域名
      {
        protocol: 'https',
        hostname: 'media.livemediahost.com',
      },
      {
        protocol: 'https',
        hostname: 'public-media.livemediahost.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.livemediahost.com',
      },
      // 备用占位图服务
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      },
    ],
  },
};

export default nextConfig;
