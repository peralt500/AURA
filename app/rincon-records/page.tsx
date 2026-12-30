import type { Metadata } from 'next'
import { ArtistGrid } from '@/components/landing'
import { getLabelArtists, LABEL } from '@/lib/label'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: `${LABEL.name} | Artistas`,
  description: `Los artistas de ${LABEL.name}: su música, sus redes y sus conciertos.`,
}

export default async function LabelPage() {
  const artists = await getLabelArtists()

  return (
    <main className="min-h-screen bg-black pb-12">
      <div className="max-w-xl mx-auto px-5 pt-16">
        <h1 className="font-display text-7xl sm:text-8xl leading-[0.9] text-white">{LABEL.name}</h1>
        <p className="mt-3 mb-8 text-neutral-300">Toca a un artista para ver su música y sus conciertos.</p>
        <ArtistGrid artists={artists} />
      </div>
    </main>
  )
}
