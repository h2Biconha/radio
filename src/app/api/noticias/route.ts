import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

const NoticiaSchema = z.object({
  id: z.string(),
  titulo: z.string().min(5, 'O título deve ter pelo menos 5 caracteres.').max(200),
  subtitulo: z.string().optional().or(z.literal('')),
  conteudo: z.string().min(10, 'O conteúdo deve ter pelo menos 10 caracteres.'),
  categoria: z.string().min(2, 'Informe a categoria.'),
  tags: z.array(z.string()).optional(),
  imagem_destaque: z.string().url('A imagem de destaque deve ser uma URL válida.'),
  is_destaque: z.boolean().optional().default(false),
  is_urgente: z.boolean().optional().default(false),
  visualizacoes: z.number().optional().default(0),
  slug: z.string().min(3),
  publicado_em: z.string()
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getNoticias()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao listar notícias.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  const auth = await verifyAuth(request, 'admin')
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const body = await request.json()
    const parsed = NoticiaSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    await dbServer.saveNoticia(parsed.data)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Publicou/Atualizou notícia',
      `ID: ${parsed.data.id} | Título: ${parsed.data.titulo}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao salvar notícia.' }, { status: 500, headers })
  }
}

export async function DELETE(request: Request) {
  const headers = corsHeaders(request)

  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  const auth = await verifyAuth(request, 'admin')
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID não fornecido.' }, { status: 400, headers })
    }

    await dbServer.deleteNoticia(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Excluiu notícia',
      `ID da notícia: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao deletar notícia.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
