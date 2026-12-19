import { useEffect, useRef, useState } from 'react'
import Formulaire from './Formulaire.jsx'
import Liste from './Liste.jsx'
import * as api from './api.js'
import { fr, fusionner, lireFichier, nomSession, paye, reste, telecharger, today, uid, vide } from './lib.js'
export default function App() {
  const [list, setList] = useState([])
  const [creees, setCreees] = useState([])
  const [session, setSession] = useState('')
  const [pret, setPret] = useState(false)
  const [debut, setDebut] = useState('')
  const sessions = [...new Set([...creees, ...list.map(a => a.session)].filter(Boolean))].sort()
  const nouveau = (s = session) => ({ ...vide(), session: s === '*' ? '' : s })
  const [form, setForm] = useState(() => nouveau())
  const [q, setQ] = useState(''), [profil, setProfil] = useState(''), [statut, setStatut] = useState('')
  const [msg, setMsg] = useState('')
  const fichier = useRef()

  async function enregistrer() {
    const a = { ...form, prenom: form.prenom.trim(), nom: form.nom.trim(), id: form.id || uid(), date: form.date || today() }
    for (const k of ['prix','t1','t2','presences']) a[k] = Math.max(0, +a[k] || 0)
    const suite = form.id ? list.map(x => x.id === a.id ? a : x) : [...list, a]
    if (!await ecrire(() => api.sauver([a]))) return
    setList(suite); setForm(nouveau())
    setMsg(`${a.prenom} ${a.nom} est enregistré(e).` + (suite.filter(x => x.profil === 'etudiant' && x.session === a.session).length > 12 ? ' Attention : plus de 12 étudiants.' : ''))
  }
  async function supprimer(a) {
    if (!window.confirm(`Supprimer ${a.prenom} ${a.nom} ?`)) return
    if (!await ecrire(() => api.effacer(a.id))) return
    setList(list.filter(x => x.id !== a.id)); if (form.id === a.id) setForm(nouveau())
  }
  useEffect(() => {
    (async () => {
      try {
        await api.migrer()
        const d = await api.lire()
        setList(d.apprenants); setCreees(d.sessions); setPret(true)
      } catch { setMsg('Connexion à PostgreSQL impossible. Vérifiez le terminal et le fichier .env, puis rechargez la page.') }
    })()
  }, [])
  // écrit d'abord dans la base ; l'écran ne change que si elle a accepté
  async function ecrire(action) {
    if (!pret) return false
    try { await action(); return true }
    catch (e) { setMsg(e.message); return false }
  }
  function choisir(s) { setSession(s); setForm(nouveau(s)) }
  async function ajouterSession() {
    if (!debut) { setMsg('Indiquez la date de début de la session.'); return }
    if (!await ecrire(() => api.sauverSession(debut))) return
    setCreees([...new Set([...creees, debut])].sort()); choisir(debut); setDebut('')
  }
  async function importer(e) {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try { const { res, message } = fusionner(list, await lireFichier(f), session === '*' ? '' : session); if (await ecrire(() => api.sauver(res))) { setList(res); setMsg(message) } }
    catch (err) { setMsg(err.message) }
  }

  const dans = session === '*' ? list : list.filter(a => a.session === session || !session)
  const etudiants = dans.filter(a => a.profil === 'etudiant').length
  const stats = [[dans.length, `inscrits (${dans.length - etudiants} professionnels)`], [session && session !== '*' ? `${etudiants} / 12` : etudiants, session && session !== '*' ? 'places étudiants' : 'étudiants'], [fr(dans.reduce((s, a) => s + paye(a), 0)), 'encaissés'], [fr(dans.reduce((s, a) => s + reste(a, list), 0)), 'restant à percevoir']]
  const visibles = dans.filter(a =>
    [a.prenom, a.nom, a.tel, a.org, a.email].join(' ').toLowerCase().includes(q.toLowerCase()) &&
    (!profil || a.profil === profil) && (!statut || (statut === 'du') === (reste(a, list) > 0))
  ).sort((a, b) => a.nom.localeCompare(b.nom))

  return (
    <>
      <header className="entete py-2 mb-3">
        <div className="container d-flex align-items-center gap-3">
          <img src="/logo.png" alt="MG4TECH" />
          <div><h1 className="h4 mb-0">MG4-Dashboard</h1><span className="text-muted">Formation Informatique Bureautique</span></div>
        </div>
      </header>
      <main className="container pb-4">
        <div className="d-flex flex-wrap align-items-end gap-2 mb-3">
          <label className="small">Session affichée
            <select className="form-select" value={session || '*'} onChange={e => choisir(e.target.value)}>
              <option value="*">Toutes les sessions</option>
              {sessions.map(s => <option key={s} value={s}>{nomSession(s)}</option>)}
            </select>
          </label>
          <label className="small ms-lg-auto">Début d’une nouvelle session
            <input className="form-control" type="date" value={debut} onChange={e => setDebut(e.target.value)} />
          </label>
          <button type="button" className="btn btn-primary" onClick={ajouterSession}>Créer la session</button>
        </div>
        <div className="row g-2 mb-3">{stats.map(([v, t]) => <div key={t} className="col-6 col-lg-3"><div className="stat"><b>{v}</b>{t}</div></div>)}</div>
        {msg && <div className="alert alert-info py-2" role="status">{msg}</div>}
        <Formulaire form={form} setForm={setForm} onSubmit={enregistrer} onCancel={() => setForm(nouveau())} sessions={sessions} />
        <section className="card card-body">
          <h2>Liste des apprenants</h2>
          <div className="d-flex flex-wrap gap-2 mb-2">
            <input className="form-control w-auto" placeholder="Chercher…" aria-label="Chercher" value={q} onChange={e => setQ(e.target.value)} />
            <select className="form-select w-auto" aria-label="Profil" value={profil} onChange={e => setProfil(e.target.value)}><option value="">Tous les profils</option><option value="etudiant">Étudiants</option><option value="pro">Professionnels</option><option value="entreprise">Entreprises</option></select>
            <select className="form-select w-auto" aria-label="Paiement" value={statut} onChange={e => setStatut(e.target.value)}><option value="">Tous les paiements</option><option value="du">Reste à payer</option><option value="ok">Soldés</option></select>
            <button className="btn btn-primary" onClick={() => fichier.current.click()}>Importer (CSV ou Excel)</button>
            <button className="btn btn-outline-primary" onClick={() => telecharger('apprenants-mg4tech.csv', list)}>Exporter en CSV</button>
            <button className="btn btn-outline-secondary" onClick={() => telecharger('modele-apprenants.csv', [])}>Modèle CSV vide</button>
            <input ref={fichier} type="file" accept=".csv,.xlsx" hidden onChange={importer} />
          </div>
          <Liste visibles={visibles} list={list} onEdit={a => { setForm({ ...a }); window.scrollTo(0, 0) }} onDelete={supprimer} />
        </section>
      </main>
    </>
  )
}
