import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
// Utiliza a chave de serviço administrativa (Service Role) caso configurada no servidor,
// permitindo a gravação de logs burlando a limitação de escrita do RLS público.
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''

const privilegedSupabase =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          persistSession: false
        }
      })
    : null

/**
 * Registra uma ação administrativa no histórico de auditoria.
 * 
 * @param userId ID do usuário administrador/locutor no Supabase
 * @param email E-mail do usuário
 * @param acao Ação realizada (ex: "Excluiu notícia", "Alterou banner")
 * @param detalhes Detalhes adicionais (ex: ID do banner, título original)
 * @param ip IP de origem do administrador
 */
export async function logAdminAction(
  userId: string,
  email: string,
  acao: string,
  detalhes: string,
  ip: string
): Promise<void> {
  const timestamp = new Date().toISOString()
  console.log(
    `[AUDIT LOG] [${timestamp}] Usuário: ${email} (${userId}) | Ação: ${acao} | IP: ${ip} | Detalhes: ${detalhes}`
  )

  if (privilegedSupabase) {
    try {
      const { error } = await privilegedSupabase.from('audit_logs').insert({
        user_id: userId,
        email,
        acao,
        detalhes,
        ip
      })
      if (error) {
        console.error('Erro ao salvar log de auditoria no Supabase:', error.message)
      }
    } catch (err) {
      console.error('Erro na requisição do log de auditoria:', err)
    }
  } else {
    // Fallback local utilizando o banco KV para desenvolvimento
    try {
      const { kvGet, kvSet } = require('./kv')
      const logs = (await kvGet('audit_logs')) || []
      logs.unshift({
        id: 'log_' + Math.random().toString(36).substr(2, 9),
        user_id: userId,
        email,
        acao,
        detalhes,
        ip,
        criado_em: timestamp
      })
      // Mantém apenas os últimos 1000 logs em desenvolvimento local
      await kvSet('audit_logs', logs.slice(0, 1000))
    } catch (err) {
      console.error('Erro ao persistir log de auditoria local:', err)
    }
  }
}
