'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Plus } from 'lucide-react'
import { addArtist, setArtistVisible } from '@/lib/actions/artists'
import type { ManagedArtist } from '@/lib/label'

export function ArtistsManager({ artists }: { artists: ManagedArtist[] }) {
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
      <form onSubmit={handleAdd} className="glass-card p-5 rounded-2xl space-y-3">
        <label htmlFor="artist-name" className="block font-semibold">Agregar artista</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="artist-name"
            name="display_name"
            required
            maxLength={60}
            placeholder="Nombre artístico"
            className="w-full sm:flex-1 h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-white/40"
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-12 px-6 bg-purple-600 hover:bg-purple-500 disabled:opacity-60 rounded-xl font-medium flex items-center justify-center gap-2"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Agregar
          </button>
        </div>
        <p className="text-sm text-muted-foreground">Después pones su foto y sus enlaces. Nadie lo ve en la disquera hasta que toques "Mostrar".</p>
        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      </form>

      {artists.length > 0 && (
        <ul className="space-y-3">
          {artists.map(artist => (
            <li key={artist.id} className="glass-card p-4 rounded-2xl flex flex-wrap items-center gap-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-neutral-800 shrink-0">
                {artist.avatar_url && <img src={artist.avatar_url} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-[60%] sm:min-w-0">
                <p className="font-semibold">{artist.display_name}</p>
                <p className="text-sm text-muted-foreground">{artist.hidden ? 'Escondido' : 'Se ve en la disquera'}</p>
              </div>
              <Link href={`/dashboard/artistas/${artist.id}`} className="h-11 px-4 rounded-xl bg-white/10 text-sm font-medium flex flex-1 sm:flex-none justify-center items-center">
                Editar
              </Link>
              <button
                onClick={() => handleVisible(artist)}
                disabled={isPending}
                className="h-11 px-4 flex-1 sm:flex-none rounded-xl bg-white/10 text-sm font-medium disabled:opacity-60"
              >
                {artist.hidden ? 'Mostrar' : 'Esconder'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
