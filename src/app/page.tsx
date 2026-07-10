'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { 
  Calendar, 
  ArrowUpRight,
  MessageCircle,
  AlertTriangle,
  Music,
  Camera,
  Phone,
  Newspaper,
  X,
  ExternalLink
} from 'lucide-react'
import { db, Noticia, GradeProgramacao, Banner, Patrocinador, ArticleParceiro } from '@/lib/db'
import Player from '@/components/Player'
import Chat from '@/components/Chat'

export default function HomePage() {
  // States
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [patrocinadores, setPatrocinadores] = useState<Patrocinador[]>([])
  const [articlesParceiros, setArticlesParceiros] = useState<ArticleParceiro[]>([])
  const [selectedNoticia, setSelectedNoticia] = useState<Noticia | null>(null)

  // Helper to detect video file extensions in banners
  const isVideoUrl = (url: string): boolean => {
    if (!url) return false
    const cleanUrl = url.toLowerCase().split('?')[0]
    return cleanUrl.endsWith('.mp4') || cleanUrl.endsWith('.webm') || cleanUrl.endsWith('.ogg') || cleanUrl.includes('/uploads/video_')
  }

  // Increment view count when opening a news item
  const handleOpenNoticia = async (noticia: Noticia) => {
    setSelectedNoticia(noticia)
    try {
      const updated = {
        ...noticia,
        visualizacoes: noticia.visualizacoes + 1
      }
      await db.saveNoticia(updated)
      setNoticias(prev => prev.map(n => n.id === noticia.id ? updated : n))
    } catch (err) {
      console.error('Erro ao registrar visualização de notícia:', err)
    }
  }

  // Load Initial Data
  useEffect(() => {
    db.getNoticias().then(setNoticias)
    db.getGrade().then(setGrade)
    db.getBanners().then(data => {
      setBanners(data)
      data.forEach(b => {
        db.registrarImpressaoBanner(b.id)
      })
    })
    db.getPatrocinadores().then(setPatrocinadores)
    db.getArticlesParceiros().then(setArticlesParceiros)
  }, [])

  // Get Top Headline and Urgent news
  const urgentNews = useMemo(() => {
    return noticias.find(n => n.is_urgente)
  }, [noticias])

  // Get latest 3 news for preview card row
  const latestNews = useMemo(() => {
    return noticias.slice(0, 3)
  }, [noticias])

  // Get Banner by position
  const getBannerByPosition = (pos: string) => {
    return banners.find(b => b.tipo === pos)
  }

  // Filter next 4 programs dynamically for the Programming grid (Mockup style)
  const today = new Date().getDay()
  const queryDay = today === 0 ? 1 : today // Sunday fallback to Monday
  const dayPrograms = grade.filter(g => g.dia_semana === queryDay)
  const sortedPrograms = [...dayPrograms].sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))
  const programmingGridItems = sortedPrograms.length > 0 ? sortedPrograms.slice(0, 4) : grade.slice(0, 4)

  // Resolve banners lookup once
  const bannerTopoCabecalho = getBannerByPosition('topo_cabecalho')
  const bannerEntrePlayerNoticias = getBannerByPosition('entre_player_noticias')
  const bannerEntreNoticias = getBannerByPosition('entre_noticias')

  return (
    <div className="space-y-12 py-6 px-4 md:px-8 spotify-gradient relative z-10">
      
      {/* 🔴 URGENT BANNER */}
      {urgentNews && (
        <div className="bg-red-600 text-white px-5 py-3.5 rounded-2xl shadow-lg flex items-center justify-between animate-[pulse_2.5s_infinite] border border-red-500/20 max-w-7xl mx-auto">
          <div className="flex items-center space-x-3 min-w-0">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div className="min-w-0">
              <span className="font-extrabold text-[10px] uppercase tracking-wider bg-black/30 px-2 py-0.5 rounded mr-2">Urgente</span>
              <span className="font-bold text-xs md:text-sm truncate">{urgentNews.titulo}</span>
            </div>
          </div>
          <button 
            onClick={() => handleOpenNoticia(urgentNews)}
            className="flex-shrink-0 bg-white text-red-600 hover:bg-neutral-100 text-xs font-bold py-1 px-3.5 rounded-full transition-colors cursor-pointer ml-3 flex items-center space-x-1"
          >
            <span>Ler</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* HERO & CHAT SECTION: PLAYER AND LIVE CHAT SIDE-BY-SIDE */}
      <section className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 flex flex-col justify-center h-full">
          <Player />
        </div>
        <div className="lg:col-span-1">
          <Chat />
        </div>
      </section>

      {/* ACTIONS ROW: 4 COLUMN GRID (Rerouting to connected subpages) */}
      <section className="max-w-7xl mx-auto w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Action 1: Mandar Recado */}
        <Link 
          href="/chat"
          className="flex items-center space-x-4 bg-white/5 backdrop-blur-md p-5.5 rounded-[28px] border border-white/5 shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110 shadow-inner">
            <MessageCircle className="w-6 h-6 fill-current text-[#00E676]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Mandar Recado</h4>
            <p className="text-[11px] text-neutral-400 mt-0.5 font-medium">Fale no chat ao vivo do estúdio</p>
          </div>
        </Link>

        {/* Action 2: Pedir Música */}
        <Link 
          href="/pedir-musica"
          className="flex items-center space-x-4 bg-white/5 backdrop-blur-md p-5.5 rounded-[28px] border border-white/5 shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110 shadow-inner">
            <Music className="w-6 h-6 text-[#00E676]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Pedir Música</h4>
            <p className="text-[11px] text-neutral-400 mt-0.5 font-medium">Envie seu pedido para a programação</p>
          </div>
        </Link>

        {/* Action 3: Coberturas e Eventos */}
        <Link 
          href="/eventos"
          className="flex items-center space-x-4 bg-white/5 backdrop-blur-md p-5.5 rounded-[28px] border border-white/5 shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110 shadow-inner">
            <Camera className="w-6 h-6 text-[#00E676]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Eventos & Fotos</h4>
            <p className="text-[11px] text-neutral-400 mt-0.5 font-medium">Confira as fotos das nossas coberturas</p>
          </div>
        </Link>

        {/* Action 4: Contato */}
        <Link 
          href="/contato"
          className="flex items-center space-x-4 bg-white/5 backdrop-blur-md p-5.5 rounded-[28px] border border-white/5 shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110 shadow-inner">
            <Phone className="w-6 h-6 text-[#00E676]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Contato</h4>
            <p className="text-[11px] text-neutral-400 mt-0.5 font-medium">Fale conosco e estúdio comercial</p>
          </div>
        </Link>
      </section>

      {/* PUBLICIDADE: ENTRE PLAYER E NOTICIAS */}
      {bannerEntrePlayerNoticias && (
        <section className="max-w-7xl mx-auto w-full">
          <a 
            href={bannerEntrePlayerNoticias.link_destino} 
            target="_blank" 
            rel="noopener noreferrer" 
            onClick={() => db.registrarClickBanner(bannerEntrePlayerNoticias.id)}
            className="block w-full overflow-hidden rounded-[28px] border border-white/5 shadow-md hover:opacity-95 hover:scale-[1.002] transition-premium"
          >
            {isVideoUrl(bannerEntrePlayerNoticias.imagem_url) ? (
              <video 
                src={bannerEntrePlayerNoticias.imagem_url} 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-auto object-cover max-h-[160px]"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={bannerEntrePlayerNoticias.imagem_url} 
                alt="Publicidade" 
                className="w-full h-auto object-cover max-h-[160px]"
              />
            )}
          </a>
        </section>
      )}

      {/* PROGRAMAÇÃO SECTION: GRID OF 4 DARK CARDS (Mockup Style) */}
      <section className="max-w-7xl mx-auto w-full space-y-5">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-[#00E676]" />
            <h3 className="font-extrabold text-sm md:text-base text-white uppercase tracking-wider">
              Programação
            </h3>
          </div>
          <Link 
            href="/equipe"
            className="text-xs font-black text-[#00E676] hover:text-[#33FF8A] hover:underline flex items-center space-x-1"
          >
            <span>VER PROGRAMAÇÃO COMPLETA &gt;</span>
          </Link>
        </div>

        {/* 4 columns of dark cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {programmingGridItems.length === 0 ? (
            <div className="col-span-full bg-white/5 border border-white/5 p-8 rounded-2xl text-center text-xs text-neutral-400 italic shadow-sm">
              Nenhuma programação ativa encontrada para hoje.
            </div>
          ) : (
            programmingGridItems.map((prog) => (
              <Link 
                key={prog.id} 
                href={`/programas/${prog.programa_id}`}
                className="dark-glass rounded-[28px] p-5.5 flex flex-col justify-between h-44 relative overflow-hidden group hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#00E676]/10 border border-white/2 hover:border-[#00E676]/20 active:scale-98 transition-premium cursor-pointer text-left block"
              >
                {/* Accent line on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#00E676] opacity-0 group-hover:opacity-100 transition-premium"></div>
                
                {/* Badge time */}
                <div>
                  <span className="inline-block bg-[#00E676] text-black text-[10px] font-extrabold py-1 px-3.5 rounded-full uppercase tracking-wider">
                    {prog.hora_inicio} às {prog.hora_fim}
                  </span>
                </div>

                {/* Show Details */}
                <div className="space-y-1 pt-4">
                  <h4 className="font-extrabold text-white text-base leading-tight truncate group-hover:text-[#00E676] transition-premium">
                    {prog.programa?.nome}
                  </h4>
                  <p className="text-xs text-neutral-400 font-medium">
                    com {prog.programa?.locutor?.nome}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* RECENT NEWS SECTION (Preview row) */}
      <section className="max-w-7xl mx-auto w-full bg-[#0F1612]/30 border border-white/5 p-6 md:p-8 rounded-[36px] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/5 pb-5 mb-6">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-5 h-5 text-[#00E676]" />
            <h2 className="font-black text-lg md:text-xl text-white uppercase tracking-wide">Últimas Notícias da Região</h2>
          </div>
          <Link 
            href="/noticias"
            className="text-xs font-black text-[#00E676] hover:text-[#33FF8A] hover:underline flex items-center space-x-1"
          >
            <span>VER TODAS AS NOTÍCIAS &gt;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestNews.map(noticia => (
            <div 
              key={noticia.id}
              onClick={() => handleOpenNoticia(noticia)}
              className="bg-white/5 rounded-[28px] overflow-hidden border border-white/5 group hover:border-[#00E676]/20 cursor-pointer shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1 active:scale-98 transition-premium flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-44 overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={noticia.imagem_destaque} 
                    alt={noticia.titulo} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-2">
                  <span className="inline-block text-[9px] font-extrabold uppercase text-[#00E676] tracking-widest bg-[#00E676]/10 px-2.5 py-0.5 rounded-full">
                    {noticia.categoria}
                  </span>
                  <h4 className="font-bold text-white text-sm group-hover:text-[#00E676] transition-colors leading-snug line-clamp-2">
                    {noticia.titulo}
                  </h4>
                  <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                    {noticia.subtitulo || noticia.conteudo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#00E676]">Por Assessoria</span>
                <span className="font-semibold">{new Date(noticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PUBLICIDADE: ENTRE NOTICIAS */}
      {bannerEntreNoticias && (
        <section className="max-w-7xl mx-auto w-full">
          <a 
            href={bannerEntreNoticias.link_destino} 
            target="_blank" 
            rel="noopener noreferrer" 
            onClick={() => db.registrarClickBanner(bannerEntreNoticias.id)}
            className="block w-full overflow-hidden rounded-[28px] border border-white/5 shadow-md hover:opacity-95 hover:scale-[1.002] transition-premium"
          >
            {isVideoUrl(bannerEntreNoticias.imagem_url) ? (
              <video 
                src={bannerEntreNoticias.imagem_url} 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-auto object-cover max-h-[160px]"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={bannerEntreNoticias.imagem_url} 
                alt="Publicidade" 
                className="w-full h-auto object-cover max-h-[160px]"
              />
            )}
          </a>
        </section>
      )}

      {/* FEED DE JORNAIS PARCEIROS */}
      <section className="max-w-7xl mx-auto w-full bg-[#0F1612]/30 border border-white/5 p-6 md:p-8 rounded-[36px] shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-5">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-5 h-5 text-[#00E676]" />
            <h2 className="font-black text-lg md:text-xl text-white uppercase tracking-wide">Jornais & Blogs Parceiros</h2>
          </div>
          <span className="text-[10px] uppercase font-extrabold text-[#00E676] tracking-widest bg-[#00E676]/10 px-3 py-1 rounded-full border border-[#00E676]/10">
            Giro de Notícias da Região
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articlesParceiros.map((art) => (
            <a 
              key={art.id}
              href={art.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/5 rounded-[28px] overflow-hidden border border-white/5 group hover:border-[#00E676]/20 hover:bg-white/10 cursor-pointer shadow-md hover:shadow-2xl hover:shadow-[#00E676]/10 hover:-translate-y-1 active:scale-98 transition-premium flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-40 overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={art.foto_url} 
                    alt={art.titulo} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 bg-[#0B6B3A] text-white text-[8px] font-extrabold py-0.5 px-2.5 rounded-full uppercase tracking-wider shadow-md flex items-center space-x-1">
                    <span>{art.jornal}</span>
                  </div>
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-1.5">
                  <h4 className="font-bold text-white text-xs group-hover:text-[#00E676] transition-colors leading-snug line-clamp-2">
                    {art.titulo}
                  </h4>
                  <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed">
                    {art.resumo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#00E676] flex items-center space-x-1">
                  <span>Ler no parceiro</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </span>
                <span className="font-semibold">{new Date(art.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* TOP HEADER PUBLICIDADE / AD BLOCK */}
      {bannerTopoCabecalho && (
        <section className="max-w-7xl mx-auto w-full">
          <a 
            href={bannerTopoCabecalho.link_destino} 
            target="_blank" 
            rel="noopener noreferrer" 
            onClick={() => db.registrarClickBanner(bannerTopoCabecalho.id)}
            className="block w-full overflow-hidden rounded-2xl border border-white/5 shadow-md hover:opacity-95 transition-premium"
          >
            {isVideoUrl(bannerTopoCabecalho.imagem_url) ? (
              <video 
                src={bannerTopoCabecalho.imagem_url} 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-auto object-cover max-h-[140px]"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={bannerTopoCabecalho.imagem_url} 
                alt="Publicidade" 
                className="w-full h-auto object-cover max-h-[140px]"
              />
            )}
          </a>
        </section>
      )}

      {/* SPONSOR CAROUSEL (Official partners) */}
      <section className="max-w-7xl mx-auto w-full bg-white/5 border border-white/5 p-6 rounded-[32px] text-center shadow-2xl space-y-4">
        <span className="text-[10px] uppercase font-extrabold text-[#00E676] tracking-widest block">
          Patrocinadores e Parceiros Oficiais
        </span>
        <div className="flex items-center justify-center flex-wrap gap-8 opacity-90">
          {patrocinadores.map(s => (
            <a 
              key={s.id} 
              href={s.site_link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:opacity-100 hover:scale-105 active:scale-95 transition-premium flex flex-col items-center space-y-1.5 group"
            >
              <img 
                src={s.logo_url} 
                alt={s.nome} 
                className="h-10 w-10 md:h-11 md:w-11 rounded-full object-cover filter grayscale hover:grayscale-0 transition-premium border border-white/5 shadow-md"
              />
              <span className="text-[9px] text-neutral-400 group-hover:text-[#00E676] font-bold">{s.nome}</span>
            </a>
          ))}
        </div>
      </section>

      {/* NEWS DETAILS LIGHTBOX MODAL */}
      {selectedNoticia && (
        <div className="fixed inset-0 bg-[#070A08]/70 z-[999] flex items-center justify-center p-4 md:p-10 animate-fade-in overflow-y-auto backdrop-blur-md">
          <div className="w-full max-w-2xl bg-neutral-900 border border-white/5 rounded-[32px] overflow-hidden shadow-2xl shadow-black/80 flex flex-col max-h-[90vh] my-8 relative backdrop-blur-xl transition-premium">
            
            {/* Header image */}
            <div className="relative h-56 md:h-72 overflow-hidden bg-neutral-950 flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={selectedNoticia.imagem_destaque} 
                alt={selectedNoticia.titulo} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedNoticia(null)}
                className="absolute top-4 right-4 text-white bg-black/60 p-2 rounded-full cursor-pointer hover:bg-black/95 transition-colors border border-white/5 active:scale-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span className="text-[#00E676] font-extrabold uppercase tracking-widest bg-[#00E676]/10 px-2.5 py-0.5 rounded-full">{selectedNoticia.categoria}</span>
                <span className="font-semibold">{new Date(selectedNoticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>

              <h3 className="font-black text-lg md:text-xl text-white leading-snug">
                {selectedNoticia.titulo}
              </h3>
              
              {selectedNoticia.subtitulo && (
                <p className="text-xs text-neutral-300 font-semibold italic border-l-3 border-[#00E676] pl-3 bg-white/5 py-1.5 rounded-r">
                  {selectedNoticia.subtitulo}
                </p>
              )}

              <div className="text-xs text-neutral-300 leading-relaxed space-y-3 whitespace-pre-line pt-2 font-medium">
                {selectedNoticia.conteudo}
              </div>

              {selectedNoticia.tags && (
                <div className="flex flex-wrap gap-1.5 pt-4">
                  {selectedNoticia.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-extrabold text-[#00E676] bg-[#00E676]/10 py-1 px-3 rounded-full uppercase tracking-wider">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* News Footer Share bar */}
            <div className="p-4 bg-neutral-950 border-t border-white/5 flex items-center justify-between flex-shrink-0 text-xs">
              <span className="text-neutral-400 font-bold">Gostou da notícia? Compartilhe!</span>
              <div className="flex items-center space-x-2">
                <a 
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(selectedNoticia.titulo + " - Leia mais em Ecológica FM: " + (typeof window !== 'undefined' ? window.location.origin : ''))}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-1.5 bg-[#25D366] text-white hover:scale-105 rounded-full transition-premium flex items-center justify-center cursor-pointer active:scale-90"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
