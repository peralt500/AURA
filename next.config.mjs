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
  // /letras es la app para que los clientes escriban su canción: un archivo aparte en public/letras.
  async rewrites() {
    return [{ source: '/letras', destination: '/letras/index.html' }]
  },
  async headers() {
    return [{ source: '/letras/sw.js', headers: [
      { key: 'Service-Worker-Allowed', value: '/letras' },
      { key: 'Cache-Control', value: 'no-cache' },
    ] }]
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
