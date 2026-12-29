import { format, isFuture, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Play } from 'lucide-react'

interface SongCardProps {
  song: { title: string; date: string | null; url: string | null }
}

export function SongCard({ song }: SongCardProps) {
  const date = song.date ? parseISO(song.date) : null
  const upcoming = date ? isFuture(date) : false

  return (
    <section className="flex items-center justify-between gap-4 border-y border-white/15 py-5">
      <div>
        <p className="text-sm text-neutral-400">{upcoming ? 'Próxima canción' : 'Canción nueva'}</p>
        <h2 className="text-2xl font-bold text-white">{song.title}</h2>
        {date && upcoming && (
          <p className="text-base text-neutral-300">Sale el {format(date, "d 'de' MMMM", { locale: es })}</p>
        )}
      </div>
      {song.url && (
        <a
          href={song.url}
          target="_blank"
          rel="noopener noreferrer"
          className="h-11 px-5 rounded-full border border-white/30 text-white text-sm font-semibold flex items-center gap-2 shrink-0"
        >
          <Play className="w-4 h-4" />
          {upcoming ? 'Guardar' : 'Escuchar'}
        </a>
      )}
    </section>
  )
}
