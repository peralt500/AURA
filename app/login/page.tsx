'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { signInWithMagicLink, signInWithPassword, signUpUser } from '@/lib/actions/auth'
import { Field, Notice, inputClass, primaryButton } from '@/components/dashboard/ui'

type Mode = 'login' | 'magic' | 'register'

const copy: Record<Mode, { title: string; button: string; loading: string }> = {
  login: { title: 'Entra a tu panel', button: 'Entrar', loading: 'Entrando' },
  magic: { title: 'Entra con tu correo', button: 'Mandarme el enlace', loading: 'Enviando' },
  register: { title: 'Crea tu página', button: 'Crear mi página', loading: 'Creando tu página' },
}

function AuthForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [mode, setMode] = useState<Mode>(searchParams.get('tab') === 'register' ? 'register' : 'login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(searchParams.get('error') || '')
  const [sent, setSent] = useState(false)

  const change = (next: Mode) => { setMode(next); setError(''); setSent(false) }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    setLoading(true); setError('')
    try {
      const action = mode === 'register' ? signUpUser : mode === 'magic' ? signInWithMagicLink : signInWithPassword
      const result = await action(formData)
      if (result?.error) {
        setError(result.error)
      } else if (mode === 'magic') {
        setSent(true)
      } else {
        router.push('/dashboard')
        router.refresh()
        return
      }
    } catch {
      setError('No se pudo conectar. Intenta de nuevo.')
    }
    setLoading(false)
  }

  const linkButton = 'min-h-11 text-left font-medium text-white underline underline-offset-4'

  return (
    <div className="space-y-6">
      <h1 className="font-display text-6xl leading-[0.9]">{copy[mode].title}</h1>

      {sent ? (
        <Notice kind="success">Listo. Revisa tu correo y toca el enlace para entrar.</Notice>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <>
              <Field id="display_name" label="Nombre artístico">
                <input id="display_name" name="display_name" required disabled={loading} className={inputClass} />
              </Field>
              <Field id="username" label="Nombre para tu enlace" hint="Solo letras, números o guiones, sin espacios.">
                <input id="username" name="username" required autoCapitalize="none" disabled={loading} className={inputClass} />
              </Field>
            </>
          )}
          <Field id="email" label="Correo">
            <input id="email" type="email" name="email" required autoComplete="email" disabled={loading} className={inputClass} />
          </Field>
          {mode !== 'magic' && (
            <Field id="password" label="Contraseña" hint={mode === 'register' ? 'Mínimo 6 letras o números.' : undefined}>
              <input
                id="password"
                type="password"
                name="password"
                required
                minLength={mode === 'register' ? 6 : undefined}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                disabled={loading}
                className={inputClass}
              />
            </Field>
          )}
          {error && <Notice kind="error">{error}</Notice>}
          <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {loading ? copy[mode].loading : copy[mode].button}
          </button>
        </form>
      )}

      <div className="flex flex-col items-start">
        {mode === 'login' && <button type="button" onClick={() => change('magic')} className={linkButton}>Olvidé mi contraseña</button>}
        {mode === 'login'
          ? <button type="button" onClick={() => change('register')} className={linkButton}>Crear una página nueva</button>
          : <button type="button" onClick={() => change('login')} className={linkButton}>Ya tengo página, entrar</button>}
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-md mx-auto px-5 pb-12">
        <Link href="/" className="font-display text-3xl h-16 flex items-center mb-8">Aura</Link>
        <Suspense fallback={null}>
          <AuthForm />
        </Suspense>
      </div>
    </main>
  )
}
