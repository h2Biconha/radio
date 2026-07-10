import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

const BannerSchema = z.object({
  id: z.string(),
  patrocinador_id: z.string().min(1, 'ID do patrocinador é obrigatório.'),
  tipo: z.enum(['topo_cabecalho', 'entre_player_noticias', 'entre_noticias', 'lateral_noticias']),
  imagem_url: z.string().url('URL da imagem/vídeo inválida.'),
  link_destino: z.string().url('URL de destino inválida.'),
  ativo: z.boolean().optional().default(true)
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getBanners()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao listar banners.' }, { status: 500 })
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
    const parsed = BannerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    await dbServer.saveBanner(parsed.data)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Configurou banner de publicidade',
      `ID: ${parsed.data.id} | Tipo: ${parsed.data.tipo} | Link: ${parsed.data.link_destino}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao salvar banner.' }, { status: 500, headers })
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

    await dbServer.deleteBanner(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Excluiu banner',
      `ID do banner: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao deletar banner.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
