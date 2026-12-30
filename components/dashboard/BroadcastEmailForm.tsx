'use client'

import { useState, useTransition } from 'react'
import { Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { sendBroadcast } from '@/lib/actions/broadcast'
import { BroadcastLog } from '@/types/database'
import { Field, Notice, inputClass, primaryButton, secondaryButton } from './ui'

interface BroadcastEmailFormProps {
  creatorId: string
  activeFansCount: number
  logs: BroadcastLog[]
}

export function BroadcastEmailForm({ creatorId, activeFansCount, logs }: BroadcastEmailFormProps) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [asking, setAsking] = useState(false)
  const [result, setResult] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  const people = activeFansCount === 1 ? '1 fan' : `${activeFansCount} fans`

  const handleSend = () => {
    setAsking(false)
    startTransition(async () => {
      const formData = new FormData()
      formData.append('creator_id', creatorId)
      formData.append('subject', subject)
      formData.append('body', body)
      try {
        const response = await sendBroadcast(formData)
        const sent = response.sent ?? 0
        if (response.success && sent > 0) {
          setResult({ kind: 'success', text: `Enviado a ${sent === 1 ? '1 fan' : `${sent} fans`}.${response.error ? ` ${response.error}` : ''}` })
          setSubject(''); setBody('')
        } else {
          setResult({ kind: 'error', text: response.error || 'No se pudo enviar el correo.' })
        }
      } catch {
        setResult({ kind: 'error', text: 'No sabemos si el correo salió. Revisa "Lo que ya enviaste" antes de intentar otra vez.' })
      }
    })
  }

  return (
    <div className="space-y-8">
      {activeFansCount > 0 && (
        <form
          onSubmit={e => { e.preventDefault(); setResult(null); setAsking(true) }}
          className="rounded-xl bg-neutral-900 p-5 space-y-5"
        >
          <h2 className="text-lg font-semibold">Escríbeles a tus fans</h2>
          <Field id="subject" label="Título del correo">
            <input id="subject" required maxLength={200} value={subject} disabled={isPending || asking} onChange={e => setSubject(e.target.value)} className={inputClass} />
          </Field>
          <Field id="body" label="Mensaje">
            <textarea id="body" required maxLength={10000} rows={6} value={body} disabled={isPending || asking} onChange={e => setBody(e.target.value)} className={inputClass} />
          </Field>
          {asking ? (
            <div className="space-y-3">
              <p className="font-medium">¿Enviarlo a {people}? Ya no se puede deshacer.</p>
              <div className="flex gap-3">
                <button type="button" onClick={() => setAsking(false)} className={`${secondaryButton} flex-1`}>Todavía no</button>
                <button type="button" onClick={handleSend} className={`${primaryButton} flex-1`}>Sí, enviar</button>
              </div>
            </div>
          ) : (
            <button type="submit" disabled={isPending} className={`${primaryButton} w-full`}>
              {isPending && <Loader2 className="w-5 h-5 animate-spin" />}
              {isPending ? 'Enviando' : `Enviar a ${people}`}
            </button>
          )}
          {result && <Notice kind={result.kind}>{result.text}</Notice>}
        </form>
      )}

      {logs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Lo que ya enviaste</h2>
          {logs.map(log => (
            <details key={log.id} className="rounded-xl bg-neutral-900">
              <summary className="min-h-14 px-5 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="block font-medium break-words">{log.subject}</span>
                <span className="block text-sm text-neutral-400">
                  {format(new Date(log.sent_at), "d 'de' MMMM yyyy", { locale: es })}, a {log.recipients_count === 1 ? '1 fan' : `${log.recipients_count} fans`}
                </span>
              </summary>
              <p className="px-5 pb-5 text-neutral-300 whitespace-pre-wrap break-words">{log.body}</p>
            </details>
          ))}
        </section>
      )}
    </div>
  )
}
