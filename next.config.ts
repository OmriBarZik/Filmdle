import type { NextConfig } from "next";
import { LOCALES } from "./src/i18n/config";

/**
 * Where the page may load images from and send requests to: itself, the posters on
 * Wikimedia, and Wikipedia's REST API in each language (the film details sheet).
 */
const IMAGE_HOSTS = "'self' data: blob: https://upload.wikimedia.org";
const FETCH_HOSTS = ["'self'", ...LOCALES.map((l) => `https://${l}.wikipedia.org`)].join(" ");

/**
 * Security headers for every response:
 * - The CSP limits who may frame the site, a few injection sinks, and where images and
 *   requests may go (`img-src`, `connect-src`), so injected markup couldn't load or send
 *   anything elsewhere. It has no `script-src`, since a script policy would need nonces
 *   (which conflict with static pages) or `'unsafe-inline'`.
 * - Poster images send no Referer at all (`referrerPolicy="no-referrer"` on each <img>),
 *   so the address of the page a player is on never reaches Wikimedia.
 * - The Permissions-Policy turns off features the game never uses.
 */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "object-src 'none'",
      "form-action 'self'",
      `img-src ${IMAGE_HOSTS}`,
      `connect-src ${FETCH_HOSTS}`,
    ].join("; "),
  },
  // For old browsers that ignore `frame-ancestors`.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
