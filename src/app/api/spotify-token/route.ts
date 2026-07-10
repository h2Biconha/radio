import { NextResponse } from 'next/server'
import { corsHeaders, csrfCheck } from '@/lib/apiHelpers'

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // Proteção CSRF para requisição de token
  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID
  const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET

  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('Credenciais do Spotify não configuradas nas variáveis de ambiente.')
    return NextResponse.json(
      { error: 'Serviço do Spotify indisponível no momento.' },
      { status: 503, headers }
    )
  }

  try {
    const body = await request.json()
    const { code, refreshToken, redirectUri } = body

    // 1. Troca de código por token (Authorization Code Flow)
    if (code) {
      if (!redirectUri) {
        return NextResponse.json(
          { error: 'redirectUri é obrigatória para a troca do código.' },
          { status: 400, headers }
        )
      }

      const params = new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri
      })

      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization:
            'Basic ' +
            Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
        },
        body: params
      })

      if (!res.ok) {
        const errText = await res.text()
        console.error('Erro do Spotify na troca de token:', errText)
        return NextResponse.json(
          { error: 'Falha ao trocar código pelo token.' },
          { status: res.status, headers }
        )
      }

      const data = await res.json()
      return NextResponse.json(data, { headers })
    }

    // 2. Renovação do token (Refresh Token Flow)
    if (refreshToken) {
      const params = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      })

      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization:
            'Basic ' +
            Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
        },
        body: params
      })

      if (!res.ok) {
        const errText = await res.text()
        console.error('Erro do Spotify ao renovar token:', errText)
        return NextResponse.json(
          { error: 'Falha ao renovar o token.' },
          { status: res.status, headers }
        )
      }

      const data = await res.json()
      return NextResponse.json(data, { headers })
    }

    return NextResponse.json(
      { error: 'Parâmetros inválidos. Envie code ou refreshToken.' },
      { status: 400, headers }
    )
  } catch (err) {
    console.error('Erro na rota de token do Spotify:', err)
    return NextResponse.json(
      { error: 'Erro interno ao processar o token.' },
      { status: 500, headers }
    )
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
