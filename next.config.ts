// next.config.js
module.exports = {
  // 🚀 NEW in Next.js 16 - Enable Cache Components
  cacheComponents: true,
  
  // ✅ ADD THIS LINE
  trailingSlash: true,
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        // Folosim '/**' pentru a permite orice imagine, inclusiv sample-urile de test
        pathname: '/**', 
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
    // Am repus lista de calități; Next.js le va folosi la generarea variantelor de imagine
    qualities: [75, 80, 85, 90, 95],
  },
  async rewrites() {
    const base =
      process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${base}/api/:path*`,
      },
    ];
  },
};