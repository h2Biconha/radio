import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Cria o cliente do Supabase para execução no lado do servidor (Route Handlers e Server Components).
 * Gerencia a leitura e escrita automatizada dos cookies de sessão.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  if (!supabaseUrl || !supabaseAnonKey) {
    return null
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // O método setAll pode disparar exceções se chamado dentro de Server Components estáticos.
          // Isso pode ser ignorado caso haja um middleware atualizando as sessões.
        }
      },
    },
  })
}
