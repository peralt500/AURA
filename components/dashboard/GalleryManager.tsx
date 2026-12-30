'use client'

import { useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { GalleryItem } from '@/types/database'
import { addGalleryItem, deleteGalleryItem } from '@/lib/actions/dashboard'
import { shrinkImage } from '@/lib/shrink-image'
import { Notice, Section } from './ui'

export function GalleryManager({ creatorId, items }: { creatorId: string; items: GalleryItem[] }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [askingId, setAskingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setUploading(true); setError('')
    try {
      const formData = new FormData()
      formData.set('creator_id', creatorId)
      formData.set('image_file', await shrinkImage(file))
      const result = await addGalleryItem(formData)
      if (result?.error) setError(result.error)
    } catch {
      setError('No se pudo subir la foto. Intenta de nuevo.')
    }
    input.value = ''
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    if (askingId !== id) return setAskingId(id)
    setDeletingId(id); setError('')
    try {
      const result = await deleteGalleryItem(id, creatorId)
      if (result?.error) setError(result.error)
    } catch {
      setError('No se pudo quitar la foto. Intenta de nuevo.')
    }
    setDeletingId(null); setAskingId(null)
  }

  const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order)
  const summary = items.length === 0 ? 'Todavía no hay fotos' : items.length === 1 ? '1 foto' : `${items.length} fotos`

  return (
    <Section title="Fotos" summary={summary}>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {sorted.map(item => (
          <div key={item.id} className="relative aspect-square rounded-xl overflow-hidden bg-neutral-800">
            <img src={item.image_url} alt={item.caption || ''} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              disabled={deletingId === item.id}
              aria-label={askingId === item.id ? 'Sí, quitar esta foto' : 'Quitar esta foto'}
              className={`absolute bottom-2 right-2 h-11 min-w-11 px-3 rounded-full text-sm font-semibold flex items-center justify-center ${askingId === item.id ? 'bg-white text-black' : 'bg-black/70 text-white'}`}
            >
              {deletingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : askingId === item.id ? 'Sí, quitar' : <Trash2 className="w-4 h-4" />}
            </button>
          </div>
        ))}
        <label className="aspect-square rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium flex flex-col items-center justify-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-white">
          {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Plus className="w-6 h-6" />}
          {uploading ? 'Subiendo' : 'Agregar foto'}
          <input type="file" accept="image/*" disabled={uploading} onChange={handleAdd} className="sr-only" />
        </label>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
    </Section>
  )
}
