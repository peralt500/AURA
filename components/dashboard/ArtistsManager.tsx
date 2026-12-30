'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Plus } from 'lucide-react'
import { addArtist, setArtistVisible } from '@/lib/actions/artists'
import type { LabelArtist, ManagedArtist } from '@/lib/label'
import { Notice, inputClass, primaryButton, secondaryButton } from './ui'

export function ArtistsManager({ owner, artists }: { owner: LabelArtist; artists: ManagedArtist[] }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setError('')
    startTransition(async () => {
      const result = await addArtist(formData)
      if (result.error) setError(result.error)
      else router.push(`/dashboard/artistas/${result.id}`)
    })
  }

  const handleVisible = (artist: ManagedArtist) => {
    setError('')
    startTransition(async () => {
      const result = await setArtistVisible(artist.id, artist.hidden)
      if (result.error) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="rounded-xl bg-neutral-900 p-5 space-y-4">
        <label htmlFor="artist-name" className="block text-lg font-semibold">Agregar artista</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="artist-name"
            name="display_name"
            required
            maxLength={60}
            placeholder="Nombre artístico"
            className={`${inputClass} sm:flex-1`}
          />
          <button
            type="submit"
            disabled={isPending}
            className={primaryButton}
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Agregar
          </button>
        </div>
        <p className="text-sm text-neutral-400">Después pones su foto y sus enlaces. Nadie lo ve en la disquera hasta que toques "Mostrar".</p>
        {error && <Notice kind="error">{error}</Notice>}
      </form>

        <ul className="space-y-3">
          <li className="rounded-xl bg-neutral-900 p-4 flex flex-wrap items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-800 shrink-0">
              {owner.avatar_url && <img src={owner.avatar_url} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold">{owner.display_name}</p>
              <p className="text-sm text-neutral-400">Se ve en la disquera</p>
            </div>
            <Link href="/dashboard" className={secondaryButton}>Editar</Link>
          </li>
          {artists.map(artist => (
            <li key={artist.id} className="rounded-xl bg-neutral-900 p-4 flex flex-wrap items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-800 shrink-0">
                {artist.avatar_url && <img src={artist.avatar_url} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-[60%] sm:min-w-0">
                <p className="font-semibold">{artist.display_name}</p>
                <p className="text-sm text-neutral-400">{artist.hidden ? 'Escondido' : 'Se ve en la disquera'}</p>
              </div>
              <Link href={`/dashboard/artistas/${artist.id}`} className={`${secondaryButton} flex-1 sm:flex-none`}>
                Editar
              </Link>
              <button
                onClick={() => handleVisible(artist)}
                disabled={isPending}
                className={`${secondaryButton} flex-1 sm:flex-none`}
              >
                {artist.hidden ? 'Mostrar' : 'Esconder'}
              </button>
            </li>
          ))}
        </ul>
    </div>
  )
}
