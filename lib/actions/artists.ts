'use server'

import { createAdminClient, createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getLabelOwner, isLabelOwner, readRoster } from '@/lib/label'

const RESERVED = ['dashboard', 'login', 'api', 'explore', 'feed', 'letras']

async function requireOwner() {
  const { data: { user } } = await createClient().auth.getUser()
  if (!isLabelOwner(user?.id)) throw new Error('Solo el dueño de la disquera puede hacer esto.')
  const owner = await getLabelOwner()
  if (!owner) throw new Error('Primero crea tu propia página.')
  return owner
}

async function saveRoster(ownerId: string, links: unknown, artists: string[], hidden: string[]) {
  return createAdminClient()
    .from('creators')
    .update({ social_links: { ...(links as object), _artists: artists, _artists_hidden: hidden } } as any)
    .eq('id', ownerId)
}

/** Crea la página de un artista de la disquera, escondida hasta que el dueño decida mostrarla. */
export async function addArtist(formData: FormData): Promise<{ id?: string; error?: string }> {
  try {
    const owner = await requireOwner()
    const name = formData.get('display_name')?.toString().trim().slice(0, 60)
    if (!name) return { error: 'Escribe el nombre del artista.' }

    const slug = name.normalize('NFD').replace(/[^\w]/g, '').replace(/_/g, '').toLowerCase().slice(0, 30)
    if (slug.length < 2) return { error: 'El nombre necesita al menos dos letras o números.' }

    if (RESERVED.includes(slug)) return { error: 'Ese nombre no se puede usar. Prueba con otro.' }

    const admin = createAdminClient()
    const { data: taken } = await admin.from('creators').select('id').eq('username', slug).maybeSingle()
    if (taken) return { error: `Ya hay una página con el enlace "/${slug}". Cambia un poco el nombre.` }

    const { data, error } = await admin
      .from('creators')
      .insert({ user_id: null, username: slug, display_name: name, bio: null, avatar_url: null, social_links: {} } as any)
      .select('id')
      .single()
    if (error || !data) return { error: error?.message || 'No se pudo crear la página.' }

    const id = (data as any).id as string
    const { artists, hidden } = readRoster(owner)
    const { error: rosterError } = await saveRoster(owner.id, owner.social_links, [...artists, id], [...hidden, id])
    if (rosterError) {
      // Se deshace la página recién creada para que el nombre no quede ocupado.
      await admin.from('creators').delete().eq('id', id)
      return { error: 'No se pudo agregar a la lista. Intenta de nuevo.' }
    }

    revalidatePath('/dashboard/rincon-records')
    return { id }
  } catch (e: any) {
    return { error: e.message }
  }
}

/** Muestra u oculta a un artista en la página de la disquera. No borra nada. */
export async function setArtistVisible(artistId: string, visible: boolean): Promise<{ error?: string }> {
  try {
    const owner = await requireOwner()
    const { artists, hidden } = readRoster(owner)
    if (!artists.includes(artistId)) return { error: 'Ese artista no está en tu lista.' }
    const others = hidden.filter(id => id !== artistId)
    const { error } = await saveRoster(owner.id, owner.social_links, artists, visible ? others : [...others, artistId])
    if (error) return { error: error.message }
    revalidatePath('/dashboard/rincon-records')
    return {}
  } catch (e: any) {
    return { error: e.message }
  }
}
