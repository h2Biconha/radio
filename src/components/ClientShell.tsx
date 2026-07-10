'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Menu, 
  X, 
  Smartphone, 
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  Radio
} from 'lucide-react'
import { db } from '@/lib/db'

interface ClientShellProps {
  children: React.ReactNode
}

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export default function ClientShell({ children }: ClientShellProps) {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBtn, setShowInstallBtn] = useState(false)
  const [showCookieBanner, setShowCookieBanner] = useState(false)
  const [config, setConfig] = useState<any>(null)

  // Fetch settings
  useEffect(() => {
    db.getConfig().then(setConfig).catch(err => console.error(err))
  }, [])

  // Check if admin path
  const isAdmin = pathname.startsWith('/admin')

  // Register PWA Service Worker & Cookie Banner
  useEffect(() => {
    // Service worker
    if ('serviceWorker' in navigator) {
      if (process.env.NODE_ENV === 'production') {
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
      } else {
        // In development mode, unregister any active service worker to prevent HMR reload loop
        const swCleaned = sessionStorage.getItem('sw_cleaned_dev')
        if (!swCleaned) {
          navigator.serviceWorker.getRegistrations().then((registrations) => {
            if (registrations.length > 0) {
              Promise.all(registrations.map(r => r.unregister())).then(() => {
                console.log('Service workers desregistrados em desenvolvimento.')
                sessionStorage.setItem('sw_cleaned_dev', 'true')
                if (typeof caches !== 'undefined') {
                  caches.keys().then((names) => {
                    Promise.all(names.map(name => caches.delete(name))).then(() => {
                      window.location.reload()
                    })
                  })
                } else {
                  window.location.reload()
                }
              })
            } else {
              sessionStorage.setItem('sw_cleaned_dev', 'true')
            }
          })
        }
      }
    }

    // PWA install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallBtn(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Cookie consent
    const consent = localStorage.getItem('ecologica_cookie_consent')
    if (!consent) {
      setTimeout(() => setShowCookieBanner(true), 0)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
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
    { name: 'Início', href: '/' },
    { name: 'Notícias', href: '/noticias' },
    { name: 'Equipe', href: '/equipe' },
    { name: 'Contato', href: '/contato' },
  ]

  // If in admin dashboard, we render a simple dark container to avoid breaking its style
  if (isAdmin) {
    return <div className="min-h-screen bg-[#121212] text-white">{children}</div>
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#070A08] text-[#F2F5F3] font-sans relative overflow-x-hidden">
      
      {/* HEADER / NAVIGATION - TOP ROW */}
      <header className="sticky top-0 z-50 w-full glass border-b border-white/5 backdrop-blur-md shadow-lg shadow-black/10 select-none">
        <div className="mx-auto max-w-7xl px-4 md:px-8 h-20 flex items-center justify-between">
          {/* Logo Section */}
          <Link href="/" className="flex items-center space-x-3 group active:scale-95 transition-premium">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={config?.logo_url || '/logo-radio.png?v=3'} 
              alt="Logo Rádio Ecológica FM" 
              className="w-12 h-12 object-contain group-hover:scale-110 group-hover:rotate-3 transition-premium rounded-xl shadow-md border border-white/10"
            />
            <div className="flex flex-col">
              <span className="font-black text-base tracking-wider text-white group-hover:text-[#00E676] transition-premium leading-tight">
                Rádio Ecológica
              </span>
              <span className="text-[10px] font-extrabold text-[#00E676] tracking-widest mt-[-2px] uppercase">
                {config?.site_slogan || 'FM 98.7'}
              </span>
            </div>
          </Link>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            {menuItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link 
                  key={item.name} 
                  href={item.href}
                  className={`text-sm font-extrabold relative py-2 transition-premium group/link ${
                    isActive 
                      ? 'text-[#00E676]' 
                      : 'text-[#9AA5A0] hover:text-[#00E676]'
                  }`}
                >
                  {item.name}
                  <span className={`absolute bottom-0 left-0 h-0.5 bg-[#00E676] transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                  }`}></span>
                </Link>
              )
            })}
          </nav>

          {/* Right Header Buttons (Desktop Install PWA / Mobile Menu) */}
          <div className="flex items-center space-x-4">
            {showInstallBtn && (
              <button 
                onClick={handleInstallApp}
                className="hidden md:flex items-center space-x-2 bg-[#00E676] hover:bg-[#33FF8A] text-black font-extrabold py-2 px-4.5 rounded-full text-xs tracking-wider uppercase transition-premium cursor-pointer shadow-lg shadow-[#00E676]/20 active:scale-95"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Instalar App</span>
              </button>
            )}

            {/* Mobile Menu Trigger */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-[#9AA5A0] hover:text-[#F2F5F3] transition-premium focus:outline-none active:scale-90"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAVIGATION OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-[#070A08]/98 backdrop-blur-md z-45 flex flex-col justify-center p-8 md:hidden transition-all duration-300">
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute top-6 right-6 text-[#9AA5A0] hover:text-white"
          >
            <X className="w-8 h-8" />
          </button>
          <nav className="flex flex-col space-y-8 text-center text-2xl font-bold">
            {menuItems.map((item) => (
              <Link 
                key={item.name} 
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-[#9AA5A0] hover:text-[#00E676] transition-colors"
              >
                {item.name}
              </Link>
            ))}
            {showInstallBtn && (
              <button 
                onClick={() => {
                  setIsMobileMenuOpen(false)
                  handleInstallApp()
                }}
                className="mx-auto flex items-center space-x-2 bg-[#00E676] hover:bg-[#33FF8A] text-black font-bold py-3 px-6 rounded-full text-sm transition-all shadow-lg shadow-[#00E676]/20"
              >
                <Smartphone className="w-4 h-4" />
                <span>Instalar Aplicativo</span>
              </button>
            )}
          </nav>
        </div>
      )}

      {/* MAIN DISPLAY AREA */}
      <main className="flex-1 flex flex-col min-w-0 relative pb-20">
        <div className="flex-1 w-full mx-auto max-w-7xl">
          {children}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-[#090D0A] text-neutral-400 border-t border-white/5 pt-16 pb-8 px-4 md:px-8 relative z-10">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 pb-12 border-b border-white/5">
          
          {/* Col 1: About */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#00E676] flex items-center justify-center font-bold text-black shadow-md shadow-[#00E676]/20">
                🍃
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-wider text-white leading-tight">
                  Rádio Ecológica
                </span>
                <span className="text-[10px] font-bold text-[#00E676] tracking-widest mt-[-2px]">
                  {config?.site_slogan || 'FM 98.7'}
                </span>
              </div>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
              {config?.site_slogan_completo || 'Sintonize na frequência verde da nossa região. Cultura, notícias locais, preservação ambiental e a melhor seleção musical direta de São João del-Rei e do Campo das Vertentes.'}
            </p>
            <div className="flex items-center space-x-2 text-[11px] text-[#00E676] font-bold uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5" />
              <span>Frequência Comunitária</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-l-2 border-[#00E676] pl-3">
              Navegação
            </h4>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li>
                <Link href="/" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Início</span>
                </Link>
              </li>
              <li>
                <Link href="/noticias" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Notícias</span>
                </Link>
              </li>
              <li>
                <Link href="/equipe" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Equipe</span>
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Contato</span>
                </Link>
              </li>
              <li>
                <Link href="/pedir-musica" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Pedir Música</span>
                </Link>
              </li>
              <li>
                <Link href="/eventos" className="hover:text-[#00E676] transition-colors flex items-center space-x-1.5 group/item">
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-700 group-hover/item:bg-[#00E676] transition-colors"></span>
                  <span>Eventos</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contacts */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-l-2 border-[#00E676] pl-3">
              Fale Conosco
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4 h-4 text-[#00E676] mt-0.5 flex-shrink-0" />
                <span className="text-neutral-400">
                  {config?.site_endereco || 'Rua Getúlio Vargas, Centro Histórico, São João del-Rei - MG, CEP 36300-000'}
                </span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-[#00E676] flex-shrink-0" />
                <span className="text-neutral-400">{config?.site_telefone || '(32) 3371-XXXX'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <MessageCircle className="w-4 h-4 text-[#00E676] flex-shrink-0" />
                <span className="text-neutral-400">WhatsApp: {config?.whatsapp_numero || '(32) 99999-9999'}</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-[#00E676] flex-shrink-0" />
                <span className="text-neutral-400">{config?.site_email || 'contato@radioecologicafm.com.br'}</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Social & App */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-l-2 border-[#00E676] pl-3">
              Conecte-se
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Siga nossas redes sociais para acompanhar os bastidores e transmissões de vídeo ao vivo.
            </p>
            <div className="flex items-center space-x-3.5">
              <a 
                href={config?.site_instagram || "https://instagram.com"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-[#00E676] hover:text-black text-white flex items-center justify-center transition-all border border-white/5 hover:scale-105"
                title="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </a>
              <a 
                href={config?.site_facebook || "https://facebook.com"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-[#00E676] hover:text-black text-white flex items-center justify-center transition-all border border-white/5 hover:scale-105"
                title="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a 
                href={config?.site_youtube || "https://youtube.com"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-[#00E676] hover:text-black text-white flex items-center justify-center transition-all border border-white/5 hover:scale-105"
                title="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.507a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11c1.87.508 9.388.508 9.388.508s7.519 0 9.388-.508a3.002 3.002 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
            {showInstallBtn && (
              <div className="pt-2">
                <button
                  onClick={handleInstallApp}
                  className="flex items-center space-x-2 bg-neutral-900 hover:bg-[#00E676] hover:text-black border border-white/5 text-white font-bold py-2.5 px-4.5 rounded-full text-[11px] tracking-wider uppercase transition-all duration-200 cursor-pointer shadow-md"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#00E676]" />
                  <span>Baixar Nosso App</span>
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="mx-auto max-w-7xl pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center text-xs text-neutral-500 font-semibold border-t border-white/5">
          <div>
            © 2026 Rádio Ecológica FM 98.7. Todos os direitos reservados.
          </div>
          <div className="flex items-center space-x-1">
            <span>Desenvolvido com</span>
            <span className="text-red-500">❤️</span>
            <span>para São João del-Rei e Tiradentes</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href={`https://wa.me/${config?.whatsapp_numero || '5532999999999'}?text=${encodeURIComponent(config?.whatsapp_mensagem_padrao || 'Olá! Estou ouvindo a Ecológica FM de São João del-Rei e gostaria de mandar um recado!')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-6 bottom-6 z-40 w-14 h-14 bg-[#25D366] hover:bg-[#20ba5a] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all duration-200 group cursor-pointer"
        title="Fale no WhatsApp"
      >
        <MessageCircle className="w-8 h-8 text-white" />
        <span className="absolute right-16 scale-0 bg-[#0F1612] text-white text-xs font-semibold py-1.5 px-3 rounded shadow-md border border-white/5 group-hover:scale-100 transition-all duration-150 whitespace-nowrap">
          Fale Conosco
        </span>
      </a>

      {/* COOKIE / LGPD BANNER */}
      {showCookieBanner && (
        <div className="fixed bottom-6 left-6 right-6 md:right-auto md:max-w-md dark-glass border border-white/5 p-5 rounded-[24px] shadow-2xl z-50 flex flex-col space-y-3.5 backdrop-blur-xl animate-fade-in transition-premium">
          <div className="text-sm font-extrabold text-white">🔒 Respeito à sua Privacidade</div>
          <p className="text-xs text-neutral-400 leading-relaxed font-medium">
            A Rádio Ecológica FM utiliza cookies e dados de navegação para melhorar sua experiência. Ao continuar, você concorda com nossos <Link href="#privacidade" className="text-[#00E676] font-bold hover:underline">Termos de Uso</Link> e <Link href="#privacidade" className="text-[#00E676] font-bold hover:underline">Política de Privacidade</Link>.
          </p>
          <div className="flex justify-end">
            <button 
              onClick={acceptCookies}
              className="bg-[#00E676] hover:bg-[#33FF8A] text-black text-xs font-extrabold py-2 px-5.5 rounded-full transition-premium cursor-pointer active:scale-95 shadow-md shadow-[#00E676]/15"
            >
              Aceitar e Ouvir
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
