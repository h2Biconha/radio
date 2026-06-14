'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Radio, 
  Newspaper, 
  Calendar, 
  Image as ImageIcon, 
  Info, 
  Mail, 
  Menu, 
  X, 
  Smartphone, 
  MessageSquare,
  MessageCircle
} from 'lucide-react'
import Player from './Player'

interface ClientShellProps {
  children: React.ReactNode
}

export default function ClientShell({ children }: ClientShellProps) {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallBtn, setShowInstallBtn] = useState(false)
  const [showCookieBanner, setShowCookieBanner] = useState(false)
  const [whatsappConfig, setWhatsappConfig] = useState({
    numero: '5532999999999',
    mensagem: 'Olá! Estou ouvindo a Ecológica FM de São João del-Rei e gostaria de mandar um recado!'
  })

  // Check if admin path
  const isAdmin = pathname.startsWith('/admin')

  // Register PWA Service Worker & Cookie Banner
  useEffect(() => {
    // Service worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(
          (registration) => {
            console.log('ServiceWorker registrado com sucesso:', registration.scope)
          },
          (err) => {
            console.log('Falha ao registrar ServiceWorker:', err)
          }
        )
      })
    }

    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowInstallBtn(true)
    })

    // Cookie consent
    const consent = localStorage.getItem('ecologica_cookie_consent')
    if (!consent) {
      setShowCookieBanner(true)
    }
  }, [])

  const handleInstallApp = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    console.log(`PWA install choice: ${outcome}`)
    setDeferredPrompt(null)
    setShowInstallBtn(false)
  }

  const acceptCookies = () => {
    localStorage.setItem('ecologica_cookie_consent', 'accepted')
    setShowCookieBanner(false)
  }

  const menuItems = [
    { name: 'Início', href: '/', icon: Radio },
    { name: 'Notícias', href: '#noticias', icon: Newspaper },
    { name: 'Programação', href: '#programacao', icon: Calendar },
    { name: 'Eventos & Fotos', href: '#eventos', icon: ImageIcon },
    { name: 'Institucional', href: '#institucional', icon: Info },
    { name: 'Contato', href: '#contato', icon: Mail },
  ]

  // If in admin dashboard, we render a completely different layout or just let the page handle it.
  if (isAdmin) {
    return <div className="min-h-screen bg-[#121212] text-white">{children}</div>
  }

  return (
    <div className="flex h-screen flex-col bg-[#121212] text-white overflow-hidden">
      <div className="flex flex-1 overflow-hidden">
        
        {/* SIDEBAR DESKTOP - SPOTIFY STYLE */}
        <aside className="hidden md:flex flex-col w-64 bg-[#070707] p-6 justify-between select-none">
          <div className="space-y-6">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-full bg-[#1DB954] flex items-center justify-center font-bold text-white shadow-md shadow-[#1db954]/20 group-hover:scale-105 transition-transform">
                📻
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-wider block">ECOLÓGICA</span>
                <span className="text-xs font-semibold text-[#1DB954] block mt-[-4px]">98,7 FM</span>
              </div>
            </Link>

            <nav className="space-y-2 pt-4">
              {menuItems.map((item) => {
                const Icon = item.icon
                // simple hash routing scroll or path checking
                const isActive = pathname === item.href || (item.href !== '/' && pathname.includes(item.href))
                return (
                  <Link 
                    key={item.name} 
                    href={item.href}
                    className={`flex items-center space-x-4 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-[#1E1E1E] text-[#1DB954]' 
                        : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="space-y-4">
            {showInstallBtn && (
              <button 
                onClick={handleInstallApp}
                className="w-full flex items-center justify-center space-x-2 bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-2.5 px-4 rounded-full text-xs tracking-wider uppercase transition-all duration-200 cursor-pointer shadow-lg shadow-[#1db954]/10"
              >
                <Smartphone className="w-4 h-4" />
                <span>Instalar Aplicativo</span>
              </button>
            )}

            <Link 
              href="/admin" 
              className="block text-center text-xs text-[#B3B3B3] hover:text-white transition-colors py-2"
            >
              Área Administrativa
            </Link>
          </div>
        </aside>

        {/* MAIN DISPLAY AREA */}
        <main className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-[#181818] to-[#121212] overflow-y-auto relative pb-28">
          
          {/* HEADER MOBILE */}
          <header className="md:hidden flex items-center justify-between p-4 bg-[#070707]/90 sticky top-0 z-40 border-b border-white/5 backdrop-blur-md">
            <Link href="/" className="flex items-center space-x-2">
              <span className="w-8 h-8 rounded-full bg-[#1DB954] flex items-center justify-center text-sm">📻</span>
              <span className="font-extrabold text-sm tracking-widest">ECOLÓGICA 98.7</span>
            </Link>
            
            <div className="flex items-center space-x-3">
              {showInstallBtn && (
                <button 
                  onClick={handleInstallApp}
                  className="bg-[#1DB954] text-black p-1.5 rounded-full"
                  title="Instalar App"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-[#B3B3B3] hover:text-white"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </header>

          {/* MOBILE NAV OVERLAY */}
          {isMobileMenuOpen && (
            <div className="fixed inset-0 bg-black/95 z-40 flex flex-col justify-center p-8 md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 text-white"
              >
                <X className="w-8 h-8" />
              </button>
              <nav className="flex flex-col space-y-6 text-center text-2xl font-bold">
                {menuItems.map((item) => (
                  <Link 
                    key={item.name} 
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="hover:text-[#1DB954] transition-colors"
                  >
                    {item.name}
                  </Link>
                ))}
                <Link 
                  href="/admin" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-sm text-gray-500 hover:text-white transition-colors"
                >
                  Área Administrativa
                </Link>
              </nav>
            </div>
          )}

          {/* PAGE INNER CONTENT */}
          <div className="flex-1">
            {children}
          </div>

        </main>
      </div>

      {/* PERSISTENT PLAYER AT THE BOTTOM */}
      <Player />

      {/* FLOATING WHATSAPP BUTTON (Configurable in admin) */}
      <a
        href={`https://wa.me/${whatsappConfig.numero}?text=${encodeURIComponent(whatsappConfig.mensagem)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-6 bottom-24 md:bottom-28 z-40 w-14 h-14 bg-[#25D366] hover:bg-[#20ba5a] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200 group cursor-pointer"
        title="Fale no WhatsApp"
      >
        <MessageCircle className="w-8 h-8 text-white" />
        <span className="absolute right-16 scale-0 bg-[#1e1e1e] text-white text-xs font-semibold py-1.5 px-3 rounded shadow-md border border-white/10 group-hover:scale-100 transition-all duration-150 whitespace-nowrap">
          Fale Conosco
        </span>
      </a>

      {/* COOKIE / LGPD BANNER */}
      {showCookieBanner && (
        <div className="fixed bottom-24 md:bottom-28 left-4 right-4 md:left-6 md:right-auto md:max-w-md bg-[#1E1E1E] border border-white/10 p-5 rounded-xl shadow-2xl z-50 animate-bounce-short flex flex-col space-y-3">
          <div className="text-sm font-semibold text-white">🔒 Respeito à sua Privacidade</div>
          <p className="text-xs text-[#B3B3B3] leading-relaxed">
            A Rádio Ecológica FM utiliza cookies e dados de navegação para melhorar sua experiência. Ao continuar, você concorda com nossos <Link href="#privacidade" className="text-[#1DB954] underline">Termos de Uso</Link> e <Link href="#privacidade" className="text-[#1DB954] underline">Política de Privacidade</Link>.
          </p>
          <div className="flex justify-end space-x-3">
            <button 
              onClick={acceptCookies}
              className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-4 rounded-full transition-colors cursor-pointer"
            >
              Aceitar e Ouvir
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
