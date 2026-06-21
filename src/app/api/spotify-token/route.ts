import { NextResponse } from 'next/server'

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || '8e6d5b698a51449887a875186102134a'
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || '624497d2feb14727b40ed01a06f10130'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { code, refreshToken, redirectUri } = body

    // 1. Token Exchange (Authorization Code Flow)
    if (code) {
      if (!redirectUri) {
        return NextResponse.json({ error: 'redirectUri é obrigatória para a troca do código.' }, { status: 400 })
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
          Authorization: 'Basic ' + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
        },
        body: params
      })

      if (!res.ok) {
        const errText = await res.text()
        console.error('Erro do Spotify na troca de token:', errText)
        return NextResponse.json({ error: 'Falha ao trocar código pelo token.' }, { status: res.status })
      }

      const data = await res.json()
      return NextResponse.json(data)
    }

    // 2. Token Refresh
    if (refreshToken) {
      const params = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      })

      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')
        },
        body: params
      })

      if (!res.ok) {
        const errText = await res.text()
        console.error('Erro do Spotify ao renovar token:', errText)
        return NextResponse.json({ error: 'Falha ao renovar o token.' }, { status: res.status })
      }

      const data = await res.json()
      return NextResponse.json(data)
    }

    return NextResponse.json({ error: 'Parâmetros inválidos. Envie code ou refreshToken.' }, { status: 400 })
  } catch (err) {
    console.error('Erro na rota de token do Spotify:', err)
    return NextResponse.json({ error: 'Erro interno ao processar o token.' }, { status: 500 })
  }
}
