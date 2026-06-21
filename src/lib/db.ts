import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// --- MOCK DATA ---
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

const mockLocutores: Locutor[] = [
  { id: 'l1', nome: 'Valdir Gomes', bio: 'Radialista com mais de 30 anos de carreira no Campo das Vertentes. Apaixonado por jornalismo comunitário e flashbacks.', foto_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'l2', nome: 'Bebeto', bio: 'Cronista esportivo com análises táticas e muita descontração sobre o futebol mineiro e nacional.', foto_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'l3', nome: 'Miguel', bio: 'Jovem talento cobrindo a cena esportiva regional, acompanhando os atletas de São João del-Rei.', foto_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200&h=200' },
  { id: 'l4', nome: 'Carlinho', bio: 'O locutor da noite! Traz alegria, recados e muito carinho para os ouvintes nos bairros.', foto_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200' }
]

const mockProgramas: Programa[] = [
  { id: 'p1', nome: 'Programa Valdir Gomes', descricao: 'Notícias locais, nacionais, entrevistas e clássicos que marcaram gerações.', locutor_id: 'l1', foto_url: 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[0] },
  { id: 'p2', nome: 'Tabelinha Infernal', descricao: 'Análise ácida, gols da rodada, placar nacional e tudo sobre futebol.', locutor_id: 'l2', foto_url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[1] },
  { id: 'p3', nome: 'Esporte Local', descricao: 'Campeonatos de futebol amador, ciclismo, corrida e as promessas das Vertentes.', locutor_id: 'l3', foto_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[2] },
  { id: 'p4', nome: 'Show dos Bairros', descricao: 'Grande participação popular com recados, ofertas, abraços e músicas românticas.', locutor_id: 'l4', foto_url: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[3] },
  { id: 'p5', nome: 'Conexão Rap', descricao: 'Cultura hip-hop, grandes sucessos nacionais/internacionais e recados do sabadão.', locutor_id: 'l4', foto_url: 'https://images.unsplash.com/photo-1484755560695-a4c7300c5c29?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[3] },
  { id: 'p6', nome: 'Programa Espírita', descricao: 'Mensagens de fé, reflexões doutrinárias e preces para acalmar a alma no fim de tarde.', locutor_id: 'l1', foto_url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=500', locutor: mockLocutores[0] }
]

const mockGrade: GradeProgramacao[] = [
  // Seg a Sex
  ...[1, 2, 3, 4, 5].flatMap(dia => [
    { id: `g-valdir-${dia}`, programa_id: 'p1', dia_semana: dia, hora_inicio: '09:00', hora_fim: '11:00', programa: mockProgramas[0] },
    { id: `g-tabela-${dia}`, programa_id: 'p2', dia_semana: dia, hora_inicio: '11:00', hora_fim: '11:30', programa: mockProgramas[1] },
    { id: `g-esporte-${dia}`, programa_id: 'p3', dia_semana: dia, hora_inicio: '16:30', hora_fim: '17:00', programa: mockProgramas[2] },
    { id: `g-show-${dia}`, programa_id: 'p4', dia_semana: dia, hora_inicio: '20:00', hora_fim: '23:00', programa: mockProgramas[3] }
  ]),
  // Sabado
  { id: 'g-rap-6', programa_id: 'p5', dia_semana: 6, hora_inicio: '14:00', hora_fim: '16:00', programa: mockProgramas[4] },
  { id: 'g-espirita-6', programa_id: 'p6', dia_semana: 6, hora_inicio: '16:00', hora_fim: '17:00', programa: mockProgramas[5] }
]

const mockNoticias: Noticia[] = [
  {
    id: 'n1',
    titulo: 'Prefeitura de São João del-Rei anuncia obras de revitalização no centro histórico',
    subtitulo: 'As obras visam calçamentos ecológicos e restauração de fachadas coloniais.',
    conteudo: 'A Prefeitura Municipal de São João del-Rei detalhou nesta manhã o plano de revitalização do Centro Histórico. As intervenções incluirão a recolocação de pedras de pé-de-moleque, melhorias na iluminação pública utilizando tecnologia LED sustentável e apoio financeiro para restauração de residências históricas. As obras devem começar no próximo mês e durarão cerca de 180 dias. O comércio local terá horários adaptados para minimizar impactos nas vendas.',
    categoria: 'São João del-Rei',
    tags: ['centro', 'obras', 'história'],
    imagem_destaque: 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&q=80&w=800',
    is_destaque: true,
    is_urgente: false,
    visualizacoes: 1245,
    slug: 'obras-revitalizacao-centro-historico',
    publicado_em: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'n2',
    titulo: 'ALERTA: Chuvas fortes causam pontos de alagamento na Avenida Leite de Castro',
    subtitulo: 'Defesa Civil orienta motoristas a evitarem a região próxima ao pontilhão.',
    conteudo: 'A forte chuva que caiu no início da tarde provocou retenção de água e alagamentos parciais na Avenida Leite de Castro. A Defesa Civil de São João del-Rei está em alerta máximo. Diversos veículos desviaram pela Avenida 31 de Março. Não há registro de feridos até o momento. A previsão é de mais chuvas isoladas no final do dia. Evite passar por áreas baixas da cidade.',
    categoria: 'Região do Campo das Vertentes',
    tags: ['chuva', 'alagamento', 'alerta'],
    imagem_destaque: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&q=80&w=800',
    is_destaque: false,
    is_urgente: true,
    visualizacoes: 3450,
    slug: 'alerta-chuvas-fortes-alagamentos-sao-joao',
    publicado_em: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'n3',
    titulo: 'Projeto Ecológico planta mais de 500 mudas nativas nas margens do Rio das Mortes',
    subtitulo: 'Ação contou com a participação de voluntários locais e estudantes universitários.',
    conteudo: 'No último sábado, a ONG local Vertente Viva, em parceria com a Rádio Ecológica FM, promoveu o plantio coletivo de 520 mudas de árvores nativas da Mata Atlântica e Cerrado às margens do Rio das Mortes. A iniciativa tem como objetivo recuperar a mata ciliar, conter a erosão do solo e melhorar o microclima local. O evento faz parte das comemorações ambientais promovidas no município. Novas rodadas de plantios estão agendadas para o próximo trimestre.',
    categoria: 'Meio Ambiente',
    tags: ['meio ambiente', 'rio das mortes', 'sustentabilidade'],
    imagem_destaque: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
    is_destaque: false,
    is_urgente: false,
    visualizacoes: 678,
    slug: 'projeto-ecologico-plantio-rio-das-mortes',
    publicado_em: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'n4',
    titulo: 'Athletic Club inicia preparação para a disputa da Série C do Campeonato Brasileiro',
    subtitulo: 'Esquadrão de Aço busca reforçar o elenco com jogadores experientes.',
    conteudo: 'O Athletic Club, orgulho de São João del-Rei, iniciou hoje a pré-temporada visando a Série C do Brasileirão. Sob comando do técnico, a equipe fez treinos físicos leves no CT. A diretoria informou que está em negociação com três novos reforços para os setores defensivo e de meio-campo. A torcida organizada promete grande festa no primeiro jogo em casa na Arena Unimed.',
    categoria: 'Esportes',
    tags: ['athletic', 'futebol', 'sao joao'],
    imagem_destaque: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800',
    is_destaque: false,
    is_urgente: false,
    visualizacoes: 980,
    slug: 'athletic-club-preparacao-serie-c',
    publicado_em: new Date(Date.now() - 3600000 * 30).toISOString()
  }
]

const mockPatrocinadores: Patrocinador[] = [
  { id: 's1', nome: 'Supermercado Bergão', logo_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'O maior supermercado de São João del-Rei, com preços baixos e compromisso social.', site_link: 'https://google.com', ativo: true },
  { id: 's2', nome: 'Farmácia Aliança', logo_url: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'Sua saúde em boas mãos há mais de 40 anos no Campo das Vertentes.', site_link: 'https://google.com', ativo: true },
  { id: 's3', nome: 'Vertente Solar', logo_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'Energia limpa, economia e tecnologia sustentável para sua empresa ou residência.', site_link: 'https://google.com', ativo: true }
]

const mockBanners: Banner[] = [
  { id: 'b1', patrocinador_id: 's1', tipo: 'topo_cabecalho', imagem_url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&q=80&w=1200&h=200', link_destino: 'https://google.com', ativo: true, patrocinador: mockPatrocinadores[0] },
  { id: 'b2', patrocinador_id: 's3', tipo: 'entre_player_noticias', imagem_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=1200&h=250', link_destino: 'https://google.com', ativo: true, patrocinador: mockPatrocinadores[2] },
  { id: 'b3', patrocinador_id: 's2', tipo: 'entre_noticias', imagem_url: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=1200&h=200', link_destino: 'https://google.com', ativo: true, patrocinador: mockPatrocinadores[1] },
  { id: 'b4', patrocinador_id: 's1', tipo: 'lateral_noticias', imagem_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300&h=250', link_destino: 'https://google.com', ativo: true, patrocinador: mockPatrocinadores[0] }
]

const mockArticlesParceiros: ArticleParceiro[] = [
  {
    id: 'ap1',
    titulo: 'Nova linha de ônibus intermunicipal ligando São João del-Rei e Tiradentes entra em operação',
    jornal: 'Gazeta de São João del-Rei',
    url: 'https://gazetadesaojoao.com.br',
    foto_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=400',
    publicado_em: new Date(Date.now() - 3600000 * 5).toISOString(),
    resumo: 'A linha contará com novos veículos equipados com acessibilidade e ar condicionado. A tarifa social foi mantida.'
  },
  {
    id: 'ap2',
    titulo: 'Inscrições abertas para o Festival Gastronômico de Tiradentes de 2026',
    jornal: 'G1 Campo das Vertentes',
    url: 'https://g1.globo.com/mg/zona-da-mata',
    foto_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=400',
    publicado_em: new Date(Date.now() - 3600000 * 18).toISOString(),
    resumo: 'Chefes de renome nacional e internacional confirmam presença na edição deste ano, que promete focar em sustentabilidade gastronômica.'
  },
  {
    id: 'ap3',
    titulo: 'UFSJ abre processo seletivo simplificado para contratação de professores substitutos',
    jornal: 'Folha de São João',
    url: 'https://google.com',
    foto_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=400',
    publicado_em: new Date(Date.now() - 3600000 * 36).toISOString(),
    resumo: 'Vagas são destinadas a diversas áreas do conhecimento nas unidades de São João del-Rei e Ouro Branco.'
  }
]

const mockEventos: Evento[] = [
  {
    id: 'e1',
    titulo: 'Exposição de Arte Colonial e Barroca',
    descricao: 'Cobertura fotográfica da exposição de arte sacra restaurada no museu municipal.',
    data_evento: '2026-06-10',
    categoria: 'Cultural',
    foto_capa: 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&q=80&w=800',
    fotos: [
      'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600'
    ]
  }
]

const runtimeMessages: MensagemChat[] = [
  { id: 'm1', apelido: 'Antônio', cidade: 'São João del-Rei', mensagem: 'Melhor rádio da região! Toca um flashback da banda Queen para nós.', destacado: false, criado_em: new Date(Date.now() - 600000).toISOString() },
  { id: 'm2', apelido: 'Maria Eduarda', cidade: 'Tiradentes', mensagem: 'Programa do Valdir é muito informativo! Ouvindo aqui do trabalho.', destacado: true, criado_em: new Date(Date.now() - 300000).toISOString() }
]

const runtimePedidos: PedidoMusica[] = [
  { id: 'p_m1', nome_ouvinte: 'João Silva', cidade: 'São João del-Rei', musica: 'Hotel California', artista: 'Eagles', dedicatoria: 'Para minha esposa Maria, ouvindo a Ecológica!', lido: false, criado_em: new Date(Date.now() - 1200000).toISOString() }
]

const mockHistoricoMusicas = [
  { id: 'h1', titulo: 'Take On Me', artista: 'A-ha', capa_url: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=150', tocado_em: new Date(Date.now() - 300000).toISOString() },
  { id: 'h2', titulo: 'Billie Jean', artista: 'Michael Jackson', capa_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=150', tocado_em: new Date(Date.now() - 600000).toISOString() },
  { id: 'h3', titulo: 'Hotel California', artista: 'Eagles', capa_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=150', tocado_em: new Date(Date.now() - 900000).toISOString() }
]

const getLocalData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue
  try {
    const item = localStorage.getItem(key)
    if (item) return JSON.parse(item)
    localStorage.setItem(key, JSON.stringify(defaultValue))
    return defaultValue
  } catch (err) {
    console.error(`Error reading localStorage key ${key}:`, err)
    return defaultValue
  }
}

const setLocalData = (key: string, value: unknown): void => {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error(`Error writing localStorage key ${key}:`, err)
  }
}

// --- DB CLIENT HELPER API ---
export const db = {
  // Configurações
  async getConfig(): Promise<typeof mockConfig> {
    if (supabase) {
      const { data } = await supabase.from('configuracoes_gerais').select('*').single()
      if (data) return data
    }
    return getLocalData('ecologica_config', mockConfig)
  },

  async saveConfig(config: typeof mockConfig): Promise<typeof mockConfig> {
    if (supabase) {
      const { error } = await supabase.from('configuracoes_gerais').upsert([config])
      if (error) {
        console.error('Erro ao salvar configuracoes no Supabase:', error)
      }
    } else {
      setLocalData('ecologica_config', config)
    }
    return config
  },

  // Locutores
  async getLocutores(): Promise<Locutor[]> {
    if (supabase) {
      const { data } = await supabase.from('locutores').select('*')
      if (data) return data
    }
    return getLocalData('ecologica_locutores', mockLocutores)
  },

  async saveLocutor(locutor: Locutor): Promise<Locutor> {
    if (supabase) {
      await supabase.from('locutores').upsert([locutor])
    } else {
      const list = getLocalData('ecologica_locutores', mockLocutores)
      const index = list.findIndex(l => l.id === locutor.id)
      if (index >= 0) {
        list[index] = locutor
      } else {
        list.push(locutor)
      }
      setLocalData('ecologica_locutores', list)
    }
    return locutor
  },

  async deleteLocutor(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('locutores').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_locutores', mockLocutores)
      const filtered = list.filter(l => l.id !== id)
      setLocalData('ecologica_locutores', filtered)
    }
  },

  // Programas
  async getProgramas(): Promise<Programa[]> {
    if (supabase) {
      const { data } = await supabase.from('programas').select('*, locutores(*)')
      if (data) {
        return data.map(p => ({
          ...p,
          locutor: p.locutores
        }))
      }
    }
    const localProgramas = getLocalData('ecologica_programas', mockProgramas)
    const localLocutores = getLocalData('ecologica_locutores', mockLocutores)
    return localProgramas.map(p => ({
      ...p,
      locutor: localLocutores.find(l => l.id === p.locutor_id)
    }))
  },

  async savePrograma(programa: Programa): Promise<Programa> {
    if (supabase) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { locutor, ...rest } = programa
      await supabase.from('programas').upsert([rest])
    } else {
      const list = getLocalData('ecologica_programas', mockProgramas)
      const index = list.findIndex(p => p.id === programa.id)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { locutor, ...cleanPrograma } = programa
      if (index >= 0) {
        list[index] = cleanPrograma
      } else {
        list.push(cleanPrograma)
      }
      setLocalData('ecologica_programas', list)
    }
    return programa
  },

  async deletePrograma(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('programas').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_programas', mockProgramas)
      const filtered = list.filter(p => p.id !== id)
      setLocalData('ecologica_programas', filtered)
    }
  },

  // Grade Horária
  async getGrade(): Promise<GradeProgramacao[]> {
    if (supabase) {
      const { data } = await supabase.from('grade_programacao').select('*, programas(*, locutores(*))')
      if (data) {
        return data.map(g => ({
          ...g,
          programa: {
            ...g.programas,
            locutor: g.programas?.locutores
          }
        }))
      }
    }
    const localGrade = getLocalData('ecologica_grade', mockGrade)
    const localProgramas = getLocalData('ecologica_programas', mockProgramas)
    const localLocutores = getLocalData('ecologica_locutores', mockLocutores)

    return localGrade.map(g => {
      const p = localProgramas.find(prog => prog.id === g.programa_id)
      const loc = p ? localLocutores.find(l => l.id === p.locutor_id) : undefined
      return {
        ...g,
        programa: p ? { ...p, locutor: loc } : undefined
      }
    })
  },

  async saveGrade(gradeItem: GradeProgramacao): Promise<GradeProgramacao> {
    if (supabase) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { programa, ...rest } = gradeItem
      await supabase.from('grade_programacao').upsert([rest])
    } else {
      const list = getLocalData('ecologica_grade', mockGrade)
      const index = list.findIndex(g => g.id === gradeItem.id)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { programa, ...cleanGrade } = gradeItem
      if (index >= 0) {
        list[index] = cleanGrade
      } else {
        list.push(cleanGrade)
      }
      setLocalData('ecologica_grade', list)
    }
    return gradeItem
  },

  async deleteGrade(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('grade_programacao').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_grade', mockGrade)
      const filtered = list.filter(g => g.id !== id)
      setLocalData('ecologica_grade', filtered)
    }
  },

  getProgramaNoArAgora(grade: GradeProgramacao[]): GradeProgramacao | null {
    // Horário local de São João del-Rei (GMT-3)
    const now = new Date()
    const diaSemana = now.getDay() // 0-6
    const horaAtualMin = now.getHours() * 60 + now.getMinutes()

    const programaAtual = grade.find(g => {
      if (g.dia_semana !== diaSemana) return false
      
      const [hInit, mInit] = g.hora_inicio.split(':').map(Number)
      const [hEnd, mEnd] = g.hora_fim.split(':').map(Number)
      const initMin = hInit * 60 + mInit
      const endMin = hEnd * 60 + mEnd
      
      return horaAtualMin >= initMin && horaAtualMin < endMin
    })

    return programaAtual || null
  },

  // Notícias
  async getNoticias(): Promise<Noticia[]> {
    if (supabase) {
      const { data } = await supabase.from('noticias').select('*').order('publicado_em', { ascending: false })
      if (data) return data
    }
    return getLocalData('ecologica_noticias', mockNoticias)
  },

  async saveNoticia(noticia: Noticia): Promise<Noticia> {
    if (supabase) {
      await supabase.from('noticias').upsert([noticia])
    } else {
      const list = getLocalData('ecologica_noticias', mockNoticias)
      const index = list.findIndex(n => n.id === noticia.id)
      if (index >= 0) {
        list[index] = noticia
      } else {
        list.unshift(noticia)
      }
      setLocalData('ecologica_noticias', list)
    }
    return noticia
  },

  async deleteNoticia(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('noticias').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_noticias', mockNoticias)
      const filtered = list.filter(n => n.id !== id)
      setLocalData('ecologica_noticias', filtered)
    }
  },

  // Jornais parceiros
  async getArticlesParceiros(): Promise<ArticleParceiro[]> {
    if (supabase) {
      const { data } = await supabase.from('noticias_parceiras').select('*').order('publicado_em', { ascending: false })
      if (data) return data
    }
    return getLocalData('ecologica_articles_parceiros', mockArticlesParceiros)
  },

  async saveArticleParceiro(art: ArticleParceiro): Promise<ArticleParceiro> {
    if (supabase) {
      await supabase.from('noticias_parceiras').upsert([art])
    } else {
      const list = getLocalData('ecologica_articles_parceiros', mockArticlesParceiros)
      const index = list.findIndex(a => a.id === art.id)
      if (index >= 0) {
        list[index] = art
      } else {
        list.unshift(art)
      }
      setLocalData('ecologica_articles_parceiros', list)
    }
    return art
  },

  async deleteArticleParceiro(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('noticias_parceiras').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_articles_parceiros', mockArticlesParceiros)
      const filtered = list.filter(a => a.id !== id)
      setLocalData('ecologica_articles_parceiros', filtered)
    }
  },

  // Patrocinadores
  async getPatrocinadores(): Promise<Patrocinador[]> {
    if (supabase) {
      const { data } = await supabase.from('patrocinadores').select('*').eq('ativo', true)
      if (data) return data
    }
    return getLocalData('ecologica_patrocinadores', mockPatrocinadores)
  },

  async savePatrocinador(patrocinador: Patrocinador): Promise<Patrocinador> {
    if (supabase) {
      await supabase.from('patrocinadores').upsert([patrocinador])
    } else {
      const list = getLocalData('ecologica_patrocinadores', mockPatrocinadores)
      const index = list.findIndex(p => p.id === patrocinador.id)
      if (index >= 0) {
        list[index] = patrocinador
      } else {
        list.push(patrocinador)
      }
      setLocalData('ecologica_patrocinadores', list)
    }
    return patrocinador
  },

  async deletePatrocinador(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('patrocinadores').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_patrocinadores', mockPatrocinadores)
      const filtered = list.filter(p => p.id !== id)
      setLocalData('ecologica_patrocinadores', filtered)
    }
  },

  // Banners
  async getBanners(): Promise<Banner[]> {
    if (supabase) {
      const { data } = await supabase.from('banners').select('*, patrocinadores(*)').eq('ativo', true)
      if (data) {
        return data.map(b => ({
          ...b,
          patrocinador: b.patrocinadores
        }))
      }
    }
    const localBanners = getLocalData('ecologica_banners', mockBanners)
    const localPatrocinadores = getLocalData('ecologica_patrocinadores', mockPatrocinadores)
    return localBanners.map(b => ({
      ...b,
      patrocinador: localPatrocinadores.find(p => p.id === b.patrocinador_id)
    }))
  },

  async saveBanner(banner: Banner): Promise<Banner> {
    if (supabase) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { patrocinador, ...rest } = banner
      await supabase.from('banners').upsert([rest])
    } else {
      const list = getLocalData('ecologica_banners', mockBanners)
      const index = list.findIndex(b => b.id === banner.id)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { patrocinador, ...cleanBanner } = banner
      if (index >= 0) {
        list[index] = cleanBanner
      } else {
        list.push(cleanBanner)
      }
      setLocalData('ecologica_banners', list)
    }
    return banner
  },

  async deleteBanner(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('banners').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_banners', mockBanners)
      const filtered = list.filter(b => b.id !== id)
      setLocalData('ecologica_banners', filtered)
    }
  },

  // Backup & Import/Export
  exportBackupData(): string {
    const data = {
      config: getLocalData('ecologica_config', mockConfig),
      locutores: getLocalData('ecologica_locutores', mockLocutores),
      programas: getLocalData('ecologica_programas', mockProgramas),
      grade: getLocalData('ecologica_grade', mockGrade),
      noticias: getLocalData('ecologica_noticias', mockNoticias),
      patrocinadores: getLocalData('ecologica_patrocinadores', mockPatrocinadores),
      banners: getLocalData('ecologica_banners', mockBanners),
      eventos: getLocalData('ecologica_eventos', mockEventos),
      noticias_parceiras: getLocalData('ecologica_articles_parceiros', mockArticlesParceiros),
    }
    return JSON.stringify(data, null, 2)
  },

  importBackupData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString)
      if (data.config) setLocalData('ecologica_config', data.config)
      if (data.locutores) setLocalData('ecologica_locutores', data.locutores)
      if (data.programas) setLocalData('ecologica_programas', data.programas)
      if (data.grade) setLocalData('ecologica_grade', data.grade)
      if (data.noticias) setLocalData('ecologica_noticias', data.noticias)
      if (data.patrocinadores) setLocalData('ecologica_patrocinadores', data.patrocinadores)
      if (data.banners) setLocalData('ecologica_banners', data.banners)
      if (data.eventos) setLocalData('ecologica_eventos', data.eventos)
      if (data.noticias_parceiras) setLocalData('ecologica_articles_parceiros', data.noticias_parceiras)
      return true
    } catch (err) {
      console.error('Erro ao importar backup:', err)
      return false
    }
  },

  // Eventos
  async getEventos(): Promise<Evento[]> {
    if (supabase) {
      const { data } = await supabase.from('eventos').select('*, fotos_evento(*)')
      if (data) {
        return data.map(e => ({
          ...e,
          fotos: e.fotos_evento?.map((f: { foto_url: string }) => f.foto_url) || []
        }))
      }
    }
    return getLocalData('ecologica_eventos', mockEventos)
  },

  async saveEvento(evento: Evento, novasFotos?: string[]): Promise<Evento> {
    if (supabase) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { fotos, ...rest } = evento
      await supabase.from('eventos').upsert([rest])
      if (novasFotos && novasFotos.length > 0) {
        await supabase.from('fotos_evento').delete().eq('evento_id', evento.id)
        await supabase.from('fotos_evento').insert(
          novasFotos.map(url => ({
            evento_id: evento.id,
            foto_url: url
          }))
        )
      }
    } else {
      const list = getLocalData('ecologica_eventos', mockEventos)
      const index = list.findIndex(e => e.id === evento.id)
      const cleanEvento = {
        ...evento,
        fotos: novasFotos || evento.fotos || []
      }
      if (index >= 0) {
        list[index] = cleanEvento
      } else {
        list.push(cleanEvento)
      }
      setLocalData('ecologica_eventos', list)
    }
    return {
      ...evento,
      fotos: novasFotos || evento.fotos || []
    }
  },

  async deleteEvento(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('eventos').delete().eq('id', id)
    } else {
      const list = getLocalData('ecologica_eventos', mockEventos)
      const filtered = list.filter(e => e.id !== id)
      setLocalData('ecologica_eventos', filtered)
    }
  },

  // Chat
  async getChatMessages(): Promise<MensagemChat[]> {
    if (supabase) {
      const { data } = await supabase.from('mensagens_chat').select('*').eq('ativo', true).order('created_at', { ascending: true })
      if (data) return data
    }
    return runtimeMessages
  },

  async sendChatMessage(msg: Omit<MensagemChat, 'id' | 'criado_em'>): Promise<MensagemChat> {
    const novaMsg: MensagemChat = {
      id: Math.random().toString(),
      ...msg,
      criado_em: new Date().toISOString()
    }
    
    if (supabase) {
      await supabase.from('mensagens_chat').insert([{
        apelido: msg.apelido,
        cidade: msg.cidade,
        mensagem: msg.mensagem,
        destacado: msg.destacado,
        ip_usuario: '127.0.0.1' // In actual code we resolve user IP or hash
      }])
    } else {
      runtimeMessages.push(novaMsg)
      if (runtimeMessages.length > 50) {
        runtimeMessages.shift()
      }
    }
    return novaMsg
  },

  // Pedidos
  async getPedidos(): Promise<PedidoMusica[]> {
    if (supabase) {
      const { data } = await supabase.from('pedidos_musica').select('*').order('criado_em', { ascending: false })
      if (data) return data
    }
    return runtimePedidos
  },

  async sendPedido(pedido: Omit<PedidoMusica, 'id' | 'lido' | 'criado_em'>): Promise<PedidoMusica> {
    const novoPedido: PedidoMusica = {
      id: Math.random().toString(),
      ...pedido,
      lido: false,
      criado_em: new Date().toISOString()
    }

    if (supabase) {
      await supabase.from('pedidos_musica').insert([pedido])
    } else {
      runtimePedidos.unshift(novoPedido)
      if (runtimePedidos.length > 100) {
        runtimePedidos.pop()
      }
    }
    return novoPedido
  },

  // Histórico de Músicas
  async getHistoricoMusicas() {
    if (supabase) {
      const { data } = await supabase.from('historico_musicas').select('*').order('tocado_em', { ascending: false }).limit(20)
      if (data) return data
    }
    return mockHistoricoMusicas
  },

  // Banner metrics (clicks & impressions)
  async registrarClickBanner(bannerId: string) {
    if (supabase) {
      const dataHoje = new Date().toISOString().split('T')[0]
      const { error } = await supabase.rpc('incrementar_click_banner', { banner_id: bannerId, data_dia: dataHoje })
      if (error) {
        await supabase.from('metricas_banners_diarias').upsert({
          banner_id: bannerId,
          data: dataHoje,
          cliques: 1,
          impressoes: 1
        }, { onConflict: 'banner_id,data' })
      }
    } else {
      const clicks = getLocalData<Record<string, number>>('ecologica_banner_clicks', {})
      clicks[bannerId] = (clicks[bannerId] || 0) + 1
      setLocalData('ecologica_banner_clicks', clicks)
    }
    console.log(`Clique registrado para banner ${bannerId}`)
  },

  async registrarImpressaoBanner(bannerId: string) {
    if (supabase) {
      const dataHoje = new Date().toISOString().split('T')[0]
      await supabase.rpc('incrementar_impressao_banner', { banner_id: bannerId, data_dia: dataHoje })
    } else {
      const impressions = getLocalData<Record<string, number>>('ecologica_banner_impressions', {})
      impressions[bannerId] = (impressions[bannerId] || 0) + 1
      setLocalData('ecologica_banner_impressions', impressions)
    }
    console.log(`Impressão registrada para banner ${bannerId}`)
  },

  getBannerClicks(bannerId: string): number {
    const clicks = getLocalData<Record<string, number>>('ecologica_banner_clicks', {})
    return clicks[bannerId] || 0
  },

  getBannerImpressions(bannerId: string): number {
    const impressions = getLocalData<Record<string, number>>('ecologica_banner_impressions', {})
    return impressions[bannerId] || 0
  }
}

const mockConfig = {
  streaming_principal: 'https://server06.srvsh.com.br:7440/',
  streaming_reserva: 'https://server06.srvsh.com.br:7440/stream', // contingency backup stream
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
  sobre_descricao: 'A Rádio Ecológica FM 98,7 é uma das emissoras mais queridas e tradicionais de São João del-Rei, Minas Gerais. Nascida no final da década de 1990 a partir da fusão da antiga Rádio Ambiental FM com outros projetos comunitários locais, consolidou sua outorga definitiva de funcionamento no ano de 1999.\n\nDesde então, a rádio se dedica a levar informação de utilidade pública, valorização do patrimônio histórico local, cidadania e entretenimento de alto nível para toda a comunidade. Conhecida carinhosamente como "A Rádio dos Grandes Clássicos", nossa programação musical foca no resgate das canções flashback nacionais e internacionais que marcaram gerações (décadas de 70, 80, 90 e anos 2000), atendendo a um público adulto exigente e qualificado.',
  missao_texto: 'Promover a conscientização ambiental, valorizar o patrimônio de São João del-Rei e unir as famílias por meio de músicas clássicas selecionadas e jornalismo ético.',
  valores_texto: 'Respeito ao meio ambiente, preservação histórica, honestidade informativa, cidadania, sustentabilidade e carinho no relacionamento com nossos ouvintes.',
  alcance_texto: 'Operando na frequência de 98.7 MHz com antena transmissora de alta qualidade, cobrindo São João del-Rei, Santa Cruz de Minas, Tiradentes e áreas vizinhas.'
}
