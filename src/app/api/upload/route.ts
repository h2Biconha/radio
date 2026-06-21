import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { put } from '@vercel/blob'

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

    // 1. Try Vercel Blob if configured (connected online on Vercel)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blob = await put(fileName, buffer, {
          access: 'public',
          contentType: file.type || 'image/png'
        })
        return NextResponse.json({ url: blob.url })
      } catch (err) {
        console.error('Falha no upload para Vercel Blob:', err)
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
