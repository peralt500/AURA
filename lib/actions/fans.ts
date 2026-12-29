'use server'

import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { Resend } from 'resend'

interface FanCaptureResult {
  success: boolean
  message: string
}

const ERROR = 'No se pudo guardar tu correo. Intenta de nuevo.'
const SAVED = '¡Listo! Ya estás en la lista.'

/** Con el remitente de prueba (resend.dev) Resend no entrega correos a otras personas. */
function canEmailFans() {
  const from = process.env.RESEND_FROM_EMAIL
  return Boolean(process.env.RESEND_API_KEY && from && !from.includes('resend.dev') && process.env.NEXT_PUBLIC_SITE_URL)
}

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

async function sendConfirmation(email: string, token: string, artistName: string): Promise<boolean> {
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/api/confirm?token=${token}`
  const name = escapeHtml(artistName)
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: `Confirma que quieres noticias de ${artistName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111;">
          <h2>Falta un toque</h2>
          <p>Confirma tu correo para enterarte primero de la música y los conciertos de <strong>${name}</strong>.</p>
          <p><a href="${url}" style="display: inline-block; padding: 12px 24px; background: #111; color: #fff; text-decoration: none; border-radius: 10px;">Sí, avísame</a></p>
          <p style="font-size: 13px; color: #666;">Si no fuiste tú, ignora este correo y no te llegará nada más.</p>
        </div>`,
    })
    if (error) console.error('Error enviando confirmación:', error)
    return !error
  } catch (err) {
    console.error('Error enviando confirmación:', err)
    return false
  }
}

/**
 * "Avísame": guarda el correo del fan como pendiente. Queda confirmado solo cuando
 * la persona toca el enlace que le llega, y los envíos solo van a confirmados.
 */
export async function captureFan(formData: FormData): Promise<FanCaptureResult> {
  const email = formData.get('email')?.toString()?.trim().toLowerCase()
  const creatorId = formData.get('creatorId')?.toString()

  // Un robot llenó el campo escondido: se le contesta igual, pero no se guarda.
  if (formData.get('website')) return { success: true, message: SAVED }

  if (!email || !creatorId || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, message: 'Revisa tu correo, parece que le falta algo.' }
  }

  const supabase = createAdminClient()

  const { data: creator } = await supabase
    .from('creators')
    .select('display_name')
    .eq('id', creatorId)
    .maybeSingle()
  if (!creator) return { success: false, message: ERROR }

  // Si ya existía, no se toca: así nadie puede reactivar a quien se dio de baja.
  const { error: insertError } = await supabase
    .from('fans')
    .upsert(
      { creator_id: creatorId, email, confirmed_at: null } as any,
      { onConflict: 'creator_id,email', ignoreDuplicates: true }
    )
  if (insertError) {
    console.error('Error guardando fan:', insertError)
    return { success: false, message: ERROR }
  }

  const { data: fan, error: readError } = await supabase
    .from('fans')
    .select('confirm_token, confirmed_at, unsubscribed_at')
    .eq('creator_id', creatorId)
    .eq('email', email)
    .single()
  if (readError || !fan) return { success: false, message: ERROR }

  revalidatePath('/dashboard')

  const active = (fan as any).confirmed_at && !(fan as any).unsubscribed_at
  if (!canEmailFans()) return { success: true, message: SAVED }

  // El mensaje es el mismo aunque ya estuviera apuntado, para no revelar quién está en la lista.
  const pendingMessage = 'Te mandamos un correo. Ábrelo y toca "Sí, avísame" para terminar.'
  if (active) return { success: true, message: pendingMessage }

  const sent = await sendConfirmation(email, (fan as any).confirm_token, (creator as any).display_name)
  return sent
    ? { success: true, message: pendingMessage }
    : { success: false, message: 'No pudimos mandarte el correo. Intenta de nuevo en un rato.' }
}
