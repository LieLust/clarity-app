# Spécifications fonctionnelles — V1

## Périmètre
Usage personnel, un utilisateur autorisé, coffre existant sans réorganisation obligatoire. Interface responsive installable, thèmes clair/sombre, navigation dynamique, recherche et édition. Aucun agent IA requis.

## Coffre
- Parcourir, créer, lire, modifier, renommer, supprimer et restaurer les notes ; préserver le contenu non modifié.
- Propriétés YAML libres, tags imbriqués, liens wiki, backlinks, tâches Markdown, images et PDF à la demande.
- Renommage : mettre à jour les références résolues, signaler les ambiguïtés.
- Bases : ouvrir, créer, modifier et afficher les vues natives, filtres, formules, tris, groupes et agrégations. Vues V1 : table, liste, cartes, Kanban natif (Obsidian 1.14 minimum) ; la vue carte est affichée en lecture seule avec mention. Vérifier la parité avec la version Obsidian de référence ; ne pas prétendre supporter une fonction non implémentée.
- Canvas : lecture/écriture JSON Canvas 1.0, nœuds texte/fichier/lien, groupes, connexions, positions et styles ; préserver les champs inconnus.

## Constructeur
Pages indépendantes, navigation configurable, mode consultation/édition, ajout, duplication, suppression, déplacement et redimensionnement de widgets. Grille proposée de 12 colonnes sur PC, ordre mobile configurable. Prévisualisation et découverte des propriétés du coffre.

Widgets V1 : Markdown, liste, tableau, Kanban, calendrier, tâches, graphique, KPI, galerie, Base, Canvas, recherche, raccourcis, création de note, texte libre. Sources : coffre, dossier, fichier, tags ou vue Base. Configuration : source, requête, présentation, actions, disposition. Les actions modifient les fichiers originaux (ex. déplacement Kanban → propriété de statut). Une formule calculée n'est pas directement éditable.

## Synchronisation et hors ligne
Sauvegarde locale avant envoi ; commits groupés par lots de 30 fichiers au plus ; états visible (local, en attente, synchronisé, conflit). Fusion à trois voies ; aucun écrasement silencieux. Export des brouillons en cas de problème. Consultation et édition hors ligne des fichiers téléchargés ; épinglage de notes, dossiers et pages. Recherche hors ligne limitée aux index disponibles. Reprise au retour réseau lorsque l'application est ouverte. Clarity est le seul chemin d'écriture sur mobile.

## Sécurité
Accès privé par connexion GitHub OAuth limitée à un identifiant, secret GitHub côté serveur, validation de session, chemins et origines, assainissement HTML, aucune exécution arbitraire de formules. Cache par défaut limité à la coquille ; mode privé (option) sans persistance de contenu métier, brouillons compris ; déconnexion avec proposition de sauvegarde/export des brouillons avant purge. Pas de chiffrement de bout en bout garanti.

## Acceptation
- Coffre existant exploitable sans migration ; aller-retour Markdown/Base/Canvas sans perte de champs.
- Page créée sans code, retrouvée sur un autre appareil, utilisable sur mobile.
- Deux appareils modifiant simultanément : fusion sûre ou conflit explicite.
- Redémarrage hors ligne, brouillons conservés, reprise et restauration Git.
- API et prévisualisations inaccessibles sans autorisation ; aucun secret dans le client.
- Objectif 100 000 notes, recherche chaude ≤100 ms, démarrage chaud ≤1 s, navigation chaude ≤100 ms ; mesurer sur matériel et corpus documentés, sans garantie préalable.
