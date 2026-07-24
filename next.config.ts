// next.config.js
// @ts-check

const isProd = process.env.NODE_ENV === "production";
const isDev = !isProd;

/**
 * Backend API resolver
 */
function getApiBaseUrl() {
  const raw =
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    (isDev ? "http://localhost:8000" : "");

  if (!raw && isProd) {
    throw new Error(
      "Missing API_BASE_URL for production build. Set API_BASE_URL in your deployment environment."
    );
  }

  return raw
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/i, "");
}

const apiBaseUrl = getApiBaseUrl();

/**
 * CSP: Actualizat cu Stripe, Turnstile și Daily.co
 */
const contentSecurityPolicy = `
  default-src 'self';
  base-uri 'self';
  object-src 'none';
  frame-ancestors 'none';
  form-action 'self';

  img-src 'self' data: blob:
    https://res.cloudinary.com
    https://images.unsplash.com
    https://i.vimeocdn.com
    https://*.vimeocdn.com
    https://i.ytimg.com
    https://img.youtube.com
    https://image.mux.com
    https://*.mux.com
    https://*.stripe.com;

  font-src 'self' data:;

  style-src 'self' 'unsafe-inline';

  script-src 'self' 'unsafe-inline'
    https://js.stripe.com
    https://challenges.cloudflare.com
    https://accounts.google.com
    ${isDev ? "'unsafe-eval'" : ""};

  frame-src 'self'
    https://js.stripe.com
    https://challenges.cloudflare.com
    https://*.daily.co
    https://accounts.google.com
    https://www.youtube-nocookie.com
    https://www.youtube.com
    https://player.vimeo.com;

  media-src 'self' blob:
    https://stream.mux.com
    https://*.mux.com;

  connect-src 'self'
    ${apiBaseUrl}
    https://*.mux.com
    https:
    wss:
    ${isDev ? "http: ws:" : ""};

  ${isProd ? "upgrade-insecure-requests;" : ""}
`
  .replace(/\s{2,}/g, " ")
  .trim();

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // `unload` is explicitly allowed for this document (self) so the inline Mux
  // Player and the Vimeo iframe (player.vimeo.com) don't trip the
  // "unload is not allowed in this document" Permissions-Policy violation.
  // All other permissions stay exactly as before (unchanged, not loosened).
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), browsing-topics=(), payment=(), unload=(self \"https://player.vimeo.com\")" },
  // same-origin-allow-popups: izolează contextul (securitate), dar permite
  // popup-urilor OAuth/Stripe să comunice via window.closed / postMessage.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

if (isProd) {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: process.env.NEXT_CACHE_COMPONENTS === "true",
  
  // Dezactivat pentru a evita redirect loops în Azure
  trailingSlash: false,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**", // Păstrat permisiv cum ai cerut
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
    qualities: [75, 80, 85, 90, 95],
    minimumCacheTTL: 86400,
    formats: ["image/webp"],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },

  async rewrites() {
    return {
      // Let Next route handlers (for example /api/site/[...path]) handle
      // their own requests before the legacy Django API proxy is considered.
      fallback: [
        {
          source: "/api/:path*",
          destination: `${apiBaseUrl}/api/:path*`,
        },
      ],
    };
  },

  // Legacy /news → /rechtstipps. Permanent (308) so SEO consolidates on the
  // new section and there is no duplicate indexable /news page. Order matters:
  // the more specific category rule must precede the generic :slug rule.
  async redirects() {
    return [
      {
        source: "/news",
        destination: "/rechtstipps",
        permanent: true,
      },
      {
        source: "/news/category/:categorySlug",
        destination: "/rechtstipps",
        permanent: true,
      },
      {
        source: "/news/:slug",
        destination: "/rechtstipps/:slug",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
