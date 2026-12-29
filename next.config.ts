import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
const projectRoot = new URL('.', import.meta.url).pathname;

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self' mailto:" },
      ],
    }];
  },
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: projectRoot,
  },
  async redirects() {
    return [
      {
        source: '/fr',
        destination: '/en',
        permanent: true,
      },
      {
        source: '/fr/:path*',
        destination: '/en/:path*',
        permanent: true,
      },
      {
        source: '/:locale(en|zh)/work',
        destination: '/:locale/projects',
        permanent: true,
      },
      {
        source: '/:locale(en|zh)/build',
        destination: '/:locale/projects',
        permanent: true,
      },
      {
        source: '/field-notes',
        destination: '/blog',
        permanent: true,
      },
      {
        source: '/:locale(en|zh)/field-notes',
        destination: '/:locale/blog',
        permanent: true,
      },
      {
        source: '/elsewhere',
        destination: '/',
        permanent: true,
      },
      {
        source: '/:locale(en|zh)/elsewhere',
        destination: '/:locale',
        permanent: true,
      },
      {
        source: '/feed',
        destination: '/rss.xml',
        permanent: true,
      },
      {
        source: '/atom.xml',
        destination: '/rss.xml',
        permanent: true,
      },
      {
        source: '/:locale(en|zh)/feed',
        destination: '/rss.xml',
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
