'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Creator } from '@/types/database'
import { updateProfile } from '@/lib/actions/dashboard'
import { LINK_FIELDS } from '@/lib/artist-page'
import { shrinkImage } from '@/lib/shrink-image'
import { Field, Notice, Section, inputClass, primaryButton, secondaryButton } from './ui'

export function ProfileEditor({ creator }: { creator: Creator }) {
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [result, setResult] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const social = (creator.social_links as Record<string, string>) || {}
  const linkNames = LINK_FIELDS.filter(f => social[f.key]).map(f => f.label)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const handleChange = () => { setDirty(true); setResult(null) }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('creator_id', creator.id)
    setSaving(true); setResult(null)
    try {
      const file = formData.get('avatar_file') as File | null
      if (file && file.size > 0) formData.set('avatar_file', await shrinkImage(file))
      const response = await updateProfile(formData)
      if (response?.success) {
        setDirty(false)
        if (fileRef.current) fileRef.current.value = ''
        setResult({ kind: 'success', text: 'Guardado. Tu página ya se actualizó.' })
      } else {
        setResult({ kind: 'error', text: `No se guardó. ${response?.error || 'Intenta de nuevo.'}` })
      }
    } catch {
      setResult({ kind: 'error', text: 'No se guardó. Revisa tu internet e intenta de nuevo.' })
    }
    setSaving(false)
  }

  const avatar = photo || creator.avatar_url

  return (
    <form onSubmit={handleSubmit} onChange={handleChange} noValidate className="space-y-3">
      <Section title="Foto y nombre" summary={creator.display_name}>
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-neutral-800 shrink-0">
            {avatar && <img src={avatar} alt="Tu foto principal" className="w-full h-full object-cover object-[50%_25%]" />}
          </div>
          <button type="button" onClick={() => fileRef.current?.click()} className={secondaryButton}>
            {avatar ? 'Cambiar foto' : 'Poner foto'}
          </button>
          <input
            ref={fileRef}
            name="avatar_file"
            type="file"
            accept="image/*"
            aria-label="Foto principal"
            className="hidden"
            onChange={e => {
              const file = e.target.files?.[0]
              setPhoto(file ? URL.createObjectURL(file) : null)
            }}
          />
          <input type="hidden" name="avatar_url" value={creator.avatar_url || ''} />
        </div>
        <Field id="display_name" label="Nombre artístico">
          <input id="display_name" name="display_name" maxLength={60} defaultValue={creator.display_name} className={inputClass} />
        </Field>
        <Field id="bio" label="Quién eres, en una línea">
          <textarea id="bio" name="bio" rows={2} defaultValue={creator.bio || ''} className={`${inputClass} resize-none`} />
        </Field>
      </Section>

      <Section title="Canción nueva" summary={social._song_title || 'Todavía no pones ninguna'}>
        <Field id="_song_title" label="Nombre de la canción">
          <input id="_song_title" name="_song_title" maxLength={120} defaultValue={social._song_title || ''} className={inputClass} />
        </Field>
        <Field id="_song_date" label="Fecha en que sale">
          <input id="_song_date" name="_song_date" type="date" defaultValue={social._song_date || ''} className={`${inputClass} [color-scheme:dark]`} />
        </Field>
        <Field id="_song_url" label="Enlace para escucharla" hint="Si todavía no lo tienes, déjalo vacío.">
          <input id="_song_url" name="_song_url" inputMode="url" placeholder="https://..." defaultValue={social._song_url || ''} className={inputClass} />
        </Field>
      </Section>

      <Section title="Tus enlaces" summary={linkNames.join(', ') || 'Todavía no pones ninguno'}>
        {LINK_FIELDS.map(f => (
          <Field key={f.key} id={f.key} label={f.label}>
            <input id={f.key} name={f.key} inputMode="url" placeholder={f.placeholder} defaultValue={social[f.key] || ''} className={inputClass} />
          </Field>
        ))}
        <p className="text-sm text-neutral-400">Los que dejes vacíos no salen en tu página.</p>
      </Section>

      <Section title="Avísame" summary={social._fan_perk || 'Música nueva y conciertos, directo a tu correo.'}>
        <Field id="_fan_perk" label="Qué gana quien deja su correo">
          <textarea
            id="_fan_perk"
            name="_fan_perk"
            rows={2}
            maxLength={300}
            placeholder="Música nueva y conciertos, directo a tu correo."
            defaultValue={social._fan_perk || ''}
            className={`${inputClass} resize-none`}
          />
        </Field>
      </Section>

      {(dirty || saving || result) && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-black border-t border-white/15">
          <div className="max-w-xl mx-auto px-5 py-4 space-y-3">
            {result && <Notice kind={result.kind}>{result.text}</Notice>}
            {(dirty || saving) && (
              <button type="submit" disabled={saving} className={`${primaryButton} w-full`}>
                {saving && <Loader2 className="w-5 h-5 animate-spin" />}
                {saving ? 'Guardando' : 'Guardar cambios'}
              </button>
            )}
          </div>
        </div>
      )}
    </form>
  )
}
