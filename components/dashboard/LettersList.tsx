'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { deleteLetter } from '@/lib/actions/letters'
import type { ClientLetter } from '@/lib/letters'
import { Notice, Section, secondaryButton } from './ui'

export function LettersList({ letters, total, failed }: { letters: ClientLetter[]; total: number; failed: boolean }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [copied, setCopied] = useState('')
  const [asking, setAsking] = useState('')
  const [error, setError] = useState('')

  const copy = async (key: string, value: string) => {
    setError('')
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setError('No se pudo copiar.')
    }
  }

  const remove = (id: string) => {
    if (asking !== id) return setAsking(id)
    setAsking('')
    setError('')
    startTransition(async () => {
      const result = await deleteLetter(id)
      if (result.error) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <section className="mb-10 space-y-3" aria-labelledby="letters-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="letters-title" className="text-2xl font-bold">Letras de clientes</h2>
        <button type="button" className={secondaryButton} onClick={() => copy('link', `${window.location.origin}/letras`)}>
          {copied === 'link' ? 'Copiado' : 'Copiar enlace'}
        </button>
      </div>
      {failed && <Notice kind="error">No se pudieron abrir todas las letras. Recarga la página.</Notice>}
      {error && <Notice kind="error">{error}</Notice>}
      {!failed && letters.length === 0 && (
        <p className="text-neutral-400">Todavía no hay letras. Pásale el enlace a tu cliente y aquí te llega lo que escriba.</p>
      )}
      {letters.map(letter => (
        <Section
          key={letter.id}
          title={letter.title || 'Sin título'}
          summary={`${letter.name}, ${formatDistanceToNow(new Date(letter.updatedAt), { addSuffix: true, locale: es })}`}
        >
          <p className="text-sm text-neutral-400">De {letter.name}</p>
          <p className="whitespace-pre-wrap break-words text-base text-neutral-200">{letter.text}</p>
          <div className="flex gap-3">
            <button type="button" className={secondaryButton} onClick={() => copy(letter.id, letter.text)}>
              {copied === letter.id ? 'Copiada' : 'Copiar letra'}
            </button>
            <button type="button" className={secondaryButton} disabled={isPending} onClick={() => remove(letter.id)} onBlur={() => setAsking('')}>
              {asking === letter.id ? '¿Seguro? Ya no vuelve' : 'Borrar'}
            </button>
          </div>
        </Section>
      ))}
      {total > letters.length && !failed && (
        <p className="text-sm text-neutral-400">Se ven las {letters.length} más nuevas de {total}.</p>
      )}
    </section>
  )
}
