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
      // Update state to render updated view count in real time
      setNoticias(prev => prev.map(n => n.id === noticia.id ? updated : n))
    } catch (err) {
      console.error('Erro ao registrar visualização de notícia:', err)
    }
  }

  // Load Initial Data
  useEffect(() => {
    // Fetch noticias
    db.getNoticias().then(setNoticias)

    // Fetch schedule grade
    db.getGrade().then(setGrade)

    // Fetch banners
    db.getBanners().then(data => {
      setBanners(data)
      // Log impressions for visible banners
      data.forEach(b => {
        db.registrarImpressaoBanner(b.id)
      })
    })

    // Fetch sponsors
    db.getPatrocinadores().then(setPatrocinadores)

    // Fetch partner articles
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
    <div className="space-y-12 py-6 px-4 md:px-8 spotify-gradient">
      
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
          className="flex items-center space-x-4 bg-white/80 backdrop-blur-md p-5.5 rounded-[28px] border border-neutral-200/40 shadow-sm hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110">
            <MessageCircle className="w-6 h-6 fill-current text-[#009E49]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#1C2421]">Mandar Recado</h4>
            <p className="text-[11px] text-neutral-500 mt-0.5 font-medium">Fale no chat ao vivo do estúdio</p>
          </div>
        </Link>

        {/* Action 2: Pedir Música */}
        <Link 
          href="/pedir-musica"
          className="flex items-center space-x-4 bg-white/80 backdrop-blur-md p-5.5 rounded-[28px] border border-neutral-200/40 shadow-sm hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110">
            <Music className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#1C2421]">Pedir Música</h4>
            <p className="text-[11px] text-neutral-500 mt-0.5 font-medium">Envie seu pedido para a programação</p>
          </div>
        </Link>

        {/* Action 3: Coberturas e Eventos */}
        <Link 
          href="/eventos"
          className="flex items-center space-x-4 bg-white/80 backdrop-blur-md p-5.5 rounded-[28px] border border-neutral-200/40 shadow-sm hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110">
            <Camera className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#1C2421]">Eventos & Fotos</h4>
            <p className="text-[11px] text-neutral-500 mt-0.5 font-medium">Confira as fotos das nossas coberturas</p>
          </div>
        </Link>

        {/* Action 4: Contato */}
        <Link 
          href="/contato"
          className="flex items-center space-x-4 bg-white/80 backdrop-blur-md p-5.5 rounded-[28px] border border-neutral-200/40 shadow-sm hover:shadow-xl hover:shadow-black/[0.02] hover:-translate-y-1.5 active:scale-98 transition-premium text-left cursor-pointer group w-full"
        >
          <div className="w-12 h-12 rounded-full bg-[#009E49]/10 text-[#009E49] flex items-center justify-center flex-shrink-0 transition-premium group-hover:scale-110">
            <Phone className="w-6 h-6 text-[#009E49]" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-[#1C2421]">Contato</h4>
            <p className="text-[11px] text-neutral-500 mt-0.5 font-medium">Fale conosco e estúdio comercial</p>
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
            className="block w-full overflow-hidden rounded-[28px] border border-neutral-200/40 shadow-xs hover:opacity-95 hover:scale-[1.002] transition-premium"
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
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-[#009E49]" />
            <h3 className="font-extrabold text-sm md:text-base text-[#1C2421] uppercase tracking-wider">
              Programação
            </h3>
          </div>
          <Link 
            href="/equipe"
            className="text-xs font-black text-[#009E49] hover:underline flex items-center space-x-1"
          >
            <span>VER PROGRAMAÇÃO COMPLETA &gt;</span>
          </Link>
        </div>

        {/* 4 columns of dark cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {programmingGridItems.length === 0 ? (
            <div className="col-span-full bg-white border border-neutral-200 p-8 rounded-2xl text-center text-xs text-neutral-500 italic shadow-sm">
              Nenhuma programação ativa encontrada para hoje.
            </div>
          ) : (
            programmingGridItems.map((prog) => (
              <Link 
                key={prog.id} 
                href={`/programas/${prog.programa_id}`}
                className="dark-glass rounded-[28px] p-5.5 flex flex-col justify-between h-44 relative overflow-hidden group hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/25 active:scale-98 transition-premium cursor-pointer text-left block"
              >
                {/* Accent line on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#009E49] opacity-0 group-hover:opacity-100 transition-premium"></div>
                
                {/* Badge time */}
                <div>
                  <span className="inline-block bg-[#009E49] text-white text-[10px] font-extrabold py-1 px-3.5 rounded-full uppercase tracking-wider">
                    {prog.hora_inicio} às {prog.hora_fim}
                  </span>
                </div>

                {/* Show Details */}
                <div className="space-y-1 pt-4">
                  <h4 className="font-extrabold text-white text-base leading-tight truncate group-hover:text-[#00B855] transition-premium">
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
      <section className="max-w-7xl mx-auto w-full bg-white/70 backdrop-blur-xl border border-white/50 p-6 md:p-8 rounded-[36px] shadow-xl shadow-black/[0.02]">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-5 mb-6">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-5 h-5 text-[#009E49]" />
            <h2 className="font-black text-lg md:text-xl text-[#1C2421] uppercase tracking-wide">Últimas Notícias da Região</h2>
          </div>
          <Link 
            href="/noticias"
            className="text-xs font-black text-[#009E49] hover:underline flex items-center space-x-1"
          >
            <span>VER TODAS AS NOTÍCIAS &gt;</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestNews.map(noticia => (
            <div 
              key={noticia.id}
              onClick={() => handleOpenNoticia(noticia)}
              className="bg-white rounded-[28px] overflow-hidden border border-neutral-200/40 group hover:border-[#009E49]/20 cursor-pointer shadow-sm hover:shadow-xl hover:shadow-black/[0.03] hover:-translate-y-1 active:scale-98 transition-premium flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-44 overflow-hidden bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={noticia.imagem_destaque} 
                    alt={noticia.titulo} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-2">
                  <span className="inline-block text-[9px] font-extrabold uppercase text-[#009E49] tracking-widest bg-[#009E49]/5 px-2.5 py-0.5 rounded-full">
                    {noticia.categoria}
                  </span>
                  <h4 className="font-bold text-[#1C2421] text-sm group-hover:text-[#009E49] transition-colors leading-snug line-clamp-2">
                    {noticia.titulo}
                  </h4>
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {noticia.subtitulo || noticia.conteudo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-3 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#009E49]">Por Assessoria</span>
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
            className="block w-full overflow-hidden rounded-[28px] border border-neutral-200/40 shadow-xs hover:opacity-95 hover:scale-[1.002] transition-premium"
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
      <section className="max-w-7xl mx-auto w-full bg-white/70 backdrop-blur-xl border border-white/50 p-6 md:p-8 rounded-[36px] shadow-xl shadow-black/[0.02] space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-5">
          <div className="flex items-center space-x-2">
            <Newspaper className="w-5 h-5 text-[#009E49]" />
            <h2 className="font-black text-lg md:text-xl text-[#1C2421] uppercase tracking-wide">Jornais & Blogs Parceiros</h2>
          </div>
          <span className="text-[10px] uppercase font-extrabold text-[#009E49] tracking-widest bg-[#009E49]/5 px-3 py-1 rounded-full">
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
              className="bg-[#F4F6F4]/40 rounded-[28px] overflow-hidden border border-neutral-200/30 group hover:border-[#009E49]/20 hover:bg-white cursor-pointer shadow-sm hover:shadow-xl hover:shadow-black/[0.03] hover:-translate-y-1 active:scale-98 transition-premium flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Photo */}
                <div className="relative h-40 overflow-hidden bg-neutral-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={art.foto_url} 
                    alt={art.titulo} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 bg-[#0B6B3A] text-white text-[8px] font-extrabold py-0.5 px-2.5 rounded-full uppercase tracking-wider shadow-sm flex items-center space-x-1">
                    <span>{art.jornal}</span>
                  </div>
                </div>
                {/* Body */}
                <div className="px-4.5 pb-2 pt-1 space-y-1.5">
                  <h4 className="font-bold text-[#1C2421] text-xs group-hover:text-[#009E49] transition-colors leading-snug line-clamp-2">
                    {art.titulo}
                  </h4>
                  <p className="text-[11px] text-neutral-500 line-clamp-2 leading-relaxed">
                    {art.resumo}
                  </p>
                </div>
              </div>
              {/* Footer info */}
              <div className="px-4.5 py-3 mt-3 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="font-bold text-[#009E49] flex items-center space-x-1">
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
            className="block w-full overflow-hidden rounded-2xl border border-neutral-200/50 shadow-sm hover:opacity-95 transition-premium"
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
      <section className="max-w-7xl mx-auto w-full bg-white/70 backdrop-blur-xl border border-white/50 p-6 rounded-[32px] text-center shadow-xl shadow-black/[0.02] space-y-4">
        <span className="text-[10px] uppercase font-extrabold text-[#009E49] tracking-widest block">
          Patrocinadores e Parceiros Oficiais
        </span>
        <div className="flex items-center justify-center flex-wrap gap-8 opacity-90">
          {patrocinadores.map(s => (
            <a 
              key={s.id} 
              href={s.site_link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:opacity-100 hover:scale-105 active:scale-95 transition-premium flex flex-col items-center space-y-1.5"
            >
              <img 
                src={s.logo_url} 
                alt={s.nome} 
                className="h-10 w-10 md:h-11 md:w-11 rounded-full object-cover filter grayscale hover:grayscale-0 transition-premium border border-neutral-200"
              />
              <span className="text-[9px] text-[#1C2421] font-bold">{s.nome}</span>
            </a>
          ))}
        </div>
      </section>

      {/* NEWS DETAILS LIGHTBOX MODAL */}
      {selectedNoticia && (
        <div className="fixed inset-0 bg-black/55 z-[999] flex items-center justify-center p-4 md:p-10 animate-fade-in overflow-y-auto backdrop-blur-md">
          <div className="w-full max-w-2xl bg-white/95 border border-white/80 rounded-[32px] overflow-hidden shadow-2xl shadow-black/40 flex flex-col max-h-[90vh] my-8 relative backdrop-blur-xl transition-premium">
            
            {/* Header image */}
            <div className="relative h-56 md:h-72 overflow-hidden bg-neutral-100 flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={selectedNoticia.imagem_destaque} 
                alt={selectedNoticia.titulo} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedNoticia(null)}
                className="absolute top-4 right-4 text-white bg-black/60 p-2 rounded-full cursor-pointer hover:bg-black/85 transition-colors border border-white/5 active:scale-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span className="text-[#009E49] font-extrabold uppercase tracking-widest bg-[#009E49]/10 px-2.5 py-0.5 rounded-full">{selectedNoticia.categoria}</span>
                <span className="font-semibold">{new Date(selectedNoticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>

              <h3 className="font-black text-lg md:text-xl text-[#1C2421] leading-snug">
                {selectedNoticia.titulo}
              </h3>
              
              {selectedNoticia.subtitulo && (
                <p className="text-xs text-neutral-600 font-semibold italic border-l-3 border-[#009E49] pl-3 bg-neutral-50 py-1.5 rounded-r">
                  {selectedNoticia.subtitulo}
                </p>
              )}

              <div className="text-xs text-[#66706B] leading-relaxed space-y-3 whitespace-pre-line pt-2 font-medium">
                {selectedNoticia.conteudo}
              </div>

              {selectedNoticia.tags && (
                <div className="flex flex-wrap gap-1.5 pt-4">
                  {selectedNoticia.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-extrabold text-[#009E49] bg-[#009E49]/10 py-1 px-3 rounded-full uppercase tracking-wider">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* News Footer Share bar */}
            <div className="p-4 bg-[#F4F6F4]/90 border-t border-neutral-200/50 flex items-center justify-between flex-shrink-0 text-xs">
              <span className="text-neutral-500 font-bold">Gostou da notícia? Compartilhe!</span>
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
