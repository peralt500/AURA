/**
 * Dirección pública para los enlaces de los correos. Vercel da sola la del dominio
 * conectado, así que un NEXT_PUBLIC_SITE_URL olvidado en localhost no manda enlaces rotos.
 */
export function siteUrl() {
  const set = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '')
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (set && !(process.env.VERCEL && set.includes('localhost'))) return set
  if (production) return `https://${production}`
  return process.env.VERCEL ? 'https://aura-eight-mauve-10.vercel.app' : 'http://localhost:3000'
}
