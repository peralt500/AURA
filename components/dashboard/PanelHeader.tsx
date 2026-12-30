import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Creator } from '@/types/database'

/** La misma portada que ve el fan, más baja, con el botón para ir a la página. */
export function PanelHeader({ creator, linkLabel }: { creator: Creator; linkLabel: string }) {
  return (
    <header className={`relative overflow-hidden max-w-xl mx-auto mb-4 ${creator.avatar_url ? 'h-64' : 'pt-8'}`}>
      {creator.avatar_url && (
        <img src={creator.avatar_url} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_25%]" />
      )}
      {creator.avatar_url && <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />}
      <div className={`${creator.avatar_url ? 'absolute bottom-0 inset-x-0' : 'relative'} max-w-xl mx-auto px-5 pb-4 flex flex-wrap items-end justify-between gap-3`}>
        <h1 className="font-display text-6xl leading-[0.9] text-white break-words min-w-0">{creator.display_name}</h1>
        <Link href={`/${creator.username}`} className="h-11 px-4 rounded-full bg-white text-black text-sm font-semibold flex items-center gap-1.5 shrink-0">
          {linkLabel}
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </header>
  )
}
