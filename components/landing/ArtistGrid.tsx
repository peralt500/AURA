import Link from 'next/link'
import type { LabelArtist } from '@/lib/label'

export function ArtistGrid({ artists }: { artists: LabelArtist[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {artists.map(artist => (
        <li key={artist.username}>
          <Link
            href={`/${artist.username}`}
            className="relative block aspect-[4/5] rounded-xl overflow-hidden bg-neutral-800"
          >
            {artist.avatar_url && (
              <img src={artist.avatar_url} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_25%]" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent to-60%" />
            <span className="absolute bottom-0 inset-x-0 p-4 font-display text-4xl leading-[0.9] text-white break-words">
              {artist.display_name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
