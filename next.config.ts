import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/**")] },
  // Covers with the old QR may already be printed.
  redirects: async () => [{ source: "/canciones/prueba-1", destination: "/canciones/mar", permanent: false }],
  headers: async () => [
    { source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
};

export default nextConfig;
