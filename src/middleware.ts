import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

/**
 * Middleware do Next.js para interceptar e validar requisições
 * em rotas restritas e garantir que apenas usuários logados acessem o painel.
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Fallback seguro: se o Supabase não estiver configurado no ambiente local/dev,
  // deixa prosseguir para evitar bloqueios de compilação sem as chaves.
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase não configurado. Middleware liberado temporariamente para desenvolvimento.')
    return response
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      },
    },
  })

  // Obtém o usuário de forma segura a partir do cookie (validação direta com a chave criptográfica)
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Proteção do Painel Administrativo
  if (pathname.startsWith('/admin/dashboard')) {
    if (!user) {
      // Redireciona para a tela de login se não houver sessão ativa
      const loginUrl = new URL('/admin', request.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return response
}

export const config = {
  matcher: ['/admin/dashboard/:path*'],
}
