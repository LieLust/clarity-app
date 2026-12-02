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

P0-2 validé en réel : `POST /api/vault/write` → 200, un commit de 30 fichiers max sur `clarity-vault` (commit `5811a46`, chemin `_tests/p0-2/hello.md`). Commits de correction : `262f064` (dépôt vide), `32322c0` (premier fichier via API Contents).

P0-3 partiel (partie Git uniquement) : 1 000 notes synthétiques créées par 34 lots de 30 fichiers, puis 20 cycles pull / modification de 30 notes / commit / push. Résultat : HEAD distant = local (`ac21603`), 1 000 notes présentes, 600 modifications présentes, 0 conflit. Non testé : Obsidian Git sur PC (ouverture, pull/commit depuis l'application).

Prochaine action : P0-5 (stockage navigateur iOS) ou validation par l'utilisateur d'Obsidian Git sur PC. Le coffre de test `_tests/p0-3/` et `_tests/p0-2/` reste sur `clarity-vault` tant que l'utilisateur ne le supprime pas.

## Infrastructure (état réel, sans secret)
- URL production : https://clarity-app-gilt.vercel.app (projet Vercel `clarity-app`, équipe LieLust, plan Hobby).
- Vercel : GitHub connecté ; redéploiement automatique à chaque push sur `main`.
- Variables Vercel (Production) : `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_GITHUB_ID` (34171795), `SESSION_SECRET`. Preview : `ALLOWED_GITHUB_ID`, `SESSION_SECRET`.
- Application OAuth GitHub « Clarity » : Homepage `https://clarity-app-gilt.vercel.app`, callback `https://clarity-app-gilt.vercel.app/api/auth/callback`.
- Routes : `/api/auth/login`, `/api/auth/callback`, `/api/me`.
- Tests : `npm test` (4 tests unitaires, `node:test`).
- Push : utiliser `"/c/Program Files/Git/cmd/git.exe" push origin main` (le Git embarqué n'a pas les identifiants).
- Restant à faire côté utilisateur : Vercel → Installed GitHub Apps ne doit pas inclure `clarity-vault` (Vercel n'est pas installé) ; Codex Connector à vérifier sur `clarity-vault`.
