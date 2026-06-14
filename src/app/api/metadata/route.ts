import { NextResponse } from 'next/server'

// Rotating classic flashback list for mock fallback (keeps UI lively during testing/dev)
const classicFlashbacks = [
  { title: 'Hotel California', artist: 'Eagles' },
  { title: 'Take On Me', artist: 'A-ha' },
  { title: 'Billie Jean', artist: 'Michael Jackson' },
  { title: 'Bohemian Rhapsody', artist: 'Queen' },
  { title: 'Stayin Alive', artist: 'Bee Gees' },
  { title: 'Another Brick in the Wall', artist: 'Pink Floyd' },
  { title: 'Sweet Child O Mine', artist: 'Guns N Roses' },
  { title: 'Careless Whisper', artist: 'George Michael' },
  { title: 'Dancing Queen', artist: 'ABBA' },
  { title: 'Every Breath You Take', artist: 'The Police' }
]

export async function GET() {
  const streamUrl = 'https://server06.srvsh.com.br:7440'

  try {
    // 1. Try to fetch Shoutcast 7.html (most common port-based Shoutcast metadata endpoint)
    // We add a short timeout to prevent blocking the API route
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 2500)
    
    const shoutcastRes = await fetch(`${streamUrl}/7.html`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.0.0 Safari/537.36'
      },
      next: { revalidate: 5 } // cache for 5 seconds
    })
    
    clearTimeout(id)

    if (shoutcastRes.ok) {
      const html = await shoutcastRes.text()
      // parse body text: listeners,status,peak,max,unique,bitrate,songtitle
      const bodyRegex = /<body>(.*)<\/body>/i
      const match = html.match(bodyRegex)
      if (match && match[1]) {
        const parts = match[1].split(',')
        if (parts.length >= 7 && parts[6]) {
          const rawSong = parts.slice(6).join(',').trim() // Recombine if title contains commas
          if (rawSong && !rawSong.includes('no source') && !rawSong.includes('Ecológica')) {
            // Split "Artist - Title"
            const songParts = rawSong.split(' - ')
            if (songParts.length >= 2) {
              return NextResponse.json({
                artist: songParts[0].trim(),
                title: songParts.slice(1).join(' - ').trim()
              })
            }
            return NextResponse.json({
              artist: 'Rádio Ecológica FM',
              title: rawSong
            })
          }
        }
      }
    }
  } catch (err) {
    console.warn('Falha ao obter metadados reais do Shoutcast. Usando fallback rotativo.', err)
  }

  // 2. Try Icecast status-json.xsl fallback
  try {
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 2000)
    const icecastRes = await fetch(`${streamUrl}/status-json.xsl`, { signal: controller.signal })
    clearTimeout(id)

    if (icecastRes.ok) {
      const data = await icecastRes.json()
      const source = data?.icestats?.source
      let song = ''
      if (Array.isArray(source)) {
        song = source[0]?.title || ''
      } else {
        song = source?.title || ''
      }

      if (song && !song.includes('no source')) {
        const songParts = song.split(' - ')
        if (songParts.length >= 2) {
          return NextResponse.json({
            artist: songParts[0].trim(),
            title: songParts.slice(1).join(' - ').trim()
          })
        }
        return NextResponse.json({
          artist: 'Rádio Ecológica FM',
          title: song
        })
      }
    }
  } catch (e) {
    // Fail silently, proceed to mock fallback
  }

  // 3. Fallback: Rotate songs based on current minute so it changes for the user
  const currentMinute = new Date().getMinutes()
  const index = Math.floor(currentMinute / 6) % classicFlashbacks.length
  const fallbackSong = classicFlashbacks[index]

  return NextResponse.json(fallbackSong)
}
