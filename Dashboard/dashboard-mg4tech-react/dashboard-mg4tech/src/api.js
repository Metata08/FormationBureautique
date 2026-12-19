async function appel(url, options) {
  const r = await fetch(url, options)
  if (!r.ok) throw new Error('PostgreSQL : opération refusée ou serveur arrêté.')
  return r.json()
}
const post = (url, corps) => appel(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
export const lire = () => appel('/api/donnees')
export const sauver = (liste, ignorer) => post('/api/apprenants' + (ignorer ? '?ignorer=1' : ''), liste)
export const effacer = id => appel('/api/apprenants/' + encodeURIComponent(id), { method: 'DELETE' })
export const sauverSession = debut => post('/api/sessions', { debut })

// copie une seule fois dans PostgreSQL les données de l'ancienne version (navigateur)
export async function migrer() {
  if (localStorage.getItem('mg4tech-migre')) return
  const lireLocal = c => { try { return JSON.parse(localStorage.getItem(c)) || [] } catch { return [] } }
  const liste = lireLocal('mg4tech-apprenants')
  for (const s of lireLocal('mg4tech-sessions')) await sauverSession(s)
  if (liste.length) await sauver(liste, true)
  localStorage.setItem('mg4tech-migre', '1')
}
