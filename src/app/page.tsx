'use client'

import React, { useState, useEffect } from 'react'
import { 
  Radio, 
  Search, 
  MapPin, 
  Share2, 
  Phone, 
  Mail, 
  Clock, 
  Calendar, 
  ArrowUpRight,
  TrendingUp,
  X,
  Send,
  MessageCircle,
  AlertTriangle
} from 'lucide-react'
import { db, Noticia, GradeProgramacao, Banner, Patrocinador } from '@/lib/db'
import Chat from '@/components/Chat'
import SongRequest from '@/components/SongRequest'
import EventGallery from '@/components/EventGallery'
import Institutional from '@/components/Institutional'

export default function HomePage() {
  // News state
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [filteredNoticias, setFilteredNoticias] = useState<Noticia[]>([])
  const [selectedCategory, setSelectedCategory] = useState('Todas')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedNoticia, setSelectedNoticia] = useState<Noticia | null>(null)

  // Program schedule state
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [programaNoAr, setProgramaNoAr] = useState<GradeProgramacao | null>(null)
  
  // Sponsors & Banners state
  const [banners, setBanners] = useState<Banner[]>([])
  const [patrocinadores, setPatrocinadores] = useState<Patrocinador[]>([])

  // Contact Form State
  const [contactName, setContactName] = useState('')
  const [contactMsg, setContactMsg] = useState('')
  const [contactSuccess, setContactSuccess] = useState(false)

  // Categories list
  const categorias = [
    'Todas', 
    'São João del-Rei', 
    'Região do Campo das Vertentes', 
    'Esportes', 
    'Cultura e Eventos', 
    'Meio Ambiente', 
    'Geral'
  ]

  // Load Initial Data
  useEffect(() => {
    // Fetch noticias
    db.getNoticias().then(data => {
      setNoticias(data)
      setFilteredNoticias(data)
    })

    // Fetch schedule grade
    db.getGrade().then(data => {
      setGrade(data)
      // Check program on air
      const current = db.getProgramaNoArAgora(data)
      setProgramaNoAr(current)
    })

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

    // Schedule checking of program on air every minute
    const interval = setInterval(() => {
      db.getGrade().then(data => {
        const current = db.getProgramaNoArAgora(data)
        setProgramaNoAr(current)
      })
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  // Filter News Handler
  useEffect(() => {
    let result = noticias

    // Filter by Category
    if (selectedCategory !== 'Todas') {
      result = result.filter(n => n.categoria.toLowerCase() === selectedCategory.toLowerCase())
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(n => 
        n.titulo.toLowerCase().includes(q) || 
        (n.subtitulo && n.subtitulo.toLowerCase().includes(q)) ||
        n.conteudo.toLowerCase().includes(q)
      )
    }

    setFilteredNoticias(result)
  }, [selectedCategory, searchQuery, noticias])

  // Get Top Headlines (Featured News)
  const destaquedNews = noticias.find(n => n.is_destaque) || noticias[0]
  const urgentNews = noticias.find(n => n.is_urgente)

  // Get Banner by position
  const getBannerByPosition = (pos: string) => {
    return banners.find(b => b.tipo === pos)
  }

  // Open News details modal
  const openNewsModal = (noticia: Noticia) => {
    setSelectedNoticia(noticia)
  }

  // Contact send simulated
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!contactName || !contactMsg) return
    setContactSuccess(true)
    setContactName('')
    setContactMsg('')
    setTimeout(() => setContactSuccess(false), 4000)
  }

  return (
    <div className="space-y-8 p-4 md:p-8 spotify-gradient select-none">
      
      {/* 🔴 URGENT BANNER */}
      {urgentNews && (
        <div className="bg-red-600 text-white px-5 py-3.5 rounded-xl shadow-lg flex items-center justify-between animate-[pulse_2s_infinite] border border-red-500/20">
          <div className="flex items-center space-x-3 min-w-0">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div className="min-w-0">
              <span className="font-extrabold text-[10px] uppercase tracking-wider bg-black/30 px-2 py-0.5 rounded mr-2">Urgente</span>
              <span className="font-bold text-xs md:text-sm truncate">{urgentNews.titulo}</span>
            </div>
          </div>
          <button 
            onClick={() => openNewsModal(urgentNews)}
            className="flex-shrink-0 bg-white text-red-600 hover:bg-neutral-100 text-xs font-bold py-1 px-3.5 rounded-full transition-colors cursor-pointer ml-3 flex items-center space-x-1"
          >
            <span>Ler</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TOP SECTION: BANNER + NO AR AGORA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ad top banner / Featured Header */}
        <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
          {getBannerByPosition('topo_cabecalho') ? (
            <a 
              href={getBannerByPosition('topo_cabecalho')?.link_destino} 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={() => db.registrarClickBanner(getBannerByPosition('topo_cabecalho')!.id)}
              className="block w-full overflow-hidden rounded-xl border border-white/5 shadow-md hover:opacity-95 transition-all"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={getBannerByPosition('topo_cabecalho')?.imagem_url} 
                alt="Publicidade" 
                className="w-full h-auto object-cover max-h-[140px] md:max-h-[180px]"
              />
            </a>
          ) : (
            <div className="bg-[#1E1E1E] border border-white/5 p-6 rounded-xl flex items-center justify-center h-full text-xs text-[#B3B3B3]">
              Anuncie aqui no portal da Rádio Ecológica FM
            </div>
          )}

          {/* Featured Headline */}
          {destaquedNews && (
            <div 
              onClick={() => openNewsModal(destaquedNews)}
              className="bg-[#1E1E1E] border border-white/5 rounded-xl overflow-hidden shadow-md group hover:border-[#1DB954]/30 cursor-pointer transition-all flex flex-col md:flex-row"
            >
              <div className="relative h-48 md:h-auto md:w-2/5 overflow-hidden bg-neutral-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={destaquedNews.imagem_destaque} 
                  alt={destaquedNews.titulo} 
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase text-[#1DB954] tracking-wider">Destaque Regional</span>
                  <h3 className="font-extrabold text-base md:text-lg text-white group-hover:text-[#1DB954] transition-colors leading-tight">
                    {destaquedNews.titulo}
                  </h3>
                  <p className="text-xs text-[#B3B3B3] line-clamp-3 leading-relaxed">
                    {destaquedNews.subtitulo || destaquedNews.conteudo}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#B3B3B3] pt-3 border-t border-white/5">
                  <span className="font-semibold">{destaquedNews.categoria}</span>
                  <span>{new Date(destaquedNews.publicado_em).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* 🔴 NO AR AGORA (LIVE SHOW) CARD */}
        <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl flex flex-col justify-between shadow-xl glass relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#1DB954]/5 rounded-full blur-2xl"></div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Radio className="w-5 h-5 text-[#1DB954] animate-pulse" />
                <h3 className="font-bold text-sm text-white tracking-wider">No Ar Agora</h3>
              </div>
              <span className="bg-[#1DB954] text-black text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                Ao Vivo
              </span>
            </div>

            {programaNoAr ? (
              <div className="space-y-4 pt-2">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#1DB954] shadow-md bg-neutral-900 flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={programaNoAr.programa?.foto_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200'} 
                      alt={programaNoAr.programa?.nome}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-white leading-tight">{programaNoAr.programa?.nome}</h4>
                    <p className="text-xs text-[#B3B3B3] mt-0.5">com {programaNoAr.programa?.locutor?.nome}</p>
                    <div className="flex items-center space-x-1 text-[10px] text-[#1DB954] font-bold mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{programaNoAr.hora_inicio} às {programaNoAr.hora_fim}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#B3B3B3] leading-relaxed italic bg-[#121212]/30 p-3 rounded-lg border border-white/5">
                  "{programaNoAr.programa?.descricao}"
                </p>
              </div>
            ) : (
              <div className="space-y-3 pt-4 text-center py-6">
                <div className="w-12 h-12 rounded-full bg-[#282828] flex items-center justify-center mx-auto text-lg">🎧</div>
                <h4 className="font-bold text-white text-sm">Programação Musical Automática</h4>
                <p className="text-xs text-[#B3B3B3]">
                  As melhores músicas flashback nacionais e internacionais 24 horas no ar.
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/5 mt-4">
            <a 
              href="#programacao" 
              className="text-xs font-bold text-[#1DB954] hover:underline flex items-center justify-between"
            >
              <span>Ver programação completa</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

        </div>

      </div>

      {/* PORTAL DE NOTÍCIAS SECTION */}
      <div id="noticias" className="bg-[#1E1E1E]/40 border border-white/5 p-6 rounded-2xl shadow-xl glass scroll-mt-6">
        
        {/* Filters and search header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5 mb-6">
          <div>
            <h2 className="font-extrabold text-xl text-white">Notícias do Campo das Vertentes</h2>
            <p className="text-xs text-[#B3B3B3]">Fique informado sobre São João del-Rei, esportes, cultura e política regional.</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <input 
              type="text"
              placeholder="Buscar notícias..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#121212] border border-white/10 rounded-full py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-[#1DB954] text-white"
            />
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Category tags */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-4 scrollbar-none select-none">
          {categorias.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === cat 
                  ? 'bg-[#1DB954] text-black' 
                  : 'bg-[#121212] text-[#B3B3B3] hover:bg-[#1E1E1E] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* News Grid */}
        {filteredNoticias.length === 0 ? (
          <div className="text-center py-10 text-[#B3B3B3] text-xs">
            Nenhuma notícia encontrada nesta categoria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
            {filteredNoticias.map(noticia => (
              <div 
                key={noticia.id}
                onClick={() => openNewsModal(noticia)}
                className="bg-[#121212] rounded-xl overflow-hidden border border-white/5 group hover:border-[#1DB954]/30 cursor-pointer transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Photo */}
                  <div className="relative h-44 overflow-hidden bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={noticia.imagem_destaque} 
                      alt={noticia.titulo} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  {/* Body */}
                  <div className="px-4 pb-2 pt-1 space-y-2">
                    <span className="text-[10px] font-extrabold uppercase text-[#1DB954] tracking-wider">
                      {noticia.categoria}
                    </span>
                    <h4 className="font-bold text-white text-sm group-hover:text-[#1DB954] transition-colors leading-snug line-clamp-2">
                      {noticia.titulo}
                    </h4>
                    <p className="text-xs text-[#B3B3B3] line-clamp-2 leading-relaxed">
                      {noticia.subtitulo || noticia.conteudo}
                    </p>
                  </div>
                </div>
                {/* Footer info */}
                <div className="px-4 py-3 mt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-[#B3B3B3]">
                  <span>Por Assessoria</span>
                  <span>{new Date(noticia.publicado_em).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* MID AD BANNER */}
      {getBannerByPosition('entre_player_noticias') ? (
        <a 
          href={getBannerByPosition('entre_player_noticias')?.link_destino} 
          target="_blank" 
          rel="noopener noreferrer" 
          onClick={() => db.registrarClickBanner(getBannerByPosition('entre_player_noticias')!.id)}
          className="block w-full overflow-hidden rounded-xl border border-white/5 shadow-md hover:opacity-95 transition-all"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={getBannerByPosition('entre_player_noticias')?.imagem_url} 
            alt="Publicidade" 
            className="w-full h-auto object-cover max-h-[140px] md:max-h-[180px]"
          />
        </a>
      ) : null}

      {/* CHAT + SONG REQUESTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Chat />
        <SongRequest />
      </div>

      {/* EVENT COVERAGES */}
      <EventGallery />

      {/* INSTITUTIONAL & ABOUT US */}
      <Institutional />

      {/* WEEKLY GRADE DETAILS */}
      <div id="programacao" className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-xl glass scroll-mt-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-[#1DB954]/10 rounded-lg">
            <Calendar className="w-6 h-6 text-[#1DB954]" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-white">Grade Horária Semanal</h3>
            <p className="text-xs text-[#B3B3B3]">Confira os horários e locutores de toda a nossa programação.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((diaNome, idx) => {
            const diaNum = idx + 1 // 1 (Seg) a 6 (Sab)
            const diaProgramas = grade.filter(g => g.dia_semana === diaNum).sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))

            return (
              <div key={diaNome} className="bg-[#121212] p-4 rounded-xl border border-white/5 space-y-3 flex flex-col">
                <h4 className="font-extrabold text-[#1DB954] text-xs uppercase tracking-widest text-center border-b border-white/5 pb-2">
                  {diaNome}
                </h4>
                <div className="space-y-2.5 flex-1">
                  {diaProgramas.length === 0 ? (
                    <div className="text-[10px] text-[#B3B3B3] text-center py-6 italic">
                      Músicas automáticas
                    </div>
                  ) : (
                    diaProgramas.map(g => (
                      <div key={g.id} className="p-2 bg-[#1E1E1E]/40 border border-white/5 rounded-lg space-y-1">
                        <div className="text-[9px] font-bold text-[#1DB954] flex items-center space-x-1">
                          <Clock className="w-2.5 h-2.5" />
                          <span>{g.hora_inicio} - {g.hora_fim}</span>
                        </div>
                        <h5 className="font-bold text-white text-[11px] truncate leading-tight">
                          {g.programa?.nome}
                        </h5>
                        <p className="text-[9px] text-[#B3B3B3] truncate">
                          {g.programa?.locutor?.nome}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* CONTACT & LOCATION */}
      <div id="contato" className="bg-[#1E1E1E] border border-white/5 p-6 rounded-2xl shadow-xl glass scroll-mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Contact info */}
        <div className="space-y-6">
          <div>
            <h3 className="font-extrabold text-lg text-white">Contato e Localização</h3>
            <p className="text-xs text-[#B3B3B3]">Fale com a Rádio Ecológica FM. Estamos prontos para te ouvir.</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-sm text-[#B3B3B3]">
              <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block">Estúdio Físico</span>
                <span className="text-xs">Rua Ministro Gabriel Passos, Centro - São João del-Rei, MG</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-sm text-[#B3B3B3]">
              <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block">WhatsApp Comercial</span>
                <span className="text-xs">(32) 99999-9999</span>
              </div>
            </div>

            <div className="flex items-center space-x-3 text-sm text-[#B3B3B3]">
              <div className="w-8 h-8 rounded-full bg-[#1DB954]/10 text-[#1DB954] flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white block">E-mail de Contato</span>
                <span className="text-xs">contato@ecologicafm.com.br</span>
              </div>
            </div>
          </div>

          {/* Social icons */}
          <div className="pt-4 space-y-2">
            <span className="text-[10px] uppercase font-bold text-[#B3B3B3] block">Siga-nos nas redes</span>
            <div className="flex items-center space-x-3">
              <a href="#" className="w-9 h-9 rounded-full bg-[#282828] hover:bg-[#1DB954] hover:text-black text-white flex items-center justify-center transition-colors">
                <MessageCircle className="w-5 h-5" />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-[#282828] hover:bg-[#1DB954] hover:text-black text-white flex items-center justify-center transition-colors">
                <TrendingUp className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-[#121212] p-5 rounded-xl border border-white/5">
          {contactSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 p-6 animate-fade-in">
              <span className="text-3xl">✉️</span>
              <h4 className="font-bold text-white text-sm">Mensagem enviada com sucesso!</h4>
              <p className="text-xs text-[#B3B3B3]">A equipe comercial da Ecológica FM retornará em breve.</p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <h4 className="font-bold text-white text-sm mb-1">Mande um recado ou proposta comercial</h4>
              <div>
                <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Seu Nome / Empresa</label>
                <input 
                  type="text"
                  placeholder="Ex: Farmácia Aliança"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-[#1E1E1E] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                />
              </div>
              <div>
                <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Mensagem</label>
                <textarea 
                  rows={4}
                  placeholder="Gostaria de saber preços para veicular banners de publicidade no portal..."
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  className="w-full bg-[#1E1E1E] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white resize-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-[#282828] hover:bg-[#1DB954] hover:text-black text-white font-bold py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar Mensagem</span>
              </button>
            </form>
          )}
        </div>

      </div>

      {/* SPONSOR CAROUSEL */}
      <div className="bg-[#1E1E1E]/20 border border-white/5 p-6 rounded-2xl text-center glass space-y-4">
        <span className="text-[10px] uppercase font-bold text-[#B3B3B3] tracking-widest block">
          Patrocinadores e Parceiros Oficiais
        </span>
        <div className="flex items-center justify-center flex-wrap gap-8 opacity-75">
          {patrocinadores.map(s => (
            <a 
              key={s.id} 
              href={s.site_link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:opacity-100 transition-opacity flex flex-col items-center space-y-1.5"
            >
              <img 
                src={s.logo_url} 
                alt={s.nome} 
                className="h-10 w-10 md:h-12 md:w-12 rounded-full object-cover filter grayscale hover:grayscale-0 transition-all border border-white/10"
              />
              <span className="text-[9px] text-[#B3B3B3] font-bold">{s.nome}</span>
            </a>
          ))}
        </div>
      </div>

      {/* NEWS DETAILS LIGHTBOX MODAL */}
      {selectedNoticia && (
        <div className="fixed inset-0 bg-black/85 z-[999] flex items-center justify-center p-4 md:p-10 animate-fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] my-8 relative">
            
            {/* Header image */}
            <div className="relative h-56 md:h-72 overflow-hidden bg-neutral-900 flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={selectedNoticia.imagem_destaque} 
                alt={selectedNoticia.titulo} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedNoticia(null)}
                className="absolute top-4 right-4 text-white bg-black/55 p-2 rounded-full cursor-pointer hover:bg-black/75 transition-colors border border-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-[#B3B3B3]">
                <span className="text-[#1DB954] font-extrabold uppercase tracking-wider">{selectedNoticia.categoria}</span>
                <span>{new Date(selectedNoticia.publicado_em).toLocaleDateString('pt-BR')}</span>
              </div>

              <h3 className="font-extrabold text-lg md:text-xl text-white leading-snug">
                {selectedNoticia.titulo}
              </h3>
              
              {selectedNoticia.subtitulo && (
                <p className="text-xs text-[#B3B3B3] font-semibold italic border-l-2 border-[#1DB954] pl-3">
                  {selectedNoticia.subtitulo}
                </p>
              )}

              <div className="text-xs text-[#B3B3B3] leading-relaxed space-y-3 whitespace-pre-line pt-2">
                {selectedNoticia.conteudo}
              </div>

              {selectedNoticia.tags && (
                <div className="flex flex-wrap gap-1.5 pt-4">
                  {selectedNoticia.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-bold text-white bg-[#282828] py-1 px-2.5 rounded-full uppercase">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* News Footer Share bar */}
            <div className="p-4 bg-[#121212] border-t border-white/5 flex items-center justify-between flex-shrink-0 text-xs">
              <span className="text-[#B3B3B3] font-semibold">Gostou da notícia? Compartilhe!</span>
              <div className="flex items-center space-x-2">
                <a 
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(selectedNoticia.titulo + " - Leia mais em Ecológica FM: " + window.location.origin)}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-1.5 bg-[#25D366] text-white hover:scale-105 rounded-full transition-all flex items-center justify-center cursor-pointer"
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
