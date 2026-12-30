'use client'

import { useState } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { EventItem } from '@/types/database'
import { createEvent, deleteEvent } from '@/lib/actions/dashboard'
import { Field, Notice, inputClass, primaryButton } from './ui'

// La hora se guarda tal como la escribió el artista, así que se lee igual, sin cambiarla de zona.
const readDate = (value: string) => parseISO(value.slice(0, 16))

export function EventsManager({ creatorId, events }: { creatorId: string; events: EventItem[] }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [askingId, setAskingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('creator_id', creatorId)
    setLoading(true); setError('')
    try {
      const result = await createEvent(formData)
      if (result?.error) setError(result.error)
      else form.reset()
    } catch {
      setError('No se guardó el concierto. Intenta de nuevo.')
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (askingId !== id) return setAskingId(id)
    setDeletingId(id); setError('')
    try {
      const result = await deleteEvent(id, creatorId)
      if (result?.error) setError(result.error)
    } catch {
      setError('No se pudo quitar el concierto. Intenta de nuevo.')
    }
    setDeletingId(null); setAskingId(null)
  }

  const sorted = [...events].sort((a, b) => a.event_date.localeCompare(b.event_date))

  return (
    <div className="space-y-8">
      {sorted.length === 0 ? (
        <p className="text-neutral-400">Todavía no hay fechas. Agrega la primera y sale en tu página.</p>
      ) : (
        <ul className="space-y-3">
          {sorted.map(event => (
            <li key={event.id} className="bg-neutral-900 p-4 rounded-xl flex items-center gap-4">
              <div className="flex flex-col items-center justify-center w-14 h-14 bg-white/10 rounded-xl shrink-0">
                <span className="text-xs font-semibold text-neutral-300 uppercase leading-none mb-1">
                  {format(readDate(event.event_date), 'MMM', { locale: es })}
                </span>
                <span className="text-lg font-bold leading-none">{format(readDate(event.event_date), 'dd')}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white break-words">{event.title}</p>
                {event.location && <p className="text-sm text-neutral-400">{event.location}</p>}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(event.id)}
                disabled={deletingId === event.id}
                aria-label={askingId === event.id ? `Sí, quitar ${event.title}` : `Quitar ${event.title}`}
                className={`h-11 min-w-11 px-3 rounded-full text-sm font-semibold flex items-center justify-center shrink-0 ${askingId === event.id ? 'bg-white text-black' : 'text-neutral-300 hover:bg-white/10'}`}
              >
                {deletingId === event.id ? <Loader2 className="w-4 h-4 animate-spin" /> : askingId === event.id ? 'Sí, quitar' : <Trash2 className="w-4 h-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleCreate} className="rounded-xl bg-neutral-900 p-5 space-y-5">
        <h2 className="text-lg font-semibold">Agregar concierto</h2>
        <Field id="title" label="Nombre del concierto">
          <input id="title" name="title" required className={inputClass} />
        </Field>
        <Field id="event_date" label="Día y hora">
          <input id="event_date" name="event_date" type="datetime-local" required className={`${inputClass} [color-scheme:dark]`} />
        </Field>
        <Field id="location" label="Lugar (opcional)">
          <input id="location" name="location" className={inputClass} />
        </Field>
        <Field id="ticket_url" label="Enlace de los boletos (opcional)">
          <input id="ticket_url" name="ticket_url" type="url" placeholder="https://..." className={inputClass} />
        </Field>
        {error && <Notice kind="error">{error}</Notice>}
        <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
          {loading && <Loader2 className="w-5 h-5 animate-spin" />}
          Agregar concierto
        </button>
      </form>
    </div>
  )
}
