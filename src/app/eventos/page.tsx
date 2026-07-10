'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Camera } from 'lucide-react'
import EventGallery from '@/components/EventGallery'

export default function EventosPage() {
  return (
    <div className="py-8 px-4 md:px-8 space-y-6 max-w-7xl mx-auto relative z-10">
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
          <Camera className="w-6 h-6 text-[#00E676]" />
        </div>
        <div>
          <h1 className="font-black text-2xl md:text-3xl text-white">Galeria de Eventos</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Fique por dentro das coberturas de festas, shows, esportes e cultura em São João del-Rei e região.
          </p>
        </div>
      </div>

      {/* Event Gallery Component */}
      <div className="w-full">
        <EventGallery />
      </div>
    </div>
  )
}
