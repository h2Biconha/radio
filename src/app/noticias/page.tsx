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
    <div className="py-8 px-4 md:px-8 space-y-8 max-w-7xl mx-auto">
      {/* Back button */}
      <div className="flex items-center space-x-2">
        <Link 
          href="/" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-500 hover:text-[#009E49] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao início</span>
        </Link>
      </div>

      {/* Header Info */}
      <div className="bg-white border border-neutral-200/60 p-6 md:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-6 h-6 text-[#009E49]" />
            <h1 className="font-black text-2xl md:text-3xl text-[#1C2421]">Portal de Notícias</h1>
          </div>
          <p className="text-xs text-neutral-500">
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
            className="w-full bg-[#F4F6F4] border border-neutral-200 rounded-full py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#009E49] focus:bg-white text-[#1C2421] transition-all"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none select-none">
        {categorias.map(cat => (
          <button 
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4.5 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              selectedCategory === cat 
                ? 'bg-[#009E49] text-white' 
                : 'bg-white border border-neutral-200 text-neutral-500 hover:bg-[#F4F6F4] hover:text-neutral-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* News Grid */}
      {filteredNoticias.length === 0 ? (
        <div className="bg-white border border-neutral-200/60 rounded-3xl p-12 text-center text-xs text-neutral-400 italic shadow-sm">
          Nenhuma notícia encontrada nesta busca.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNoticias.map(noticia => (
            <Link 
              key={noticia.id}
              href={`/noticias/${noticia.id}`}
              className="bg-white rounded-2xl overflow-hidden border border-neutral-200/60 group hover:border-[#009E49]/40 cursor-pointer shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-48 overflow-hidden bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={noticia.imagem_destaque} 
                    alt={noticia.titulo} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-[#009E49] text-white text-[10px] font-bold py-0.5 px-2.5 rounded-full uppercase tracking-wider shadow-sm">
                    {noticia.categoria}
                  </div>
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-2">
                  <h4 className="font-bold text-[#1C2421] text-sm md:text-base group-hover:text-[#009E49] transition-colors leading-snug line-clamp-2">
                    {noticia.titulo}
                  </h4>
                  <p className="text-xs text-neutral-500 line-clamp-3 leading-relaxed">
                    {noticia.subtitulo || noticia.conteudo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-4 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#009E49]">Ler Notícia Integral →</span>
                <span>{new Date(noticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
