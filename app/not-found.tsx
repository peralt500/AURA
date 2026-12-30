import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-black text-white">
      <div className="max-w-xl mx-auto px-5 pt-24">
        <h1 className="font-display text-6xl leading-[0.95]">Esta página no existe</h1>
        <p className="mt-4 mb-8 text-neutral-300">Revisa que el enlace esté bien escrito.</p>
        <Link href="/" className="inline-flex h-12 px-6 items-center rounded-xl bg-white text-black font-semibold">Ir a Aura</Link>
      </div>
    </main>
  )
}
