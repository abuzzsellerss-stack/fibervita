/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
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
