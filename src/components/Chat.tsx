'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Send, MessageSquare, ShieldAlert, MessageCircle, MapPin, Sparkles } from 'lucide-react'
import { db, MensagemChat } from '@/lib/db'

// Basic offensive words list for auto-filter
const OFFENSIVE_WORDS = ['palavrao1', 'palavrao2', 'spam', 'ofensa']

export default function Chat() {
  const [messages, setMessages] = useState<MensagemChat[]>([])
  const [nickname, setNickname] = useState('')
  const [city, setCity] = useState('')
  const [messageText, setMessageText] = useState('')
  const [isJoined, setIsJoined] = useState(false)
  const [config, setConfig] = useState<any>(null)
  
  // Rate limit
  const [lastSentTime, setLastSentTime] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')

  const chatEndRef = useRef<HTMLDivElement | null>(null)

  // Scroll to bottom helper defined before useEffect to resolve declaration hoisting issues
  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  // Load initial messages
  useEffect(() => {
    db.getChatMessages().then(msgs => {
      setMessages(msgs)
      scrollToBottom()
    })

    db.getConfig().then(setConfig).catch(err => console.error(err))

    // Load nickname from local storage if exists
    const savedName = localStorage.getItem('ecologica_chat_nickname')
    const savedCity = localStorage.getItem('ecologica_chat_city')
    if (savedName) {
      setTimeout(() => {
        setNickname(savedName)
        setCity(savedCity || '')
        setIsJoined(true)
        scrollToBottom()
      }, 0)
    }
  }, [])

  // Handle Joining
  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname.trim()) return

    localStorage.setItem('ecologica_chat_nickname', nickname.trim())
    localStorage.setItem('ecologica_chat_city', city.trim())
    setIsJoined(true)
    scrollToBottom()
  }

  // Filter profanity
  const cleanMessage = (text: string): string => {
    let cleaned = text
    OFFENSIVE_WORDS.forEach(word => {
      const regex = new RegExp(word, 'gi')
      cleaned = cleaned.replace(regex, '***')
    })
    return cleaned
  }

  // Handle Send
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageText.trim() || !isJoined) return

    // Rate limiting: 3 seconds
    const now = Date.now()
    if (now - lastSentTime < 3000) {
      setErrorMsg('Aguarde 3 segundos para enviar outra mensagem.')
      setTimeout(() => setErrorMsg(''), 3000)
      return
    }

    const filteredText = cleanMessage(messageText.trim())

    const newMsg = {
      apelido: nickname,
      cidade: city || 'São João del-Rei',
      mensagem: filteredText,
      destacado: false
    }

    try {
      const sentMsg = await db.sendChatMessage(newMsg)
      setMessages(prev => [...prev, sentMsg])
      setMessageText('')
      setLastSentTime(now)
      scrollToBottom()
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err)
    }
  }

  return (
    <div className="w-full glass rounded-[32px] flex flex-col h-[520px] overflow-hidden shadow-2xl border border-white/5 scroll-mt-24">
      
      {/* Header */}
      <div className="bg-[#0F1612]/60 px-5 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-[#00E676]" />
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">Chat de Ouvintes</h3>
        </div>
        <div className="flex items-center space-x-1.5 bg-[#00E676]/10 px-2.5 py-1 rounded-full border border-[#00E676]/10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse"></span>
          <span className="text-[9px] text-[#00E676] font-black uppercase tracking-wider">Ao Vivo</span>
        </div>
      </div>

      {/* Not joined display */}
      {!isJoined ? (
        <form onSubmit={handleJoin} className="flex-1 flex flex-col justify-center p-6 space-y-4 bg-black/10">
          <div className="text-center space-y-2">
            <Sparkles className="w-10 h-10 text-[#00E676] mx-auto animate-pulse" />
            <h4 className="font-black text-white text-base uppercase tracking-wide">Participe da Programação</h4>
            <p className="text-xs text-neutral-400 leading-relaxed max-w-sm mx-auto">
              Envie recados, interaja com os locutores e mande um abraço para seus amigos da região.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Seu Nome/Apelido *</label>
              <input 
                type="text"
                placeholder="Ex: João Silva"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full input-glass rounded-xl py-2.5 px-3 text-xs focus:outline-none text-white transition-premium placeholder-neutral-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-neutral-400 mb-1">Sua Cidade (Opcional)</label>
              <input 
                type="text"
                placeholder="Ex: São João del-Rei"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full input-glass rounded-xl py-2.5 px-3 text-xs focus:outline-none text-white transition-premium placeholder-neutral-500"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#00E676] hover:bg-[#33FF8A] text-black font-extrabold py-2.5 rounded-full text-xs tracking-wider uppercase transition-premium hover:scale-[1.01] active:scale-95 cursor-pointer shadow-lg shadow-[#00E676]/20"
          >
            Entrar no Chat
          </button>
        </form>
      ) : (
        <>
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-black/5 custom-scrollbar">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`p-3.5 px-4 max-w-[85%] text-xs transition-premium shadow-sm ${
                  msg.destacado 
                    ? 'bg-[#00E676]/10 border border-[#00E676]/20 ml-auto rounded-[20px] rounded-tr-none text-white' 
                    : 'bg-neutral-900/60 border border-white/5 ml-0 rounded-[20px] rounded-tl-none text-white'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1.5">
                  <span className="font-extrabold text-white text-xs">{msg.apelido}</span>
                  {msg.cidade && (
                    <span className="text-[10px] text-neutral-400 font-medium flex items-center bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
                      <MapPin className="w-2.5 h-2.5 mr-0.5 text-neutral-400" />
                      {msg.cidade}
                    </span>
                  )}
                </div>
                <p className="text-neutral-200 text-xs leading-relaxed break-words font-medium">{msg.mensagem}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Error rate limit popup */}
          {errorMsg && (
            <div className="mx-5 my-2 bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-2 px-3 rounded-xl flex items-center space-x-1.5">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              <span className="font-semibold">{errorMsg}</span>
            </div>
          )}

          {/* Form message input */}
          <form onSubmit={handleSendMessage} className="p-4 bg-transparent border-t border-white/5 flex items-center space-x-2">
            <input 
              type="text"
              placeholder="Digite sua mensagem..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 input-glass rounded-full py-2.5 px-5 text-xs focus:outline-none text-white transition-premium placeholder-neutral-500"
            />
            <button 
              type="submit"
              className="p-3 bg-[#00E676] hover:bg-[#33FF8A] text-black rounded-full transition-premium cursor-pointer flex items-center justify-center shadow-lg shadow-[#00E676]/20 active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}

      {/* WhatsApp Option Footer */}
      <div className="bg-[#0F1612]/40 px-5 py-3 border-t border-white/5 flex items-center justify-between text-xs backdrop-blur-sm">
        <span className="text-neutral-400 font-medium">Prefere mandar áudio?</span>
        <a 
          href={`https://wa.me/${config?.whatsapp_numero || '5532999999999'}?text=${encodeURIComponent(config?.whatsapp_mensagem_padrao || 'Olá! Estou ouvindo a Ecológica FM de São João del-Rei e gostaria de mandar um recado!')}`}
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center space-x-1.5 text-[#25D366] hover:underline font-extrabold transition-premium hover:scale-[1.02]"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Participe via WhatsApp</span>
        </a>
      </div>

    </div>
  )
}
