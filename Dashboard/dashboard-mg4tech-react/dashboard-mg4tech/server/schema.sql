CREATE TABLE IF NOT EXISTS sessions (
  debut DATE PRIMARY KEY
);
CREATE TABLE IF NOT EXISTS apprenants (
  id        TEXT PRIMARY KEY,
  prenom    TEXT NOT NULL DEFAULT '',
  nom       TEXT NOT NULL,
  tel       TEXT NOT NULL DEFAULT '',
  email     TEXT NOT NULL DEFAULT '',
  profil    TEXT NOT NULL CHECK (profil IN ('etudiant','pro','entreprise')),
  org       TEXT NOT NULL DEFAULT '',
  prix      INTEGER NOT NULL DEFAULT 0 CHECK (prix >= 0),
  t1        INTEGER NOT NULL DEFAULT 0 CHECK (t1 >= 0),
  t2        INTEGER NOT NULL DEFAULT 0 CHECK (t2 >= 0),
  moyen     TEXT NOT NULL DEFAULT '',
  presences INTEGER NOT NULL DEFAULT 0 CHECK (presences >= 0),
  date      DATE NOT NULL DEFAULT CURRENT_DATE,
  session   DATE
);
