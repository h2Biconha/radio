import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const trackUrl = searchParams.get('url')

    if (!trackUrl) {
      return NextResponse.json({ error: 'URL do Spotify é obrigatória.' }, { status: 400 })
    }

    // Call Spotify's public oembed endpoint
    const oembedUrl = `https://open.spotify.com/oembed?url=${encodeURIComponent(trackUrl)}`
    const response = await fetch(oembedUrl)

    if (!response.ok) {
      return NextResponse.json({ error: 'Não foi possível buscar os metadados da música.' }, { status: response.status })
    }

    const data = await response.json()

    // OEmbed response returns fields like title, thumbnail_url, and author_name
    return NextResponse.json({
      title: data.title || 'Música do Spotify',
      artist: data.author_name || 'Artista do Spotify',
      coverUrl: data.thumbnail_url || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300'
    })
  } catch (err) {
    console.error('Erro ao buscar metadados do Spotify:', err)
    return NextResponse.json({ error: 'Erro interno ao processar metadados do Spotify.' }, { status: 500 })
  }
}
