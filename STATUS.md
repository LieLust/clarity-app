# STATUS — Clarity

Phase courante : 0 (prototypes de risque). Aucune tâche de phase 0 exécutée.

## Décisions validées
- 2026-12-01 — Hébergement : **Vercel** (fonctions serveur, OAuth). Cloudflare Workers/Access écartés ; les mentions Cloudflare de `docs/PROMPT_MAITRE.md` sont obsolètes.
- 2026-12-01 — Documents dans le dépôt : `AGENTS.md` et `README.md` à la racine ; `docs/` pour SPECIFICATIONS, ARCHITECTURE, DATA_MODEL, ROADMAP, PROMPT_MAITRE.

- 2026-12-01 — Dépôts : **clarity-app public** (code, sans secret) ; **clarity-vault privé** (données, accès réservé au propriétaire). Cloudflare abandonné (carte bancaire requise) ; Vercel connecté à GitHub.
- 2026-12-01 — Vercel n'a accès qu'à clarity-app (app GitHub installée sur ce seul dépôt). Jeton d'accès au coffre : fine-grained, limité à clarity-vault, stocké uniquement en variable d'environnement Vercel.

## Hypothèses (choix autonomes, réversibles)
- Dépôt `clarity-app` : `docs/` versionné avec le code.
- Propositions non validées : lots de 30 fichiers, pièces jointes 25 Mo, session 24 h (voir ROADMAP « Décisions ouvertes »).

## Questions ouvertes
- Corpus de tests réels fourni par l'utilisateur : non.

## Prochaine action
P0-1 réussi (2026-12-01) : connexion GitHub OAuth sur https://clarity-app-gilt.vercel.app, `/api/me` renvoie le login autorisé. Limite : le refus d'un autre compte n'est pas encore testé en conditions réelles.

Prochaine action : P0-2 (commit de 30 fichiers via Git Data API sur clarity-vault). Création de ressources externes soumise à confirmation.
