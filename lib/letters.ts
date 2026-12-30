import { createAdminClient } from '@/lib/supabase/server'

/**
 * Letras que mandan los clientes desde /letras. Se guardan en un espacio privado de Supabase
 * Storage, un archivo por canción: no hay enlace público y solo el servidor puede leerlas.
 */
const BUCKET = 'letras'
const MAX_LETTERS = 500
export const LETTERS_SHOWN = 60

export type ClientLetter = { id: string; name: string; title: string; text: string; updatedAt: string }

const ID = /^[a-f0-9]{32}$/
export const isLetterId = (id: unknown): id is string => typeof id === 'string' && ID.test(id)

const storage = () => createAdminClient().storage
const isMissing = (error: { message?: string } | null) => /not found/i.test(error?.message || '')

/** Mandar otra vez la misma canción la actualiza, no la duplica. */
export async function saveLetter(letter: Omit<ClientLetter, 'updatedAt'>): Promise<'ok' | 'full' | 'error'> {
  const { data: saved, error: listError } = await storage().from(BUCKET).list('', { limit: MAX_LETTERS })
  if (listError && !isMissing(listError)) {
    console.error('Error leyendo letras:', listError)
    return 'error'
  }
  if ((saved?.length || 0) >= MAX_LETTERS && !saved!.some(f => f.name === `${letter.id}.json`)) return 'full'

  const body = Buffer.from(JSON.stringify({ ...letter, updatedAt: new Date().toISOString() }))
  const upload = () =>
    storage().from(BUCKET).upload(`${letter.id}.json`, body, { contentType: 'application/json', upsert: true })

  let { error } = await upload()
  if (isMissing(error)) {
    await storage().createBucket(BUCKET, { public: false })
    error = (await upload()).error
  }
  if (error) console.error('Error guardando letra:', error)
  return error ? 'error' : 'ok'
}

export async function getLetters(): Promise<{ letters: ClientLetter[]; total: number; failed: boolean }> {
  const { data: files, error } = await storage()
    .from(BUCKET)
    .list('', { limit: MAX_LETTERS, sortBy: { column: 'updated_at', order: 'desc' } })
  if (error) {
    if (!isMissing(error)) console.error('Error leyendo letras:', error)
    return { letters: [], total: 0, failed: !isMissing(error) }
  }
  const names = files.map(f => f.name).filter(n => n.endsWith('.json'))
  const read = await Promise.all(
    names.slice(0, LETTERS_SHOWN).map(async name => {
      const { data } = await storage().from(BUCKET).download(name)
      try {
        return data ? (JSON.parse(await data.text()) as ClientLetter) : null
      } catch {
        return null
      }
    })
  )
  const letters = read.filter((l): l is ClientLetter => l !== null)
  return { letters, total: names.length, failed: letters.length < Math.min(names.length, LETTERS_SHOWN) }
}

export async function removeLetter(id: string) {
  const { error } = await storage().from(BUCKET).remove([`${id}.json`])
  return error?.message
}
