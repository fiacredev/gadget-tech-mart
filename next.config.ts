import type { NextConfig } from "next";

// Where the Express API really lives. The browser never calls this origin
// directly: it calls /backend-api/* on the storefront, and Next proxies the
// request. That keeps the httpOnly session cookie first-party, which is what
// Safari and incognito windows require (they block third-party cookies).
const apiUrl = (
  process.env.BACKEND_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000/api"
)
  .trim()
  .replace(/\/+$/, "");
const apiIsAbsolute = /^https?:\/\//i.test(apiUrl);

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  async redirects() {
    // The storefront sells from one GadgetBazar store; legacy store-directory
    // links send shoppers to the full product catalogue.
    return [
      { source: "/shops", destination: "/collection", permanent: false },
      { source: "/shops/:path*", destination: "/collection", permanent: false },
    ];
  },
  async rewrites() {
    // A relative API URL is already same-origin, so nothing to proxy.
    if (!apiIsAbsolute) return [];
    return [
      {
        source: "/backend-api/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
