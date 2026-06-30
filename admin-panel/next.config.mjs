/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: 'C:/Users/ZeinHome/Desktop/PawsShoop/admin-panel',
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/api/:path*',
      },
    ];
  },
};

export default nextConfig;
