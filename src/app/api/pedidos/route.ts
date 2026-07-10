import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { sanitizeInput } from '@/lib/sanitize'
import { rateLimit } from '@/lib/rateLimiter'
import { logAdminAction } from '@/lib/audit'

const PedidoMusicaSchema = z.object({
  nome_ouvinte: z.string().min(2, 'Nome muito curto.').max(50, 'Nome muito longo.'),
  cidade: z.string().min(2, 'Cidade muito curta.').max(50, 'Cidade muito longa.'),
  musica: z.string().min(2, 'Música muito curta.').max(100, 'Música muito longa.'),
  artista: z.string().min(2, 'Artista muito curto.').max(100, 'Artista muito longo.'),
  dedicatoria: z.string().max(250, 'Dedicatória muito longa.').optional().or(z.literal(''))
})

export async function GET(request: Request) {
  const headers = corsHeaders(request)

  // Apenas locutores ou admins podem ler os pedidos de música enviados
  const auth = await verifyAuth(request)
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const data = await dbServer.getPedidos()
    return NextResponse.json({ data }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao listar pedidos.' }, { status: 500, headers })
  }
}

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // 1. Limitação de Taxa: máximo de 3 pedidos de música por hora por IP
  const ip = getClientIp(request)
  const limiter = await rateLimit(ip, 3, 3600)
  if (!limiter.success) {
    return NextResponse.json(
      { error: 'Você já enviou muitos pedidos de música recentemente. Tente novamente mais tarde.' },
      { status: 429, headers }
    )
  }

  try {
    const body = await request.json()
    const parsed = PedidoMusicaSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    // 2. Sanitização HTML/XSS
    const sanitizedPedido = {
      id: Math.random().toString(),
      nome_ouvinte: sanitizeInput(parsed.data.nome_ouvinte),
      cidade: sanitizeInput(parsed.data.cidade),
      musica: sanitizeInput(parsed.data.musica),
      artista: sanitizeInput(parsed.data.artista),
      dedicatoria: sanitizeInput(parsed.data.dedicatoria || ''),
      lido: false,
      criado_em: new Date().toISOString()
    }

    await dbServer.sendPedido(sanitizedPedido)
    return NextResponse.json({ success: true, data: sanitizedPedido }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao registrar pedido.' }, { status: 500, headers })
  }
}

export async function PUT(request: Request) {
  const headers = corsHeaders(request)

  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  // Apenas locutores ou admins podem marcar pedidos como lidos
  const auth = await verifyAuth(request)
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID não fornecido.' }, { status: 400, headers })
    }

    await dbServer.markPedidoRead(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'locutor@ecologicafm.com.br',
      'Leu pedido de música',
      `ID do pedido: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao atualizar pedido.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
