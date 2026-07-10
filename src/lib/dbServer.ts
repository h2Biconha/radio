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
  },
  locutores: [
    { id: 'l1', nome: 'Valdir Gomes', bio: 'Radialista com mais de 30 anos de carreira no Campo das Vertentes. Apaixonado por jornalismo comunitário e flashbacks.', foto_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200' },
    { id: 'l2', nome: 'Bebeto', bio: 'Cronista esportivo com análises táticas e muita descontração sobre o futebol mineiro e nacional.', foto_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200' },
    { id: 'l3', nome: 'Miguel', bio: 'Jovem talento cobrindo a cena esportiva regional, acompanhando os atletas de São João del-Rei.', foto_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200&h=200' },
    { id: 'l4', nome: 'Carlinho', bio: 'O locutor da noite! Traz alegria, recados e muito carinho para os ouvintes nos bairros.', foto_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200' }
  ],
  programas: [
    { id: 'p1', nome: 'Programa Valdir Gomes', descricao: 'Notícias locais, nacionais, entrevistas e clássicos que marcaram gerações.', locutor_id: 'l1', foto_url: 'https://images.unsplash.com/photo-1585699324551-f6c309eed262?auto=format&fit=crop&q=80&w=500' },
    { id: 'p2', nome: 'Tabelinha Infernal', descricao: 'Análise ácida, gols da rodada, placar nacional e tudo sobre futebol.', locutor_id: 'l2', foto_url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=500' },
    { id: 'p3', nome: 'Esporte Local', descricao: 'Campeonatos de futebol amador, ciclismo, corrida e as promessas das Vertentes.', locutor_id: 'l3', foto_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=500' },
    { id: 'p4', nome: 'Show dos Bairros', descricao: 'Grande participação popular com recados, ofertas, abraços e músicas românticas.', locutor_id: 'l4', foto_url: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&q=80&w=500' },
    { id: 'p5', nome: 'Conexão Rap', descricao: 'Cultura hip-hop, grandes sucessos nacionais/internacionais e recados do sabadão.', locutor_id: 'l4', foto_url: 'https://images.unsplash.com/photo-1484755560695-a4c7300c5c29?auto=format&fit=crop&q=80&w=500' },
    { id: 'p6', nome: 'Programa Espírita', descricao: 'Mensagens de fé, reflexões doutrinárias e preces para acalmar a alma no fim de tarde.', locutor_id: 'l1', foto_url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=500' }
  ],
  grade: [
    ...[1, 2, 3, 4, 5].flatMap(dia => [
      { id: `g-valdir-${dia}`, programa_id: 'p1', dia_semana: dia, hora_inicio: '09:00', hora_fim: '11:00' },
      { id: `g-tabela-${dia}`, programa_id: 'p2', dia_semana: dia, hora_inicio: '11:00', hora_fim: '11:30' },
      { id: `g-esporte-${dia}`, programa_id: 'p3', dia_semana: dia, hora_inicio: '16:30', hora_fim: '17:00' },
      { id: `g-show-${dia}`, programa_id: 'p4', dia_semana: dia, hora_inicio: '20:00', hora_fim: '23:00' }
    ]),
    { id: 'g-rap-6', programa_id: 'p5', dia_semana: 6, hora_inicio: '14:00', hora_fim: '16:00' },
    { id: 'g-espirita-6', programa_id: 'p6', dia_semana: 6, hora_inicio: '16:00', hora_fim: '17:00' }
  ],
  noticias: [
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
  ],
  articles_parceiros: [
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
      resumo: 'Chefes de renome nacional e internacional confirmam presença na edição deste ano, que promete focar em sustentabilidade gastronomica.'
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
  ],
  patrocinadores: [
    { id: 's1', nome: 'Supermercado Bergão', logo_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'O maior supermercado de São João del-Rei, com preços baixos e compromisso social.', site_link: 'https://google.com', ativo: true },
    { id: 's2', nome: 'Farmácia Aliança', logo_url: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'Sua saúde em boas mãos há mais de 40 anos no Campo das Vertentes.', site_link: 'https://google.com', ativo: true },
    { id: 's3', nome: 'Vertente Solar', logo_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=150&h=150', descricao: 'Energia limpa, economia e tecnologia sustentável para sua empresa ou residência.', site_link: 'https://google.com', ativo: true }
  ],
  banners: [
    { id: 'b1', patrocinador_id: 's1', tipo: 'topo_cabecalho', imagem_url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?auto=format&fit=crop&q=80&w=1200&h=200', link_destino: 'https://google.com', ativo: true },
    { id: 'b2', patrocinador_id: 's3', tipo: 'entre_player_noticias', imagem_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=1200&h=250', link_destino: 'https://google.com', ativo: true },
    { id: 'b3', patrocinador_id: 's2', tipo: 'entre_noticias', imagem_url: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=1200&h=200', link_destino: 'https://google.com', ativo: true },
    { id: 'b4', patrocinador_id: 's1', tipo: 'lateral_noticias', imagem_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300&h=250', link_destino: 'https://google.com', ativo: true }
  ],
  eventos: [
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
  ],
  messages: [
    { id: 'm1', apelido: 'Antônio', cidade: 'São João del-Rei', mensagem: 'Melhor rádio da região! Toca um flashback da banda Queen para nós.', destacado: false, criado_em: new Date(Date.now() - 600000).toISOString() },
    { id: 'm2', apelido: 'Maria Eduarda', cidade: 'Tiradentes', mensagem: 'Programa do Valdir é muito informativo! Ouvindo aqui do trabalho.', destacado: true, criado_em: new Date(Date.now() - 300000).toISOString() }
  ],
  pedidos: [
    { id: 'p_m1', nome_ouvinte: 'João Silva', cidade: 'São João del-Rei', musica: 'Hotel California', artista: 'Eagles', dedicatoria: 'Para minha esposa Maria, ouvindo a Ecológica!', lido: false, criado_em: new Date(Date.now() - 1200000).toISOString() }
  ]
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
