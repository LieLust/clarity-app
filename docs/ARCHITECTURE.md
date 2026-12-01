# Architecture technique

## Déploiement
Navigateur/PWA → Vercel Hobby (assets statiques et fonctions serveur : API, callback OAuth) → GitHub privé. Authentification : GitHub OAuth, liste blanche d'un seul identifiant numérique GitHub ; cookie de session signé, à durée limitée, http-only, SameSite ; paramètre `state` contre la falsification. Secret OAuth et jeton GitHub = variables d'environnement serveur, jamais dans le client. Deux dépôts : `clarity-app` (code, public, page de guide via GitHub Pages) et `clarity-vault` (données, privé). Branche principale pour le coffre ; branche dédiée pour index dérivés. Token fine-grained limité au coffre, Contents lecture/écriture et Metadata lecture ; rotation et révocation documentées. Aucun KV/R2/BDD. Usage personnel uniquement (plan Hobby) ; Active CPU limité à 4 h/mois et quotas Vercel à surveiller, sans achat d'usage supplémentaire ; budget GitHub Actions à 0 avant tout déploiement réel.

## Stack proposée
React, TypeScript, Tailwind, Vite, React Router HashRouter ; shadcn/ui, Lucide, Zustand selon besoin. React Grid Layout, dnd-kit, CodeMirror 6, Remark/Rehype, YAML, React Flow, Recharts, TanStack Table/Virtual, MiniSearch, Vite PWA/Workbox. Vitest et Playwright. Node.js pour indexeur. Introduire les dépendances au moment du besoin, après vérification des licences et versions.

## Organisation
```text
src/{app,components,layouts,pages,widgets,builder,editors,stores,hooks,types}/
src/core/{vault,query,index,sync,cache,pages}/
shared/{parsers,schemas}/
api/
indexer/
tests/
public/
```
Moteurs métier indépendants de React ; parseurs partagés entre navigateur et indexeur. Un moteur de requêtes commun, syntaxe Bases de référence, interpréteur sans eval. WidgetContainer commun. Canvas : adaptateur React Flow ↔ JSON Canvas, sans remplacer le format natif.

## API minimale
GET /api/version, /api/tree, /api/file, /api/index, /api/changes, /api/history ; POST /api/commit. Valider la session (signature HMAC, expiration, identifiant GitHub autorisé, `state` du flux OAuth), origine/CSRF, chemins normalisés, tailles et opérations autorisées. Interdire l'écriture des workflows et fichiers techniques sensibles. Pas de cache CDN privé ni de contenu sensible dans les logs. Limiter le proxy au dépôt et aux branches autorisées.

## Indexation
GitHub Actions compare le commit indexé au commit cible ; parse uniquement les changements, traite suppressions/renommages, reconstruit si nécessaire. Index inversés partitionnés (files, properties, tags, tasks, links, search). Manifest avec version de schéma et commit source ; publier atomiquement, lire les partitions d'un même commit d'index. Explorer les sous-arbres si la réponse Git Trees est tronquée. Requêtes locales, intersections de candidats, filtres résiduels, tri, pagination ; contenu chargé seulement si nécessaire. Web Workers, virtualisation, compression, mutualisation des requêtes. En cas de retard d'index, appliquer un delta local depuis le commit indexé ; signaler les résultats incomplets si delta indisponible.

## Synchronisation
Obsidian Git facultatif sur ordinateur, jamais requis ; Clarity est le seul chemin d'écriture mobile. Clarity utilise Git Data API : lire tête, créer arbre et commit par lot de 30 fichiers au plus (lot atomique ; ensemble non atomique, avancement et lots appliqués affichés), mettre à jour la référence sans force ; en cas de concurrence relire et fusionner. Conserver base, local et distant. Markdown fusion à trois voies ; YAML par propriété ; Canvas par identifiant ; Bases par structure lorsque sûr, sinon conflit. Suppression/modification concurrente → confirmation. Vérification à l'ouverture, au retour au premier plan, toutes les 60 s en activité ; envoi après 5 s d'inactivité (valeurs initiales). Suspendre le polling en arrière-plan. Indexation regroupée et rattrapage depuis dernier commit publié.

## PWA
Service Worker, manifest, Cache Storage pour la coquille applicative ; fichiers et index mis en cache seulement s'ils sont épinglés (hors ligne explicite). Brouillons séparés et journal d'opérations rejouables, conservés jusqu'à envoi ou suppression explicite (mode par défaut). Mode privé : aucune persistance de contenu métier, brouillons en mémoire, avertissement avant fermeture. Demander persistance navigateur, gérer quota et export. Épinglage avec purge depuis l'interface, chargement différé des pièces jointes. Ne pas mettre en cache les réponses d'authentification. Déconnexion : purge après traitement des brouillons. Le navigateur peut néanmoins évincer les données ; aucune synchronisation arrière-plan garantie sur iOS.

## Risques à vérifier
Quotas Vercel Hobby/GitHub API/Actions, limites des pièces jointes, durée de vie du token, compatibilité Bases, fidélité Canvas, stockage iOS, coûts nuls. Aucun benchmark ni audit effectué. Références : https://help.obsidian.md/bases/syntax ; https://jsoncanvas.org/spec/1.0/ ; https://vercel.com/docs/plans/hobby ; https://docs.github.com/en/apps/oauth-apps ; https://docs.github.com/en/rest/git .
