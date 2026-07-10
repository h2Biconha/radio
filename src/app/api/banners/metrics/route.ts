import { NextResponse } from 'next/server'
import { z } from 'zod'
import { kvGet, kvSet } from '@/lib/kv'
import { corsHeaders, csrfCheck, getClientIp } from '@/lib/apiHelpers'
import { rateLimit } from '@/lib/rateLimiter'

const MetricsSchema = z.object({
  action: z.enum(['click', 'impression']),
  bannerId: z.string().min(1, 'ID do banner é obrigatório.')
})

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // Rate Limiting para evitar inflação artificial de cliques e impressões (máximo de 60 requisições por minuto por IP)
  const ip = getClientIp(request)
  const limiter = await rateLimit(ip, 60, 60)
  if (!limiter.success) {
    return NextResponse.json({ error: 'Muitas métricas enviadas.' }, { status: 429, headers })
  }

  try {
    const body = await request.json()
    const parsed = MetricsSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400, headers })
    }

    const { action, bannerId } = parsed.data
    const key = `${action}s_banner_${bannerId}`

    // Incrementa métrica no KV (Supabase não possui RLS público para essa escrita direta, usamos KV)
    const current = (await kvGet(key)) as number || 0
    await kvSet(key, current + 1)

    return NextResponse.json({ success: true }, { headers })
  } catch (err) {
    console.error('Erro ao registrar métrica de banner:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
