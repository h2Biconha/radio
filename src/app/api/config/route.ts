import { NextResponse } from 'next/server'
import { z } from 'zod'
import { dbServer } from '@/lib/dbServer'
import { verifyAuth, csrfCheck, corsHeaders, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

// Esqueleto de validação Zod para as configurações
const ConfigSchema = z.object({
  streaming_principal: z.string().url('URL do streaming principal inválida.'),
  streaming_reserva: z.string().url('URL do streaming reserva inválida.').optional().or(z.literal('')),
  whatsapp_numero: z.string().min(8, 'Número do WhatsApp muito curto.'),
  whatsapp_mensagem_padrao: z.string().optional(),
  ga_id: z.string().optional(),
  spotify_is_active: z.boolean().optional(),
  spotify_track_id: z.string().optional(),
  spotify_track_title: z.string().optional(),
  spotify_track_artist: z.string().optional(),
  spotify_track_cover: z.string().optional(),
  site_slogan: z.string().optional(),
  site_slogan_completo: z.string().optional(),
  site_telefone: z.string().optional(),
  site_email: z.string().email('E-mail inválido.').optional().or(z.literal('')),
  site_endereco: z.string().optional(),
  site_instagram: z.string().url('Link do Instagram inválido.').optional().or(z.literal('')),
  site_facebook: z.string().url('Link do Facebook inválido.').optional().or(z.literal('')),
  site_youtube: z.string().url('Link do YouTube inválido.').optional().or(z.literal('')),
  logo_url: z.string().optional(),
  sobre_titulo: z.string().optional(),
  sobre_descricao: z.string().optional(),
  missao_texto: z.string().optional(),
  valores_texto: z.string().optional(),
  alcance_texto: z.string().optional()
})

export async function GET(request: Request) {
  try {
    const data = await dbServer.getConfig()
    return NextResponse.json({ data }, { headers: corsHeaders(request) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao carregar configurações.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // 1. Validação CSRF
  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha na validação CSRF. Requisição bloqueada.' }, { status: 403, headers })
  }

  // 2. Validação de Autorização (Apenas Admin)
  const auth = await verifyAuth(request, 'admin')
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const body = await request.json()
    
    // 3. Validação de Dados com Zod
    const parsed = ConfigSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.', details: parsed.error.format() }, { status: 400, headers })
    }

    // 4. Salvar dados
    await dbServer.saveConfig(parsed.data)

    // 5. Registrar log de auditoria
    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Alterou configurações do portal',
      `Streaming: ${parsed.data.streaming_principal} | WhatsApp: ${parsed.data.whatsapp_numero}`,
      ip
    )

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Erro ao salvar configurações.' }, { status: 500, headers })
  }
}

// Suporte a requisições preflight OPTIONS
export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
