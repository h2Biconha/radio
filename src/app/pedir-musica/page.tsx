'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Music } from 'lucide-react'
import SongRequest from '@/components/SongRequest'

export default function PedirMusicaPage() {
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
          <Music className="w-6 h-6 text-[#009E49]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-[#1C2421]">Pedir Música</h1>
          <p className="text-xs text-neutral-500">
            Peça seus clássicos favoritos e envie dedicatórias especiais diretamente para a mesa de som.
          </p>
        </div>
      </div>

      {/* Song Request Component */}
      <div className="w-full">
        <SongRequest />
      </div>
    </div>
  )
}
