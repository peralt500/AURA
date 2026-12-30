import { NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { noticePage } from '@/lib/notice-page'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get('token')

  if (!token) {
    return noticePage({ title: 'Este enlace no sirve', text: 'Abre el enlace desde el último correo que te llegó.', status: 400 })
  }

  const supabase = createAdminClient()

  const { data: fan, error } = await supabase
    .from('fans')
    .select('id, unsubscribed_at, creators(username)')
    .eq('unsubscribe_token', token)
    .single()

  if (error || !fan) {
    return noticePage({ title: 'Este enlace no sirve', text: 'Abre el enlace desde el último correo que te llegó.', status: 400 })
  }

  if (!fan.unsubscribed_at) {
    // Actualizar a dado de baja
    const { error: updateError } = await supabase
      .from('fans')
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq('id', fan.id)

    if (updateError) {
      return noticePage({ title: 'No se pudo hacer', text: 'Abre otra vez el enlace de tu correo en un rato.', status: 500 })
    }
  }

  const username = (fan.creators as any).username

  return noticePage({
    title: 'Ya no te llegan correos',
    text: 'Te quitamos de la lista de este artista. Puedes volver cuando quieras.',
    username,
  })
}
