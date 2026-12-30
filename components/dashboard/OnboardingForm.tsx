'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { createCreatorProfile } from '@/lib/actions/dashboard'
import { Field, Notice, inputClass, primaryButton } from './ui'

export function OnboardingForm({ userEmail }: { userEmail?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const suggestedUsername = userEmail ? userEmail.split('@')[0].replace(/[^a-z0-9_-]/gi, '').toLowerCase() : ''

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true); setError('')
    const result = await createCreatorProfile(new FormData(e.currentTarget))
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto px-5 py-12 space-y-5">
      <h1 className="font-display text-6xl leading-[0.9]">Crea tu página</h1>
      <Field id="display_name" label="Nombre artístico">
        <input id="display_name" name="display_name" required disabled={loading} className={inputClass} />
      </Field>
      <Field id="username" label="Nombre para tu enlace" hint="Solo letras, números o guiones, sin espacios.">
        <input id="username" name="username" required defaultValue={suggestedUsername} disabled={loading} autoCapitalize="none" className={inputClass} />
      </Field>
      {error && <Notice kind="error">{error}</Notice>}
      <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        Crear mi página
      </button>
    </form>
  )
}
