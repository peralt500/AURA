'use client'

import { Creator } from '@/types/database'
import { Share2, Check, Pencil } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

interface CreatorHeaderProps {
  creator: Creator
  isOwner?: boolean
}

export function CreatorHeader({ creator, isOwner = false }: CreatorHeaderProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: creator.display_name, url })
      } catch {
        // La persona cerró el menú de compartir: no hay nada que hacer.
      }
      return
    }
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <header className={`relative overflow-hidden ${creator.avatar_url ? 'h-[58svh] min-h-[380px] max-h-[640px]' : 'pt-28'}`}>
      {creator.avatar_url && (
        <img
          src={creator.avatar_url}
          alt={creator.display_name}
          className="absolute inset-0 w-full h-full object-cover object-[50%_25%]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

      <div className="absolute top-4 inset-x-0 max-w-xl mx-auto px-5 flex justify-end gap-2">
        {isOwner && (
          <Link
            href="/dashboard"
            className="h-11 px-4 rounded-full bg-black/60 text-white text-sm font-medium flex items-center gap-2"
          >
            <Pencil className="w-4 h-4" />
            Editar mi página
          </Link>
        )}
        <button
          onClick={handleShare}
          aria-label="Compartir esta página"
          className="h-11 w-11 rounded-full bg-black/60 text-white flex items-center justify-center"
        >
          {copied ? <Check className="w-5 h-5" /> : <Share2 className="w-5 h-5" />}
        </button>
      </div>

      <div className={`${creator.avatar_url ? 'absolute bottom-0 inset-x-0' : 'relative'} max-w-xl mx-auto px-5 pb-5`}>
        <h1 className="font-display text-7xl sm:text-8xl leading-[0.9] text-white break-words">
          {creator.display_name}
        </h1>
        {creator.bio && <p className="mt-3 text-base text-neutral-300">{creator.bio}</p>}
      </div>
    </header>
  )
}
