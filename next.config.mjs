/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // Por defecto Next rechaza archivos de más de 1 MB, y una foto de celular pesa más.
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  // El muro tipo red social se quitó: los enlaces viejos llevan a la portada.
  async redirects() {
    return [
      { source: '/explore', destination: '/', permanent: false },
      { source: '/feed', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
