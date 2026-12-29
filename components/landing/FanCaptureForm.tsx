'use client'

import { useState } from 'react'
import { Bell, Loader2, CheckCircle2 } from 'lucide-react'
import { captureFan } from '@/lib/actions/fans'

interface FanCaptureFormProps {
  creatorId: string
  artistName: string
  perk?: string
}

export function FanCaptureForm({ creatorId, artistName, perk }: FanCaptureFormProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.append('creatorId', creatorId)
    setStatus('loading')
    try {
      const result = await captureFan(formData)
      setStatus(result.success ? 'success' : 'error')
      setMessage(result.message)
    } catch {
      setStatus('error')
      setMessage('No se pudo guardar tu correo. Intenta de nuevo.')
    }
  }

  if (status === 'success') {
    return (
      <section id="avisame" role="status" className="rounded-2xl bg-white text-black p-6 flex gap-3">
        <CheckCircle2 className="w-6 h-6 shrink-0" />
        <p className="text-lg font-semibold">{message}</p>
      </section>
    )
  }

  return (
    <section id="avisame" className="rounded-2xl bg-white text-black p-6">
      <h2 className="text-2xl font-bold leading-tight">Entérate primero de lo nuevo de {artistName}</h2>
      <p className="mt-2 text-neutral-700">{perk || 'Música nueva y conciertos, directo a tu correo.'}</p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <label htmlFor="fan-email" className="sr-only">Tu correo</label>
        <input
          id="fan-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="tu@correo.com"
          disabled={status === 'loading'}
          className="w-full h-12 px-4 rounded-xl border border-neutral-400 bg-white text-base text-black placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-black"
        />
        {/* Trampa para robots: una persona nunca ve ni llena este campo. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full h-12 rounded-xl bg-black text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {status === 'loading' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Bell className="w-5 h-5" />}
          Avísame
        </button>
        {status === 'error' && <p role="alert" className="text-sm font-medium text-red-700">{message}</p>}
        <p className="text-sm text-neutral-600">Sin crear cuenta. Te sales cuando quieras.</p>
      </form>
    </section>
  )
}
