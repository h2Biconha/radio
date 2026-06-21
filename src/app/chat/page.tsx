'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, MessageSquare } from 'lucide-react'
import Chat from '@/components/Chat'

export default function ChatPage() {
  return (
    <div className="py-8 px-4 md:px-8 space-y-6 max-w-4xl mx-auto">
      {/* Back link */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-[#009E49] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="bg-white border border-neutral-200/60 p-6 md:p-8 rounded-3xl shadow-sm flex items-center space-x-3">
        <div className="p-2 bg-[#009E49]/10 rounded-xl">
          <MessageSquare className="w-6 h-6 text-[#009E49]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-[#1C2421]">Chat ao Vivo</h1>
          <p className="text-xs text-neutral-500">
            Conecte-se com outros ouvintes e participe em tempo real com a nossa programação.
          </p>
        </div>
      </div>

      {/* Chat Component */}
      <div className="w-full">
        <Chat />
      </div>
    </div>
  )
}
