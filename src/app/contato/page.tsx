'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, Phone, Mail, Send, MessageCircle, Layers, ArrowLeft } from 'lucide-react'
import { db } from '@/lib/db'

export default function ContatoPage() {
  const [contactName, setContactName] = useState('')
  const [contactMsg, setContactMsg] = useState('')
  const [contactSuccess, setContactSuccess] = useState(false)
  const [config, setConfig] = useState<any>(null)

  useEffect(() => {
    db.getConfig().then(setConfig).catch(err => console.error(err))
  }, [])

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactName || !contactMsg) return
    setContactSuccess(true)
    setContactName('')
    setContactMsg('')
    setTimeout(() => setContactSuccess(false), 4000)
  }

  return (
    <div className="py-8 px-4 md:px-8 space-y-8 max-w-7xl mx-auto relative z-10">
      {/* Back link */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-400 hover:text-[#00E676] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl flex items-center space-x-4">
        <div className="p-3 bg-[#00E676]/10 rounded-xl">
          <Mail className="w-6 h-6 text-[#00E676]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-white">Contato & Localização</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Fale diretamente com nossa equipe artística, comercial ou mande sua sugestão.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Contact details */}
        <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-black text-lg text-white border-b border-white/5 pb-3">Informações de Contato</h3>
            
            <div className="space-y-5">
              <div className="flex items-center space-x-4 text-neutral-300">
                <div className="w-9 h-9 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-white block text-xs">Estúdio Físico</span>
                  <span className="text-xs text-neutral-400">{config?.site_endereco || 'Rua Ministro Gabriel Passos, Centro - São João del-Rei, MG'}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-neutral-300">
                <div className="w-9 h-9 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-white block text-xs">WhatsApp / Telefone</span>
                  <span className="text-xs text-neutral-400">{config?.whatsapp_numero || '(32) 99999-9999'}</span>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-neutral-300">
                <div className="w-9 h-9 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4.5 h-4.5" />
                </div>
                <div>
                  <span className="font-bold text-white block text-xs">E-mail de Contato</span>
                  <span className="text-xs text-neutral-400">{config?.site_email || 'contato@ecologicafm.com.br'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social icons */}
          <div className="pt-4 border-t border-white/5 space-y-2">
            <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">Siga-nos nas redes</span>
            <div className="flex items-center space-x-3">
              <a 
                href={config?.site_instagram || "https://instagram.com"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-neutral-900 border border-white/5 hover:bg-[#00E676] hover:text-black text-neutral-400 flex items-center justify-center transition-colors hover:scale-105"
                title="Instagram"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
              <a 
                href={config?.site_facebook || "https://facebook.com"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-neutral-900 border border-white/5 hover:bg-[#00E676] hover:text-black text-neutral-400 flex items-center justify-center transition-colors hover:scale-105"
                title="Facebook"
              >
                <Layers className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="glass p-6 md:p-8 rounded-3xl border border-white/5 shadow-2xl flex flex-col justify-center">
          {contactSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-6 animate-fade-in bg-white/5 border border-white/5 rounded-2xl shadow-lg">
              <span className="text-4xl">✉️</span>
              <h4 className="font-bold text-white text-base">Mensagem enviada com sucesso!</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Agradecemos o contato. A equipe da Ecológica FM retornará o mais breve possível.
              </p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <h4 className="font-extrabold text-white text-sm md:text-base mb-1">Mande um recado ou proposta comercial</h4>
              <div>
                <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Seu Nome / Empresa *</label>
                <input 
                  type="text"
                  placeholder="Ex: Farmácia Aliança"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white placeholder-neutral-500"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1.5">Mensagem *</label>
                <textarea 
                  rows={4}
                  placeholder="Gostaria de saber preços para veicular banners de publicidade no portal..."
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  className="w-full input-glass rounded-xl py-2.5 px-3.5 text-xs focus:outline-none text-white resize-none placeholder-neutral-500"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-[#00E676] hover:bg-[#33FF8A] text-black font-extrabold py-3 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center space-x-2 shadow-lg shadow-[#00E676]/20 uppercase tracking-widest font-black"
              >
                <Send className="w-4 h-4" />
                <span>Enviar Mensagem</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
