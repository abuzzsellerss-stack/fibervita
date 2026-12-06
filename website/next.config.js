/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  serverExternalPackages: ['node:sqlite'],
  experimental: {
    agentUpgrade: 'security',
  },
};

module.exports = nextConfig;
