/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      // Airbnb CDN (muscache.com covers all subdomains a0–a9, etc.)
      { protocol: "https", hostname: "*.muscache.com" },
      { protocol: "https", hostname: "muscache.com" },
    ],
  },
};

export default nextConfig;