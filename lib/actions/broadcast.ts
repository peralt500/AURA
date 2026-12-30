'use server'

import { getEditableCreatorId } from '@/lib/label'
import { createAdminClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import { revalidatePath } from 'next/cache'

const BATCH_SIZE = 100 // Límite de Resend batch.send

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br />')
}

function buildEmailHtml(subject: string, body: string, unsubscribeUrl: string, fromName: string, fromEmail: string): string {
  const safeBody = escapeHtml(body)
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0a0a0a; color: #f0f0f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .card { background: #171717; border: 1px solid #262626; border-radius: 12px; padding: 32px; }
    h1 { font-size: 22px; font-weight: 700; margin: 0 0 20px; color: #ffffff; }
    p { font-size: 15px; line-height: 1.7; color: #a3a3a3; margin: 0 0 16px; }
    .footer { margin-top: 32px; padding-top: 20px; border-top: 1px solid #262626; }
    .footer p { font-size: 12px; color: #525252; margin: 4px 0; }
    .footer a { color: #7c3aed; text-decoration: none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <h1>${subject}</h1>
      <p>${safeBody}</p>
      <div class="footer">
        <p>Recibes este correo porque te suscribiste a las novedades de <strong>${fromName}</strong>.</p>
        <p>Remitente: <strong>${fromName}</strong> &lt;${fromEmail}&gt;</p>
        <p>¿No quieres recibir más correos? <a href="${unsubscribeUrl}">Darte de baja</a></p>
        <p>${fromName} · Enviado con Resend</p>
      </div>
    </div>
  </div>
</body>
</html>`
}

interface BroadcastResult {
  success?: boolean
  error?: string
  sent?: number
  failed?: number
}

export async function sendBroadcast(formData: FormData): Promise<BroadcastResult> {
  // 1. Verificar que la persona puede escribirles a los fans de esta página
  let creatorId: string
  try {
    creatorId = await getEditableCreatorId(formData.get('creator_id')?.toString())
  } catch (e: any) {
    return { success: false, error: e.message }
  }

  const admin = createAdminClient()

  // 2. Obtener creador
  const { data: creatorData } = await admin
    .from('creators')
    .select('id, display_name')
    .eq('id', creatorId)
    .single()

  if (!creatorData) return { success: false, error: 'Página no encontrada.' }
  const creator = creatorData as any

  // 3. Validar inputs
  const subject = formData.get('subject')?.toString()?.trim()
  const body = formData.get('body')?.toString()?.trim()
  if (!subject || !body) return { success: false, error: 'El asunto y el cuerpo son obligatorios.' }
  if (subject.length > 200) return { success: false, error: 'El asunto es demasiado largo (máx. 200 caracteres).' }
  if (body.length > 10000) return { success: false, error: 'El cuerpo es demasiado largo (máx. 10.000 caracteres).' }

  // 4. Obtener destinatarios activos
  const { data: fans } = await admin
    .from('fans')
    .select('email, unsubscribe_token')
    .eq('creator_id', creator.id)
    .not('confirmed_at', 'is', null)
    .is('unsubscribed_at', null)

  if (!fans || fans.length === 0) {
    return { success: false, error: 'No hay fans confirmados y activos para enviar.' }
  }

  // 5. Configurar Resend
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: 'Falta configurar RESEND_API_KEY en las variables de entorno.' }
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const isSandbox = fromEmail.includes('resend.dev')

  let totalSent = 0
  let totalFailed = 0
  let sandboxUsed = false
  const sendErrors: string[] = []

  // Enviar en bloques paralelos para alta velocidad y control individual
  const CHUNK_SIZE = 5
  for (let i = 0; i < fans.length; i += CHUNK_SIZE) {
    const chunk = fans.slice(i, i + CHUNK_SIZE) as any[]
    await Promise.all(
      chunk.map(async (fan: any) => {
        const unsubscribeUrl = `${siteUrl}/api/unsubscribe?token=${fan.unsubscribe_token}`
        const html = buildEmailHtml(subject, body, unsubscribeUrl, creator.display_name, fromEmail)

        try {
          const res = await resend.emails.send({
            from: `${creator.display_name} <${fromEmail}>`,
            to: fan.email,
            subject,
            html,
            headers: {
              'List-Unsubscribe': `<${unsubscribeUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          })

          if (!res.error && res.data) {
            totalSent++
            return
          }

          // Manejar restricción de sandbox de Resend
          const err = res.error as any
          const isSandboxRestriction =
            err &&
            (err.statusCode === 403 ||
              err.statusCode === 422 ||
              err.message?.toLowerCase().includes('testing email') ||
              err.message?.toLowerCase().includes('verify a domain') ||
              err.message?.toLowerCase().includes('invalid `to` field'))

          if (isSandboxRestriction && isSandbox) {
            sandboxUsed = true
            // Extraer el correo autorizado de pruebas de la cuenta de Resend (ej. eternodyb@gmail.com)
            const match = err?.message?.match(/own email address \(([^)]+)\)/i)
            const sandboxEmail = match ? match[1] : 'eternodyb@gmail.com'

            const sandboxBanner = `
              <div style="background: #3b0764; border: 1px solid #7e22ce; border-radius: 8px; padding: 12px; margin-bottom: 20px; font-size: 13px; color: #f3e8ff;">
                <strong>⚠️ Modo de Pruebas (Sandbox de Resend):</strong><br />
                Este correo fue generado para tu fan: <strong>${fan.email}</strong>.<br />
                Resend lo entregó en tu buzón (${sandboxEmail}) porque con <em>${fromEmail}</em> solo se permite enviar a la cuenta propietaria. Para entregar a las bandejas reales de tus fans, añade y verifica tu dominio en <a href="https://resend.com/domains" style="color:#c084fc;text-decoration:underline" target="_blank">resend.com/domains</a>.
              </div>
            `
            const sandboxHtml = html.replace(
              '<div class="card">',
              '<div class="card">' + sandboxBanner
            )

            const testRes = await resend.emails.send({
              from: `${creator.display_name} <${fromEmail}>`,
              to: sandboxEmail,
              subject: `[Para: ${fan.email}] ${subject}`,
              html: sandboxHtml,
            })

            if (!testRes.error && testRes.data) {
              totalSent++
              return
            }
          }

          totalFailed++
          sendErrors.push(`${fan.email}: ${err?.message || 'Error al enviar'}`)
        } catch (catchedErr: any) {
          totalFailed++
          sendErrors.push(`${fan.email}: ${catchedErr.message || 'Error inesperado'}`)
        }
      })
    )
  }

  // 6. Registrar en broadcast_logs
  if (totalSent > 0) {
    await admin
      .from('broadcast_logs')
      .insert({
        creator_id: creator.id,
        subject,
        body,
        recipients_count: totalSent,
        sent_at: new Date().toISOString(),
      } as any)
    revalidatePath('/dashboard')
  } else {
    return {
      success: false,
      sent: 0,
      failed: totalFailed,
      error: sendErrors.length > 0 ? sendErrors[0] : 'No se pudo entregar el correo a ningún fan.',
    }
  }

  let note: string | undefined = undefined
  if (sandboxUsed) {
    note = 'Modo Pruebas (Sandbox): Los correos se entregaron a tu buzón de prueba autorizado en Resend (eternodyb@gmail.com). Para que lleguen a los buzones reales de tus fans, verifica un dominio propio en resend.com/domains.'
  } else if (sendErrors.length > 0) {
    note = `Algunos correos no se pudieron entregar (${totalFailed}): ${sendErrors.slice(0, 2).join('; ')}`
  }

  return {
    success: true,
    sent: totalSent,
    failed: totalFailed,
    error: note,
  }
}

export async function getActiveFansCount(creatorId: string): Promise<number> {
  const admin = createAdminClient()
  const { count } = await admin
    .from('fans')
    .select('*', { count: 'exact', head: true })
    .eq('creator_id', creatorId)
    .not('confirmed_at', 'is', null)
    .is('unsubscribed_at', null)

  return count ?? 0
}
