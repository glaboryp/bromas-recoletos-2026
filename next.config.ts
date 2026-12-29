import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/**")] },
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
};

export default nextConfig;
