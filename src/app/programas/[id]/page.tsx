'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  ExternalLink, 
  Share2, 
  MessageCircle, 
  Music, 
  Award, 
  Radio, 
  Sparkles
} from 'lucide-react'
import { db, Programa, GradeProgramacao, Banner } from '@/lib/db'

// Helper to translate weekday numbers to Portuguese names
const DIAS_SEMANA_NOMES = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
]

export default function ProgramaDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [programa, setPrograma] = useState<Programa | null>(null)
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedLink, setCopiedLink] = useState(false)

  useEffect(() => {
    if (!id) return

    const loadData = async () => {
      try {
        const [programasData, gradeData, bannersData] = await Promise.all([
          db.getProgramas(),
          db.getGrade(),
          db.getBanners()
        ])

        const prog = programasData.find(p => p.id === id)
        if (prog) {
          setPrograma(prog)
        }

        // Filter schedules for this program
        const filteredGrade = gradeData.filter(g => g.programa_id === id)
        setGrade(filteredGrade)

        // Set banners
        setBanners(bannersData)
        
        // Register impressions for banners
        bannersData.forEach(b => {
          db.registrarImpressaoBanner(b.id)
        })
      } catch (err) {
        console.error('Erro ao carregar dados do programa:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id])

  // Get dynamic trajectory/history text based on show ID
  const programaTrajetoria = useMemo(() => {
    if (!programa) return ''
    
    const trajetoriasMap: Record<string, string> = {
      p1: `Fundado no início dos anos 2000, o Programa Valdir Gomes consolidou-se como a maior referência em jornalismo comunitário e entretenimento matinal de São João del-Rei. Sob a condução ética e experiente de Valdir Gomes, o programa destaca os principais acontecimentos do Campo das Vertentes, traz entrevistas exclusivas com autoridades e personalidades locais, e resgata grandes clássicos musicais (flashbacks) que marcaram gerações de ouvintes. É o espaço perfeito para começar o dia bem informado e embalado por grandes sucessos do passado.`,
      p2: `Com foco na descontração e análise ácida do esporte, o Tabelinha Infernal é o ponto de encontro diário dos amantes do futebol na região. Bebeto traz notícias do Athletic Club, os bastidores do futebol mineiro (Cruzeiro, Atlético e América) e do cenário nacional, sempre com debates calorosos e pitadas generosas de humor. Com mais de uma década no ar, tornou-se o programa de rádio esportivo mais ouvido no horário do almoço no Campo das Vertentes.`,
      p3: `Esporte Local é o programa dedicado a promover os atletas e as competições amadoras da nossa região. De campeonatos de futebol de várzea a competições de ciclismo e corridas de rua, Miguel acompanha tudo de perto. O programa tem como missão dar voz e visibilidade aos jovens talentos regionais e incentivar a prática esportiva saudável como ferramenta de transformação social e ecológica no dia a dia da comunidade.`,
      p4: `O Show dos Bairros é o grande canal de comunicação direta da Rádio Ecológica FM com as comunidades e famílias. Carlinho apresenta um show recheado de recados afetuosos, ofertas locais de emprego, utilidade pública e uma seleção de músicas românticas perfeita para embalar a noite. A participação direta do ouvinte via WhatsApp e telefone é o coração deste show que há anos leva alegria e companhia para milhares de lares no final de tarde e noite.`,
      p5: `O Conexão Rap traz a vibração das ruas e a força da cultura hip-hop para os sábados da Ecológica FM. Comandado por Carlinho, o programa abre espaço para rappers locais, divulga eventos culturais da região e apresenta as faixas mais influentes do rap nacional e internacional. Além da trilha sonora marcante, o show discute questões sociais relevantes, promovendo a arte urbana e a conscientização dos jovens.`,
      p6: `Uma hora dedicada a reflexões de paz, caridade e fé. O Programa Espírita é apresentado por Valdir Gomes e traz belíssimas leituras comentadas de obras da doutrina espírita, mensagens psicografadas e preces edificantes para harmonizar o lar e tranquilizar a alma no fim de semana. Com grande audiência em toda a região, atrai ouvintes de diversas crenças pela profundidade e carinho de suas reflexões ecumênicas.`
    }

    return trajetoriasMap[programa.id] || `${programa.nome} é uma atração de destaque na Rádio Ecológica FM, trazendo entretenimento de qualidade, informação precisa e música selecionada para encantar e acompanhar nosso público todos os dias.`
  }, [programa])

  const originUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      return window.location.origin
    }
    return ''
  }, [])

  const handleShareWhatsApp = () => {
    if (!programa) return
    const text = `Confira a página do programa "${programa.nome}" na Rádio Ecológica FM! Veja a história, horários e equipe: ${originUrl}/programas/${programa.id}`
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
  }

  const handleCopyLink = () => {
    if (!programa) return
    navigator.clipboard.writeText(`${originUrl}/programas/${programa.id}`)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 3000)
  }

  if (loading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="animate-spin inline-block w-8 h-8 border-4 border-[#00E676] border-t-transparent rounded-full" role="status">
          <span className="sr-only">Carregando...</span>
        </div>
        <p className="text-xs text-neutral-400 italic">Carregando dados do programa...</p>
      </div>
    )
  }

  if (!programa) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-neutral-500">Programa não encontrado.</p>
        <Link 
          href="/equipe" 
          className="inline-block bg-[#00E676] hover:bg-[#33FF8A] text-black font-extrabold py-2.5 px-6 rounded-full text-xs transition-colors"
        >
          Voltar para a Equipe
        </Link>
      </div>
    )
  }

  return (
    <div className="py-8 px-4 md:px-8 max-w-7xl mx-auto space-y-8 relative z-10">
      
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link 
          href="/equipe" 
          className="flex items-center space-x-1.5 text-xs font-bold text-neutral-400 hover:text-[#00E676] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Equipe e Grade</span>
        </Link>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleShareWhatsApp}
            className="flex items-center space-x-1 bg-[#25D366] text-white py-1.5 px-3 rounded-full text-[10px] font-extrabold hover:scale-105 transition-all cursor-pointer shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Compartilhar</span>
          </button>
          <button 
            onClick={handleCopyLink}
            className="bg-white/5 border border-white/5 text-neutral-300 py-1.5 px-3 rounded-full text-[10px] font-extrabold hover:bg-white/10 transition-all cursor-pointer shadow-sm"
          >
            {copiedLink ? 'Link copiado!' : 'Copiar Link'}
          </button>
        </div>
      </div>

      {/* Program Banner Hero Block */}
      <section className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/5 bg-[#0F1612]/60 text-white h-72 md:h-96 flex flex-col justify-end">
        {/* Cover Photo */}
        <div className="absolute inset-0 bg-neutral-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={programa.foto_url} 
            alt={programa.nome} 
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070A08] via-transparent to-transparent"></div>
        </div>

        {/* Hero Metadata (Glassmorphism card) */}
        <div className="relative z-10 p-6 md:p-10 max-w-4xl space-y-3">
          <span className="inline-flex items-center space-x-1 bg-[#00E676] text-black text-[9px] font-extrabold py-1 px-3.5 rounded-full uppercase tracking-wider shadow-md">
            <Radio className="w-2.5 h-2.5 animate-pulse" />
            <span>No Ar pela Ecológica FM</span>
          </span>
          <h1 className="font-black text-3xl md:text-5xl text-white leading-tight drop-shadow-md">
            {programa.nome}
          </h1>
          <p className="text-xs md:text-sm text-neutral-300 font-medium max-w-2xl leading-relaxed drop-shadow-sm">
            {programa.descricao}
          </p>
        </div>
      </section>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details & Trajectory */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section: Program Trajectory */}
          <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3">
              <div className="p-2 bg-[#00E676]/10 rounded-lg text-[#00E676]">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="font-extrabold text-lg text-white">Trajetória e História do Show</h2>
            </div>
            <p className="text-xs md:text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
              {programaTrajetoria}
            </p>
          </div>

          {/* Section: Show Times / Weekly Schedule */}
          <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl space-y-4">
            <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3">
              <div className="p-2 bg-[#00E676]/10 rounded-lg text-[#00E676]">
                <Calendar className="w-5 h-5" />
              </div>
              <h2 className="font-extrabold text-lg text-white">Horários de Transmissão</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {grade.length === 0 ? (
                <p className="text-xs text-neutral-500 italic">Horários não cadastrados na grade semanal.</p>
              ) : (
                grade.map(g => (
                  <div 
                    key={g.id} 
                    className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center font-bold text-xs">
                        {DIAS_SEMANA_NOMES[g.dia_semana]?.slice(0, 3)}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-white block">
                          {DIAS_SEMANA_NOMES[g.dia_semana]}
                        </span>
                        <span className="text-[10px] text-neutral-400">Ao vivo no estúdio</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-[#00E676]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{g.hora_inicio} - {g.hora_fim}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section: The Announcer Profile */}
          {programa.locutor && (
            <div className="bg-white/5 border border-white/5 p-6 md:p-8 rounded-3xl shadow-2xl space-y-5">
              <div className="flex items-center space-x-2.5 border-b border-white/5 pb-3">
                <div className="p-2 bg-[#00E676]/10 rounded-lg text-[#00E676]">
                  <Award className="w-5 h-5" />
                </div>
                <h2 className="font-extrabold text-lg text-white">Apresentado por</h2>
              </div>
              
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                {/* Photo */}
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#00E676] bg-neutral-900 shadow-md flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={programa.locutor.foto_url} 
                    alt={programa.locutor.nome} 
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Bio / Description */}
                <div className="space-y-3 text-center md:text-left flex-1">
                  <div>
                    <h3 className="font-extrabold text-base text-white">{programa.locutor.nome}</h3>
                    <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">Locutor Ecológica FM</span>
                  </div>
                  <p className="text-xs text-neutral-450 leading-relaxed">
                    {programa.locutor.bio}
                  </p>

                  {/* Social Networks */}
                  <div className="flex items-center justify-center md:justify-start space-x-3.5 pt-2">
                    {programa.locutor.link_instagram && (
                      <a href={programa.locutor.link_instagram} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#00E676] transition-colors" title="Instagram">
                        <svg className="w-4.5 h-4.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                        </svg>
                      </a>
                    )}
                    {programa.locutor.link_facebook && (
                      <a href={programa.locutor.link_facebook} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#00E676] transition-colors" title="Facebook">
                        <svg className="w-4.5 h-4.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                        </svg>
                      </a>
                    )}
                    {programa.locutor.link_twitter && (
                      <a href={programa.locutor.link_twitter} target="_blank" rel="noopener noreferrer" className="text-neutral-400 hover:text-[#00E676] transition-colors" title="Twitter/X">
                        <svg className="w-4.5 h-4.5 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Sidebar (Patrocinadores, Quick interactions) */}
        <div className="space-y-6">
          
          {/* Quick interactions */}
          <div className="bg-white/5 border border-white/5 p-6 rounded-3xl shadow-2xl space-y-4">
            <span className="text-[10px] font-extrabold uppercase text-[#00E676] tracking-wider block">Participe Ao Vivo</span>
            <h3 className="font-extrabold text-sm text-white leading-snug">Quer interagir com o {programa.nome}?</h3>
            
            <div className="space-y-3 pt-1">
              <Link 
                href="/chat"
                className="flex items-center justify-between p-3.5 bg-[#00E676]/10 hover:bg-[#00E676] hover:text-black border border-[#00E676]/20 hover:border-transparent rounded-2xl text-[#00E676] font-bold text-xs transition-colors cursor-pointer group"
              >
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Enviar Recado no Chat</span>
                </div>
                <span className="text-[10px] group-hover:translate-x-1 transition-transform">&gt;</span>
              </Link>

              <Link 
                href="/pedir-musica"
                className="flex items-center justify-between p-3.5 bg-white/5 hover:bg-[#00E676] hover:text-black border border-white/5 hover:border-transparent rounded-2xl text-neutral-300 font-bold text-xs transition-colors cursor-pointer group"
              >
                <div className="flex items-center space-x-2">
                  <Music className="w-4 h-4 text-[#00E676]" />
                  <span>Pedir Música Para o Show</span>
                </div>
                <span className="text-[10px] group-hover:translate-x-1 transition-transform">&gt;</span>
              </Link>
            </div>
          </div>

          {/* Sponsors Section / Banner Ads */}
          <div className="bg-white/5 border border-white/5 p-6 rounded-3xl shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-xs text-white uppercase tracking-widest">
                Patrocinadores
              </h3>
              <span className="text-[9px] font-bold text-neutral-400 bg-white/5 border border-white/5 py-0.5 px-2 rounded-md">Publicidade</span>
            </div>

            {/* List Banners or Fallback Ads */}
            <div className="space-y-4">
              {banners.filter(b => b.tipo === 'lateral_noticias' || b.ativo).slice(0, 2).map((banner) => (
                <a 
                  key={banner.id}
                  href={banner.link_destino}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => db.registrarClickBanner(banner.id)}
                  className="block relative rounded-2xl overflow-hidden border border-white/5 hover:border-[#00E676]/20 hover:shadow-lg transition-all group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={banner.imagem_url} 
                    alt={banner.patrocinador?.nome || 'Patrocinador'} 
                    className="w-full h-auto object-cover max-h-48 group-hover:scale-101 transition-transform duration-300"
                  />
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[8px] py-0.5 px-2 rounded flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Visitar</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </div>
                </a>
              ))}

              {/* General Sponsors fallback style if no banners */}
              {banners.length === 0 && (
                <div className="bg-white/5 p-4 rounded-xl text-center text-[10px] text-neutral-500 italic border border-white/5">
                  Espaço disponível para anunciantes. Entre em contato comercial!
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}
