import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate clean filename
    const ext = path.extname(file.name) || '.png'
    const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9]/g, '_')
    const fileName = `${baseName}_${Date.now()}${ext}`

    // 1. Try Supabase Storage first if configured
    if (supabase) {
      try {
        const { data, error } = await supabase.storage
          .from('uploads')
          .upload(fileName, buffer, {
            contentType: file.type || 'image/png',
            upsert: true
          })

        if (!error && data) {
          const { data: { publicUrl } } = supabase.storage
            .from('uploads')
            .getPublicUrl(fileName)
          
          return NextResponse.json({ url: publicUrl })
        } else {
          console.warn('Supabase upload warning (falling back to local):', error)
        }
      } catch (err) {
        console.error('Supabase upload failed:', err)
      }
    }

    // 2. Local Fallback (for local development)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const filePath = path.join(uploadDir, fileName)
    await fs.promises.writeFile(filePath, buffer)
    const fileUrl = `/uploads/${fileName}`

    return NextResponse.json({ url: fileUrl })
  } catch (err) {
    console.error('Erro no upload de arquivo:', err)
    return NextResponse.json({ error: 'Erro ao processar upload.' }, { status: 500 })
  }
}
