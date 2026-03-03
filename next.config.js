/* eslint-disable @typescript-eslint/no-var-requires */
const bundleAnalyzer = require('@next/bundle-analyzer');
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** =========================
 *  Security: CSP building
 *  ========================= */
const isDev = process.env.NODE_ENV !== 'production';

const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  isDev ? "'unsafe-eval'" : null,
  'https://static.cloudflareinsights.com',
  'https://cdn.jsdelivr.net',
  'https://cdnjs.cloudflare.com',
  'https://unpkg.com',
]
  .filter(Boolean)
  .join(' ');

const styleSrc = [
  "'self'",
  "'unsafe-inline'",
  'https://fonts.googleapis.com',
  'https://cdn.jsdelivr.net',
  'https://cdnjs.cloudflare.com',
  'https://unpkg.com',
].join(' ');

const imgSrc = [
  "'self'",
  'data:',
  'blob:',
  'https:',
  'http:',
  // CDN umum / pihak ketiga yang memang dipakai gambar
  'https://cdn.jsdelivr.net',
  'https://cdnjs.cloudflare.com',
  'https://unpkg.com',
  // domain internal kamu (fallback bila ada gambar lewat tag <img> biasa)
  'https://*.erplabiim.com',
].join(' ');

const fontSrc = [
  "'self'",
  'https://fonts.gstatic.com',
  'https://cdn.jsdelivr.net',
  'https://unpkg.com',
  'https://cdnjs.cloudflare.com',
].join(' ');

const connectSrc = [
  "'self'",
  'https://scm-api.erplabiim.com/',
  'https://*.erplabiim.com/',
  'https://api.maptiler.com',
  'https://static.cloudflareinsights.com',
  'https://cdn.jsdelivr.net',
  'wss://*',
  'https://*',
  'http://localhost:*',
  'http://127.0.0.1:*',
].join(' ');

const frameSrc = [
  "'self'",
  'https://www.youtube.com',
  'https://player.vimeo.com',
  'https://static.cloudflareinsights.com',
].join(' ');

const ContentSecurityPolicy = `
  default-src 'self' https: http:;
  connect-src ${connectSrc};
  script-src ${scriptSrc};
  style-src ${styleSrc};
  img-src ${imgSrc};
  font-src ${fontSrc};
  object-src 'none';
  base-uri 'self';
  frame-ancestors 'self' https://static.cloudflareinsights.com;
  frame-src ${frameSrc};
  manifest-src 'self';
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer-when-downgrade' },
  {
    key: 'Permissions-Policy',
    value: 'accelerometer=(), camera=(), gyroscope=(), microphone=(), usb=()',
  },
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,

  compiler: {
    styledComponents: true,
    removeConsole: !isDev,
  },

  // `eslint` config in `next.config.js` is no longer supported in Next 16+
  // Move ESLint settings to a separate `eslint` config or rely on CLI.

  typescript: {
    ignoreBuildErrors: true,
  },

  output: 'standalone',

  // Provide an (empty) turbopack config so Next.js doesn't error when
  // a custom webpack config is present. This lets Turbopack run by default.
  turbopack: {},

  /** Only set security headers in production, skip in dev */
  async headers() {
    if (!isDev) {
      return [{ source: '/(.*)', headers: securityHeaders }];
    }
    return [];
  },

  /** Webpack: gunakan SVGR untuk import SVG sebagai React component */
  webpack(config) {
    // Keluarkan .svg dari asset rule default Next
    const assetRule = config.module.rules.find(
      rule => rule.test instanceof RegExp && rule.test.test('.svg'),
    );
    if (assetRule) assetRule.exclude = /\.svg$/i;

    // Tambahkan SVGR
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: { and: [/\.[jt]sx?$/] },
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            prettier: false,
            svgo: true,
            svgoConfig: { plugins: [{ removeViewBox: false }] },
            titleProp: true,
            ref: true,
          },
        },
      ],
    });

    return config;
  },

  /**
   * Next/Image: izinkan domain yang memang menyajikan gambar.
   * Catatan:
   * - remotePatterns berlaku untuk <Image>, bukan <img>.
   * - Jika favicon .ico eksternal atau MIME aneh → pakai <img> atau unoptimized.
   */
  images: {
    dangerouslyAllowSVG: true, // hanya jika kamu benar-benar butuh load SVG lewat <Image>
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60, // detik
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      // semua subdomain erplabiim.com (FE/BE/CDN internal yang kirim gambar)
      { protocol: 'https', hostname: '**.erplabiim.com' },

      // Map tiles / static images
      { protocol: 'https', hostname: 'api.maptiler.com' },
      { protocol: 'https', hostname: '**.maptiler.com' },

      // CDN umum yang mungkin menyajikan gambar (avatar/icon/asset)
      { protocol: 'https', hostname: 'cdn.jsdelivr.net' },
      { protocol: 'https', hostname: 'cdnjs.cloudflare.com' },
      { protocol: 'https', hostname: 'unpkg.com' },

      // Cloudflare Insights jarang untuk gambar, tapi aman dicantumkan jika diperlukan
      { protocol: 'https', hostname: '**.cloudflareinsights.com' },
    ],
  },
};

module.exports = withBundleAnalyzer(nextConfig);
