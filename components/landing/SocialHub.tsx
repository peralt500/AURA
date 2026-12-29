import { Instagram, Youtube, Facebook, ShoppingBag, Music2, Music, ArrowUpRight } from 'lucide-react'

interface SocialHubProps {
  links: { key: string; label: string; url: string }[]
}

function getIcon(key: string) {
  switch (key) {
    case 'instagram': return <Instagram className="w-5 h-5" />
    case 'youtube': return <Youtube className="w-5 h-5" />
    case 'facebook': return <Facebook className="w-5 h-5" />
    case 'shop': return <ShoppingBag className="w-5 h-5" />
    case 'tiktok':
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      )
    case 'spotify': return <Music2 className="w-5 h-5" />
    default: return <Music className="w-5 h-5" />
  }
}

export function SocialHub({ links }: SocialHubProps) {
  if (links.length === 0) return null

  return (
    <nav aria-label="Música, redes y tienda" className="grid grid-cols-2 gap-3">
      {links.map(({ key, label, url }) => (
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="last:odd:col-span-2 h-14 px-4 flex items-center gap-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-medium transition-colors"
        >
          {getIcon(key)}
          <span className="truncate">{label}</span>
          <ArrowUpRight className="w-4 h-4 ml-auto shrink-0 text-neutral-500" />
        </a>
      ))}
    </nav>
  )
}
