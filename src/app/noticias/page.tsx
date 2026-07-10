'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { Search, Newspaper, ArrowLeft } from 'lucide-react'
import { db, Noticia } from '@/lib/db'

export default function NoticiasPage() {
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    db.getNoticias().then(setNoticias)
  }, [])

  const categorias = [
    'Todas', 
    'São João del-Rei', 
    'Região do Campo das Vertentes', 
    'Esportes', 
    'Cultura e Eventos', 
    'Meio Ambiente', 
    'Geral'
  ]

  // Filter News Handler
  const filteredNoticias = useMemo(() => {
    let result = noticias

    if (selectedCategory !== 'Todas') {
      result = result.filter(n => n.categoria.toLowerCase() === selectedCategory.toLowerCase())
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(n => 
        n.titulo.toLowerCase().includes(q) || 
        (n.subtitulo && n.subtitulo.toLowerCase().includes(q)) ||
        n.conteudo.toLowerCase().includes(q)
      )
    }

    return result
  }, [selectedCategory, searchQuery, noticias])

  return (
    <div className="py-8 px-4 md:px-8 space-y-8 max-w-7xl mx-auto relative z-10">
      {/* Back button */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-400 hover:text-[#00E676] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Header Info */}
      <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-6 h-6 text-[#00E676]" />
            <h1 className="font-black text-2xl md:text-3xl text-white">Portal de Notícias</h1>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Fique informado sobre os principais acontecimentos de São João del-Rei e do Campo das Vertentes.
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full md:w-80">
          <input 
            type="text"
            placeholder="Buscar notícias..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full input-glass rounded-full py-2.5 pl-10 pr-4 text-xs focus:outline-none text-white placeholder-neutral-500"
          />
          <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none select-none">
        {categorias.map(cat => (
          <button 
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4.5 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all duration-200 ${
              selectedCategory === cat 
                ? 'bg-[#00E676] text-black shadow-md shadow-[#00E676]/25' 
                : 'bg-white/5 border border-white/5 text-neutral-400 hover:bg-[#00E676]/10 hover:text-[#00E676]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Grid */}
      {filteredNoticias.length === 0 ? (
        <div className="bg-white/5 border border-white/5 rounded-3xl p-12 text-center text-xs text-neutral-400 italic shadow-2xl">
          Nenhuma notícia encontrada nesta busca.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNoticias.map(noticia => (
            <Link 
              key={noticia.id}
              href={`/noticias/${noticia.id}`}
              className="bg-white/5 rounded-2xl overflow-hidden border border-white/5 group hover:border-[#00E676]/45 cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-[#00E676]/5 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-48 overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={noticia.imagem_destaque} 
                    alt={noticia.titulo} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-[#00E676] text-black text-[10px] font-extrabold py-0.5 px-2.5 rounded-full uppercase tracking-wider shadow-md">
                    {noticia.categoria}
                  </div>
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-2">
                  <h4 className="font-bold text-white text-sm md:text-base group-hover:text-[#00E676] transition-colors leading-snug line-clamp-2">
                    {noticia.titulo}
                  </h4>
                  <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                    {noticia.subtitulo || noticia.conteudo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#00E676] group-hover:underline">Ler Notícia Integral →</span>
                <span>{new Date(noticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
