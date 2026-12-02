# STATE — Goal : implémenter le cahier des charges Clarity V1

## Goal
Implémenter intégralement SPECIFICATIONS.md (roadmap phases 0 à 8 dans docs/ROADMAP.md).
Done when : chaque exigence a une preuve (test Vitest/Playwright ou sortie réelle) consignée ici.
Contraintes : PROMPT_MAITRE §4 (validation avant dépendance/stack ; décisions mineures consignées dans STATUS.md) ; aucun secret ; aucune écriture forcée ; aucune création de ressource externe sans accord.

## Current Status
- Run 1 (démarrage) : état créé. Périmètre de ce run : Phase 1 complète, puis parseurs Phase 2.

## Requirements (statut : planifié | en cours | testé | bloqué | restant)
| ID | Exigence | Statut | Preuve |
|---|---|---|---|
| P1-a | Vite + React + TS + Tailwind, HashRouter, build | testé | `npm run build` OK ; `npm run typecheck` OK |
| P1-b | Navigation responsive PC (barre latérale) / mobile (barre basse), thème clair/sombre persisté | testé | Playwright pc+mobile : navigation, thème persisté (8/8 e2e) |
| P1-c | Garde d'authentification (sans session : aucune page métier) ; déconnexion POST uniquement | testé (local, mock /api/me) | e2e « sans session » ; tests/unit/logout.test.mjs (405, cookie expiré). Test réel à faire après déploiement |
| P2-a | Parseurs : frontmatter (découpage brut), tags, liens wiki, tâches | partiel | src/core/markdown.ts + tests/unit/markdown.test.ts (12 tests). Parseur YAML en attente de validation de dépendance (alternatives : yaml ISC / js-yaml MIT) |
| P2-b | Lecture/écriture sans altération (round-trip) | partiel | Lecture+SHA `GET /api/vault/file`, liste `GET /api/vault/tree`, écriture avec baseSha (409 sur conflit, aucun commit) : tests/unit/vault-conflicts.test.mjs. Écriture de note complète et test réel à faire |
| P2-c | Bases / Canvas aller-retour | restant | |
| P3 .. P8 | Index, Bases/Canvas natifs, constructeur, sync, PWA, validation | restant | |
