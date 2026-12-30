import { cache } from 'react'
import { notFound } from 'next/navigation'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { CreatorHeader, SongCard, SocialHub, Gallery, EventsAgenda, FanCaptureForm, ArtistGrid } from '@/components/landing'
import { Creator, EventItem, GalleryItem } from '@/types/database'
import { readArtistPage } from '@/lib/artist-page'
import { getLabelArtists, LABEL } from '@/lib/label'
import Link from 'next/link'
import { Metadata } from 'next'

// Sin esto Next guarda la respuesta y los cambios del artista tardan en verse.
export const dynamic = 'force-dynamic'

interface CreatorPageProps {
  params: {
    username: string
  }
}

const getCreator = cache(async (username: string) => {
  const { data } = await createAdminClient()
    .from('creators')
    .select('*')
    .eq('username', username)
    .maybeSingle()
  return data as unknown as Creator | null
})

export async function generateMetadata({ params }: CreatorPageProps): Promise<Metadata> {
  const creator = await getCreator(params.username)
  if (!creator) return { title: 'Página no encontrada' }

  return {
    title: `${creator.display_name} | Página oficial`,
    description: creator.bio || `Música y próximos conciertos de ${creator.display_name}.`,
    openGraph: {
      images: creator.avatar_url ? [creator.avatar_url] : [],
    },
  }
}

export default async function CreatorPage({ params }: CreatorPageProps) {
  const creator = await getCreator(params.username)
  if (!creator) notFound()

  const admin = createAdminClient()
  const [{ data: { user } }, { data: events }, { data: galleryItems }, labelArtists] = await Promise.all([
    createClient().auth.getUser(),
    admin
      .from('events')
      .select('*')
      .eq('creator_id', creator.id)
      .gte('event_date', new Date().toISOString())
      .order('event_date', { ascending: true }),
    admin
      .from('gallery_items')
      .select('*')
      .eq('creator_id', creator.id)
      .order('sort_order', { ascending: true }),
    LABEL.artists.includes(creator.username) ? getLabelArtists() : [],
  ])

  const { links, song, fanPerk } = readArtistPage(creator.social_links)

  const others = labelArtists.filter(a => a.username !== creator.username)

  return (
    <main className="min-h-screen bg-black pb-12">
      <CreatorHeader creator={creator} isOwner={Boolean(user && creator.user_id === user.id)} />

      <div className="max-w-xl mx-auto px-5 space-y-10">
        {song && <SongCard song={song} />}
        <FanCaptureForm creatorId={creator.id} artistName={creator.display_name} perk={fanPerk} />
        <SocialHub links={links} />
        <EventsAgenda events={(events || []) as EventItem[]} />
        <Gallery items={(galleryItems || []) as GalleryItem[]} />
        {others.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-white">Más artistas de {LABEL.name}</h2>
            <ArtistGrid artists={others.slice(0, 4)} />
            <Link href={LABEL.path} className="h-11 inline-flex items-center text-white font-medium underline underline-offset-4">
              Ver a todos
            </Link>
          </section>
        )}
        <footer className="text-sm text-neutral-500">Página oficial de {creator.display_name}, hecha con Aura.</footer>
      </div>
    </main>
  )
}
