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
  
  // Rate limit
  const [lastSentTime, setLastSentTime] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')

  const chatEndRef = useRef<HTMLDivElement | null>(null)

  // Load initial messages
  useEffect(() => {
    db.getChatMessages().then(msgs => {
      setMessages(msgs)
      scrollToBottom()
    })

    // Load nickname from local storage if exists
    const savedName = localStorage.getItem('ecologica_chat_nickname')
    const savedCity = localStorage.getItem('ecologica_chat_city')
    if (savedName) {
      setNickname(savedName)
      setCity(savedCity || '')
      setIsJoined(true)
    }
  }, [])

  // Scroll to bottom
  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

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
    <div id="chat" className="bg-[#1E1E1E] border border-white/5 rounded-2xl flex flex-col h-[500px] overflow-hidden shadow-xl glass scroll-mt-6">
      
      {/* Header */}
      <div className="bg-[#070707] px-4 py-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-[#1DB954]" />
          <h3 className="font-bold text-sm text-white tracking-wider">Chat de Ouvintes</h3>
        </div>
        <div className="flex items-center space-x-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-pulse"></span>
          <span className="text-[10px] text-[#B3B3B3] font-bold uppercase">Ao Vivo</span>
        </div>
      </div>

      {/* Not joined display */}
      {!isJoined ? (
        <form onSubmit={handleJoin} className="flex-1 flex flex-col justify-center p-6 space-y-4">
          <div className="text-center space-y-2">
            <Sparkles className="w-10 h-10 text-[#1DB954] mx-auto animate-pulse" />
            <h4 className="font-bold text-white text-base">Participe da Programação</h4>
            <p className="text-xs text-[#B3B3B3]">
              Envie recados, interaja com os locutores e mande um abraço para seus amigos da região.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#B3B3B3] mb-1">Seu Nome/Apelido *</label>
              <input 
                type="text"
                placeholder="Ex: João Silva"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full bg-[#121212] border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-[#1DB954] text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#B3B3B3] mb-1">Sua Cidade (Opcional)</label>
              <input 
                type="text"
                placeholder="Ex: São João del-Rei"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#121212] border border-white/10 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:border-[#1DB954] text-white"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold py-2.5 rounded-full text-sm transition-all duration-200 cursor-pointer shadow-lg shadow-[#1db954]/10"
          >
            Entrar no Chat
          </button>
        </form>
      ) : (
        <>
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#121212]/30">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`p-3 rounded-xl max-w-[85%] text-sm ${
                  msg.destacado 
                    ? 'bg-[#1DB954]/10 border border-[#1DB954]/30 ml-auto' 
                    : 'bg-[#1E1E1E] border border-white/5'
                }`}
              >
                <div className="flex items-center space-x-1.5 mb-1.5">
                  <span className="font-bold text-white text-xs">{msg.apelido}</span>
                  {msg.cidade && (
                    <span className="text-[10px] text-[#B3B3B3] flex items-center">
                      <MapPin className="w-2.5 h-2.5 mr-0.5 text-gray-500" />
                      {msg.cidade}
                    </span>
                  )}
                </div>
                <p className="text-white text-xs leading-relaxed break-words">{msg.mensagem}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Error rate limit popup */}
          {errorMsg && (
            <div className="mx-4 my-1 bg-red-500/10 border border-red-500/20 text-red-500 text-xs py-1.5 px-3 rounded-lg flex items-center space-x-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form message input */}
          <form onSubmit={handleSendMessage} className="p-3 bg-[#070707] border-t border-white/5 flex items-center space-x-2">
            <input 
              type="text"
              placeholder="Digite sua mensagem..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 bg-[#121212] border border-white/10 rounded-full py-2 px-4 text-xs focus:outline-none focus:border-[#1DB954] text-white"
            />
            <button 
              type="submit"
              className="p-2 bg-[#1DB954] hover:bg-[#1ed760] text-black rounded-full transition-all duration-150 cursor-pointer flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      )}

      {/* WhatsApp Option Footer */}
      <div className="bg-[#121212] px-4 py-2 border-t border-white/5 flex items-center justify-between text-xs">
        <span className="text-[#B3B3B3]">Prefere mandar áudio?</span>
        <a 
          href="https://wa.me/5532999999999" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center space-x-1 text-[#25D366] hover:underline font-semibold"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Participe via WhatsApp</span>
        </a>
      </div>

    </div>
  )
}
