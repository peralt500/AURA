import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const points = [
  ['Un solo enlace', 'Tu música, tus redes, tu tienda y tus próximos conciertos.'],
  ['Tu lista de fans', 'Tocan "Avísame", dejan su correo y listo. No necesitan cuenta.'],
  ['Avisas directo', 'Les escribes a su correo cuando sacas música o tienes concierto.'],
]

export default async function HomePage() {
  const { data: { user } } = await createClient().auth.getUser()
  if (user) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <header className="max-w-4xl w-full mx-auto px-5 h-16 flex items-center justify-between">
        <span className="font-display text-3xl">Aura</span>
        <Link href="/login" className="h-11 px-4 flex items-center text-sm font-medium">Entrar</Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-5 py-16 sm:py-24">
        <h1 className="font-display text-6xl sm:text-8xl leading-[0.95] max-w-3xl">
          Tu página oficial y tu lista de fans, en un solo enlace
        </h1>
        <Link
          href="/login?tab=register"
          className="mt-10 inline-flex h-12 px-6 items-center rounded-xl bg-white text-black font-semibold"
        >
          Crear mi página de artista
        </Link>

        <dl className="mt-20 grid sm:grid-cols-3 gap-8">
          {points.map(([title, text]) => (
            <div key={title}>
              <dt className="text-lg font-bold">{title}</dt>
              <dd className="mt-1 text-neutral-400">{text}</dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  )
}
