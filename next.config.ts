import type { NextConfig } from 'next';

const csp = [
  "default-src 'self'",
  // Next.js inlines its hydration data, so inline scripts are needed without a per-request nonce.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  'frame-src https://www.youtube-nocookie.com',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const config: NextConfig = {
  devIndicators: false, // the badge would cover the menu in the demo
  images: { qualities: [75, 90] },
  poweredByHeader: false,
  agentRules: false,
  serverExternalPackages: ['@electric-sql/pglite', 'pg', '@react-pdf/renderer'],
  // Files read at run time that the bundler cannot see
  outputFileTracingIncludes: {
    '/**': ['./supabase/migrations/*.sql', './src/assets/fonts/*.ttf', './src/assets/logo/*.png', './node_modules/@electric-sql/pglite/dist/**'],
  },
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: csp },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      ],
    },
  ],
};

export default config;
