'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, MessageCircle, Calendar } from 'lucide-react'
import { db, Noticia } from '@/lib/db'

export default function NoticiaDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [noticia, setNoticia] = useState<Noticia | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      db.getNoticias().then(list => {
        const found = list.find(n => n.id === id)
        setNoticia(found || null)
        setLoading(false)
      }).catch(err => {
        console.error(err)
        setLoading(false)
      })
    }
  }, [id])

  const originUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      return window.location.origin
    }
    return ''
  }, [])

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-neutral-400 italic">
        Carregando notícia...
      </div>
    )
  }

  if (!noticia) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-neutral-500">Notícia não encontrada.</p>
        <Link 
          href="/noticias" 
          className="inline-block bg-[#009E49] hover:bg-[#00B855] text-white font-bold py-2 px-5 rounded-full text-xs"
        >
          Voltar ao Portal de Notícias
        </Link>
      </div>
    )
  }

  return (
    <div className="py-8 px-4 md:px-8 max-w-3xl mx-auto space-y-6">
      {/* Navigation Row */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/noticias" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-[#009E49] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Notícias</span>
        </Link>
      </div>

      {/* Main Content Card */}
      <article className="bg-white border border-neutral-200/60 rounded-3xl overflow-hidden shadow-sm flex flex-col">
        {/* Banner Image */}
        <div className="relative h-60 md:h-96 overflow-hidden bg-neutral-100 flex-shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={noticia.imagem_destaque} 
            alt={noticia.titulo} 
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-5">
          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
            <span className="text-[#009E49] tracking-widest">{noticia.categoria}</span>
            <span className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              {new Date(noticia.publicado_em).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>

          <h1 className="font-black text-2xl md:text-3xl text-[#1C2421] leading-tight">
            {noticia.titulo}
          </h1>
          
          {noticia.subtitulo && (
            <p className="text-xs md:text-sm text-neutral-600 font-semibold italic border-l-4 border-[#009E49] pl-4 py-1 bg-neutral-50 rounded-r">
              {noticia.subtitulo}
            </p>
          )}

          <div className="text-xs md:text-sm text-neutral-600 leading-relaxed space-y-4 whitespace-pre-line pt-2">
            {noticia.conteudo}
          </div>

          {noticia.tags && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-neutral-100">
              {noticia.tags.map(tag => (
                <span key={tag} className="text-[10px] font-bold text-[#009E49] bg-[#009E49]/10 py-1 px-3.5 rounded-full uppercase tracking-wider">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* News Footer Share bar */}
        <div className="p-4 md:px-8 bg-[#F4F6F4] border-t border-neutral-200/60 flex items-center justify-between text-xs">
          <span className="text-neutral-500 font-bold">Gostou da notícia? Compartilhe!</span>
          <div className="flex items-center space-x-2">
            <a 
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(noticia.titulo + " - Leia mais em Rádio Ecológica: " + originUrl + "/noticias/" + noticia.id)}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 bg-[#25D366] text-white hover:scale-105 rounded-full transition-all flex items-center justify-center cursor-pointer shadow-sm"
              title="Compartilhar no WhatsApp"
            >
              <MessageCircle className="w-4.5 h-4.5" />
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}
