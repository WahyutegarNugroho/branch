import fs from 'fs'
import path from 'path'
import pkg from 'pg'

const { Client } = pkg

function loadLocalEnv() {
  const envPath = path.join(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) return
  const content = fs.readFileSync(envPath, 'utf8')
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const rawVal = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    if (!(key in process.env)) {
      process.env[key] = rawVal
    }
  }
}

async function main() {
  loadLocalEnv()

  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL
  if (!connectionString) {
    console.error('Error: DIRECT_URL or DATABASE_URL must be set in environment or .env.local')
    process.exit(1)
  }

  const migrationsDir = path.join(process.cwd(), 'migrations')
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  const client = new Client({ connectionString })
  await client.connect()

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      )
    `)

    for (const file of files) {
      if (file.includes('strict_service_role') && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        if (process.argv.includes('--allow-insecure-skip')) {
          console.log(`[SKIP] ${file} skipped via --allow-insecure-skip`)
          continue
        }
        throw new Error(
          `${file} requires SUPABASE_SERVICE_ROLE_KEY to be configured before migrating (pass --allow-insecure-skip only for local non-production testing).`
        )
      }

      const { rows } = await client.query('SELECT 1 FROM _migrations WHERE filename = $1', [file])
      if (rows.length > 0) {
        console.log(`[OK] ${file} already applied`)
        continue
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query('INSERT INTO _migrations (filename) VALUES ($1)', [file])
        await client.query('COMMIT')
        console.log(`[APPLIED] ${file}`)
      } catch (err) {
        await client.query('ROLLBACK')
        throw err
      }
    }

    await client.query("NOTIFY pgrst, 'reload schema'")
    console.log('Migrations finished successfully.')
  } finally {
    await client.end()
  }
}

main().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
