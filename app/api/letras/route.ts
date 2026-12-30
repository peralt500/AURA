import { NextResponse, type NextRequest } from 'next/server'
import { isLetterId, saveLetter } from '@/lib/letters'

const MAX_BODY = 60_000
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

/** Recibe la letra que un cliente manda desde /letras. No pide cuenta. */
export async function POST(request: NextRequest) {
  const raw = await request.text()
  if (raw.length > MAX_BODY) return NextResponse.json({ ok: false }, { status: 413 })

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  // Un robot llenó el campo escondido: se le contesta igual, pero no se guarda.
  if (body?.website) return NextResponse.json({ ok: true })

  const letter = { id: body?.id, name: text(body?.name, 60), title: text(body?.title, 80), text: text(body?.text, 30_000) }
  if (!isLetterId(letter.id) || !letter.name || !letter.text) return NextResponse.json({ ok: false }, { status: 400 })

  const result = await saveLetter({ ...letter, id: letter.id })
  return NextResponse.json({ ok: result === 'ok' }, { status: result === 'ok' ? 200 : 503 })
}
