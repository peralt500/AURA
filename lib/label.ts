import { createAdminClient, createClient } from '@/lib/supabase/server'
import type { Creator } from '@/types/database'

/**
 * La disquera. Su dueño se define con el id de su usuario en Supabase (no es secreto: solo sirve
 * con la sesión de esa persona abierta) y se puede cambiar con LABEL_OWNER_USER_ID. No se usa el nombre ni el correo, para que nadie se haga pasar por él.
 *
 * La lista de artistas vive en el perfil del dueño, dentro de `social_links`:
 *   _artists: ids de las páginas que él creó, en orden
 *   _artists_hidden: las que por ahora no se muestran en la disquera
 */
const ownerId = () => process.env.LABEL_OWNER_USER_ID || 'c849213b-0e36-45ff-8b70-f97da1d08453'

export const LABEL = { name: 'Rincon Records', path: '/rincon-records' }

export type LabelArtist = Pick<Creator, 'id' | 'username' | 'display_name' | 'avatar_url'>
export type ManagedArtist = LabelArtist & { hidden: boolean }

export function isLabelOwner(userId?: string | null) {
  return Boolean(userId && userId === ownerId())
}

export async function getLabelOwner(): Promise<Creator | null> {
  const { data, error } = await createAdminClient()
    .from('creators')
    .select('*')
    .eq('user_id', ownerId())
    .maybeSingle()
  if (error) console.error('Error leyendo al dueño de la disquera:', error)
  return data as unknown as Creator | null
}

export function readRoster(owner: Creator) {
  const raw = (owner.social_links || {}) as Record<string, unknown>
  const ids = (key: string) =>
    Array.isArray(raw[key]) ? (raw[key] as unknown[]).filter((id): id is string => typeof id === 'string') : []
  return { artists: ids('_artists'), hidden: ids('_artists_hidden') }
}

/** Las páginas que maneja el dueño, incluidas las que no se muestran. */
export async function getManagedArtists(owner: Creator): Promise<ManagedArtist[]> {
  const { artists, hidden } = readRoster(owner)
  if (artists.length === 0) return []
  const { data, error } = await createAdminClient()
    .from('creators')
    .select('id, username, display_name, avatar_url')
    .in('id', artists)
  if (error) console.error('Error leyendo artistas de la disquera:', error)
  return ((data || []) as unknown as LabelArtist[])
    .sort((a, b) => artists.indexOf(a.id) - artists.indexOf(b.id))
    .map(artist => ({ ...artist, hidden: hidden.includes(artist.id) }))
}

/** Lo que ve el público: el dueño primero y luego sus artistas visibles. */
export async function getLabelArtists(): Promise<LabelArtist[]> {
  const owner = await getLabelOwner()
  if (!owner) return []
  const managed = await getManagedArtists(owner)
  return [owner, ...managed.filter(a => !a.hidden)].map(({ id, username, display_name, avatar_url }) => ({
    id, username, display_name, avatar_url,
  }))
}

/**
 * Qué página puede cambiar la persona que tiene la sesión abierta: la suya o,
 * si es el dueño de la disquera, una que él creó y que no tiene cuenta propia.
 */
export async function getEditableCreatorId(requestedId?: string | null): Promise<string> {
  const { data: { user } } = await createClient().auth.getUser()
  if (!user) throw new Error('No autenticado')

  const admin = createAdminClient()
  const { data: own } = await admin.from('creators').select('*').eq('user_id', user.id).maybeSingle()
  if (!own) throw new Error('Todavía no tienes página de artista.')
  const ownCreator = own as unknown as Creator
  if (!requestedId || requestedId === ownCreator.id) return ownCreator.id

  if (isLabelOwner(user.id) && readRoster(ownCreator).artists.includes(requestedId)) {
    const { data: target } = await admin.from('creators').select('id, user_id').eq('id', requestedId).maybeSingle()
    if (target && !(target as any).user_id) return requestedId
  }
  throw new Error('No puedes cambiar esta página.')
}
