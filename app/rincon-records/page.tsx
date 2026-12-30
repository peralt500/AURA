import type { Metadata } from 'next'
import { ArtistGrid } from '@/components/landing'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import { getLabelArtists, isLabelOwner, LABEL } from '@/lib/label'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: `${LABEL.name} | Artistas`,
  description: `Los artistas de ${LABEL.name}: su música, sus redes y sus conciertos.`,
}

export default async function LabelPage() {
  const [artists, { data: { user } }] = await Promise.all([getLabelArtists(), createClient().auth.getUser()])

  return (
    <main className="min-h-screen bg-black pb-12">
      <div className="max-w-xl mx-auto px-5 pt-4">
        <div className="h-11 mb-8 flex justify-end">
          {isLabelOwner(user?.id) && (
            <Link href="/dashboard/rincon-records" className="h-11 px-4 rounded-full bg-white/10 text-white text-sm font-medium flex items-center gap-2">
              <Pencil className="w-4 h-4" />
              Editar artistas
            </Link>
          )}
        </div>
        <h1 className="font-display text-7xl sm:text-8xl leading-[0.9] text-white">{LABEL.name}</h1>
        <p className="mt-3 mb-8 text-neutral-300">Toca a un artista para ver su música y sus conciertos.</p>
        <ArtistGrid artists={artists} />
      </div>
    </main>
  )
}
