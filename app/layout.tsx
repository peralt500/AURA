import type { Metadata } from 'next'
import { Bebas_Neue } from 'next/font/google'
import './globals.css'

const display = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-display' })

export const metadata: Metadata = {
  title: 'Aura',
  description: 'La página oficial y la lista de fans de cada artista, en un solo enlace.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`dark ${display.variable}`}>
      <body className="bg-background text-foreground min-h-screen selection:bg-purple-600 selection:text-white">
        {children}
      </body>
    </html>
  )
}
