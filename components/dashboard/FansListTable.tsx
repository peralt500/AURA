'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Fan } from '@/types/database'
import { inputClass, secondaryButton } from './ui'

export function FansListTable({ fans }: { fans: Fan[] }) {
  const [search, setSearch] = useState('')

  const active = fans.filter(f => !f.unsubscribed_at)
  const confirmed = active.filter(f => f.confirmed_at)
  const pending = active.length - confirmed.length
  const filtered = active.filter(f => f.email.toLowerCase().includes(search.toLowerCase()))

  const exportCSV = () => {
    const rows = [['Correo', 'Desde'], ...confirmed.map(f => [f.email, format(new Date(f.confirmed_at!), 'yyyy-MM-dd')])]
    const url = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a'); a.href = url; a.download = 'mis-fans.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  if (active.length === 0) {
    return <p className="text-neutral-400">Todavía no hay fans. Aquí aparecen cuando alguien toca "Avísame" en tu página.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <p className="text-lg">
          <span className="font-display text-7xl leading-none block">{confirmed.length}</span>
          {confirmed.length === 1 ? 'fan confirmado' : 'fans confirmados'}
        </p>
        {confirmed.length > 0 && <button type="button" onClick={exportCSV} className={secondaryButton}>Descargar lista</button>}
      </div>

      {pending > 0 && (
        <p className="text-neutral-400">
          {pending === 1 ? 'Falta 1 por confirmar: dejó' : `Faltan ${pending} por confirmar: dejaron`} su correo, pero todavía no {pending === 1 ? 'toca' : 'tocan'} el enlace que {pending === 1 ? 'le' : 'les'} llega.
        </p>
      )}

      {active.length > 10 && (
        <input
          type="search"
          aria-label="Buscar un correo"
          placeholder="Buscar un correo"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={inputClass}
        />
      )}

      <ul className="rounded-xl bg-neutral-900 divide-y divide-white/10 max-h-96 overflow-y-auto">
        {filtered.length === 0 && <li className="px-5 py-4 text-neutral-400">Ningún correo coincide.</li>}
        {filtered.map(fan => (
          <li key={fan.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-x-4">
            <span className="font-medium break-all">{fan.email}</span>
            <span className="text-sm text-neutral-400">
              {fan.confirmed_at ? format(new Date(fan.created_at), 'd MMM yyyy', { locale: es }) : 'Por confirmar'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
