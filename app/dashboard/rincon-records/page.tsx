import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { ArtistsManager, LettersList } from '@/components/dashboard'
import { createClient } from '@/lib/supabase/server'
import { getLetters } from '@/lib/letters'
import { getLabelOwner, getManagedArtists, isLabelOwner, LABEL } from '@/lib/label'

export const metadata: Metadata = { title: `Panel de ${LABEL.name} | Aura` }

export default async function LabelPanelPage() {
  const { data: { user } } = await createClient().auth.getUser()
  if (!isLabelOwner(user?.id)) notFound()
  const owner = await getLabelOwner()
  if (!owner) notFound()
  const [artists, letters] = await Promise.all([getManagedArtists(owner), getLetters()])

  return (
    <div className="max-w-xl mx-auto px-5 pt-6 pb-24">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-6xl leading-[0.9]">{LABEL.name}</h1>
        <Link href={LABEL.path} className="h-11 px-4 rounded-full bg-white text-black text-sm font-semibold flex items-center gap-1.5 shrink-0">
          Ver la disquera
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </header>
      <LettersList {...letters} />
      <h2 className="mb-3 text-2xl font-bold">Artistas</h2>
      <ArtistsManager
        owner={{ id: owner.id, username: owner.username, display_name: owner.display_name, avatar_url: owner.avatar_url }}
        artists={artists}
      />
    </div>
  )
}
