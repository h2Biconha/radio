import { createSupabaseServerClient } from './supabaseServer'
import { kvGet, kvSet } from './kv'
import {
  Locutor,
  Programa,
  GradeProgramacao,
  Noticia,
  ArticleParceiro,
  Patrocinador,
  Banner,
  Evento,
  PedidoMusica,
  MensagemChat
} from './db'

// Mocks iniciais para fallback local se não houver registros
const defaultMocks: Record<string, any> = {
  config: {
    id: 'main',
    streaming_principal: 'https://server06.srvsh.com.br:7440/',
    streaming_reserva: 'https://server06.srvsh.com.br:7440/stream',
    whatsapp_numero: '5532999999999',
    site_slogan: 'FM 98.7',
    sobre_titulo: 'Sobre a Ecológica FM 98,7'
  },
  locutores: [],
  programas: [],
  grade: [],
  noticias: [],
  articles_parceiros: [],
  patrocinadores: [],
  banners: [],
  eventos: [],
  messages: [],
  pedidos: []
}

async function getKVFallback<T>(key: string): Promise<T> {
  const val = await kvGet(key)
  return val !== null ? val : defaultMocks[key]
}

export const dbServer = {
  // Configurações
  async getConfig(): Promise<any> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('config').select('*').eq('id', 'main').maybeSingle()
      if (!error && data) return data
      // Se não existir registro main, insere o padrão
      if (!data) {
        await supabase.from('config').insert(defaultMocks.config)
        return defaultMocks.config
      }
    }
    return getKVFallback('config')
  },

  async saveConfig(config: any): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('config').upsert({ id: 'main', ...config })
      if (!error) return
    }
    await kvSet('config', config)
  },

  // Locutores
  async getLocutores(): Promise<Locutor[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('locutores').select('*').order('nome')
      if (!error && data) return data
    }
    return getKVFallback<Locutor[]>('locutores')
  },

  async saveLocutor(locutor: Locutor): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('locutores').upsert(locutor)
      if (!error) return
    }
    const list = await getKVFallback<Locutor[]>('locutores')
    const index = list.findIndex(l => l.id === locutor.id)
    if (index >= 0) list[index] = locutor; else list.push(locutor)
    await kvSet('locutores', list)
  },

  async deleteLocutor(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('locutores').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<Locutor[]>('locutores')
    await kvSet('locutores', list.filter(l => l.id !== id))
  },

  // Programas
  async getProgramas(): Promise<Programa[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('programas').select('*, locutores(*)')
      if (!error && data) {
        return data.map((p: any) => ({
          ...p,
          locutor: p.locutores
        }))
      }
    }
    const list = await getKVFallback<Programa[]>('programas')
    const locs = await this.getLocutores()
    return list.map(p => ({
      ...p,
      locutor: locs.find(l => l.id === p.locutor_id)
    }))
  },

  async savePrograma(programa: any): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('programas').upsert(programa)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('programas')
    const index = list.findIndex(p => p.id === programa.id)
    if (index >= 0) list[index] = programa; else list.push(programa)
    await kvSet('programas', list)
  },

  async deletePrograma(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('programas').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('programas')
    await kvSet('programas', list.filter(p => p.id !== id))
  },

  // Grade
  async getGrade(): Promise<GradeProgramacao[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('grade_programacao').select('*, programas(*, locutores(*))')
      if (!error && data) {
        return data.map((g: any) => ({
          ...g,
          programa: {
            ...g.programas,
            locutor: g.programas?.locutores
          }
        }))
      }
    }
    const list = await getKVFallback<GradeProgramacao[]>('grade')
    const progs = await this.getProgramas()
    return list.map(g => ({
      ...g,
      programa: progs.find(p => p.id === g.programa_id)
    }))
  },

  async saveGrade(grade: any): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('grade_programacao').upsert(grade)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('grade')
    const index = list.findIndex(g => g.id === grade.id)
    if (index >= 0) list[index] = grade; else list.push(grade)
    await kvSet('grade', list)
  },

  async deleteGrade(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('grade_programacao').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('grade')
    await kvSet('grade', list.filter(g => g.id !== id))
  },

  // Noticias
  async getNoticias(): Promise<Noticia[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('noticias').select('*').order('publicado_em', { ascending: false })
      if (!error && data) return data
    }
    return getKVFallback<Noticia[]>('noticias')
  },

  async saveNoticia(noticia: Noticia): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('noticias').upsert(noticia)
      if (!error) return
    }
    const list = await getKVFallback<Noticia[]>('noticias')
    const index = list.findIndex(n => n.id === noticia.id)
    if (index >= 0) list[index] = noticia; else list.unshift(noticia)
    await kvSet('noticias', list)
  },

  async deleteNoticia(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('noticias').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<Noticia[]>('noticias')
    await kvSet('noticias', list.filter(n => n.id !== id))
  },

  // Parceiros
  async getArticlesParceiros(): Promise<ArticleParceiro[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('articles_parceiros').select('*').order('publicado_em', { ascending: false })
      if (!error && data) return data
    }
    return getKVFallback<ArticleParceiro[]>('articles_parceiros')
  },

  async saveArticleParceiro(art: ArticleParceiro): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('articles_parceiros').upsert(art)
      if (!error) return
    }
    const list = await getKVFallback<ArticleParceiro[]>('articles_parceiros')
    const index = list.findIndex(a => a.id === art.id)
    if (index >= 0) list[index] = art; else list.unshift(art)
    await kvSet('articles_parceiros', list)
  },

  async deleteArticleParceiro(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('articles_parceiros').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<ArticleParceiro[]>('articles_parceiros')
    await kvSet('articles_parceiros', list.filter(a => a.id !== id))
  },

  // Patrocinadores
  async getPatrocinadores(): Promise<Patrocinador[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('patrocinadores').select('*').order('nome')
      if (!error && data) return data
    }
    return getKVFallback<Patrocinador[]>('patrocinadores')
  },

  async savePatrocinador(patrocinador: Patrocinador): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('patrocinadores').upsert(patrocinador)
      if (!error) return
    }
    const list = await getKVFallback<Patrocinador[]>('patrocinadores')
    const index = list.findIndex(p => p.id === patrocinador.id)
    if (index >= 0) list[index] = patrocinador; else list.push(patrocinador)
    await kvSet('patrocinadores', list)
  },

  async deletePatrocinador(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('patrocinadores').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<Patrocinador[]>('patrocinadores')
    await kvSet('patrocinadores', list.filter(p => p.id !== id))
  },

  async getBanners(): Promise<Banner[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('banners').select('*, patrocinadores(*)').order('created_at')
      if (!error && data) {
        const bannersWithMetrics = await Promise.all(data.map(async (b: any) => {
          const clicks = await kvGet(`clicks_banner_${b.id}`) || 0
          const impressions = await kvGet(`impressions_banner_${b.id}`) || 0
          return {
            ...b,
            clicks,
            impressions,
            patrocinador: b.patrocinadores
          }
        }))
        return bannersWithMetrics
      }
    }
    const list = await getKVFallback<Banner[]>('banners')
    const patrs = await this.getPatrocinadores()
    const bannersWithMetrics = await Promise.all(list.map(async b => {
      const clicks = await kvGet(`clicks_banner_${b.id}`) || 0
      const impressions = await kvGet(`impressions_banner_${b.id}`) || 0
      return {
        ...b,
        clicks,
        impressions,
        patrocinador: patrs.find(p => p.id === b.patrocinador_id)
      }
    }))
    return bannersWithMetrics
  },

  async saveBanner(banner: any): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('banners').upsert(banner)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('banners')
    const index = list.findIndex(b => b.id === banner.id)
    if (index >= 0) list[index] = banner; else list.push(banner)
    await kvSet('banners', list)
  },

  async deleteBanner(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('banners').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<any[]>('banners')
    await kvSet('banners', list.filter(b => b.id !== id))
  },

  // Eventos
  async getEventos(): Promise<Evento[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('eventos').select('*').order('created_at', { ascending: false })
      if (!error && data) return data
    }
    return getKVFallback<Evento[]>('eventos')
  },

  async saveEvento(evento: Evento): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('eventos').upsert(evento)
      if (!error) return
    }
    const list = await getKVFallback<Evento[]>('eventos')
    const index = list.findIndex(e => e.id === evento.id)
    if (index >= 0) list[index] = evento; else list.push(evento)
    await kvSet('eventos', list)
  },

  async deleteEvento(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('eventos').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<Evento[]>('eventos')
    await kvSet('eventos', list.filter(e => e.id !== id))
  },

  // Chat
  async getChatMessages(): Promise<MensagemChat[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('messages').select('*').order('criado_em', { ascending: false }).limit(100)
      if (!error && data) return data.reverse()
    }
    const list = await getKVFallback<MensagemChat[]>('messages')
    return list
  },

  async sendChatMessage(msg: MensagemChat): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('messages').insert(msg)
      if (!error) return
    }
    const list = await getKVFallback<MensagemChat[]>('messages')
    list.push(msg)
    await kvSet('messages', list.slice(-100))
  },

  async deleteChatMessage(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('messages').delete().eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<MensagemChat[]>('messages')
    await kvSet('messages', list.filter(m => m.id !== id))
  },

  // Pedidos
  async getPedidos(): Promise<PedidoMusica[]> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { data, error } = await supabase.from('pedidos').select('*').order('criado_em', { ascending: false }).limit(100)
      if (!error && data) return data
    }
    return getKVFallback<PedidoMusica[]>('pedidos')
  },

  async sendPedido(pedido: PedidoMusica): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('pedidos').insert(pedido)
      if (!error) return
    }
    const list = await getKVFallback<PedidoMusica[]>('pedidos')
    list.unshift(pedido)
    await kvSet('pedidos', list.slice(0, 100))
  },

  async markPedidoRead(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient()
    if (supabase) {
      const { error } = await supabase.from('pedidos').update({ lido: true }).eq('id', id)
      if (!error) return
    }
    const list = await getKVFallback<PedidoMusica[]>('pedidos')
    const index = list.findIndex(p => p.id === id)
    if (index >= 0) {
      list[index].lido = true
      await kvSet('pedidos', list)
    }
  }
}
