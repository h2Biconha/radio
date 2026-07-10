// --- MOCK DATA TYPES ---
export interface Locutor {
  id: string
  nome: string
  bio: string
  foto_url: string
  link_instagram?: string
  link_facebook?: string
  link_twitter?: string
}

export interface Programa {
  id: string
  nome: string
  descricao: string
  locutor_id: string
  foto_url: string
  locutor?: Locutor
}

export interface GradeProgramacao {
  id: string
  programa_id: string
  dia_semana: number // 0-6
  hora_inicio: string // "HH:MM"
  hora_fim: string // "HH:MM"
  programa?: Programa
}

export interface Noticia {
  id: string
  titulo: string
  subtitulo?: string
  conteudo: string
  categoria: string
  tags?: string[]
  imagem_destaque: string
  is_destaque: boolean
  is_urgente: boolean
  visualizacoes: number
  slug: string
  publicado_em: string
}

export interface ArticleParceiro {
  id: string
  titulo: string
  jornal: string
  url: string
  foto_url: string
  publicado_em: string
  resumo: string
}

export interface Patrocinador {
  id: string
  nome: string
  logo_url: string
  descricao: string
  site_link: string
  ativo: boolean
}

export interface Banner {
  id: string
  patrocinador_id: string
  tipo: 'topo_cabecalho' | 'entre_player_noticias' | 'entre_noticias' | 'lateral_noticias'
  imagem_url: string
  link_destino: string
  ativo: boolean
  patrocinador?: Patrocinador
}

export interface Evento {
  id: string
  titulo: string
  descricao: string
  data_evento: string
  categoria: string
  foto_capa: string
  fotos?: string[]
}

export interface PedidoMusica {
  id: string
  nome_ouvinte: string
  cidade: string
  musica: string
  artista: string
  dedicatoria: string
  lido: boolean
  criado_em: string
}

export interface MensagemChat {
  id: string
  apelido: string
  cidade: string
  mensagem: string
  destacado: boolean
  criado_em: string
}

import { supabase as clientSupabase } from './supabaseClient'
export const supabase = clientSupabase

const metricsCache = {
  clicks: new Map<string, number>(),
  impressions: new Map<string, number>()
}

const clientCache: Record<string, any> = {
  config: null,
  locutores: [],
  programas: [],
  grade: [],
  noticias: [],
  patrocinadores: [],
  banners: [],
  eventos: [],
  articles_parceiros: []
}

// --- DB CLIENT HELPER API ---
export const db = {
  // Configurações
  async getConfig(): Promise<typeof mockConfig> {
    const res = await fetch('/api/config')
    if (!res.ok) throw new Error('Falha ao obter configurações')
    const json = await res.json()
    clientCache.config = json.data
    return json.data
  },

  async saveConfig(config: typeof mockConfig): Promise<typeof mockConfig> {
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar configurações')
    }
    clientCache.config = config
    return config
  },

  // Locutores
  async getLocutores(): Promise<Locutor[]> {
    const res = await fetch('/api/locutores')
    if (!res.ok) throw new Error('Falha ao obter locutores')
    const json = await res.json()
    clientCache.locutores = json.data
    return json.data
  },

  async saveLocutor(locutor: Locutor): Promise<Locutor> {
    const res = await fetch('/api/locutores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(locutor)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar locutor')
    }
    return locutor
  },

  async deleteLocutor(id: string): Promise<void> {
    const res = await fetch(`/api/locutores?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar locutor')
    }
  },

  // Programas
  async getProgramas(): Promise<Programa[]> {
    const res = await fetch('/api/programas')
    if (!res.ok) throw new Error('Falha ao obter programas')
    const json = await res.json()
    const list = json.data
    clientCache.programas = list
    const locs = await this.getLocutores()
    return list.map((p: any) => ({
      ...p,
      locutor: locs.find((l: any) => l.id === p.locutor_id)
    }))
  },

  async savePrograma(programa: Programa): Promise<Programa> {
    const res = await fetch('/api/programas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(programa)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar programa')
    }
    return programa
  },

  async deletePrograma(id: string): Promise<void> {
    const res = await fetch(`/api/programas?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar programa')
    }
  },

  // Grade
  async getGrade(): Promise<GradeProgramacao[]> {
    const res = await fetch('/api/grade')
    if (!res.ok) throw new Error('Falha ao obter grade')
    const json = await res.json()
    const list = json.data
    clientCache.grade = list
    const progs = await this.getProgramas()
    return list.map((g: any) => ({
      ...g,
      programa: progs.find((p: any) => p.id === g.programa_id)
    }))
  },

  async saveGrade(grade: GradeProgramacao): Promise<GradeProgramacao> {
    const res = await fetch('/api/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(grade)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar horário da grade')
    }
    return grade
  },

  async deleteGrade(id: string): Promise<void> {
    const res = await fetch(`/api/grade?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar horário da grade')
    }
  },

  // Noticias
  async getNoticias(): Promise<Noticia[]> {
    const res = await fetch('/api/noticias')
    if (!res.ok) throw new Error('Falha ao obter notícias')
    const json = await res.json()
    clientCache.noticias = json.data
    return json.data
  },

  async saveNoticia(noticia: Noticia): Promise<Noticia> {
    const res = await fetch('/api/noticias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(noticia)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar notícia')
    }
    return noticia
  },

  async deleteNoticia(id: string): Promise<void> {
    const res = await fetch(`/api/noticias?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar notícia')
    }
  },

  // Jornais parceiros
  async getArticlesParceiros(): Promise<ArticleParceiro[]> {
    const res = await fetch('/api/parceiros')
    if (!res.ok) throw new Error('Falha ao obter parceiros')
    const json = await res.json()
    clientCache.articles_parceiros = json.data
    return json.data
  },

  async saveArticleParceiro(art: ArticleParceiro): Promise<ArticleParceiro> {
    const res = await fetch('/api/parceiros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(art)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar artigo parceiro')
    }
    return art
  },

  async deleteArticleParceiro(id: string): Promise<void> {
    const res = await fetch(`/api/parceiros?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar artigo parceiro')
    }
  },

  // Patrocinadores
  async getPatrocinadores(): Promise<Patrocinador[]> {
    const res = await fetch('/api/patrocinadores')
    if (!res.ok) throw new Error('Falha ao obter patrocinadores')
    const json = await res.json()
    clientCache.patrocinadores = json.data
    return json.data
  },

  async savePatrocinador(patrocinador: Patrocinador): Promise<Patrocinador> {
    const res = await fetch('/api/patrocinadores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patrocinador)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar patrocinador')
    }
    return patrocinador
  },

  async deletePatrocinador(id: string): Promise<void> {
    const res = await fetch(`/api/patrocinadores?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar patrocinador')
    }
  },

  // Banners
  async getBanners(): Promise<Banner[]> {
    const res = await fetch('/api/banners')
    if (!res.ok) throw new Error('Falha ao obter banners')
    const json = await res.json()
    const list = json.data
    clientCache.banners = list

    // Preenche o cache de métricas com dados retornados do servidor
    list.forEach((b: any) => {
      metricsCache.clicks.set(b.id, b.clicks || 0)
      metricsCache.impressions.set(b.id, b.impressions || 0)
    })

    const patrs = await this.getPatrocinadores()
    return list.map((b: any) => ({
      ...b,
      patrocinador: patrs.find((p: any) => p.id === b.patrocinador_id)
    }))
  },

  async saveBanner(banner: Banner): Promise<Banner> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { patrocinador, ...cleanBanner } = banner
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanBanner)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar banner')
    }
    return banner
  },

  async deleteBanner(id: string): Promise<void> {
    const res = await fetch(`/api/banners?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar banner')
    }
  },

  // Backup & Import/Export
  exportBackupData(): string {
    const data = {
      config: clientCache.config || mockConfig,
      locutores: clientCache.locutores,
      programas: clientCache.programas,
      grade: clientCache.grade,
      noticias: clientCache.noticias,
      patrocinadores: clientCache.patrocinadores,
      banners: clientCache.banners,
      eventos: clientCache.eventos,
      noticias_parceiras: clientCache.articles_parceiros
    }
    return JSON.stringify(data, null, 2)
  },

  importBackupData(jsonString: string): boolean {
    // A importação agora deve ser feita via comandos administrativos,
    // mas mantemos o suporte básico local client-side se necessário.
    console.warn('Importação de backup ignorada pelo cliente. Use o painel Supabase.')
    return false
  },

  // Eventos
  async getEventos(): Promise<Evento[]> {
    const res = await fetch('/api/eventos')
    if (!res.ok) throw new Error('Falha ao obter eventos')
    const json = await res.json()
    clientCache.eventos = json.data
    return json.data
  },

  async saveEvento(evento: Evento, novasFotos?: string[]): Promise<Evento> {
    const cleanEvento = {
      ...evento,
      fotos: novasFotos || evento.fotos || []
    }
    const res = await fetch('/api/eventos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanEvento)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao salvar evento')
    }
    return cleanEvento
  },

  async deleteEvento(id: string): Promise<void> {
    const res = await fetch(`/api/eventos?id=${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao deletar evento')
    }
  },

  // Chat
  async getChatMessages(): Promise<MensagemChat[]> {
    const res = await fetch('/api/chat')
    if (!res.ok) throw new Error('Falha ao obter chat')
    const json = await res.json()
    return json.data
  },

  async sendChatMessage(msg: Omit<MensagemChat, 'id' | 'criado_em'>): Promise<MensagemChat> {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao enviar mensagem de chat')
    }
    const json = await res.json()
    return json.data
  },

  // Pedidos
  async getPedidos(): Promise<PedidoMusica[]> {
    const res = await fetch('/api/pedidos')
    if (!res.ok) throw new Error('Falha ao obter pedidos')
    const json = await res.json()
    return json.data
  },

  async sendPedido(pedido: Omit<PedidoMusica, 'id' | 'lido' | 'criado_em'>): Promise<PedidoMusica> {
    const res = await fetch('/api/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'Falha ao registrar pedido de música')
    }
    const json = await res.json()
    return json.data
  },

  // Histórico de Músicas
  async getHistoricoMusicas(): Promise<typeof mockHistoricoMusicas> {
    // Histórico de músicas consumido de forma estática em mock para o player
    return mockHistoricoMusicas
  },

  // Banner metrics (clicks & impressions)
  async registrarClickBanner(bannerId: string) {
    await fetch('/api/banners/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'click', bannerId })
    }).catch(err => console.error('Erro ao registrar clique:', err))
  },

  async registrarImpressaoBanner(bannerId: string) {
    await fetch('/api/banners/metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'impression', bannerId })
    }).catch(err => console.error('Erro ao registrar impressão:', err))
  },

  getBannerClicks(bannerId: string): number {
    return metricsCache.clicks.get(bannerId) || 0
  },

  getBannerImpressions(bannerId: string): number {
    return metricsCache.impressions.get(bannerId) || 0
  }
}



const mockConfig = {
  streaming_principal: 'https://server06.srvsh.com.br:7440/',
  streaming_reserva: 'https://server06.srvsh.com.br:7440/stream',
  whatsapp_numero: '5532999999999',
  whatsapp_mensagem_padrao: 'Olá! Estou ouvindo a Ecológica FM de São João del-Rei e gostaria de mandar um recado!',
  ga_id: 'G-XXXXXX',
  spotify_is_active: false,
  spotify_track_id: '',
  spotify_track_title: '',
  spotify_track_artist: '',
  spotify_track_cover: '',
  site_slogan: 'FM 98.7',
  site_slogan_completo: 'Sintonize na frequência verde da nossa região. Cultura, notícias locais, preservação ambiental e a melhor seleção musical direta de São João del-Rei e do Campo das Vertentes.',
  site_telefone: '(32) 3371-XXXX',
  site_email: 'contato@radioecologicafm.com.br',
  site_endereco: 'Rua Getúlio Vargas, Centro Histórico, São João del-Rei - MG, CEP 36300-000',
  site_instagram: 'https://instagram.com',
  site_facebook: 'https://facebook.com',
  site_youtube: 'https://youtube.com',
  logo_url: '',
  sobre_titulo: 'Sobre a Ecológica FM 98,7',
  sobre_descricao: 'A Rádio Ecológica FM 98,7 é uma das emissoras mais queridas e tradicionais de São João del-Rei, Minas Gerais. Nascida no final da década de 1990 a partir da fusão da antiga Rádio Ambiental FM com outros projetos comunitários locais, consolidou sua outorga definitiva de funcionamento no ano de 1999.\n\nDesde então, a rádio se dedica a levar informação de utilidade pública, valorização do patrimônio histórico local, cidadania e entertainment de alto nível para toda a comunidade. Conhecida carinhosamente como "A Rádio dos Grandes Clássicos", nossa programação musical foca no resgate das canções flashback nacionais e internacionais que marcaram gerações (décadas de 70, 80, 90 e anos 2000), atendendo a um público adulto exigente e qualificado.',
  missao_texto: 'Promover a conscientização ambiental, valorizar o patrimônio de São João del-Rei e unir as famílias por meio de músicas clássicas selecionadas e jornalismo ético.',
  valores_texto: 'Respeito ao meio ambiente, preservação histórica, honestidade informativa, cidadania, sustentabilidade e carinho no relacionamento com nossos ouvintes.',
  alcance_texto: 'Operando na frequência de 98.7 MHz com antena transmissora de alta qualidade, cobrindo São João del-Rei, Santa Cruz de Minas, Tiradentes e áreas vizinhas.'
}

export const mockHistoricoMusicas = [
  { id: 'h1', titulo: 'Take On Me', artista: 'A-ha', capa_url: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=150', tocado_em: new Date().toISOString() },
  { id: 'h2', titulo: 'Billie Jean', artista: 'Michael Jackson', capa_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=150', tocado_em: new Date().toISOString() },
  { id: 'h3', titulo: 'Hotel California', artista: 'Eagles', capa_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=150', tocado_em: new Date().toISOString() }
]

