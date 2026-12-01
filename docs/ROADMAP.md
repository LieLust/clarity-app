# Roadmap V1

Chaque phase produit une version testable. Aucun calendrier ni charge estimée sans prototype.

| Phase | Travail | Validation |
|---|---|---|
| 0 | Prototypes de risque : OAuth GitHub/fonctions Vercel, Bases, Canvas, stockage navigateur, quotas | Accès privé réel ; corpus de compatibilité et stratégie de cache testés |
| 1 | React/Tailwind/Vite, navigation, déploiement | PC/mobile, authentification, aucun accès non autorisé |
| 2 | Accès coffre, parseurs, édition Markdown et pièces jointes | Lecture/écriture sans altération ; SHA et refus des écritures concurrentes dès cette phase |
| 3 | Index incrémentaux, recherche, moteur de requêtes | Résultats comparés à un scan de référence ; corpus 10k/100k ; reprise après indexation interrompue |
| 4 | Bases et Canvas natifs | Aller-retour sans perte, comparaison avec Obsidian, fonctions non supportées explicites |
| 5 | Constructeur et 15 widgets | Page no-code, réutilisation Base/Canvas, édition des sources, responsive |
| 6 | Synchronisation avancée, conflits, historique | Tests à deux appareils, suppression/modification, commits groupés, restauration |
| 7 | PWA, cache, brouillons et hors ligne | Android/iOS/PC, redémarrage, reconnexion, purge et export |
| 8 | Validation finale | Tests fonctionnels, sécurité, quotas, benchmarks, documentation |

## Conditions de sortie
Toutes les exigences V1 sont testées, notamment `.base` et `.canvas`. Les limites de compatibilité doivent être documentées et acceptées avant livraison. Pas de promesse de compatibilité complète sans tests comparatifs. Mesurer temps de recherche, démarrage, trafic, stockage et consommation Actions. Vérifier les offres gratuites et plafonds de dépenses avant déploiement réel.

## Décisions ouvertes
Tranchées : politique de cache (cache par défaut limité à la coquille, épinglage explicite, mode privé sans persistance de contenu) ; version Obsidian minimale 1.14 (Kanban natif), référence = dernière version stable figée au début de la phase 4 ; lots de commit de 30 fichiers au plus. Ouvertes : corpus de tests (fourni par l'utilisateur), schémas définitifs, stratégie de partitionnement, limites de pièces jointes, durée de session (24 h proposée), versions/licences des dépendances. Aucun travail d'implémentation effectué.
