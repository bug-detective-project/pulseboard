import type { NextConfig } from 'next';

/** Where the API listens. The site sends every /api request there, so the browser talks to one address. */
const apiUrl = process.env.API_URL ?? 'http://127.0.0.1:3001';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // The memory of `next build` grows with the cores of the machine; a fixed number of workers keeps
    // it the same on every computer.
    cpus: 2,
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
