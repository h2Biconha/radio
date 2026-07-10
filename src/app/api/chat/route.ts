import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { sanitizeInput } from '@/lib/sanitize'
import { rateLimit } from '@/lib/rateLimiter'
import { logAdminAction } from '@/lib/audit'

const ChatMessageSchema = z.object({
  apelido: z.string().min(2, 'O apelido deve ter pelo menos 2 caracteres.').max(30, 'O apelido deve ter no máximo 30 caracteres.'),
  cidade: z.string().min(2, 'A cidade deve ter pelo menos 2 caracteres.').max(50, 'A cidade deve ter no máximo 50 caracteres.'),
  mensagem: z.string().min(2, 'A mensagem deve ter pelo menos 2 caracteres.').max(300, 'A mensagem deve ter no máximo 300 caracteres.')
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getChatMessages()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao obter mensagens do chat.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // 1. Limitação de Taxa (Rate Limiting) por IP
  const ip = getClientIp(request)
  const limiter = await rateLimit(ip, 5, 60) // Limite de 5 mensagens por minuto
  if (!limiter.success) {
    return NextResponse.json(
      { error: `Muitas requisições. Tente novamente em alguns segundos.` },
      { status: 429, headers }
    )
  }

  try {
    const body = await request.json()
    const parsed = ChatMessageSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    // 2. Higienização de Entrada (XSS Protection)
    const sanitizedMessage = {
      id: Math.random().toString(),
      apelido: sanitizeInput(parsed.data.apelido),
      cidade: sanitizeInput(parsed.data.cidade),
      mensagem: sanitizeInput(parsed.data.mensagem),
      destacado: false,
      criado_em: new Date().toISOString()
    }

    await dbServer.sendChatMessage(sanitizedMessage)
    return NextResponse.json({ success: true, data: sanitizedMessage }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao enviar mensagem.' }, { status: 500, headers })
  }
}

export async function DELETE(request: Request) {
  const headers = corsHeaders(request)

  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  // Locutores ou Admins podem moderar mensagens do chat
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

    await dbServer.deleteChatMessage(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'locutor@ecologicafm.com.br',
      'Moderou chat - Excluiu mensagem',
      `ID da mensagem: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao deletar mensagem.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
