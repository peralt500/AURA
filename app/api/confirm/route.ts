import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { noticePage } from '@/lib/notice-page'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get('token')

  if (!token) {
    return noticePage({ title: 'Este enlace no sirve', text: 'Vuelve a la página de tu artista y toca "Avísame" otra vez.', status: 400 })
  }

  const supabase = createAdminClient()

  const { data: fan, error } = await supabase
    .from('fans')
    .select('id, confirmed_at, unsubscribed_at, creators(username)')
    .eq('confirm_token', token)
    .single()

  if (error || !fan) {
    return noticePage({ title: 'Este enlace no sirve', text: 'Vuelve a la página de tu artista y toca "Avísame" otra vez.', status: 400 })
  }

  if (fan.confirmed_at && !fan.unsubscribed_at) {
    // Ya estaba confirmado
    const username = (fan.creators as any).username
    return NextResponse.redirect(new URL(`/${username}?confirmed=true`, request.url))
  }

  // Actualizar a confirmado
  const { error: updateError } = await supabase
    .from('fans')
    .update({ confirmed_at: new Date().toISOString(), unsubscribed_at: null })
    .eq('id', fan.id)

  if (updateError) {
    return noticePage({ title: 'No se pudo confirmar', text: 'Abre otra vez el enlace de tu correo en un rato.', status: 500 })
  }

  const username = (fan.creators as any).username
  
  return noticePage({
    title: 'Listo, ya estás en la lista',
    text: 'La música nueva y los conciertos te van a llegar a tu correo.',
    username,
  })
}
