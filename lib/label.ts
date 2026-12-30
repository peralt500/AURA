import { createAdminClient } from '@/lib/supabase/server'
import type { Creator } from '@/types/database'

/**
 * La disquera y sus artistas, en el orden en que se muestran.
 * Solo salen los que están en esta lista: registrarse en Aura no agrega a nadie.
 */
export const LABEL = {
  name: 'Rincon Records',
  path: '/rincon-records',
  artists: ['bigthemo'],
}

export type LabelArtist = Pick<Creator, 'username' | 'display_name' | 'avatar_url'>

export async function getLabelArtists(): Promise<LabelArtist[]> {
  const { data, error } = await createAdminClient()
    .from('creators')
    .select('username, display_name, avatar_url')
    .in('username', LABEL.artists)
  if (error) console.error('Error leyendo artistas de la disquera:', error)
  const artists = (data || []) as unknown as LabelArtist[]
  return artists.sort((a, b) => LABEL.artists.indexOf(a.username) - LABEL.artists.indexOf(b.username))
}
