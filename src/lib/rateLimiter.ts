import { kvGet, kvSet } from './kv'

// Cache em memória para fallback local
const localCache = new Map<string, { count: number; resetTime: number }>()

interface RateLimitResponse {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Limitador de taxa (Rate Limiting) de requisições baseado no IP do cliente.
 * Utiliza o Vercel KV (Redis) em produção e fallback em memória localmente.
 * 
 * @param ip IP do cliente
 * @param limit Número máximo de requisições permitidas
 * @param durationSeconds Período de tempo em segundos
 */
export async function rateLimit(
  ip: string,
  limit: number,
  durationSeconds: number
): Promise<RateLimitResponse> {
  const key = `ratelimit:${ip}`
  const now = Math.floor(Date.now() / 1000)

  const hasKV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
  let current: { count: number; resetTime: number } | null = null

  if (hasKV) {
    try {
      current = (await kvGet(key)) as { count: number; resetTime: number } | null
    } catch (err) {
      console.error('Falha ao ler Vercel KV no rate limiter:', err)
    }
  } else {
    current = localCache.get(key) || null
  }

  // Se não existir registro ou expirou, inicia um novo ciclo
  if (!current || now > current.resetTime) {
    const newEntry = { count: 1, resetTime: now + durationSeconds }
    if (hasKV) {
      try {
        await kvSet(key, newEntry)
      } catch (err) {
        console.error('Falha ao escrever Vercel KV no rate limiter:', err)
      }
    } else {
      localCache.set(key, newEntry)
    }
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: now + durationSeconds
    }
  }

  // Se atingiu o limite, recusa requisição
  if (current.count >= limit) {
    return {
      success: false,
      limit,
      remaining: 0,
      reset: current.resetTime
    }
  }

  // Incrementa contagem do IP
  const updatedEntry = { count: current.count + 1, resetTime: current.resetTime }
  if (hasKV) {
    try {
      await kvSet(key, updatedEntry)
    } catch (err) {
      console.error('Falha ao atualizar Vercel KV no rate limiter:', err)
    }
  } else {
    localCache.set(key, updatedEntry)
  }

  return {
    success: true,
    limit,
    remaining: limit - updatedEntry.count,
    reset: current.resetTime
  }
}
