import type { Json } from '@/types/database'

/**
 * Datos de la página del artista que se guardan dentro de `creators.social_links`.
 * Así no hace falta cambiar la base de datos. Las claves con "_" no son enlaces.
 */
export const LINK_FIELDS = [
  { key: 'spotify', label: 'Spotify', placeholder: 'https://open.spotify.com/artist/...' },
  { key: 'apple_music', label: 'Apple Music', placeholder: 'https://music.apple.com/...' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@...' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
  { key: 'shop', label: 'Tienda', placeholder: 'https://tu-tienda.myshopify.com' },
] as const

export const EXTRA_KEYS = ['_song_title', '_song_date', '_song_url', '_fan_perk'] as const

/** Quien escribe "instagram.com/algo" sin https:// también acierta. */
export function withHttps(value: string) {
  return /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
}

/** Solo acepta enlaces web; descarta cosas como "javascript:". */
export function safeUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export function readArtistPage(socialLinks: Json) {
  const raw = (socialLinks && typeof socialLinks === 'object' && !Array.isArray(socialLinks)
    ? socialLinks
    : {}) as Record<string, unknown>
  const text = (key: string) => (typeof raw[key] === 'string' ? (raw[key] as string).trim() : '')
  const date = text('_song_date')

  return {
    links: LINK_FIELDS.flatMap(({ key, label }) => {
      const url = safeUrl(raw[key])
      return url ? [{ key: key as string, label: label as string, url }] : []
    }),
    song: text('_song_title')
      ? {
          title: text('_song_title'),
          date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
          url: safeUrl(raw._song_url),
        }
      : null,
    fanPerk: text('_fan_perk'),
  }
}
