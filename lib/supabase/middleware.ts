import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { Database } from '@/types/database'

/** El dominio de la disquera: a secas abre Rincon Records; todo lo demás funciona igual. */
const LABEL_HOSTS = ['delrinconrecords.com', 'www.delrinconrecords.com']

export async function updateSession(request: NextRequest) {
  const host = request.headers.get('host')?.split(':')[0].toLowerCase()
  if (request.nextUrl.pathname === '/' && host && LABEL_HOSTS.includes(host)) {
    const url = request.nextUrl.clone()
    url.pathname = '/rincon-records'
    return NextResponse.rewrite(url)
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // 1. Si no están configuradas las variables de entorno, evitar colgar la petición
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Supabase URL or Anon Key is missing in environment variables.')
    if (request.nextUrl.pathname.startsWith('/dashboard')) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  const isDashboardRoute = request.nextUrl.pathname.startsWith('/dashboard')
  const isAuthEntryRoute = request.nextUrl.pathname === '/' || request.nextUrl.pathname.startsWith('/login')

  // 2. Verificar si el navegador envió cookies de sesión de Supabase (prefijo 'sb-')
  const allCookies = request.cookies.getAll()
  const hasSupabaseCookie = allCookies.some((cookie) => cookie.name.startsWith('sb-'))

  // Optimización: Si no hay cookies y es una página pública (como landing pages o portada),
  // evitamos hacer una llamada de red a Supabase para responder en < 1ms y evitar timeouts.
  if (!hasSupabaseCookie && !isDashboardRoute) {
    return supabaseResponse
  }

  // Si intenta acceder a /dashboard sin cookies, redirigir a login de inmediato sin esperar red
  if (!hasSupabaseCookie && isDashboardRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirectTo', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 3. Refrescar el token con timeout de seguridad (máximo 2.5s) para evitar el error 504 de Vercel
  let user = null
  try {
    const getUserPromise = supabase.auth.getUser()
    const timeoutPromise = new Promise<{ data: { user: null }; error: Error }>((_, reject) =>
      setTimeout(() => reject(new Error('Supabase auth timeout')), 2500)
    )

    const result = (await Promise.race([getUserPromise, timeoutPromise])) as any
    user = result?.data?.user ?? null
  } catch (error) {
    console.warn('Error or timeout verifying session in middleware:', error)
  }

  // Protección de rutas privadas: /dashboard
  if (isDashboardRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirectTo', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  // Redirigir si ya tiene sesión activa y accede a la portada (/) o al login (/login)
  if (user && isAuthEntryRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
