'use server'

import { createAdminClient, createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface CreatorStats {
  fansCount: number
  followersCount: number
  eventsCount: number
  isFollowing: boolean
}

/**
 * Obtiene las estadísticas públicas del creador:
 * - Fans (que dieron su correo)
 * - Seguidores (que picaron el botón Seguir)
 * - Próximos eventos en agenda
 */
export async function getCreatorStats(
  creatorId: string,
  clientIdentifier?: string
): Promise<CreatorStats> {
  const admin = createAdminClient()
  const authSupabase = createClient()
  const { data: { user } } = await authSupabase.auth.getUser()

  // 1. Contador de fans confirmados (por correo)
  const { count: fansCount } = await admin
    .from('fans')
    .select('*', { count: 'exact', head: true })
    .eq('creator_id', creatorId)
    .not('confirmed_at', 'is', null)
    .is('unsubscribed_at', null)

  // 2. Contador de próximos eventos
  const nowIso = new Date().toISOString()
  const { count: eventsCount } = await admin
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('creator_id', creatorId)
    .gte('event_date', nowIso)

  // 3. Contador de seguidores normales (botón Seguir)
  let followersCount = 0
  let isFollowing = false

  try {
    const { count, error } = await admin
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('creator_id', creatorId)

    if (!error && typeof count === 'number') {
      followersCount = count

      // Verificar si el visitante actual ya sigue a este creador
      if (user?.id) {
        const { data: followRecord } = await admin
          .from('follows')
          .select('id')
          .eq('creator_id', creatorId)
          .eq('follower_id', user.id)
          .maybeSingle()
        if (followRecord) isFollowing = true
      } else if (clientIdentifier) {
        const { data: followRecord } = await admin
          .from('follows')
          .select('id')
          .eq('creator_id', creatorId)
          .eq('client_identifier', clientIdentifier)
          .maybeSingle()
        if (followRecord) isFollowing = true
      }
    } else {
      // Fallback robusto en social_links si la tabla follows aún no existe en Supabase
      const { data: creator } = await admin
        .from('creators')
        .select('social_links')
        .eq('id', creatorId)
        .single()
      
      const links = (creator?.social_links as any) || {}
      const followersList: string[] = Array.isArray(links._followers) ? links._followers : []
      followersCount = typeof links._followers_count === 'number' ? links._followers_count : followersList.length

      const viewerId = user?.id ? `user_${user.id}` : (clientIdentifier ? `client_${clientIdentifier}` : null)
      if (viewerId && (followersList.includes(viewerId) || (user?.id && followersList.includes(user.id)) || (clientIdentifier && followersList.includes(clientIdentifier)))) {
        isFollowing = true
      }
    }
  } catch (err) {
    console.error('Error al obtener estadísticas de creador:', err)
    followersCount = 0
  }

  return {
    fansCount: fansCount || 0,
    followersCount: followersCount || 0,
    eventsCount: eventsCount || 0,
    isFollowing,
  }
}

/**
 * Alterna el estado de Seguir / Dejar de seguir a un artista
 */
export async function toggleFollowCreator(
  creatorId: string,
  clientIdentifier?: string
): Promise<{ success: boolean; isFollowing: boolean; followersCount: number }> {
  try {
    const admin = createAdminClient()
    const authSupabase = createClient()
    const { data: { user } } = await authSupabase.auth.getUser()

    // 1. Probar si la tabla follows existe en Supabase
    const testCheck = await admin
      .from('follows')
      .select('id')
      .limit(1)

    const tableExists = !testCheck.error

    if (tableExists) {
      let existingFollow: { id: string } | null = null

      if (user?.id) {
        const { data, error } = await admin
          .from('follows')
          .select('id')
          .eq('creator_id', creatorId)
          .eq('follower_id', user.id)
          .maybeSingle()
        if (!error && data) existingFollow = data
      } else if (clientIdentifier) {
        const { data, error } = await admin
          .from('follows')
          .select('id')
          .eq('creator_id', creatorId)
          .eq('client_identifier', clientIdentifier)
          .maybeSingle()
        if (!error && data) existingFollow = data
      }

      let isFollowing = false

      if (existingFollow?.id) {
        // Dejar de seguir
        const { error: delError } = await admin.from('follows').delete().eq('id', existingFollow.id)
        if (delError) {
          console.error('Error al eliminar seguimiento:', delError)
          return { success: false, isFollowing: true, followersCount: 0 }
        }
        isFollowing = false
      } else {
        // Seguir
        const { error: insError } = await admin.from('follows').insert({
          creator_id: creatorId,
          follower_id: user?.id || null,
          client_identifier: clientIdentifier || null,
        } as any)
        if (insError) {
          console.error('Error al insertar seguimiento:', insError)
          return { success: false, isFollowing: false, followersCount: 0 }
        }
        isFollowing = true
      }

      const { count, error: countErr } = await admin
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('creator_id', creatorId)

      const finalCount = (!countErr && typeof count === 'number') ? count : (isFollowing ? 1 : 0)

      revalidatePath(`/[username]`, 'page')
      return { success: true, isFollowing, followersCount: finalCount }
    } else {
      // 2. Fallback persistente en social_links si la tabla follows aún no se ha creado
      const { data: creator, error: fetchErr } = await admin
        .from('creators')
        .select('social_links')
        .eq('id', creatorId)
        .single()

      if (fetchErr || !creator) {
        console.error('Error al obtener creador para fallback de seguidores:', fetchErr)
        return { success: false, isFollowing: false, followersCount: 0 }
      }

      const links = (creator.social_links as any) || {}
      let followersList: string[] = Array.isArray(links._followers) ? [...links._followers] : []

      const targetIdentifier = user?.id ? `user_${user.id}` : (clientIdentifier ? `client_${clientIdentifier}` : null)
      if (!targetIdentifier) {
        return { success: false, isFollowing: false, followersCount: followersList.length }
      }

      const isCurrentlyFollowing = Boolean(
        followersList.includes(targetIdentifier) || 
        (user?.id && followersList.includes(user.id)) || 
        (clientIdentifier && followersList.includes(clientIdentifier))
      )

      let isFollowing = false

      if (isCurrentlyFollowing) {
        // Dejar de seguir (unfollow)
        followersList = followersList.filter(
          id => id !== targetIdentifier && id !== user?.id && id !== clientIdentifier
        )
        isFollowing = false
      } else {
        // Seguir (follow)
        followersList.push(targetIdentifier)
        isFollowing = true
      }

      const updatedLinks = {
        ...links,
        _followers: followersList,
        _followers_count: followersList.length,
      }

      const { error: updateErr } = await admin
        .from('creators')
        .update({
          social_links: updatedLinks,
        } as any)
        .eq('id', creatorId)

      if (updateErr) {
        console.error('Error al actualizar seguidores en social_links:', updateErr)
        return { success: false, isFollowing: isCurrentlyFollowing, followersCount: followersList.length }
      }

      revalidatePath(`/[username]`, 'page')
      return { success: true, isFollowing, followersCount: followersList.length }
    }
  } catch (err: any) {
    console.error('Error inesperado en toggleFollowCreator:', err)
    return { success: false, isFollowing: false, followersCount: 0 }
  }
}
