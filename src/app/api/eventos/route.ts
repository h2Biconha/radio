import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

const EventoSchema = z.object({
  id: z.string().min(1),
  titulo: z.string().min(3, 'Título do evento muito curto.').max(100),
  descricao: z.string().min(5, 'A descrição deve ter pelo menos 5 caracteres.'),
  data_evento: z.string().min(4, 'Data inválida.'),
  categoria: z.string().min(2, 'Informe a categoria.'),
  foto_capa: z.string().url('URL da foto de capa inválida.'),
  fotos: z.array(z.string().url('Todas as fotos do evento devem ser URLs válidas.')).optional()
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getEventos()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao obter eventos.' }, { status: 500 })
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
    const parsed = EventoSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    await dbServer.saveEvento(parsed.data)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Configurou evento/cobertura fotográfica',
      `ID: ${parsed.data.id} | Título: ${parsed.data.titulo}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao salvar evento.' }, { status: 500, headers })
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

    await dbServer.deleteEvento(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Excluiu evento/cobertura fotográfica',
      `ID: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao deletar evento.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
