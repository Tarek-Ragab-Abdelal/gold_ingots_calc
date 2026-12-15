/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  experimental: {
    // Arabic and English have separate root layouts, so the 404 page brings its own.
    globalNotFound: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
