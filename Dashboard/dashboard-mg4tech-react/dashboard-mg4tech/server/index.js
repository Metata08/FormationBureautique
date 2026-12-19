import express from 'express'
import pg from 'pg'
import { readFileSync } from 'node:fs'
import { COLS } from '../src/lib.js'

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL })
await db.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))

const app = express()
app.use(express.json({ limit: '5mb' }))
const route = f => (req, res) => f(req, res).catch(e => { console.error(e); res.status(500).json({ erreur: e.message }) })

app.get('/api/donnees', route(async (req, res) => {
  const cols = COLS.map(c => c === 'date' || c === 'session' ? `COALESCE(to_char(${c},'YYYY-MM-DD'),'') AS ${c}` : c)
  const a = await db.query(`SELECT ${cols} FROM apprenants`)
  const s = await db.query("SELECT to_char(debut,'YYYY-MM-DD') AS debut FROM sessions ORDER BY debut")
  res.json({ apprenants: a.rows, sessions: s.rows.map(r => r.debut) })
}))

// ajoute ou met à jour ; avec ?ignorer=1, ne remplace jamais une ligne existante
app.post('/api/apprenants', route(async (req, res) => {
  const maj = req.query.ignorer ? 'DO NOTHING' : 'DO UPDATE SET ' + COLS.slice(1).map(c => `${c}=EXCLUDED.${c}`)
  const sql = `INSERT INTO apprenants (${COLS}) VALUES (${COLS.map((_, i) => '$' + (i + 1))}) ON CONFLICT (id) ${maj}`
  const client = await db.connect()
  try {
    await client.query('BEGIN')
    for (const a of req.body)
      await client.query(sql, COLS.map(c => c === 'date' ? a.date || new Date().toISOString().slice(0, 10) : c === 'session' ? a.session || null : a[c]))
    await client.query('COMMIT')
    res.json({ ok: true })
  } catch (e) { await client.query('ROLLBACK'); throw e }
  finally { client.release() }
}))

app.delete('/api/apprenants/:id', route(async (req, res) => {
  await db.query('DELETE FROM apprenants WHERE id=$1', [req.params.id])
  res.json({ ok: true })
}))
app.post('/api/sessions', route(async (req, res) => {
  await db.query('INSERT INTO sessions (debut) VALUES ($1) ON CONFLICT DO NOTHING', [req.body.debut])
  res.json({ ok: true })
}))

app.listen(3001, '127.0.0.1', () => console.log('API prête sur http://localhost:3001'))
