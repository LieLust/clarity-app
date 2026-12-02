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
| P2-a | Parseurs Markdown/frontmatter YAML/tags/wikilinks/tâches (moteurs indépendants de React) | restant | |
| P2-b | Lecture/écriture Markdown sans altération (round-trip) | restant | |
| P2-c | Bases / Canvas aller-retour | restant | |
| P3 .. P8 | Index, Bases/Canvas natifs, constructeur, sync, PWA, validation | restant | |

## Verification history
- Run 1 : npm test (node:test 6 + vitest 6 = 12 unitaires), npm run typecheck, npx playwright test (8/8 : pc + mobile). Commande e2e : `npm run test:e2e`.
- Limite : Playwright mocke /api/me ; la session réelle reste à vérifier sur Vercel.

## Open blockers
- Ajout de dépendances React/Vite/Tailwind/Vitest : validation requise par PROMPT_MAITRE §4 (stack déjà retenue dans ARCHITECTURE.md ; licences MIT à confirmer).

## Next action
Phase 1 : commit + push puis contrôle réel de la session sur Vercel. Phase 2 : parseurs Markdown/YAML/wikilinks/tâches (moteurs indépendants de React).

## Lessons
(vide)
