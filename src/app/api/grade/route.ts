import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

const GradeSchema = z.object({
  id: z.string().min(1),
  programa_id: z.string().min(1, 'Selecione o programa.'),
  dia_semana: z.number().int().min(0).max(6, 'Dia da semana inválido.'),
  hora_inicio: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Hora de início inválida (use o formato HH:MM).'),
  hora_fim: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Hora de término inválida (use o formato HH:MM).')
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getGrade()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao obter grade de programação.' }, { status: 500 })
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
    const parsed = GradeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    await dbServer.saveGrade(parsed.data)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Configurou horário na grade',
      `ID: ${parsed.data.id} | Programa ID: ${parsed.data.programa_id} | Dia: ${parsed.data.dia_semana} (${parsed.data.hora_inicio} - ${parsed.data.hora_fim})`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao salvar horário da grade.' }, { status: 500, headers })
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

    await dbServer.deleteGrade(id)

    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Excluiu horário da grade',
      `ID: ${id}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao deletar horário da grade.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
