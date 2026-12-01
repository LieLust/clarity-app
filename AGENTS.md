# Règles de développement Clarity

## Invariants
- React + Tailwind ; coffre Obsidian seul stockage métier durable ; GitHub privé ; pas de BDD, KV, R2 ou service payant ajouté sans accord.
- Compatibilité native Markdown, YAML, Bases et Canvas obligatoire V1 ; préserver les champs inconnus et le contenu non concerné.
- Ne pas imposer une structure de coffre, ni de propriétés métier obligatoires.
- Moteurs métier indépendants de React ; requêtes et parseurs communs.
- Aucun secret côté client, aucun eval de formule, aucune écriture forcée ou écrasement silencieux.

## Méthode
1. Lire les spécifications et le code concerné. Énoncer les hypothèses, ambiguïtés et compromis ; demander clarification si bloquant.
2. Définir des critères vérifiables et un plan court. Reproduire les bugs par test avant correction.
3. Implémenter le minimum nécessaire. Pas de fonctionnalités spéculatives, abstractions inutiles ou refactorisation hors périmètre.
4. Respecter le style existant. Nettoyer uniquement les éléments rendus inutiles par la modification.
5. Exécuter les tests pertinents, rapporter les résultats réels, les limites et les décisions non validées. Ne jamais prétendre qu'un test non exécuté est passé.

## Vérifications
Vitest pour parseurs, requêtes, fusion et schémas ; Playwright pour navigation, constructeur, édition, sécurité et hors ligne. Fixtures natives Obsidian, corpus synthétiques et tests de non-régression. Ne pas utiliser de données privées dans les fixtures publiques. Vérifier licences et versions avant toute nouvelle dépendance. Ne jamais publier de secrets ni activer une facturation sans autorisation.

## Documentation
Mettre à jour uniquement les documents affectés par une décision approuvée. Distinguer exigences, propositions, résultats mesurés et limites. En cas de contradiction, signaler le conflit plutôt que choisir silencieusement.
