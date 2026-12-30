import { NextResponse } from 'next/server'

const escape = (text: string) => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)

/** Página sencilla para quien llega desde un enlace de su correo, con el estilo de Aura. */
export function noticePage({ title, text, username, status = 200 }: { title: string; text: string; username?: string; status?: number }) {
  const [href, label] = username ? [`/${encodeURIComponent(username)}`, 'Ver la página del artista'] : ['/', 'Ir a Aura']
  return new NextResponse(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(title)}</title>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap">
  <style>
    body { margin: 0; background: #000; color: #fff; font: 16px/1.5 system-ui, sans-serif; }
    main { max-width: 536px; margin: 0 auto; padding: 96px 20px 48px; }
    h1 { margin: 0; font: 400 60px/.95 'Bebas Neue', Impact, sans-serif; }
    p { margin: 16px 0 32px; color: #d4d4d4; }
    a { display: inline-flex; align-items: center; min-height: 48px; padding: 0 24px; border-radius: 12px; background: #fff; color: #000; font-weight: 600; text-decoration: none; }
  </style>
</head>
<body><main><h1>${escape(title)}</h1><p>${escape(text)}</p><a href="${href}">${label}</a></main></body>
</html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
