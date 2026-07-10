import { describe, it, expect, vi, beforeEach } from 'vitest'
import { sanitizeInput } from '../lib/sanitize'
import { rateLimit } from '../lib/rateLimiter'
import { csrfCheck, corsHeaders } from '../lib/apiHelpers'

describe('Filtro de Segurança XSS (sanitizeInput)', () => {
  it('deve escapar tags de script maliciosas', () => {
    const input = 'Olá <script>alert("XSS")</script> mundo!'
    const output = sanitizeInput(input)
    expect(output).toContain('&lt;script&gt;')
    expect(output).toContain('&lt;&#x2F;script&gt;')
    expect(output).not.toContain('<script>')
  })

  it('deve escapar aspas e barras para evitar injeções de atributos', () => {
    const input = 'x" onerror="alert(1)"'
    const output = sanitizeInput(input)
    expect(output).toContain('&quot;')
    expect(output).not.toContain('"')
  })

  it('deve manter texto seguro sem tags de HTML especial', () => {
    const input = 'Texto seguro limpo com acentos!'
    expect(sanitizeInput(input)).toBe(input)
  })

  it('deve lidar com strings vazias graciosamente', () => {
    expect(sanitizeInput('')).toBe('')
  })
})

describe('Limitador de Taxa de Requisição (rateLimit)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
  })

  it('deve permitir requisições dentro do limite estabelecido', async () => {
    const ip = '192.168.1.1'
    // Limite de 2 requisições por 60 segundos
    const res1 = await rateLimit(ip, 2, 60)
    expect(res1.success).toBe(true)

    const res2 = await rateLimit(ip, 2, 60)
    expect(res2.success).toBe(true)
  })

  it('deve bloquear requisições que excedam o limite', async () => {
    const ip = '192.168.1.2'
    await rateLimit(ip, 2, 60)
    await rateLimit(ip, 2, 60)
    
    const res3 = await rateLimit(ip, 2, 60)
    expect(res3.success).toBe(false)
  })
})

describe('Auxiliares de Segurança HTTP (apiHelpers)', () => {
  it('deve validar requisições sem tokens CSRF suspeitos', () => {
    const requestMock = {
      method: 'GET',
      headers: new Headers({
        Referer: 'https://radioecologicafm.com.br/admin'
      })
    } as unknown as Request

    expect(csrfCheck(requestMock)).toBe(true)
  })

  it('deve retornar cabeçalhos CORS corretos para a origem da rádio', () => {
    const requestMock = {
      headers: new Headers({
        Origin: 'https://radioecologicafm.com.br'
      })
    } as unknown as Request

    const headers = corsHeaders(requestMock)
    expect(headers['Access-Control-Allow-Origin']).toBe('https://radioecologicafm.com.br')
    expect(headers['Access-Control-Allow-Methods']).toContain('GET')
  })
})
