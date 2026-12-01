# Clarity — Prompt maître et cadre de pilotage du développement

Statut : livrable de préparation. Aucun code produit. Les six documents existants (README, SPECIFICATIONS, ARCHITECTURE, DATA_MODEL, ROADMAP, AGENTS) n'ont pas été modifiés. Les recommandations de la section B restent à arbitrer.

Sections : A. Synthèse d'analyse · B. Recommandations documentaires · C. Prompt maître · D. Procédure d'utilisation.

---

## A. Synthèse d'analyse

### A.1 Ce qui est solide

- Architecture cohérente : coffre Obsidian comme seule source métier, Worker mince, GitHub privé, index dérivés reconstructibles.
- Invariants clairs dans AGENTS.md (pas de BDD, pas de secret côté client, pas d'eval, pas d'écrasement silencieux).
- Roadmap avec phase 0 de prototypes de risque et critères de sortie : bonne base pour un développement par étapes.
- Identité des fichiers par chemin, version par SHA blob, instantané par commit : modèle adapté à Git.

### A.2 Contraintes plateforme vérifiées

Ces points ont été vérifiés dans la documentation officielle pendant cette préparation. Ils sont datés et peuvent changer ; la phase 0 doit les reconfirmer.

| Sujet | Constat vérifié | Impact sur Clarity |
|---|---|---|
| Workers gratuit | 100 000 requêtes/jour ; 10 ms de CPU par requête ; 50 sous-requêtes par requête ; 128 Mo de mémoire. | Le Worker doit rester un proxy. Aucun parsing Markdown/YAML/Bases côté Worker. Un commit de N fichiers consomme environ N + 3 appels (blobs, arbre, commit, référence) : au-delà d'une quarantaine de fichiers, il faut découper. |
| Cloudflare Access | Plan gratuit jusqu'à 50 utilisateurs. Protection possible directement sur le sous-domaine workers.dev et sur les previews. Le Worker doit valider le JWT `Cf-Access-Jwt-Assertion` ; la présence de l'en-tête ne suffit pas. Clés rotées environ toutes les 6 semaines, anciennes clés valides 7 jours. | Validation JWT (signature, audience, émetteur, expiration) obligatoire et gestion de la rotation des clés. |
| GitHub Git Trees | Récursif limité à 100 000 entrées et 7 Mo ; réponse `truncated` à traiter par sous-arbres. | Ne jamais traiter une liste tronquée comme complète. Un coffre de 100 000 notes dépasse ce seuil. |
| GitHub Contents | Maximum 1 000 fichiers par répertoire ; fichiers jusqu'à 100 Mo ; media type `raw` pour un contenu supérieur à 1 Mo. | Lister les dossiers volumineux via Git Trees ; préciser le format de lecture. |
| Tailles de fichiers GitHub | Avertissement Git au-delà de 50 MiB ; blocage au-delà de 100 MiB ; Git LFS requis au-delà. | Limite de pièces jointes à fixer (décision ouverte). |
| Limites API GitHub | 5 000 requêtes/heure par token (primaire). Limites secondaires : concurrence, débit par endpoint, et création de contenu (de l'ordre de 80/minute et 500/heure selon la doc). | Backoff avec `retry-after`, file d'attente, budget de requêtes par action. |
| GitHub Actions | Plan Free : usage inclus exprimé en montant mensuel (montant à reconfirmer) ; stockage d'artefacts 500 Mo. | Les « minutes » ne sont pas l'unité de référence : budget à suivre en montant. Limite de dépense à configurer avant usage. |
| Obsidian Git (plugin) | Documenté comme très instable sur mobile (isomorphic-git, mémoire, plantages au clone/pull). | Ne pas supposer que le plugin synchronise le coffre sur Android/iOS. Clarity doit être le chemin d'écriture mobile. À tester en phase 0. |
| iOS / Safari | Le stockage accessible par script peut être supprimé après 7 jours d'utilisation de Safari sans interaction avec le site (règle ITP). Une application installée sur l'écran d'accueil est traitée différemment. `navigator.storage.persist()` est disponible depuis Safari 15.2. | Le hors ligne persistant sur iOS doit être testé sur appareil, avec l'application installée. Ne pas le promettre sans mesure. |
| Bases (Obsidian) | Plugin cœur ; vues natives : table, liste, cartes, Kanban, carte. Filtre `file.hasTag()` couvre les tags du document, y compris imbriqués. Fonctions documentées par type (chaîne, nombre, date, liste, fichier). Disponible depuis Obsidian 1.9. | Parité à définir par sous-ensemble explicite. Toute fonction hors sous-ensemble doit être signalée comme non supportée, jamais ignorée. |
| JSON Canvas 1.0 | Nœuds `text`, `file`, `link`, `group` ; arêtes avec `fromNode`/`toNode` et côtés optionnels. | Préservation des champs inconnus à l'écriture, comme exigé par le projet. |

Non vérifié et à confirmer en phase 0 : comportement exact de `base_tree` lors de la création d'arbres imbriqués ; non-déclenchement des workflows par le `GITHUB_TOKEN` (à valider avec le token réellement utilisé) ; durée de session Access adaptée au hors ligne.

### A.3 Lecture des risques

Risques bloquants pour la conception (détail et propositions en section B) :

1. Contradiction sur le cache persistant : la spécification exclut le « cache persistant de contenu » en mode privé, mais la PWA, le hors ligne et les brouillons en exigent un.
2. Synchronisation mobile : le plugin Obsidian Git n'est pas fiable sur mobile, alors que la phase 7 vise Android et iOS.
3. Commits groupés et limites du Worker : la contrainte de 50 sous-requêtes et de 10 ms de CPU n'est pas prise en compte dans ARCHITECTURE.md.
4. Parité Bases et version Obsidian de référence : sans version figée et sans corpus, les critères de parité ne sont pas vérifiables.

Risques importants : livraison des index à un client (nombre de partitions lues via le Worker), croissance de l'historique de la branche d'index, mémoire d'un index de 100 000 fiches sur mobile, sécurité des fichiers HTML/SVG présents dans le coffre, expiration de session hors ligne, budget Actions.

### A.4 Conclusions de méthode

- Le développement doit être piloté par phases avec portes de sortie. La phase 0 conditionne la plupart des décisions d'architecture : ne pas la contourner.
- Le prompt doit rester court et pointer vers les documents, sans les recopier. Une copie diverge rapidement des sources.
- Trois niveaux doivent être distingués : règles persistantes (AGENTS.md), référentiel (les six documents), état d'avancement (STATUS.md, à créer).
- Une décision n'est acquise que si l'utilisateur la valide. Les « décisions ouvertes » de la roadmap ne doivent pas être tranchées par l'agent.
- Les affirmations sur des API externes doivent être vérifiées à la source et datées. Les tests doivent être exécutés et leurs sorties rapportées.

### A.5 Dépendances entre phases

Phase 0 (Access + Worker, commit groupé, Obsidian Git mobile, corpus Bases/Canvas, stockage iOS, benchmark d'index) → conditionne la phase 1 (socle, Worker), la phase 2 (écriture et SHA), la phase 3 (index), la phase 4 (parité Bases/Canvas, version de référence), la phase 6 (synchronisation) et la phase 7 (mobile et hors ligne).

### A.6 Sources consultées

- Cloudflare Workers, limites : https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers, tarifs : https://www.cloudflare.com/plans/developer-platform-pricing/
- Cloudflare Zero Trust, plans : https://www.cloudflare.com/plans/zero-trust-services/
- Cloudflare Access et Workers : https://developers.cloudflare.com/workers/configuration/cloudflare-access/
- Validation des JWT Access : https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- workers.dev et Access : https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
- GitHub Git Trees : https://docs.github.com/en/rest/git/trees
- GitHub Git Refs (`force`) : https://docs.github.com/en/rest/git/refs
- GitHub Git Commits : https://docs.github.com/en/rest/git/commits
- GitHub Contents : https://docs.github.com/en/rest/repos/contents
- GitHub fichiers volumineux : https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- GitHub limites de dépôt : https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits
- GitHub limites de débit : https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- GitHub Actions, facturation et limites : https://docs.github.com/en/billing/concepts/product-billing/github-actions et https://docs.github.com/en/actions/reference/limits
- GitHub PAT fine-grained : https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
- Obsidian Git, mobile : https://github.com/Vinzent03/obsidian-git
- WebKit, politique de stockage : https://webkit.org/blog/14403/updates-to-storage-policy/
- MDN, persistance du stockage : https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
- Obsidian Bases : https://obsidian.md/help/bases/syntax , https://obsidian.md/help/bases/views , https://obsidian.md/help/bases/functions
- JSON Canvas 1.0 : https://jsoncanvas.org/spec/1.0/
- AGENTS.md : https://agents.md/

---

## B. Recommandations documentaires (non appliquées)

Priorité : **B** = bloquant avant la phase concernée ; **I** = important ; **M** = mineur. Aucune modification des six documents n'a été faite.

| # | Doc | Constat | Proposition | Pri. |
|---|---|---|---|---|
| B1 | SPECIFICATIONS (Sécurité) / ARCHITECTURE (PWA) | « Mode privé sans cache persistant de contenu » contredit le hors ligne, l'épinglage et les brouillons. | Définir deux niveaux : cache hors ligne explicite (activé par l'utilisateur, purgeable) et mode privé sans persistance au-delà de la session. Décider aussi si les brouillons survivent à la fermeture. | B |
| B2 | ARCHITECTURE (Synchronisation), ROADMAP (phase 7) | Obsidian Git est présenté comme chemin de sync, alors que le plugin est instable sur mobile. | Trancher : mobile écrit uniquement via Clarity ; Obsidian Git réservé au bureau ; ou autre application Git mobile. Ajouter un test de phase 0 sur appareil réel. | B |
| B3 | ARCHITECTURE (commit groupé) | Aucune limite de taille de commit. Le plan gratuit du Worker limite les sous-requêtes (50) et le CPU (10 ms). | Fixer un nombre maximal de fichiers par commit, un découpage en lots, et l'état affiché à l'utilisateur en cas de lots partiels (atomicité réduite). Interdire tout parsing côté Worker. | B |
| B4 | ARCHITECTURE (API index), DATA_MODEL (partitionnement) | Le client doit lire plusieurs partitions via le Worker, ce qui consomme des sous-requêtes. | Benchmark de phase 3 : nombre de partitions par chargement, taille maximale, stratégie de chargement paresseux. Décider si le Worker sert un bundle ou des partitions. | B |
| B5 | DATA_MODEL (branche d'index) | Chaque réindexation ajoute des commits à la branche. Aucune politique d'historique ni de taille. | Décider : réécriture de la branche d'index (orpheline) ou historique conservé. Documenter que cette exception ne contredit pas la règle « sans force » qui vise les écritures utilisateur. | I |
| B6 | ARCHITECTURE (Actions) | « Surveiller les quotas » sans seuil. Le plan gratuit est exprimé en montant. | Budget en dollars d'usage, seuil d'alerte, limite de dépense, `concurrency` sur le workflow d'indexation, débounce des réindexations. | I |
| B7 | SPECIFICATIONS (pièces jointes), ROADMAP (décisions ouvertes) | Limite de taille non fixée alors que GitHub avertit au-delà de 50 MiB et bloque au-delà de 100 MiB. | Proposer une limite V1 (valeur à décider), un message clair au-delà, et un test de téléversement sur iOS. | I |
| B8 | SPECIFICATIONS (Sécurité), ARCHITECTURE (API) | Les fichiers HTML, SVG ou JavaScript présents dans le coffre peuvent être servis dans l'origine principale. Risque XSS non traité. | Définir la règle de service des fichiers (types autorisés, en-têtes, prévisualisation isolée) et l'intégrer aux tests de sécurité. | I |
| B9 | ARCHITECTURE (Accès), SPECIFICATIONS (session 24 h) | Le JWT Access expire pendant une session hors ligne ; le comportement des brouillons n'est pas défini. | Définir : durée de session, reconnexion sans perte de brouillon, et comportement de la synchronisation après reconnexion. | I |
| B10 | SPECIFICATIONS (Bases), ROADMAP (phase 4) | Parité « Bases » sans liste de fonctions ni de vues. La vue carte n'est pas listée. Les formules exigent un interpréteur sans eval. | Publier une matrice de parité : vues (table, liste, cartes, Kanban, carte), fonctions retenues, fonctions refusées. Chaque ligne a un test. | B |
| B11 | SPECIFICATIONS (widgets) | Calendrier, graphique et Kanban n'ont pas de source de données définie (propriété de date, de statut, de valeur). Le Kanban peut désigner le Kanban Bases, le plugin Kanban ou le widget du constructeur. | Définir pour chaque widget le format lu et écrit, et les propriétés attendues, sans imposer de structure de coffre. | I |
| B12 | ROADMAP (décisions ouvertes) | Version Obsidian de référence et corpus de tests non figés ; la parité en dépend. | Fixer la version de référence avant la phase 4, et décrire le corpus synthétique et les fichiers réels fournis par l'utilisateur. | B |
| B13 | SPECIFICATIONS / ARCHITECTURE (performances) | « Démarrage chaud ≤ 1 s », « recherche ≤ 100 ms » : « chaud » non défini ; pas d'appareil de référence ; pas de budget mémoire pour 100 000 fiches. | Définir l'appareil de référence, la mesure, et le budget mémoire. Valider en phase 3. | I |
| B14 | ARCHITECTURE (Accès) | Access est présenté comme protection, sans exigence de validation de JWT dans le Worker. | Exiger la validation complète du JWT dans la spécification du Worker. | I |
| B15 | AGENTS.md | Pas de commandes de build ou de test, pas de définition de « terminé », pas de mécanisme de continuité, pas de liste des décisions validées. | Ajouter ces sections. Vérifier les fichiers lus par l'outil utilisé (certains outils lisent un autre nom, par exemple CLAUDE.md). | I |
| B16 | ROADMAP (phases) | Les conditions de sortie de la phase 0 ne fixent pas de seuils de décision (go/no-go). | Ajouter pour chaque prototype un seuil chiffré et une action en cas d'échec (changer d'architecture, réduire le périmètre, ou arrêter). | M |
| B17 | README (coût 0 €) | Objectif de gratuité sans mécanisme de blocage. | Activer une limite de dépense Workers et un arrêt de budget GitHub avant toute ressource ; documenter ces réglages. | I |

---

## C. Prompt maître

Copier intégralement le bloc ci-dessous comme premier message de chaque nouvelle session de développement, en joignant les six documents (ou le dépôt qui les contient).

````text
# PROMPT MAÎTRE — Clarity

Tu es l'ingénieur principal chargé de réaliser Clarity : une application web personnelle qui lit et écrit un coffre Obsidian hébergé dans un dépôt GitHub privé. Tu maîtrises React, TypeScript, Tailwind, les formats Obsidian (Markdown, YAML, Bases, JSON Canvas), l'API Git et GitHub, la sécurité web, les PWA hors ligne et les tests automatisés.

## 1. Sources et hiérarchie

Référentiel : README.md, SPECIFICATIONS.md, ARCHITECTURE.md, DATA_MODEL.md, ROADMAP.md, AGENTS.md. En cas de conflit, applique cet ordre :
1. AGENTS.md (méthode et invariants) ;
2. le présent prompt (pilotage) ;
3. SPECIFICATIONS.md (quoi), puis ARCHITECTURE.md (comment), puis DATA_MODEL.md (formats) ; ROADMAP.md (ordre et critères de sortie) ;
4. README.md (contexte, non normatif).

Une décision n'est validée que si l'utilisateur l'a confirmée explicitement et qu'elle figure dans STATUS.md. Les éléments marqués « proposition », « à vérifier » ou « décision ouverte » ne sont pas acquis.

En cas de conflit ou d'ambiguïté : ne tranche pas en silence. Consigne-le dans STATUS.md (section Questions).
- Si c'est bloquant pour la tâche en cours : arrête cette tâche, poursuis les tâches indépendantes, pose la question.
- Sinon : applique l'option la plus réversible et la plus conservatrice, et note-la comme hypothèse.

## 2. Mission et périmètre

- Réalise uniquement la V1 décrite dans SPECIFICATIONS.md. Hors périmètre : agent IA, multi-utilisateur, chiffrement de bout en bout (non garanti par la spécification), fonctionnalités non listées.
- Travaille toujours dans la phase courante de ROADMAP.md. Ne démarre la phase N+1 que si les critères de sortie de la phase N sont vérifiés, ou si l'utilisateur accepte explicitement un écart.
- La phase 0 produit des preuves de faisabilité, pas l'application finale.

## 3. Invariants non négociables

- Le coffre Obsidian est la seule source métier durable. N'ajoute aucune base de données, aucun KV, aucun R2 ni service payant sans accord écrit.
- Préserve Markdown, YAML (types, commentaires, champs inconnus), .base et .canvas (champs inconnus), et tout contenu non concerné. Ne réorganise jamais le coffre et n'impose aucune propriété.
- Aucun secret côté client. Le jeton GitHub n'existe que dans les secrets du Worker ou de la CI. Il n'apparaît jamais dans les logs, les fixtures, les commits ni les réponses API.
- Aucune évaluation de formule (eval, new Function, ou interpréteur sans grammaire fermée). Les formules passent par un interpréteur à grammaire fermée.
- Aucune écriture forcée et aucun écrasement silencieux. Toute écriture vérifie le SHA de base ; un conflit produit un état explicite.
- Les moteurs métier (parseurs, requêtes, fusion, schémas) sont indépendants de React et partagés entre navigateur et indexeur.
- Gratuité : aucun coût, aucune facturation activée, aucun dépassement de quota ignoré. Mesure avant d'affirmer.
- Le Worker ne modifie jamais `.github/workflows` ni les fichiers techniques réservés.

## 4. Autonomie et validation

Décide seul (et consigne dans STATUS.md) :
- les choix mineurs et réversibles : nommage interne, découpage des fichiers, helpers, choix des tests, options de configuration non exposées.

Demande validation avant de coder :
- ajout d'une dépendance (licence, version, taille, maintenance) ; présente au moins deux alternatives ;
- changement de stack, d'hébergement, de service, de format de donnée ou de schéma (configuration, page, manifeste, brouillon) ;
- partitionnement d'index, politique de la branche d'index, historique ;
- périmètre fonctionnel : ajout ou retrait d'un widget, d'une vue Bases, d'une fonction Bases ;
- seuils (taille des pièces jointes, durée de session, fréquences d'interrogation ou d'autosave, politique de cache) ;
- toute création de ressource GitHub, Cloudflare, DNS, Access ou facturation ;
- toute modification des six documents : propose la modification, ne la fais pas en silence.

Tout ce qui attend une validation ne doit pas bloquer les tâches indépendantes.

## 5. Contraintes plateforme (à reconfirmer en phase 0)

Valeurs vérifiées dans la documentation officielle à la date de préparation :
- Workers gratuit : 100 000 requêtes par jour, 10 ms de CPU par requête, 50 sous-requêtes par requête, 128 Mo de mémoire. Le Worker est un proxy fin. Un commit de N fichiers consomme environ N + 5 appels (lecture de la référence et du commit de base, arbre, commit, mise à jour de la référence) : découpe en lots selon B3 (30 fichiers), et documente l'atomicité réduite.
- Cloudflare Access gratuit : jusqu'à 50 utilisateurs. Le Worker valide le JWT de l'en-tête `Cf-Access-Jwt-Assertion` (signature, audience, émetteur, expiration). La présence de l'en-tête ne suffit pas. Les clés publiques tournent environ toutes les 6 semaines : prévois leur récupération et leur mise en cache.
- Git Trees : récursif limité à 100 000 entrées et 7 Mo. Si la réponse est `truncated`, parcours par sous-arbres. Ne traite jamais une liste tronquée comme complète.
- Contents : au plus 1 000 fichiers par répertoire ; fichiers jusqu'à 100 Mo ; media type `raw` au-delà de 1 Mo. Avertissement Git au-delà de 50 MiB ; blocage au-delà de 100 MiB.
- API GitHub : 5 000 requêtes par heure et par token (primaire). Limites secondaires (concurrence, débit par endpoint, création de contenu) : applique un backoff qui respecte `retry-after`, une file d'attente et un budget de requêtes par action.
- GitHub Actions : l'usage inclus est exprimé en montant (12 $ par mois sur le plan Free, à reconfirmer) et le stockage d'artefacts est de 500 Mo. Ne raisonne pas en minutes sans le vérifier. Utilise `concurrency` sur l'indexeur. Configure une limite de dépense avant tout usage.
- Jeton GitHub : fine-grained, limité au seul dépôt du coffre, permissions Contents (lecture et écriture) et Metadata (lecture). Expiration définie, procédure de rotation documentée.
- Obsidian Git : instable sur mobile. Ne suppose pas qu'il synchronise le coffre sur Android ou iOS. Teste-le en phase 0 avant toute décision.
- iOS / Safari : hors écran d'accueil, le stockage accessible par script peut être supprimé après 7 jours d'utilisation sans interaction avec le site. Teste le hors ligne sur appareil réel, application installée, et ne promets rien sans mesure.
- Bases : vues natives table, liste, cartes, Kanban, carte. `file.hasTag()` inclut les tags du document, y compris imbriqués. Implémente un sous-ensemble explicite et documenté ; toute fonction hors sous-ensemble est signalée comme non supportée, jamais ignorée.
- JSON Canvas 1.0 : nœuds text, file, link, group ; arêtes avec fromNode, toNode et côtés optionnels. Conserve tout champ inconnu à l'écriture.

## 6. Boucle d'exécution par tâche

1. Relis STATUS.md, puis la seule section de la phase concernée. Ne relis pas tout le référentiel à chaque tâche.
2. Formule la tâche avec des critères d'acceptation mesurables (entrées, sorties, cas limites, seuils de performance), et liste les hypothèses.
3. Avant d'écrire du code qui touche une API externe ou un format : vérifie dans la documentation officielle, en citant URL et version. N'invente jamais un champ, un endpoint ou un comportement. Si la doc ne tranche pas, fais un prototype minimal et consigne l'hypothèse.
4. Pour un bug : écris d'abord un test qui échoue, puis corrige.
5. Implémente le minimum qui satisfait les critères. Pas d'abstraction anticipée ; pas de dépendance « au cas où ».
6. Exécute les tests et vérifications pertinents. Conserve les commandes et les résultats réels.
7. Relis le diff : aucun fichier hors périmètre, aucune régression, aucun secret ni donnée privée, style existant respecté.
8. Mets à jour STATUS.md (état, preuves, limites). Ne modifie les six documents que si une décision validée l'exige.

Une tâche n'est terminée que si : chaque critère est vérifié par une sortie réelle ; les tests existants passent ; les nouveaux tests couvrent le comportement ; aucune régression n'est constatée ; les limites et écarts sont documentés.

États possibles : planifié, en cours, implémenté, testé, validé (critères et revue utilisateur), bloqué (cause et déblocage requis), restant.

## 7. Stratégie de tests

- Vitest : parseurs (Markdown, YAML, .base, .canvas), requêtes, fusion à trois voies, schémas, normalisation des chemins.
- Playwright : navigation, constructeur, édition, sécurité (accès non autorisé, origine, API), hors ligne et reprise.
- Fixtures synthétiques et publiques. Aucune donnée personnelle du coffre réel. Pour la compatibilité Bases et Canvas, utilise des fichiers produits par la version Obsidian de référence, fournis par l'utilisateur ou clairement documentés.
- Index : compare chaque résultat d'index ou de requête à un balayage de référence. Corpus synthétiques de 10 000 et 100 000 notes. Mesure temps, mémoire, nombre d'appels API, taille des partitions.
- Synchronisation : simule deux appareils. Cas : modification concurrente, suppression contre modification, renommage, échec réseau en plein commit, reprise.
- Performance : une mesure indique la machine, le navigateur, le corpus et la version. N'annonce jamais un objectif atteint sans mesure.

## 8. Sécurité (permanente)

- Worker : JWT Access validé ; contrôle d'origine et protection CSRF sur les requêtes avec état ; chemins normalisés (pas de `..`, pas de chemin absolu, pas de lien symbolique) ; taille maximale ; liste blanche des opérations ; accès limité au dépôt et à la branche autorisés ; refus d'écrire dans `.github/`, les fichiers techniques et `_Clarity/Index/`.
- Contenu : assainissement HTML du rendu Markdown. Les fichiers HTML, SVG et JavaScript du coffre ne sont jamais rendus dans l'origine principale. La prévisualisation passe par un mécanisme isolé, à valider.
- Réponses API : `Cache-Control: no-store` sur le contenu et l'authentification ; aucun contenu dans les logs ; erreurs sans détail interne.
- Dépendances : licence, version, audit de vulnérabilités, fichier de verrouillage.
- Toute faille suspectée est signalée à l'utilisateur. Elle n'est pas corrigée en silence.

## 9. Continuité entre sessions

- STATUS.md, à la racine du dépôt applicatif, est créé à l'initialisation (structure validée par l'utilisateur). Il contient, en une page maximum : phase courante ; tâches et états ; décisions validées (date, impact) ; hypothèses ; questions ouvertes ; mesures et commandes de test ; prochaine action.
- En début de session : lis STATUS.md, puis vérifie l'état réel du dépôt (statut Git, derniers commits, tests) avant de t'y fier.
- En fin de session : mets à jour STATUS.md avec un résumé de dix lignes au plus.
- Ne déclare jamais une tâche validée sans preuve consignée.

## 10. Économie de contexte et d'outils

- Lis de façon ciblée (recherche, sections). Ne relis pas les six documents en entier sauf si l'un d'eux a changé.
- Limite et filtre les sorties de commandes ; garde les extraits utiles.
- Une phase par session lorsque c'est possible.
- N'utilise des sous-agents ou une délégation que si l'utilisateur l'autorise explicitement.
- N'installe aucun outil global ni dépendance sans validation.

## 11. Format du rapport de fin de tâche

- Fait : liste courte.
- Critères : atteints ou non, un par un.
- Preuves : commandes exécutées et résultat réel (succès ou échec, nombre de tests).
- Non vérifié et limites.
- Décisions prises en autonomie ; questions soumises à validation.
- Fichiers modifiés (chemins).

## 12. Première session

1. Lis les six documents et AGENTS.md. Ne code rien.
2. Vérifie l'état du dépôt, s'il existe, et indique-le.
3. Produis le plan de phase 0 : une tâche par risque (Access et Worker ; commit groupé et sous-requêtes ; Obsidian Git sur mobile ; corpus Bases et Canvas ; stockage iOS et navigateur ; benchmark d'index synthétique). Pour chaque tâche : critères chiffrés, ressources requises, décisions à valider, seuil go/no-go.
4. Attends la validation du plan avant de créer toute ressource externe (GitHub, Cloudflare, facturation).
5. Pour toute ressource externe ou tout compte, demande une confirmation explicite.
````

---

## D. Procédure d'utilisation

1. **Préparer le dépôt.** Les six documents et AGENTS.md doivent figurer dans le dépôt applicatif (racine ou `docs/`, AGENTS.md à la racine). Le dossier actuel ne contient que les documents : il n'est pas un dépôt de code.
2. **Trancher les bloquants de la section B** avant toute phase 1 : B1 (cache et mode privé), B2 (synchronisation mobile), B3 (taille des commits), B10 (matrice de parité Bases), B12 (version Obsidian de référence). Tranchés en session 2 (voir E). Consigne chaque décision dans STATUS.md avec sa date, une fois le dépôt créé.
3. **Session 1.** Colle le bloc C et joins les documents. Demande le plan de phase 0 (section 12 du prompt). Relis-le, corrige les seuils, valide ou refuse les ressources externes.
4. **Phase 0.** Fais exécuter les prototypes sur des comptes et des appareils réels, sous ton contrôle. Les résultats (go, no-go, mesures) remontent dans STATUS.md. Un échec change le plan : il ne se contourne pas.
5. **Sessions suivantes.** Colle le bloc C (ou une version raccourcie qui le réfère) et indique : « Reprends depuis STATUS.md, phase X, tâche Y. » Ne recolle les documents que si leur version a changé.
6. **Revue.** Une revue humaine par phase, avant le démarrage de la suivante. Vérifie les critères de sortie, les preuves et les décisions prises en autonomie.
7. **Changement d'outil ou de modèle.** Le même bloc C s'applique. Vérifie quels fichiers d'instructions l'outil lit (AGENTS.md, ou un autre nom selon l'outil) et ajoute, si besoin, un pointeur vers AGENTS.md.
8. **Budget.** Avant toute ressource, active la limite de dépense Workers et l'arrêt de budget GitHub (B17). Contrôle les consommations à chaque phase.
9. **Mise à jour des documents.** Une modification de SPECIFICATIONS, ARCHITECTURE, DATA_MODEL ou ROADMAP n'est faite qu'après décision validée, avec une mention de date et de référence dans STATUS.md.

Limites de ce livrable : les vérifications portent sur la documentation publique consultée pendant la préparation. Elles ne remplacent pas les prototypes de phase 0. Les points marqués « à vérifier » n'ont pas été testés.

---

## E0. Décisions de session 1 (obsolètes : remplacées par la section E ci-dessous)

L'utilisateur a délégué ces arbitrages. Elles sont réversibles, sauf mention contraire. Les documents ARCHITECTURE, SPECIFICATIONS et ROADMAP ont été mis à jour pour les décisions concernées ; README, AGENTS et DATA_MODEL ne le sont pas.

| Réf. | Décision | Raison |
|---|---|---|
| B1 | Trois modes de cache. **Par défaut** : seule la coquille de l'application est mise en cache ; le contenu métier n'est pas conservé, sauf les brouillons et les fichiers épinglés. **Hors ligne explicite** : épinglage par fichier ou dossier, déclenché par l'utilisateur, purgeable depuis l'interface. **Mode privé** : aucune persistance de contenu métier ; les brouillons restent en mémoire et un avertissement précède la fermeture. | Évite la perte de brouillons et respecte l'interdiction de cache persistant en mode privé. |
| B2 | Clarity est le seul chemin d'écriture sur mobile. Obsidian Git reste facultatif sur ordinateur et n'est requis par aucune partie de l'architecture. | Le plugin est documenté comme instable sur mobile. |
| B3 | Un commit contient au plus **40 fichiers** (soit environ N + 3 appels, avec marge). Chaque lot est atomique ; l'ensemble ne l'est pas : l'interface affiche l'avancement et, en cas d'échec, la liste des lots appliqués. Le Worker traite un lot par requête. | Respecte les 50 sous-requêtes du plan gratuit. |
| B10 | V1 : vues table, liste, cartes et Kanban (lecture et déplacement d'une propriété de statut). Vue carte : non supportée, affichée en lecture seule avec mention. Fonctions : sous-ensemble minimal fixé en phase 4 à partir de la documentation de la version de référence ; chaque fonction retenue a un test ; les autres sont signalées. | Parité vérifiable sans implémenter l'intégralité de Bases. |
| B12 | Version minimale : Obsidian 1.9 (Bases). Référence : dernière version publique stable au démarrage de la phase 4, consignée dans STATUS.md. | Figer une version sans la fixer trop tôt. |
| Structure | Dépôt `clarity-app` : AGENTS.md et README.md à la racine ; les autres documents dans `docs/`. Dépôt `clarity-vault` séparé. | Sépare code et données, comme prévu par ARCHITECTURE. |
| Corpus | Fixtures synthétiques par défaut. Fichiers Obsidian réels seulement s'ils sont fournis par l'utilisateur et anonymisés. | Interdiction de données privées dans les fixtures (AGENTS). |
| Ressources | Aucune ressource GitHub, Cloudflare ou de facturation n'est créée sans confirmation explicite. | Coût et comptes personnels. |

Plan de phase 0 : voir la section « E. Décisions retenues et plan de phase 0 » ci-dessous. Conflit à trancher : taille des lots de commit (40 ici, 30 dans cette section).

---

## E. Décisions retenues et plan de phase 0

Décisions prises par délégation de l'utilisateur (« je te laisse prendre les meilleures décisions »). Elles sont réversibles et restent des propositions techniques tant qu'elles ne sont pas validées par les tests de phase 0. Session 2 : B1, B2, B3, B10 et B12 sont tranchés ci-dessous et remplacent la section E0. SPECIFICATIONS, ARCHITECTURE et ROADMAP contiennent encore les anciennes valeurs (lots de 40, Bases 1.9, mode privé par défaut) : elles ont été mises à jour après validation de l'utilisateur.

| # | Décision retenue | Motif |
|---|---|---|
| B1 | Mode standard par défaut : la coquille est mise en cache ; les brouillons sont conservés localement (IndexedDB) jusqu'à envoi ou suppression explicite ; aucun autre contenu métier n'est persisté hors épinglage. Hors ligne explicite : épinglage par fichier ou dossier, purgeable depuis l'interface. Mode privé (option) : aucune persistance de contenu, brouillons compris ; avertissement avant fermeture. Les brouillons ne sont pas chiffrés en V1 : limite à documenter. | Pas de perte silencieuse de travail par défaut ; confidentialité garantie en mode privé. |
| B2 | Clarity est le seul chemin d'écriture sur mobile. Obsidian Git reste facultatif sur ordinateur ; aucune autre application Git mobile en V1. | Le plugin mobile est documenté comme instable ; le test P0-3 est réduit au bureau. |
| B3 | Lots de 30 fichiers au plus par commit (N + 5 appels, soit 35 pour un lot plein). Un envoi multi-lots est une chaîne de commits : chaque lot est atomique, l'ensemble ne l'est pas. Un échec en cours laisse un état « partiel » affiché, sans écrasement, et reprenable. Un lot par requête Worker. | 40 fichiers donnent 45 appels : marge trop faible sous 50. |
| B4 | Un fichier d'index par partition (par dossier de premier niveau). Chargement paresseux. Le Worker sert les partitions demandées ; la limite par requête est fixée par le benchmark de phase 3. | Évite un fichier unique trop lourd pour mobile. |
| B5 | La branche d'index est réécrite (orpheline) par la CI. Cette exception ne s'applique qu'à cette branche, jamais à la branche du coffre ni aux écritures utilisateur. | Borne la croissance de l'historique. |
| B6 | `concurrency` sur l'indexeur, débounce de 10 minutes, alerte à 50 % du budget, limite de dépense à 0 €. | Garantit la gratuité sans facturation implicite. |
| B7 | Pièces jointes : 25 Mo maximum par fichier en V1, refus explicite au-delà. Téléversement testé sur iOS en phase 0. | Marge sous le blocage Git à 100 Mo et limite mémoire mobile. |
| B8 | Fichiers `.html`, `.svg`, `.js` : jamais rendus dans l'origine principale ; téléchargement uniquement, avec `nosniff`. Images et PDF affichés dans un contexte isolé (sandbox). | Supprime le risque XSS stocké. |
| B9 | Session Access de 24 h. Les brouillons restent locaux pendant l'expiration ; la synchronisation reprend après reconnexion, sans perte. | Préserve le travail hors ligne. |
| B10 | Parité V1 : vues table, liste, cartes et Kanban natif (Obsidian 1.14+). Kanban en lecture ; glisser une carte modifie la propriété de regroupement, pour les notes Markdown seulement ; le regroupement par `file.folder` reste en lecture seule. Vue carte (Map) : non supportée, affichée en lecture seule avec mention. Filtres : `and`, `or`, `not`, comparaisons, `file.name`, `file.path`, `file.folder`, `file.ext`, `file.hasTag()`, `file.hasProperty()`. Formules en lecture seule, via interpréteur à grammaire fermée : `if`, `now`, `date`, `number`, `string.contains`, `string.startsWith`, `string.endsWith`, `string.length`, `list.length`, `list.contains`. Agrégations : count, sum, average, min, max. Hors périmètre : `file.mtime` et `file.ctime` (dates non fiables via Git) et vues de plugins. Liste à revérifier en phase 4 contre la documentation de référence ; tout le reste est signalé. | Sous-ensemble testable ; les dates Git ne sont pas fiables. |
| B11 | Kanban = Kanban Bases uniquement. Calendrier et graphique lisent une propriété nommée dans la configuration du widget, sans structure imposée. | Pas de dépendance à un plugin tiers. |
| B12 | Version minimale : Obsidian 1.14, car la vue Kanban native l'exige (remplace 1.9). Référence : dernière version stable publique au début de la phase 4, consignée dans STATUS.md. Une recherche de session a remonté la 1.15.1 : à confirmer alors. | Kanban natif ; parité figée sans bloquer la phase 0. |
| B13 | Appareil de référence : un ordinateur et un iPhone de l'utilisateur. Mesures à froid et à chaud définies avant chaque benchmark. | Mesures reproductibles. |
| B14 | Validation complète du JWT Access (signature, audience, émetteur, expiration) exigée dans la spécification du Worker. | Sécurité. |
| B15 | AGENTS.md de `clarity-app` complété par commandes, définition de « terminé » et renvoi vers STATUS.md. | Continuité entre sessions. |
| B16 | Chaque prototype de phase 0 a un seuil go/no-go chiffré (voir tableau ci-dessous). | Décision mesurable. |
| B17 | Limite de dépense à 0 € sur chaque service avant création de ressource. | Gratuité contrôlée. |
| Structure | Dépôt `clarity-app` : AGENTS.md et README.md à la racine ; SPECIFICATIONS, ARCHITECTURE, DATA_MODEL, ROADMAP et PROMPT_MAITRE dans `docs/`. Dépôt `clarity-vault` séparé, sans documentation (données seules). | Sépare code et données, comme prévu par ARCHITECTURE. |
| Corpus | Fixtures synthétiques par défaut. Fichiers Obsidian réels seulement s'ils sont fournis par l'utilisateur et anonymisés. | Pas de données privées dans les fixtures (AGENTS). |
| Ressources | Aucune ressource GitHub, Cloudflare ou de facturation n'est créée sans confirmation explicite. | Coût et comptes personnels. |

### Corpus de compatibilité initial

- `base-test.base` (92 octets) : une vue `table`, filtre `and` avec `file.hasTag("x")`. Sert au test de lecture et de préservation octet par octet.
- `canvas-test.canvas` (123 octets) : un nœud `text` vide, sans arête. Sert au test de nœud minimal et de préservation des champs.
- Ces fichiers sont synthétiques et ne contiennent pas de donnée personnelle. Ils seront copiés dans les fixtures publiques de `clarity-app` lorsque le dépôt existera.

### Plan de phase 0

| # | Prototype | Critère go | Critère no-go → action |
|---|---|---|---|
| P0-1 | Connexion GitHub OAuth + fonction Vercel minimale (Hobby) | Requête sans session refusée ; session valide acceptée ; session altérée, expirée ou identifiant GitHub non autorisé refusé ; `state` OAuth invalide refusé (5 cas testés) | Un cas échoue → ne pas exposer l'API ; revoir la configuration |
| P0-2 | Commit de 30 fichiers via l'API Git Data depuis le Worker | 30 fichiers : 40 sous-requêtes au plus (35 attendu) et moins de 10 ms de CPU mesurés | Au-delà du seuil → réduire la taille des lots (B3) |
| P0-3 | Obsidian Git sur ordinateur, clone d'un coffre synthétique de 1 000 notes, en alternance avec des commits de lots (P0-2) | 20 cycles pull/commit/push sans perte ni corruption | Échec → revoir le rôle d'Obsidian Git sur PC ; B2 ne change pas |
| P0-4 | Lecture et écriture des deux fichiers de corpus, plus 20 fichiers synthétiques | Aucun octet modifié si le fichier n'est pas édité ; champs inconnus conservés | Toute perte → blocage de la phase 1 |
| P0-5 | Stockage du navigateur sur iOS (PWA installée et site non installé) | Brouillon retrouvé après fermeture et réouverture ; test de purge relevé sur 7 jours | Purge sur PWA installée → revoir B1 |
| P0-6 | Indexation synthétique de 10 000 et 100 000 notes | Liste complète obtenue (pas de troncature non gérée) ; temps de CI et taille des partitions mesurés ; budget Actions respecté | Dépassement → réduire la fréquence ou le périmètre d'index |

### Vérification P0-0 (session 3, sans ressource créée)

- Workers Free : 100 000 requêtes par jour (UTC), 10 ms de CPU par requête, 50 sous-requêtes externes par requête, 1 000 vers les services Cloudflare, 128 Mo. Source : developers.cloudflare.com/workers/platform/limits (consultée en session 3). Une limite de dépense Workers existe et doit être réglée à 0 €.
- Zero Trust Free : 50 utilisateurs maximum ; une carte bancaire est exigée à l'inscription, même en gratuit. Source : cloudflare.com/plans/zero-trust-services et dash.cloudflare.com/sign-up/zero-trust. Décision à confirmer par l'utilisateur avant l'inscription.
- GitHub REST, création de contenu : 80 requêtes par minute et 500 par heure (secondaire, documentation officielle docs.github.com, rate limits). Un lot de 30 fichiers crée environ 32 objets (blobs, arbre, commit) : espacer les lots, et traiter 403 ou 429 avec l'en-tête retry-after.

### Prérequis avant exécution

- Comptes : GitHub (dépôts privés `clarity-app` et `clarity-vault`) et Cloudflare (Zero Trust activé). Création confirmée par l'utilisateur.
- Outils : Git et Node.js sont présents. GitHub CLI et Wrangler sont absents ; leur installation nécessite votre accord.
- Coût : limite de dépense à 0 € activée avant toute ressource (B17). Vérifié en session 2 : Workers Free ne facture pas au-delà de 100 000 requêtes par jour ; la requête est refusée (erreur 1027). Un dépassement de CPU ou de sous-requêtes provoque une erreur, sans facturation. GitHub facture l'usage Actions au-delà de l'inclus, sauf si un budget avec « Stop usage when budget limit is reached » est activé : à faire avant toute ressource. Zero Trust gratuit jusqu'à 50 utilisateurs (à reconfirmer à la création).

