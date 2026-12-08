import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: "/**",
      },
      {
        pathname: "/api/media/file",
      },
    ],
  },
  // /rec now lives on its own site. Keep the old URL working with a permanent
  // redirect instead of serving a stale copy of the page.
  async redirects() {
    return [
      {
        // /art is retired (2026-12); keep old links and bookmarks on the site.
        source: "/art",
        destination: "/",
        permanent: true,
      },
      {
        source: "/art/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/rec",
        destination: "https://rec.andrasdenes.com",
        permanent: true,
      },
      {
        source: "/rec/:path*",
        destination: "https://rec.andrasdenes.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
