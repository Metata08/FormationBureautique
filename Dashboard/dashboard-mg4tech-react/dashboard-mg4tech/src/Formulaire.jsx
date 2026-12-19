import { TARIF, nomSession } from './lib.js'
const CHAMPS = [['prenom','Prénom'],['nom','Nom'],['tel','Téléphone WhatsApp','tel'],['email','E-mail','email'],['profil','Profil'],['org','Entreprise ou université'],['prix','Tarif (FCFA)','number'],['t1','Tranche 1 reçue','number'],['t2','Tranche 2 reçue','number'],['moyen','Moyen de paiement'],['presences','Séances suivies (sur 16)','number']]
const OPTIONS = { profil: [['etudiant','Étudiant'],['pro','Professionnel'],['entreprise','Pris en charge par une entreprise']], moyen: [['','Non précisé'],['Wave','Wave'],['Orange Money','Orange Money'],['Espèces','Espèces'],['Virement','Virement']] }

export default function Formulaire({ form, setForm, onSubmit, onCancel, sessions }) {
  const change = (k, v) => setForm({ ...form, [k]: v, ...(k === 'profil' ? { prix: TARIF[v] } : {}) })
  return (
    <form className="card card-body mb-3" onSubmit={e => { e.preventDefault(); onSubmit() }}>
      <h2>{form.id ? 'Modifier un apprenant' : 'Inscrire un apprenant'}</h2>
      <div className="row g-2">
        <label className="col-12 col-lg-6 small">Session
          <select className="form-select" required value={form.session} onChange={e => change('session', e.target.value)}>
            <option value="">Choisir une session</option>
            {sessions.map(s => <option key={s} value={s}>{nomSession(s)}</option>)}
          </select>
        </label>
        {CHAMPS.map(([k, label, type = 'text']) => (
          <label key={k} className="col-12 col-sm-6 col-lg-3 small">{label}
            {OPTIONS[k]
              ? <select className="form-select" value={form[k]} onChange={e => change(k, e.target.value)}>{OPTIONS[k].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
              : <input className="form-control" type={type} min="0" max={k === 'presences' ? 16 : undefined} required={k === 'prenom' || k === 'nom'} value={form[k]} onChange={e => change(k, e.target.value)} />}
          </label>
        ))}
      </div>
      <div className="mt-3 d-flex gap-2">
        <button className="btn btn-primary">{form.id ? 'Enregistrer' : 'Inscrire'}</button>
        {form.id && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Annuler</button>}
      </div>
    </form>
  )
}
