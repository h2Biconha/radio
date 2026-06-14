'use client'

import React, { useState, useEffect } from 'react'
import { Image as ImageIcon, Calendar, ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react'
import { db, Evento } from '@/lib/db'

export default function EventGallery() {
  const [eventos, setEventos] = useState<Evento[]>([])
  const [selectedEvento, setSelectedEvento] = useState<Evento | null>(null)
  const [photoIndex, setPhotoIndex] = useState(0)

  useEffect(() => {
    db.getEventos().then(setEventos)
  }, [])

  const openGallery = (evento: Evento) => {
    if (evento.fotos && evento.fotos.length > 0) {
      setSelectedEvento(evento)
      setPhotoIndex(0)
    }
  }

  const closeGallery = () => {
    setSelectedEvento(null)
  }

  const nextPhoto = () => {
    if (selectedEvento?.fotos) {
      setPhotoIndex((prev) => (prev + 1) % selectedEvento.fotos!.length)
    }
  }

  const prevPhoto = () => {
    if (selectedEvento?.fotos) {
      setPhotoIndex((prev) => (prev - 1 + selectedEvento.fotos!.length) % selectedEvento.fotos!.length)
    }
  }

  return (
    <div id="eventos" className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-xl glass scroll-mt-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-[#1DB954]/10 rounded-lg">
          <ImageIcon className="w-6 h-6 text-[#1DB954]" />
        </div>
        <div>
          <h3 className="font-extrabold text-lg text-white">Eventos & Coberturas</h3>
          <p className="text-xs text-[#B3B3B3]">Confira as fotos das festas, esportes e cultura de São João del-Rei e região.</p>
        </div>
      </div>

      {eventos.length === 0 ? (
        <div className="text-center py-10 text-[#B3B3B3]">
          Nenhuma cobertura registrada no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {eventos.map((evento) => (
            <div 
              key={evento.id} 
              className="bg-[#121212] rounded-xl overflow-hidden border border-white/5 group hover:border-[#1DB954]/40 transition-all duration-200 shadow-md flex flex-col"
            >
              {/* Photo Cover */}
              <div className="relative h-44 overflow-hidden bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={evento.foto_capa} 
                  alt={evento.titulo} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 bg-[#1DB954] text-black text-[10px] font-extrabold px-2 py-1 rounded-full uppercase tracking-wider">
                  {evento.categoria}
                </div>
              </div>

              {/* Event Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-1.5 text-xs text-[#B3B3B3]">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    <span>
                      {new Date(evento.data_evento).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm group-hover:text-[#1DB954] transition-colors leading-snug">
                    {evento.titulo}
                  </h4>
                  <p className="text-xs text-[#B3B3B3] line-clamp-2 leading-relaxed">
                    {evento.descricao}
                  </p>
                </div>

                <button 
                  onClick={() => openGallery(evento)}
                  className="mt-4 w-full bg-[#282828] hover:bg-[#1DB954] hover:text-black text-white text-xs font-bold py-2 rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Ver Galeria ({evento.fotos?.length || 0} Fotos)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {selectedEvento && selectedEvento.fotos && (
        <div className="fixed inset-0 bg-black/95 z-[999] flex items-center justify-center p-4 md:p-10 animate-fade-in select-none">
          {/* Close button */}
          <button 
            onClick={closeGallery}
            className="absolute top-6 right-6 text-[#B3B3B3] hover:text-white bg-black/40 p-2 rounded-full cursor-pointer z-50 border border-white/10"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation left */}
          <button 
            onClick={prevPhoto}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-2 rounded-full cursor-pointer z-50 bg-black/30 border border-white/5"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          {/* Active Photo Container */}
          <div className="max-w-4xl max-h-[80vh] flex flex-col items-center justify-center relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={selectedEvento.fotos[photoIndex]} 
              alt={`${selectedEvento.titulo} - Foto ${photoIndex + 1}`}
              className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl border border-white/5"
            />
            
            <div className="text-center mt-4 space-y-1">
              <h5 className="font-bold text-white text-sm md:text-base">{selectedEvento.titulo}</h5>
              <p className="text-xs text-[#B3B3B3]">
                Foto {photoIndex + 1} de {selectedEvento.fotos.length}
              </p>
            </div>
          </div>

          {/* Navigation right */}
          <button 
            onClick={nextPhoto}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 p-2 rounded-full cursor-pointer z-50 bg-black/30 border border-white/5"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      )}

    </div>
  )
}
