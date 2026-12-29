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
  // El muro tipo red social se quitó: los enlaces viejos llevan a la portada.
  async redirects() {
    return [
      { source: '/explore', destination: '/', permanent: false },
      { source: '/feed', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
