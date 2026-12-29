// cache-bust: 2026-05-11
import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";
import path from "path";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
});

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/forgottentowns", destination: "/forgottentowns/index.html" },
        { source: "/forgottentowns/books/:slug", destination: "/forgottentowns/books/:slug/index.html" },
      ],
      afterFiles: [
        // Personal portfolio: separate Vercel project (justin-portfolio) built with basePath /portfolio.
        { source: "/portfolio", destination: "https://justin-portfolio-alpha.vercel.app/portfolio" },
        { source: "/portfolio/:path*", destination: "https://justin-portfolio-alpha.vercel.app/portfolio/:path*" },
        { source: "/vora", destination: "/vora/index.html" },
        { source: "/vora/privacy", destination: "/vora/privacy/index.html" },
        { source: "/taskferry/privacy", destination: "/taskferry/privacy/index.html" },
        // Chrome Web Store listing still links to the interim Taskheron URL.
        { source: "/taskheron/privacy", destination: "/taskferry/privacy/index.html" },
        { source: "/taskheron/privacy/index.html", destination: "/taskferry/privacy/index.html" },
        { source: "/vora/trades", destination: "/vora/trades/index.html" },
        { source: "/vora/beauty", destination: "/vora/beauty/index.html" },
        { source: "/vora/dental", destination: "/vora/dental/index.html" },
        { source: "/vora/plumbers", destination: "/vora/plumbers/index.html" },
        { source: "/vora/electricians", destination: "/vora/electricians/index.html" },
        { source: "/jingles", destination: "/jingles/index.html" },
        {
          source: "/sweet-motion/:path*",
          destination: "https://melodic-cobbler-ac348f.netlify.app/sweet-motion/:path*",
        },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // The SweetMotion build uses relative asset paths, so the URL needs a /sweet-motion/ base.
      // Next strips trailing slashes, hence index.html.
      { source: "/sweet-motion", destination: "/sweet-motion/index.html", permanent: false },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.toolstack.tech" }],
        destination: "https://toolstack.tech/:path*",
        permanent: true,
      },
      {
        source: "/tools/category",
        destination: "/tools",
        permanent: true,
      },
      { source: "/vora/index.html", destination: "/vora", permanent: true },
      { source: "/jingles/index.html", destination: "/jingles", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/:path*.md",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=3600" },
          { key: "X-Robots-Tag", value: "noindex, follow" },
        ],
      },
    ];
  },
};

export default withPWA(nextConfig);
