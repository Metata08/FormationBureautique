export const COLS = ['id','prenom','nom','tel','email','profil','org','prix','t1','t2','moyen','presences','date','session']
const NUM = ['prix','t1','t2','presences']
export const TARIF = { etudiant: 15000, pro: 50000, entreprise: 65000 }
export const LIB = { etudiant: 'Étudiant', pro: 'Professionnel', entreprise: 'Entreprise' }
export const vide = () => ({ prenom:'', nom:'', tel:'', email:'', profil:'etudiant', org:'', prix:15000, t1:0, t2:0, moyen:'', presences:0, session:'' })
export const uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export const today = () => new Date().toISOString().slice(0, 10)
export const fr = n => Math.round(n).toLocaleString('fr-FR') + ' FCFA'
// session = date de début (AAAA-MM-JJ), durée d'un mois
export function normaliser(s) {
  const t = String(s || '').trim(), m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  const d = m ? `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}` : t
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)) ? d : ''
}
export function nomSession(s) {
  if (!s) return 'Sans session'
  const debut = new Date(s + 'T12:00:00'), fin = new Date(debut)
  fin.setMonth(fin.getMonth() + 1)
  if (fin.getDate() !== debut.getDate()) fin.setDate(0)
  fin.setDate(fin.getDate() - 1)
  const f = d => d.toLocaleDateString('fr-FR', { day:'numeric', month:'short', year:'numeric' })
  return `${f(debut)} au ${f(fin)}`
}
const org = a => (a.org || '').trim().toLowerCase()
export function du(a, list) {
  const groupe = a.profil === 'entreprise' && org(a) && list.filter(x => x.profil === 'entreprise' && x.session === a.session && org(x) === org(a)).length >= 3
  return (+a.prix || 0) * (groupe ? 0.9 : 1)
}
export const paye = a => (+a.t1 || 0) + (+a.t2 || 0)
export const reste = (a, list) => Math.max(0, du(a, list) - paye(a))

function parse(t) {
  t = t.replace(/^\uFEFF/, '')
  const h = t.split('\n')[0], sep = h.split(';').length > h.split(',').length ? ';' : ','
  const out = []; let row = [], c = '', q = false
  for (let i = 0; i < t.length; i++) {
    const x = t[i]
    if (q) { if (x === '"') { if (t[i+1] === '"') { c += '"'; i++ } else q = false } else c += x }
    else if (x === '"') q = true
    else if (x === sep) { row.push(c); c = '' }
    else if (x === '\n') { row.push(c); out.push(row); row = []; c = '' }
    else if (x !== '\r') c += x
  }
  if (c || row.length) { row.push(c); out.push(row) }
  return out.filter(r => r.some(v => v.trim()))
}

export async function lireCSV(file) {
  const buf = await file.arrayBuffer()
  try { return parse(new TextDecoder('utf-8', { fatal: true }).decode(buf)) }
  catch { return parse(new TextDecoder('windows-1252').decode(buf)) }
}

function texte(v) {
  if (v == null) return ''
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map(p => p.text).join('')
    return texte(v.text ?? v.result)
  }
  return String(v)
}

// première feuille du classeur ; la première ligne contient les noms de colonnes
export async function lireFichier(file) {
  if (!file.name.toLowerCase().endsWith('.xlsx')) return lireCSV(file)
  try {
    const { default: ExcelJS } = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    await wb.xlsx.load(await file.arrayBuffer())
    const lignes = []
    wb.worksheets[0].eachRow(row => {
      const l = []
      for (let i = 1; i <= row.cellCount; i++) l.push(texte(row.getCell(i).value))
      lignes.push(l)
    })
    return lignes
  } catch {
    throw new Error('Fichier .xlsx illisible. Réenregistrez-le depuis Excel puis réessayez.')
  }
}

export function fusionner(list, [head = [], ...rows], courante = '') {
  const alias = { telephone:'tel', 'e-mail':'email', entreprise:'org', tarif:'prix', tranche1:'t1', tranche2:'t2' }
  const keys = head.map(h => { h = h.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return alias[h] || h })
  if (!keys.includes('nom')) throw new Error('Colonne « nom » introuvable. Utilisez le modèle CSV.')
  const res = [...list]; let ajoutes = 0, maj = 0, ignores = 0
  for (const r of rows) {
    const o = {}
    keys.forEach((k, i) => { if (COLS.includes(k)) o[k] = (r[i] || '').trim().replace(/^'(?=[=+\-@])/, '') })
    if (!o.nom) { ignores++; continue }
    const saisie = normaliser(o.session)
    if (o.session && !saisie) { ignores++; continue }
    let i = o.id ? res.findIndex(x => x.id === o.id) : -1
    o.session = saisie || (i < 0 ? courante : res[i].session)
    if (i < 0 && o.tel) i = res.findIndex(x => x.tel === o.tel && x.session === o.session)
    const p = (o.profil || res[i]?.profil || '').toLowerCase()
    o.profil = p.startsWith('entre') ? 'entreprise' : p.startsWith('pro') ? 'pro' : 'etudiant'
    const a = { ...vide(), prix: TARIF[o.profil], date: today(), ...res[i] }
    for (const k in o) if (o[k] !== '' && k !== 'id') a[k] = NUM.includes(k) ? +o[k].replace(/[^\d.]/g, '') || 0 : o[k]
    a.date = normaliser(a.date) || today()
    a.id = i < 0 ? uid() : res[i].id
    if (i < 0) { res.push(a); ajoutes++ } else { res[i] = a; maj++ }
  }
  return { res, message: `${ajoutes} ajoutés, ${maj} mis à jour, ${ignores} lignes ignorées.` }
}

export function telecharger(nom, list) {
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"' }
  const txt = '\uFEFF' + [COLS, ...list.map(a => COLS.map(k => a[k]))].map(r => r.map(cell).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob([txt], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = nom; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
