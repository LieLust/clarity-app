# STATUS — Clarity

Phase courante : 0 (prototypes de risque). Aucune tâche de phase 0 exécutée.

## Décisions validées
- 2026-12-01 — Hébergement : **Vercel** (fonctions serveur, OAuth). Cloudflare Workers/Access écartés ; les mentions Cloudflare de `docs/PROMPT_MAITRE.md` sont obsolètes.
- 2026-12-01 — Documents dans le dépôt : `AGENTS.md` et `README.md` à la racine ; `docs/` pour SPECIFICATIONS, ARCHITECTURE, DATA_MODEL, ROADMAP, PROMPT_MAITRE.

## Hypothèses (choix autonomes, réversibles)
- Dépôt `clarity-app` : `docs/` versionné avec le code.
- Propositions non validées : lots de 30 fichiers, pièces jointes 25 Mo, session 24 h (voir ROADMAP « Décisions ouvertes »).

## Questions ouvertes
- Visibilité de `clarity-app` : ARCHITECTURE indique « public » ; à confirmer.
- Corpus de tests réels fourni par l'utilisateur : non.

## Prochaine action
Phase 0, P0-1 : prototype OAuth GitHub + fonction Vercel (Hobby). Création de ressources externes soumise à confirmation.
