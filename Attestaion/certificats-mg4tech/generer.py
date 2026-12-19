#!/usr/bin/env python3
"""Génère une attestation PDF par ligne du fichier CSV, à partir de attestation.tex.

Utilisation :  python3 generer.py participants.csv [modele.tex]
Colonnes du CSV : numero, nom, date_debut, date_fin, heures
"""
import csv
import shutil
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

ICI = Path(__file__).parent

# A modifier une fois pour toutes
CONFIG = {
    "FORMATEUR": "Mouhamadou GUEYE",
    "LIEU": "Tivaouane , Thies",
    "CONTACT": "WhatsApp 76 373 19 33",
    "FORMATION": "Informatique bureautique : Word, Excel, PowerPoint + Canva",
}
# Numéro WhatsApp avec indicatif pays (221 = Sénégal), pour le QR de vérification
WHATSAPP_INTL = "221763731933"

SPECIAUX = {
    "\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#",
    "_": r"\_", "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
}


def tex(texte: str) -> str:
    return "".join(SPECIAUX.get(c, c) for c in texte.strip())


def nom_fichier(texte: str) -> str:
    ascii_ = unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode()
    return "".join(c if c.isalnum() else "_" for c in ascii_).strip("_")


def lire_csv(chemin: Path):
    contenu = chemin.read_text(encoding="utf-8-sig")
    separateur = ";" if ";" in contenu.splitlines()[0] else ","
    return list(csv.DictReader(contenu.splitlines(), delimiter=separateur))


def main():
    chemin = Path(sys.argv[1]) if len(sys.argv) > 1 else ICI / "participants_exemple.csv"
    sortie = ICI / "sortie"
    sortie.mkdir(exist_ok=True)
    fichier_modele = Path(sys.argv[2]) if len(sys.argv) > 2 else ICI / "attestation.tex"
    modele = fichier_modele.read_text(encoding="utf-8")

    for ligne in lire_csv(chemin):
        valeurs = dict(CONFIG)
        valeurs.update(
            NOM=ligne["nom"], NUMERO=ligne["numero"], DEBUT=ligne["date_debut"],
            FIN=ligne["date_fin"], HEURES=ligne["heures"],
        )
        source = modele
        for cle, valeur in valeurs.items():
            source = source.replace(f"<<{cle}>>", tex(valeur))
        numero_sur = "".join(c if c.isalnum() or c == "-" else "-" for c in ligne["numero"].strip())
        source = source.replace(
            "<<QR>>", f"https://wa.me/{WHATSAPP_INTL}?text=Verification-{numero_sur}"
        )

        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            (tmp / "attestation.tex").write_text(source, encoding="utf-8")
            shutil.copy(ICI / "logo.png", tmp / "logo.png")
            for _ in range(2):  # 2 passes : positions tikz exactes
                resultat = subprocess.run(
                    ["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "attestation.tex"],
                    cwd=tmp, capture_output=True, text=True,
                )
            if resultat.returncode != 0:
                print(f"ECHEC pour {ligne['nom']} :\n{resultat.stdout[-1500:]}")
                continue
            cible = sortie / f"attestation_{nom_fichier(ligne['numero'])}_{nom_fichier(ligne['nom'])}.pdf"
            shutil.copy(tmp / "attestation.pdf", cible)
            print("OK :", cible.name)


if __name__ == "__main__":
    main()
