import type { Metadata } from 'next'
import './globals.css'
import ClientShell from '@/components/ClientShell'

export const metadata: Metadata = {
  title: 'Rádio Ecológica FM 98.7 | A Rádio dos Grandes Clássicos',
  description: 'O portal oficial da Rádio Ecológica FM 98.7 de São João del-Rei, Minas Gerais. Clássicos musicais, flashbacks, esporte e informação local do Campo das Vertentes.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
}

export const viewport = {
  themeColor: '#121212',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="h-full scroll-smooth">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Ecológica FM" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className="h-full bg-[#121212] text-white antialiased overflow-hidden">
        <ClientShell>
          {children}
        </ClientShell>
      </body>
    </html>
  )
}
