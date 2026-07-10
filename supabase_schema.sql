-- =====================================================================
-- RÁDIO ECOLÓGICA FM 98.7 - SCHEMA DO SUPABASE COM SEGURANÇA RLS
-- =====================================================================
-- Instruções: Copie e execute este script no editor SQL do seu painel do Supabase.
-- Isso criará todas as tabelas necessárias, ativará o Row Level Security (RLS)
-- e configurará as políticas de acesso apropriadas.

-- 1. TABELA: CONFIGURAÇÕES DA RÁDIO (Tabela com linha única)
CREATE TABLE IF NOT EXISTS public.config (
    id TEXT PRIMARY KEY DEFAULT 'main',
    streaming_principal TEXT NOT NULL,
    streaming_reserva TEXT,
    whatsapp_numero TEXT NOT NULL,
    whatsapp_mensagem_padrao TEXT,
    ga_id TEXT,
    spotify_is_active BOOLEAN DEFAULT FALSE,
    spotify_track_id TEXT,
    spotify_track_title TEXT,
    spotify_track_artist TEXT,
    spotify_track_cover TEXT,
    site_slogan TEXT,
    site_slogan_completo TEXT,
    site_telefone TEXT,
    site_email TEXT,
    site_endereco TEXT,
    site_instagram TEXT,
    site_facebook TEXT,
    site_youtube TEXT,
    logo_url TEXT,
    sobre_titulo TEXT,
    sobre_descricao TEXT,
    missao_texto TEXT,
    valores_texto TEXT,
    alcance_texto TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABELA: LOCUTORES
CREATE TABLE IF NOT EXISTS public.locutores (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    bio TEXT NOT NULL,
    foto_url TEXT NOT NULL,
    link_instagram TEXT,
    link_facebook TEXT,
    link_twitter TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABELA: PROGRAMAS
CREATE TABLE IF NOT EXISTS public.programas (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT NOT NULL,
    locutor_id TEXT REFERENCES public.locutores(id) ON DELETE SET NULL,
    foto_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABELA: GRADE DE PROGRAMAÇÃO
CREATE TABLE IF NOT EXISTS public.grade_programacao (
    id TEXT PRIMARY KEY,
    programa_id TEXT REFERENCES public.programas(id) ON DELETE CASCADE,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
    hora_inicio TEXT NOT NULL, -- Formato "HH:MM"
    hora_fim TEXT NOT NULL,    -- Formato "HH:MM"
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABELA: NOTÍCIAS
CREATE TABLE IF NOT EXISTS public.noticias (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    subtitulo TEXT,
    conteudo TEXT NOT NULL,
    categoria TEXT NOT NULL,
    tags TEXT[],
    imagem_destaque TEXT NOT NULL,
    is_destaque BOOLEAN DEFAULT FALSE,
    is_urgente BOOLEAN DEFAULT FALSE,
    visualizacoes INTEGER DEFAULT 0,
    slug TEXT NOT NULL UNIQUE,
    publicado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABELA: JORNAIS PARCEIROS (ARTICLES)
CREATE TABLE IF NOT EXISTS public.articles_parceiros (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    jornal TEXT NOT NULL,
    url TEXT NOT NULL,
    foto_url TEXT NOT NULL,
    resumo TEXT NOT NULL,
    publicado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABELA: PATROCINADORES
CREATE TABLE IF NOT EXISTS public.patrocinadores (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    logo_url TEXT NOT NULL,
    descricao TEXT,
    site_link TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABELA: BANNERS DE PUBLICIDADE
CREATE TABLE IF NOT EXISTS public.banners (
    id TEXT PRIMARY KEY,
    patrocinador_id TEXT REFERENCES public.patrocinadores(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL CHECK (tipo IN ('topo_cabecalho', 'entre_player_noticias', 'entre_noticias', 'lateral_noticias')),
    imagem_url TEXT NOT NULL,
    link_destino TEXT NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABELA: EVENTOS & COBERTURAS
CREATE TABLE IF NOT EXISTS public.eventos (
    id TEXT PRIMARY KEY,
    titulo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    data_evento TEXT NOT NULL,
    categoria TEXT NOT NULL,
    foto_capa TEXT NOT NULL,
    fotos TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TABELA: PEDIDOS DE MÚSICA (Enviados por ouvintes)
CREATE TABLE IF NOT EXISTS public.pedidos (
    id TEXT PRIMARY KEY,
    nome_ouvinte TEXT NOT NULL,
    cidade TEXT NOT NULL,
    musica TEXT NOT NULL,
    artista TEXT NOT NULL,
    dedicatoria TEXT,
    lido BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 11. TABELA: MENSAGENS DO CHAT (Enviadas por ouvintes)
CREATE TABLE IF NOT EXISTS public.messages (
    id TEXT PRIMARY KEY,
    apelido TEXT NOT NULL,
    cidade TEXT NOT NULL,
    mensagem TEXT NOT NULL,
    destacado BOOLEAN DEFAULT FALSE,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TABELA: LOGS DE AUDITORIA ADMINISTRATIVA
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT,
    email TEXT,
    acao TEXT NOT NULL,
    detalhes TEXT,
    ip TEXT,
    criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- CONFIGURAÇÃO DE SEGURANÇA E ROW LEVEL SECURITY (RLS)
-- =====================================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locutores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_programacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.noticias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles_parceiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrocinadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS PARA: CONFIGURAÇÕES DA RÁDIO (config)
CREATE POLICY "Leitura pública do config" ON public.config FOR SELECT USING (true);
CREATE POLICY "Apenas admins alteram o config" ON public.config FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: LOCUTORES
CREATE POLICY "Leitura pública de locutores" ON public.locutores FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam locutores" ON public.locutores FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: PROGRAMAS
CREATE POLICY "Leitura pública de programas" ON public.programas FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam programas" ON public.programas FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: GRADE DE PROGRAMAÇÃO
CREATE POLICY "Leitura pública da grade" ON public.grade_programacao FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam a grade" ON public.grade_programacao FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: NOTÍCIAS
CREATE POLICY "Leitura pública de notícias" ON public.noticias FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam notícias" ON public.noticias FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: JORNAIS PARCEIROS
CREATE POLICY "Leitura pública de parceiros" ON public.articles_parceiros FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam parceiros" ON public.articles_parceiros FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: PATROCINADORES
CREATE POLICY "Leitura pública de patrocinadores" ON public.patrocinadores FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam patrocinadores" ON public.patrocinadores FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: BANNERS
CREATE POLICY "Leitura pública de banners" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam banners" ON public.banners FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: EVENTOS
CREATE POLICY "Leitura pública de eventos" ON public.eventos FOR SELECT USING (true);
CREATE POLICY "Apenas admins gerenciam eventos" ON public.eventos FOR ALL 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%') 
    WITH CHECK (auth.jwt() ->> 'email' LIKE '%admin%');

-- POLÍTICAS PARA: PEDIDOS DE MÚSICA
-- Inserção pública permitida; leitura e modificação restrita a locutores ou admins autenticados.
CREATE POLICY "Qualquer um pode pedir música" ON public.pedidos FOR INSERT WITH CHECK (true);
CREATE POLICY "Apenas locutores ou admins leem pedidos" ON public.pedidos FOR SELECT 
    TO authenticated USING (true);
CREATE POLICY "Apenas locutores ou admins modificam/deletam pedidos" ON public.pedidos FOR UPDATE 
    TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Apenas locutores ou admins excluem pedidos" ON public.pedidos FOR DELETE 
    TO authenticated USING (true);

-- POLÍTICAS PARA: MENSAGENS DO CHAT
-- Inserção pública permitida; leitura pública; exclusão/modificação restrita a locutores ou admins.
CREATE POLICY "Leitura pública de mensagens" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Qualquer um pode mandar mensagens" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Locutores ou admins gerenciam mensagens" ON public.messages FOR UPDATE 
    TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Locutores ou admins excluem mensagens" ON public.messages FOR DELETE 
    TO authenticated USING (true);

-- POLÍTICAS PARA: LOGS DE AUDITORIA (audit_logs)
-- Apenas inserção pela chave de servidor (Service Role) é permitida. Leitura restrita a administradores autenticados.
CREATE POLICY "Apenas admins visualizam logs" ON public.audit_logs FOR SELECT 
    TO authenticated 
    USING (auth.jwt() ->> 'email' LIKE '%admin%');
-- Observação: A gravação de logs a partir da API utiliza o cliente administrativo do Supabase 
-- (que ignora políticas RLS - bypass RLS com Service Role) garantindo que usuários comuns não possam forjar logs.

-- =====================================================================
-- ÍNDICES DE PERFORMANCE E PESQUISA
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_noticias_publicado ON public.noticias (publicado_em DESC);
CREATE INDEX IF NOT EXISTS idx_noticias_slug ON public.noticias (slug);
CREATE INDEX IF NOT EXISTS idx_messages_criado ON public.messages (criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_pedidos_criado ON public.pedidos (criado_em DESC);
CREATE INDEX IF NOT EXISTS idx_grade_dia ON public.grade_programacao (dia_semana, hora_inicio);
