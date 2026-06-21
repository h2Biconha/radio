import fs from 'fs'
import path from 'path'

const KV_URL = process.env.KV_REST_API_URL
const KV_TOKEN = process.env.KV_REST_API_TOKEN

const localDbPath = path.join(process.cwd(), 'src', 'lib', 'local_kv.json')

function getLocalDb() {
  if (!fs.existsSync(localDbPath)) {
    fs.writeFileSync(localDbPath, '{}')
  }
  try {
    const data = fs.readFileSync(localDbPath, 'utf-8')
    return JSON.parse(data)
  } catch (err) {
    console.error('Erro ao ler DB local:', err)
    return {}
  }
}

function saveLocalDb(db: any) {
  try {
    fs.writeFileSync(localDbPath, JSON.stringify(db, null, 2))
  } catch (err) {
    console.error('Erro ao salvar DB local:', err)
  }
}

export async function kvGet(key: string): Promise<any> {
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/get/${key}`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` }
      })
      if (!res.ok) throw new Error('Erro KV GET')
      const data = await res.json()
      return data.result ? JSON.parse(data.result) : null
    } catch (err) {
      console.error(`Erro KV GET (${key}):`, err)
      return null
    }
  }

  // Fallback Local
  const db = getLocalDb()
  return db[key] || null
}

export async function kvSet(key: string, value: any): Promise<void> {
  if (KV_URL && KV_TOKEN) {
    try {
      const res = await fetch(`${KV_URL}/set/${key}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${KV_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(JSON.stringify(value))
      })
      if (!res.ok) throw new Error('Erro KV SET')
    } catch (err) {
      console.error(`Erro KV SET (${key}):`, err)
    }
    return
  }

  // Fallback Local
  const db = getLocalDb()
  db[key] = value
  saveLocalDb(db)
}
