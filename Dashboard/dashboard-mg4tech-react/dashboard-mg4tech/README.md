# Gestion des apprenants MG4TECH

1. Installer Node.js 20.6 ou plus récent ; PostgreSQL doit être démarré.
2. Créer la base : `psql -U mg4 -c "CREATE DATABASE mg4tech;"` (ou avec pgAdmin).
3. Copier `.env.example` en `.env` et y mettre votre mot de passe.
4. `npm install` puis `npm run dev` : http://localhost:5173. Les tables sont créées automatiquement.

## Sauvegarde
`pg_dump -U mg4 -Fc -f mg4tech.backup mg4tech` puis copiez le fichier sur un autre support.

## Sessions
Créez une session avec sa date de début (durée : un mois). Colonne CSV `session` : AAAA-MM-JJ ou JJ/MM/AAAA.

## Fichiers Excel
L'import accepte .xlsx (première feuille, mêmes colonnes que le CSV). L'export reste en CSV.
