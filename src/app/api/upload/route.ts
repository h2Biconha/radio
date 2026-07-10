import { NextResponse } from 'next/server'
import path from 'path'
import fs from 'fs'
import { put } from '@vercel/blob'
import { verifyAuth, corsHeaders, csrfCheck, getClientIp } from '@/lib/apiHelpers'
import { logAdminAction } from '@/lib/audit'

// Assinaturas binárias (Magic Numbers) de arquivos de imagem/vídeo permitidos
function isValidSignature(buffer: Buffer, mimeType: string): boolean {
  const hex = buffer.toString('hex', 0, 8).toUpperCase()

  if (mimeType.startsWith('image/png')) {
    return hex.startsWith('89504E470D0A1A0A')
  }
  if (mimeType.startsWith('image/jpeg') || mimeType.startsWith('image/jpg')) {
    return hex.startsWith('FFD8FF')
  }
  if (mimeType.startsWith('image/gif')) {
    return hex.startsWith('47494638') // "GIF8"
  }
  if (mimeType.startsWith('image/webp')) {
    // Cabecalho "RIFF" na posição 0 e "WEBP" na posição 8
    return hex.startsWith('52494646') && buffer.toString('utf-8', 8, 12) === 'WEBP'
  }
  if (mimeType.startsWith('video/webm')) {
    return hex.startsWith('1A45DFA3')
  }
  if (mimeType.startsWith('video/mp4')) {
    // "ftyp" é verificado no offset de 4 a 8 bytes
    return buffer.toString('utf-8', 4, 8) === 'ftyp'
  }
  return false
}

export async function POST(request: Request) {
  const headers = corsHeaders(request)

  // 1. Proteção CSRF
  if (!csrfCheck(request)) {
    return NextResponse.json({ error: 'Falha CSRF.' }, { status: 403, headers })
  }

  // 2. Proteção de Autenticação (Apenas administradores ou locutores autenticados)
  const auth = await verifyAuth(request)
  if (!auth.authenticated) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401, headers })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400, headers })
    }

    // 3. Validação de Tamanho Máximo (10MB)
    const MAX_SIZE = 10 * 1024 * 1024 // 10 Megabytes
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'O tamanho do arquivo excede o limite de 10MB.' },
        { status: 400, headers }
      )
    }

    // 4. Validação de Mime Type
    const allowedMimeTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/webm'
    ]
    if (!allowedMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipo de arquivo não suportado. Envie imagens comuns ou vídeos mp4/webm.' },
        { status: 400, headers }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 5. Validação de Magic Numbers (Evita arquivos maliciosos renomeados com extensões falsas)
    if (!isValidSignature(buffer, file.type)) {
      return NextResponse.json(
        { error: 'Assinatura binária do arquivo inválida. O arquivo está corrompido ou mascara um formato proibido.' },
        { status: 400, headers }
      )
    }

    // Gerar nome limpo e seguro
    const ext = path.extname(file.name) || '.png'
    const baseName = path.basename(file.name, ext).replace(/[^a-zA-Z0-9]/g, '_')
    const fileName = `${baseName}_${Date.now()}${ext}`

    let fileUrl = ''

    // A. Tenta Vercel Blob se configurado no servidor
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blob = await put(fileName, buffer, {
          access: 'public',
          contentType: file.type
        })
        fileUrl = blob.url
      } catch (err) {
        console.error('Falha de upload Vercel Blob:', err)
      }
    }

    // B. Fallback local para desenvolvimento se Vercel Blob não estiver ativo
    if (!fileUrl) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }
      const filePath = path.join(uploadDir, fileName)
      await fs.promises.writeFile(filePath, buffer)
      fileUrl = `/uploads/${fileName}`
    }

    // Registrar ação na auditoria
    const ip = getClientIp(request)
    await logAdminAction(
      auth.user?.id || 'unknown',
      auth.user?.email || 'admin@ecologicafm.com.br',
      'Efetuou upload de arquivo de mídia',
      `Arquivo: ${fileName} | Tipo: ${file.type} | URL: ${fileUrl}`,
      ip
    )

    return NextResponse.json({ url: fileUrl }, { headers })
  } catch (err) {
    console.error('Erro na API de upload:', err)
    return NextResponse.json({ error: 'Erro ao processar o upload.' }, { status: 500, headers })
  }
}

export async function OPTIONS(request: Request) {
  return new NextResponse(null, { headers: corsHeaders(request) })
}
