'use client'

import { ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react'

export const inputClass =
  'w-full min-h-12 px-4 py-3 rounded-xl bg-black border border-white/20 text-base text-white placeholder:text-neutral-500 focus:outline-none focus:border-white disabled:opacity-60'
export const primaryButton =
  'min-h-12 px-6 rounded-xl bg-white text-black font-semibold flex items-center justify-center gap-2 disabled:opacity-60'
export const secondaryButton =
  'min-h-11 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60'

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-300">{label}</label>
      {children}
      {hint && <p className="text-sm text-neutral-400">{hint}</p>}
    </div>
  )
}

/** Una parte de la página: cerrada muestra lo que hay guardado, abierta deja cambiarlo. */
export function Section({ title, summary, children }: { title: string; summary: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl bg-neutral-900">
      <summary className="min-h-[72px] px-5 py-3 flex items-center gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="flex-1 min-w-0">
          <span className="block text-lg font-semibold text-white">{title}</span>
          <span className="block text-sm text-neutral-400 truncate group-open:hidden">{summary}</span>
        </span>
        <ChevronDown className="w-5 h-5 shrink-0 text-neutral-400 group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-5 pt-1 space-y-5">{children}</div>
    </details>
  )
}

export function Notice({ kind, children }: { kind: 'success' | 'error'; children: React.ReactNode }) {
  const Icon = kind === 'success' ? CheckCircle2 : AlertCircle
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 p-4 rounded-xl font-medium ${kind === 'success' ? 'bg-white text-black' : 'bg-red-950 text-red-100'}`}
    >
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <span>{children}</span>
    </p>
  )
}
