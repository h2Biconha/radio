import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from './supabaseServer'

/**
 * Coleta o endereço IP real do cliente a partir dos cabeçalhos do proxy/Vercel.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return '127.0.0.1'
}

/**
 * Retorna os cabeçalhos de CORS restritivos.
 * Permite apenas requisições originárias de domínios confiáveis do site.
 */
export function corsHeaders(request: Request) {
  const origin = request.headers.get('origin') || ''
  const allowedOrigins = [
    'https://radioecologicafm.com.br',
    'https://www.radioecologicafm.com.br',
  ]

  // Permite localhost em desenvolvimento
  if (
    process.env.NODE_ENV === 'development' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL
  ) {
    if (
      origin.startsWith('http://localhost:') ||
      origin.startsWith('http://127.0.0.1:')
    ) {
      return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      }
    }
  }

  const isAllowed = allowedOrigins.includes(origin)
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : allowedOrigins[0],
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  }
}

/**
 * Validação de proteção contra Cross-Site Request Forgery (CSRF).
 * Garante que a origem da requisição coincide com o host receptor.
 */
export function csrfCheck(request: Request): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return true
  }

  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  const forwardedHost = request.headers.get('x-forwarded-host')

  if (!origin) {
    return true // Requisições diretas de back-to-back
  }

  const targetHost = forwardedHost || host || ''
  const originUrl = new URL(origin)

  if (process.env.NODE_ENV === 'development') {
    if (
      originUrl.hostname === 'localhost' ||
      originUrl.hostname === '127.0.0.1'
    ) {
      return true
    }
  }

  return originUrl.host === targetHost
}

interface VerifyAuthResponse {
  authenticated: boolean
  user: any
  role: 'admin' | 'locutor' | null
}

/**
 * Valida a sessão ativa do usuário com o Supabase e seu nível de acesso (RBAC).
 * 
 * @param request Objeto da requisição HTTP
 * @param requiredRole Permissão exigida ('admin' ou 'locutor')
 */
export async function verifyAuth(
  request: Request,
  requiredRole?: 'admin' | 'locutor'
): Promise<VerifyAuthResponse> {
  const supabase = await createSupabaseServerClient()

  // Se o Supabase não estiver configurado (desenvolvimento local sem banco ativo),
  // assume privilégio administrativo simulado.
  if (!supabase) {
    return {
      authenticated: true,
      user: { id: 'dev_user_id', email: 'admin@ecologicafm.com.br' },
      role: 'admin',
    }
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return { authenticated: false, user: null, role: null }
  }

  // Determina o papel com base nos metadados do usuário ou fallback pelo e-mail
  const role =
    user.user_metadata?.role ||
    (user.email?.toLowerCase().includes('admin') ? 'admin' : 'locutor')

  // Verifica se o usuário possui a permissão exigida
  if (requiredRole === 'admin' && role !== 'admin') {
    return { authenticated: false, user, role }
  }

  return { authenticated: true, user, role }
}
