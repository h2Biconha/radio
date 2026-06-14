'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { 
  TrendingUp, 
  MessageSquare, 
  Heart, 
  Newspaper, 
  Calendar, 
  Settings, 
  FileText, 
  X, 
  Plus, 
  Trash2, 
  Check, 
  VolumeX, 
  Eye, 
  Download, 
  LogOut, 
  Radio, 
  BarChart, 
  Users, 
  UserCheck, 
  Megaphone,
  Smartphone
} from 'lucide-react'
import { db, Noticia, GradeProgramacao, Banner, Patrocinador, PedidoMusica, MensagemChat, Locutor } from '@/lib/db'

export default function AdminDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'pedidos' | 'banners' | 'noticias' | 'grade'>('dashboard')
  
  // States
  const [messages, setMessages] = useState<MensagemChat[]>([])
  const [pedidos, setPedidos] = useState<PedidoMusica[]>([])
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [patrocinadores, setPatrocinadores] = useState<Patrocinador[]>([])
  const [grade, setGrade] = useState<GradeProgramacao[]>([])
  const [locutores, setLocutores] = useState<Locutor[]>([])

  // CMS Form States (Notícias)
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('Geral')
  const [newContent, setNewContent] = useState('')
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=500')
  
  // Config state
  const [streamingPrincipal, setStreamingPrincipal] = useState('https://server06.srvsh.com.br:7440/')
  const [streamingReserva, setStreamingReserva] = useState('https://server06.srvsh.com.br:7440/;')
  const [whatsappNum, setWhatsappNum] = useState('5532999999999')
  const [configSuccess, setConfigSuccess] = useState(false)

  // Auth Guard
  useEffect(() => {
    const token = localStorage.getItem('ecologica_admin_token')
    if (!token) {
      router.push('/admin')
    }
  }, [router])

  // Load Data
  const loadData = () => {
    db.getChatMessages().then(setMessages)
    db.getPedidos().then(setPedidos)
    db.getNoticias().then(setNoticias)
    db.getBanners().then(setBanners)
    db.getPatrocinadores().then(setPatrocinadores)
    db.getGrade().then(setGrade)
    db.getLocutores().then(setLocutores)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('ecologica_admin_token')
    router.push('/admin')
  }

  // Chat Actions
  const handleExcluirMensagem = async (id: string) => {
    // In actual Supabase we set active = false, locally we filter out
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  const handleDestacarMensagem = (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, destacado: !m.destacado } : m))
  }

  const handleBanirIP = (id: string) => {
    // Simulated IP ban
    alert(`Ouvinte silenciado e IP banido com sucesso.`)
    setMessages(prev => prev.filter(m => m.id !== id))
  }

  // Pedidos Actions
  const handleLerPedido = (id: string) => {
    setPedidos(prev => prev.map(p => p.id === id ? { ...p, lido: true } : p))
  }

  // Notícias Actions
  const handleCriarNoticia = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newContent) return

    const nova: Noticia = {
      id: Math.random().toString(),
      titulo: newTitle,
      conteudo: newContent,
      categoria: newCategory,
      imagem_destaque: newImage,
      is_destaque: false,
      is_urgente: false,
      visualizacoes: 0,
      slug: newTitle.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
      publicado_em: new Date().toISOString()
    }

    setNoticias(prev => [nova, ...prev])
    setNewTitle('')
    setNewContent('')
    alert('Notícia publicada com sucesso!')
  }

  const handleExcluirNoticia = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta notícia?')) {
      setNoticias(prev => prev.filter(n => n.id !== id))
    }
  }

  // Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    setConfigSuccess(true)
    setTimeout(() => setConfigSuccess(false), 3000)
  }

  // PDF Report Trigger
  const handleExportPDF = () => {
    // Print window triggers styling for print media. We built a beautiful printable report below
    window.print()
  }

  return (
    <div className="min-h-screen flex bg-[#121212] text-white select-none">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#070707] p-6 flex flex-col justify-between border-r border-white/5 print:hidden">
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <span className="w-9 h-9 rounded-full bg-[#1DB954] flex items-center justify-center text-sm">⚙️</span>
            <div>
              <span className="font-extrabold text-sm tracking-wider block">PAINEL ECOLÓGICA</span>
              <span className="text-[10px] text-gray-500 font-bold block uppercase">Estúdio & Mídia</span>
            </div>
          </div>

          <nav className="space-y-1.5 pt-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <BarChart className="w-4 h-4" />
              <span>Visão Geral & Métricas</span>
            </button>

            <button 
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'chat' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Moderar Chat ao Vivo</span>
            </button>

            <button 
              onClick={() => setActiveTab('pedidos')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'pedidos' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Pedidos de Música</span>
            </button>

            <button 
              onClick={() => setActiveTab('banners')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'banners' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <Megaphone className="w-4 h-4" />
              <span>Patrocinadores & Banners</span>
            </button>

            <button 
              onClick={() => setActiveTab('noticias')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'noticias' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <Newspaper className="w-4 h-4" />
              <span>CMS de Notícias</span>
            </button>

            <button 
              onClick={() => setActiveTab('grade')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'grade' ? 'bg-[#1E1E1E] text-[#1DB954]' : 'text-[#B3B3B3] hover:text-white hover:bg-[#151515]'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Grade de Programação</span>
            </button>
          </nav>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center space-x-2 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white font-bold py-2.5 rounded-lg text-xs tracking-wider uppercase transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair do Painel</span>
        </button>
      </aside>

      {/* MAIN CONTENT DISPLAY */}
      <main className="flex-1 p-6 md:p-8 bg-gradient-to-b from-[#181818] to-[#121212] overflow-y-auto">
        
        {/* TAB 1: VISÃO GERAL & METRICAS (SaaS Dashboard) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 print:hidden">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">Sua Rádio em Números</h2>
                <p className="text-xs text-[#B3B3B3]">Métricas de tráfego, audiência de streaming e anúncios.</p>
              </div>
              <span className="text-xs text-[#1DB954] font-bold">Atualizado em Tempo Real</span>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Notícias Publicadas</span>
                <div className="text-2xl font-black text-white">{noticias.length}</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">↑ 3 esta semana</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Ouvintes no Chat</span>
                <div className="text-2xl font-black text-white">42</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">Ativos nos últimos 15 min</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Visualizações de Anúncios</span>
                <div className="text-2xl font-black text-white">12.450</div>
                <div className="text-[9px] text-gray-500 font-semibold">Consolidado mensal</div>
              </div>

              <div className="bg-[#1E1E1E] p-4 rounded-xl border border-white/5 space-y-1 shadow-md">
                <span className="text-[10px] uppercase font-bold text-[#B3B3B3]">Cliques em Banners</span>
                <div className="text-2xl font-black text-[#1DB954]">874</div>
                <div className="text-[9px] text-[#1DB954] font-semibold">CTR Médio: 7.02%</div>
              </div>
            </div>

            {/* SVG custom light chart */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
              <h3 className="font-bold text-sm text-white">Evolução de Ouvintes Conectados (Semana)</h3>
              
              {/* Custom SVG Line Chart */}
              <div className="relative w-full h-48 bg-[#121212]/30 rounded-lg p-2 border border-white/5 flex items-end justify-between">
                {/* Y Axis Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between p-4 opacity-5 pointer-events-none">
                  <div className="border-t border-white w-full"></div>
                  <div className="border-t border-white w-full"></div>
                  <div className="border-t border-white w-full"></div>
                </div>

                {/* SVG Curve Line */}
                <svg className="absolute inset-0 w-full h-full p-6 overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path 
                    d="M 0 80 Q 20 60 40 45 T 80 30 T 100 20" 
                    fill="none" 
                    stroke="#1DB954" 
                    strokeWidth="3"
                    className="animate-[draw_2s_ease-out]"
                  />
                  <path 
                    d="M 0 80 Q 20 60 40 45 T 80 30 T 100 20 L 100 100 L 0 100 Z" 
                    fill="url(#green-gradient)"
                    opacity="0.05"
                  />
                  <defs>
                    <linearGradient id="green-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#1DB954" />
                      <stop offset="100%" stopColor="#121212" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Bar Labels (Days of week) */}
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day, idx) => (
                  <div key={day} className="flex-1 flex flex-col items-center space-y-1 z-10">
                    <span className="text-[9px] text-[#B3B3B3]">{[45, 50, 68, 72, 85, 96, 75][idx]} ouvintes</span>
                    <span className="text-[10px] font-bold text-white">{day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Ranking Interno De Desempenho */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Notícias mais lidas */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <h3 className="font-bold text-sm text-white">Notícias mais populares (Top Acessos)</h3>
                <div className="space-y-3">
                  {noticias.slice(0, 3).map((n, idx) => (
                    <div key={n.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#121212]/30 border border-white/5">
                      <div className="min-w-0 flex-1 pr-4">
                        <span className="font-bold text-[#1DB954] mr-2">#{idx + 1}</span>
                        <span className="text-white truncate font-medium">{n.titulo}</span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-500 whitespace-nowrap bg-[#282828] py-0.5 px-2 rounded">
                        {n.visualizacoes} acessos
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Banners performance */}
              <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md space-y-4">
                <h3 className="font-bold text-sm text-white">Melhores Banners (CTR e Cliques)</h3>
                <div className="space-y-3">
                  {banners.map((b, idx) => (
                    <div key={b.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#121212]/30 border border-white/5">
                      <div className="min-w-0 flex-1 pr-4">
                        <span className="font-bold text-[#1DB954] mr-2">#{idx + 1}</span>
                        <span className="text-white font-medium">{b.patrocinador?.nome}</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#1DB954] whitespace-nowrap bg-[#1DB954]/10 py-0.5 px-2 rounded">
                        CTR 7.2% ({idx === 0 ? 450 : 424} cliques)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Quick configurations form */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md">
              <h3 className="font-bold text-sm text-white mb-4">Configurações Rápidas de Transmissão</h3>
              {configSuccess && (
                <div className="mb-4 bg-[#1DB954]/10 border border-[#1DB954]/20 text-[#1DB954] text-xs py-2 px-3 rounded-lg flex items-center space-x-1">
                  <Check className="w-4 h-4" />
                  <span>Configurações salvas e aplicadas em tempo real!</span>
                </div>
              )}
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Streaming Principal</label>
                    <input 
                      type="text" 
                      value={streamingPrincipal} 
                      onChange={(e) => setStreamingPrincipal(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Streaming de Contingência (Reserva)</label>
                    <input 
                      type="text" 
                      value={streamingReserva} 
                      onChange={(e) => setStreamingReserva(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">WhatsApp da Rádio (Número)</label>
                  <input 
                    type="text" 
                    value={whatsappNum} 
                    onChange={(e) => setWhatsappNum(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2 px-4 rounded-full transition-colors cursor-pointer"
                >
                  Salvar Alterações
                </button>
              </form>
            </div>

          </div>
        )}

        {/* TAB 2: MODERAR CHAT AO VIVO */}
        {activeTab === 'chat' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Estúdio de Moderação do Chat</h2>
              <p className="text-xs text-[#B3B3B3]">Gerencie recados dos ouvintes, exclua spams ou bloqueie abusos.</p>
            </div>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Mensagem do Ouvinte</span>
                <span>Ações Rápidas</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#B3B3B3]">Nenhuma mensagem ativa no chat.</div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className="p-4 flex items-start justify-between gap-4 hover:bg-[#1C1C1C]">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-white">{msg.apelido}</span>
                          <span className="text-[9px] text-[#B3B3B3] bg-[#282828] py-0.5 px-2 rounded-full">{msg.cidade}</span>
                        </div>
                        <p className="text-xs text-[#B3B3B3] leading-relaxed break-all">"{msg.mensagem}"</p>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {/* Destacar */}
                        <button 
                          onClick={() => handleDestacarMensagem(msg.id)}
                          className={`p-1.5 rounded cursor-pointer ${
                            msg.destacado ? 'bg-[#1DB954] text-black' : 'bg-[#282828] text-[#B3B3B3] hover:text-white'
                          }`}
                          title={msg.destacado ? 'Remover destaque' : 'Destacar mensagem para o locutor'}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        {/* Excluir */}
                        <button 
                          onClick={() => handleExcluirMensagem(msg.id)}
                          className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                          title="Excluir mensagem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        {/* Silenciar/Banir IP */}
                        <button 
                          onClick={() => handleBanirIP(msg.id)}
                          className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                          title="Banir IP do ouvinte"
                        >
                          <VolumeX className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PEDIDOS DE MÚSICA (DEDICATÓRIAS) */}
        {activeTab === 'pedidos' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Pedidos e Dedicatórias do Estúdio</h2>
              <p className="text-xs text-[#B3B3B3]">Músicas solicitadas pelos ouvintes direto na home.</p>
            </div>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Pedido & Ouvinte</span>
                <span>Dedicatória / Mensagem</span>
                <span>Status / Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto">
                {pedidos.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#B3B3B3]">Nenhum pedido musical registrado.</div>
                ) : (
                  pedidos.map(p => (
                    <div key={p.id} className={`p-4 grid grid-cols-1 md:grid-cols-3 gap-4 hover:bg-[#1C1C1C] ${p.lido ? 'opacity-50' : ''}`}>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-bold text-xs text-white">{p.nome_ouvinte}</span>
                          <span className="text-[9px] text-[#B3B3B3]">{p.cidade}</span>
                        </div>
                        <p className="text-xs text-[#1DB954] font-bold">🎵 {p.musica} - {p.artista}</p>
                      </div>

                      <p className="text-xs text-[#B3B3B3] leading-relaxed italic">
                        "{p.dedicatoria || 'Sem mensagem adicional'}"
                      </p>

                      <div className="flex items-center md:justify-end">
                        {!p.lido ? (
                          <button 
                            onClick={() => handleLerPedido(p.id)}
                            className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-[10px] font-bold py-1.5 px-3 rounded-full flex items-center space-x-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Marcar como Atendido</span>
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-500 border border-gray-700 py-1 px-3 rounded-full">
                            Atendido / Lido
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GERENCIAR BANNERS (Sponsor Reports + Print/PDF) */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between print:hidden">
              <div>
                <h2 className="text-xl font-extrabold text-white">Relatório de Patrocinadores & Publicidade</h2>
                <p className="text-xs text-[#B3B3B3]">Desempenho de cliques, impressões e relatórios comerciais.</p>
              </div>
              <button 
                onClick={handleExportPDF}
                className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-5 rounded-full flex items-center space-x-2 transition-all cursor-pointer shadow-lg shadow-[#1db954]/10"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Relatório PDF</span>
              </button>
            </div>

            {/* PRINT ONLY VIEW - BEAUTIFULLY STYLED FOR PDF EXPORT */}
            <div className="hidden print:block text-black p-8 bg-white border border-gray-300 rounded space-y-6">
              <div className="flex justify-between items-center border-b-2 border-gray-400 pb-4">
                <div>
                  <h1 className="text-2xl font-bold uppercase tracking-wider text-green-700">RÁDIO ECOLÓGICA 98,7 FM</h1>
                  <p className="text-sm text-gray-500">Relatório Comercial de Veiculação de Anúncios</p>
                </div>
                <div className="text-right">
                  <span className="text-xs block">Data do Relatório: {new Date().toLocaleDateString('pt-BR')}</span>
                  <span className="text-xs block">São João del-Rei, MG</span>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-lg font-bold text-gray-800">Desempenho Geral de Campanhas Ativas</h2>
                <table className="w-full border-collapse border border-gray-300 text-sm">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 p-2 text-left">Patrocinador</th>
                      <th className="border border-gray-300 p-2 text-left">Posição Banner</th>
                      <th className="border border-gray-300 p-2 text-center">Visualizações</th>
                      <th className="border border-gray-300 p-2 text-center">Cliques</th>
                      <th className="border border-gray-300 p-2 text-center">CTR (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map(b => (
                      <tr key={b.id}>
                        <td className="border border-gray-300 p-2 font-bold">{b.patrocinador?.nome}</td>
                        <td className="border border-gray-300 p-2 capitalize">{b.tipo.replace(/_/g, ' ')}</td>
                        <td className="border border-gray-300 p-2 text-center">6,225</td>
                        <td className="border border-gray-300 p-2 text-center">437</td>
                        <td className="border border-gray-300 p-2 text-center font-bold text-green-700">7.02%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-20 text-center text-xs text-gray-400 border-t border-gray-200">
                Documento de controle interno da Rádio Ecológica FM 98,7.
              </div>
            </div>

            {/* List of active sponsors */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md print:hidden">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Anunciante / Patrocinador</span>
                <span>Banner de Campanha</span>
                <span>Cliques</span>
                <span>Visualizações</span>
                <span>CTR</span>
              </div>

              <div className="divide-y divide-white/5">
                {banners.map(b => (
                  <div key={b.id} className="p-4 grid grid-cols-5 gap-4 items-center hover:bg-[#1C1C1C] text-xs">
                    <div className="flex items-center space-x-2 col-span-1">
                      <img 
                        src={b.patrocinador?.logo_url} 
                        alt={b.patrocinador?.nome} 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="font-bold text-white">{b.patrocinador?.nome}</span>
                    </div>

                    <div className="col-span-1 capitalize text-[#B3B3B3] truncate">
                      {b.tipo.replace(/_/g, ' ')}
                    </div>

                    <div className="col-span-1 text-white font-bold">
                      {b.id === 'b1' ? 450 : 424}
                    </div>

                    <div className="col-span-1 text-white">
                      6,225
                    </div>

                    <div className="col-span-1 text-[#1DB954] font-bold">
                      7.02%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CMS GERENCIAR NOTÍCIAS */}
        {activeTab === 'noticias' && (
          <div className="space-y-6 print:hidden">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">Gerenciador de Notícias (CMS)</h2>
                <p className="text-xs text-[#B3B3B3]">Publique, edite ou exclua matérias do portal.</p>
              </div>
            </div>

            {/* Criar Noticia Form */}
            <div className="bg-[#1E1E1E] border border-white/5 p-5 rounded-2xl shadow-md">
              <h3 className="font-bold text-sm text-white mb-4">Criar e Publicar Nova Matéria</h3>
              <form onSubmit={handleCriarNoticia} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Título da Matéria</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Novo asfalto ecológico em São João del-Rei..."
                      value={newTitle} 
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Categoria</label>
                    <select 
                      value={newCategory} 
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] text-white"
                    >
                      <option value="São João del-Rei">São João del-Rei</option>
                      <option value="Região do Campo das Vertentes">Campo das Vertentes</option>
                      <option value="Política">Política</option>
                      <option value="Esportes">Esportes</option>
                      <option value="Meio Ambiente">Meio Ambiente</option>
                      <option value="Geral">Geral</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">Conteúdo da Notícia</label>
                    <textarea 
                      rows={5}
                      required
                      placeholder="Escreva a matéria completa aqui..."
                      value={newContent} 
                      onChange={(e) => setNewContent(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954] resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-[#B3B3B3] mb-1">URL Imagem Destaque</label>
                    <input 
                      type="text" 
                      value={newImage} 
                      onChange={(e) => setNewImage(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-[#1DB954]"
                    />
                    <div className="mt-2 text-[10px] text-gray-500">
                      Cole um link HTTP de imagem pública (ex: Unsplash).
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold py-2.5 px-6 rounded-full transition-colors cursor-pointer flex items-center space-x-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publicar Matéria</span>
                </button>
              </form>
            </div>

            {/* List of current news */}
            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Matéria</span>
                <span>Categoria</span>
                <span>Visualizações</span>
                <span>Ação</span>
              </div>

              <div className="divide-y divide-white/5 max-h-[350px] overflow-y-auto">
                {noticias.map(n => (
                  <div key={n.id} className="p-4 flex items-center justify-between hover:bg-[#1C1C1C] text-xs">
                    <div className="min-w-0 flex-1 pr-4">
                      <h4 className="font-bold text-white truncate">{n.titulo}</h4>
                      <p className="text-[10px] text-[#B3B3B3]">{new Date(n.publicado_em).toLocaleDateString('pt-BR')}</p>
                    </div>

                    <div className="w-32 text-gray-500 whitespace-nowrap">
                      {n.categoria}
                    </div>

                    <div className="w-24 text-white">
                      {n.visualizacoes}
                    </div>

                    <button 
                      onClick={() => handleExcluirNoticia(n.id)}
                      className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 6: GRADE DE PROGRAMACAO */}
        {activeTab === 'grade' && (
          <div className="space-y-6 print:hidden">
            <div>
              <h2 className="text-xl font-extrabold text-white">Grade Horária & Programas</h2>
              <p className="text-xs text-[#B3B3B3]">Gerencie os horários dos locutores e shows semanais.</p>
            </div>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl overflow-hidden shadow-md">
              <div className="bg-[#070707] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs font-bold text-[#B3B3B3]">
                <span>Show / Programa</span>
                <span>Locutor</span>
                <span>Grade Horária</span>
                <span>Ação</span>
              </div>

              <div className="divide-y divide-white/5">
                {grade.map(g => (
                  <div key={g.id} className="p-4 flex items-center justify-between hover:bg-[#1C1C1C] text-xs">
                    <div className="min-w-0 flex-1 pr-4">
                      <h4 className="font-bold text-white truncate">{g.programa?.nome}</h4>
                    </div>

                    <div className="w-48 text-[#B3B3B3]">
                      {g.programa?.locutor?.nome}
                    </div>

                    <div className="w-48 text-[#1DB954] font-bold flex items-center space-x-1">
                      <span>Dia {g.dia_semana}</span>
                      <span>•</span>
                      <span>{g.hora_inicio} - {g.hora_fim}</span>
                    </div>

                    <button 
                      onClick={() => alert('Edição de horários indisponível em versão mock.')}
                      className="text-[#1DB954] hover:underline font-bold"
                    >
                      Alterar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  )
}
