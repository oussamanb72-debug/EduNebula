/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['firebasestorage.googleapis.com', 'placehold.co', 'lh3.googleusercontent.com'],
  },
  // لمعالجة ملفات الفيديو
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(m3u8)$/,
      use: [
        {
          loader: 'file-loader',
          options: {
            publicPath: '/_next/static/videos/',
            outputPath: 'static/videos/',
            name: '[name].[hash].[ext]',
          },
        },
      ],
    });
    
    return config;
  },
  // للإعدادات الخاصة بـ PWA (اختياري)
  // ... إعدادات أخرى
}

module.exports = nextConfig