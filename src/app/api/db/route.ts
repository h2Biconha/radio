import { NextResponse } from 'next/server'
import { kvGet, kvSet } from '@/lib/kv'

export async function POST(request: Request) {
  try {
    const { action, key, value } = await request.json()
    
    if (action === 'get') {
      const data = await kvGet(key)
      return NextResponse.json({ data })
    }
    
    if (action === 'set') {
      await kvSet(key, value)
      return NextResponse.json({ success: true })
    }
    
    return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 })
  } catch (err) {
    console.error('Erro na rota de DB proxy:', err)
    return NextResponse.json({ error: 'Erro interno no banco.' }, { status: 500 })
  }
}
