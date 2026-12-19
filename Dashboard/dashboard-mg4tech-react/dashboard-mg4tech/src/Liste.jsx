import { LIB, du, paye, reste, fr, nomSession } from './lib.js'
function lien(a, r) {
  let n = String(a.tel || '').replace(/\D/g, ''); if (n.length === 9) n = '221' + n
  return n && `https://wa.me/${n}?text=${encodeURIComponent(`Bonjour ${a.prenom}, il reste ${fr(r)} à régler pour votre formation MG4TECH. Merci.`)}`
}
export default function Liste({ visibles, list, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead><tr><th>Apprenant</th><th>Profil</th><th>Paiement</th><th>Présences</th><th>Actions</th></tr></thead>
        <tbody>
          {visibles.map(a => {
            const r = reste(a, list), url = lien(a, r)
            return (
              <tr key={a.id}>
                <td><b>{a.prenom} {a.nom}</b><div className="small text-muted">{a.tel} {a.email}</div><div className="small text-muted">{nomSession(a.session)}</div></td>
                <td>{LIB[a.profil]}<div className="small text-muted">{a.org}</div></td>
                <td>
                  <div className="tranches"><i className={paye(a) >= du(a, list) / 2 ? 'on' : ''} /><i className={r ? '' : 'on'} /></div>
                  <span className={r ? 'text-warning-emphasis' : 'text-success'}>{r ? 'Reste ' + fr(r) : 'Soldé'}</span>
                </td>
                <td>{a.presences} / 16<div className="small text-muted">{r ? 'Attestation bloquée' : 'Attestation possible'}</div></td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => onEdit(a)}>Modifier</button>
                  <button className="btn btn-sm btn-outline-danger me-1" onClick={() => onDelete(a)}>Supprimer</button>
                  {r > 0 && url && <a className="btn btn-sm btn-success" href={url} target="_blank" rel="noreferrer">Relancer</a>}
                </td>
              </tr>
            )
          })}
          {!visibles.length && <tr><td colSpan="5" className="text-muted">{list.length ? 'Aucun résultat pour ces filtres.' : 'Aucun inscrit. Remplissez le formulaire ou importez un CSV.'}</td></tr>}
        </tbody>
      </table>
    </div>
  )
}
