# Attestations de fin de formation MG4TECH (LaTeX)

Un seul modèle (`attestation.tex`) et un script (`generer.py`) produisent une attestation PDF par participant, à partir d'un fichier CSV.

## Contenu du dossier

- `attestation.tex` : le modèle professionnel (A4 paysage, triple cadre, filigrane du logo, sceau, QR code de vérification, zone de signature)
- `attestation_simple.tex` : une version plus sobre, au cas où
- `generer.py` : le script qui remplit le modèle et crée les PDF
- `participants_exemple.csv` : le fichier à copier et à remplir (données d'exemple)
- `logo.png` : le logo MG4TECH
- `sortie/` : les PDF générés (2 exemples)

## Utilisation

1. Copiez `participants_exemple.csv`, puis remplacez les lignes par vos participants. Colonnes : `numero`, `nom`, `date_debut`, `date_fin`, `heures`. L'export CSV d'Excel (séparateur point-virgule) fonctionne aussi.
2. Ouvrez `generer.py` et remplacez les valeurs au début du fichier : `FORMATEUR` (nom du formateur) et `LIEU` (ville).
3. Lancez : `python3 generer.py mes_participants.csv` (ou `python3 generer.py mes_participants.csv attestation_simple.tex` pour la version sobre)
4. Les PDF sont dans `sortie/`, un par participant, prêts à envoyer par WhatsApp ou à imprimer.

## Installer LaTeX

- **Windows :** MiKTeX, ou TinyTeX (plus léger).
- **Linux ou Mac :** TeX Live, ou TinyTeX.
- **Sans rien installer :** Overleaf (en ligne, gratuit, demande une connexion). Importez `attestation.tex` et `logo.png`, puis remplacez à la main les repères `<<NOM>>`, `<<DEBUT>>`, `<<FIN>>`, `<<HEURES>>`, `<<NUMERO>>`, `<<LIEU>>`, `<<FORMATEUR>>`, `<<CONTACT>>` et `<<FORMATION>>`.

## Personnaliser

- **Texte :** modifiez directement `attestation.tex` (phrase principale, titre).
- **Couleurs :** les lignes `\definecolor` au début du modèle.
- **Intitulé de la formation :** `FORMATION` dans `generer.py`.
- **Numérotation :** gardez un numéro unique par participant (par exemple `MG4-2027-001`) et tenez la liste à jour, pour pouvoir vérifier une attestation plus tard.

## QR code de vérification

Le QR code ouvre une conversation WhatsApp avec votre numéro, avec un message prérempli contenant le numéro de l'attestation. Cela permet à un employeur de vous demander de confirmer l'attestation : vous vérifiez le numéro dans votre liste.

- Le numéro utilisé est défini par `WHATSAPP_INTL` dans `generer.py` (indicatif 221 du Sénégal suivi du numéro, sans espaces). Vérifiez qu'il est correct.
- Pour que la vérification fonctionne, gardez votre liste de numéros d'attestations à jour (nom, numéro, dates).
