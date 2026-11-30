import type { NextConfig } from 'next';

/**
 * Where the API listens. The site sends every /api request there, so the browser talks to one
 * address. Next.js writes this target into the build: `npm run build` reads API_URL, not `next start`.
 */
const apiUrl = process.env.API_URL ?? 'http://127.0.0.1:3001';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // `next dev` serves its scripts only to the addresses it trusts: localhost, and 127.0.0.1 too.
  allowedDevOrigins: ['127.0.0.1'],
  experimental: {
    // `npm run build` uses webpack (package.json): its memory stays near 0.5 GB with 2 or 16 cores,
    // where Turbopack's grows with the cores (0.6 to 1.1 GB). Two workers keep the rest of the build
    // the same on every computer.
    cpus: 2,
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
