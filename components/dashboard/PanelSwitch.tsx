'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** Solo la ve el dueño de la disquera: cambia entre su página de artista y Rincon Records. */
export function PanelSwitch() {
  const onLabel = usePathname() !== '/dashboard'
  const items = [
    { href: '/dashboard', label: 'Mi página', active: !onLabel },
    { href: '/dashboard/rincon-records', label: 'Rincon Records', active: onLabel },
  ]
  return (
    <nav aria-label="Qué quieres editar" className="max-w-xl mx-auto px-5 pb-4">
      <div className="flex p-1 rounded-xl bg-neutral-900">
        {items.map(item => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            className={`flex-1 min-h-11 flex items-center justify-center rounded-lg text-sm font-semibold ${item.active ? 'bg-white text-black' : 'text-neutral-300 hover:text-white'}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
