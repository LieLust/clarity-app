# Modèle de données

## Formats et conventions
Markdown, YAML frontmatter, tags, wikilinks, tâches, pièces jointes, `.base` et `.canvas` restent natifs. Aucun UUID ni propriété obligatoire. Chemin relatif comme identité courante ; SHA blob pour version, commit pour instantané. Renommage change le chemin : détecter les correspondances fiables et signaler les ambiguïtés. Dates de création/modification locales Obsidian non garanties par Git.

```text
Vault/
  ... fichiers existants ...
  _Clarity/config.yaml
  _Clarity/Pages/accueil.yaml
```
Index dérivés dans `_Clarity/Index/` sur la branche dédiée, pas dans la branche métier. Exclure les fichiers techniques de l'index métier. Ne jamais modifier automatiquement le reste du coffre.

## Représentation dérivée illustrative
```json
{"path":"Projects/Projet.md","sha":"abc123","tags":["travail"],"properties":{"status":"active","priority":"high"},"links":["Projet principal"],"tasks":[{"line":8,"done":false,"text":"Préparer"}]}
```
Les numéros de ligne sont des repères temporaires : vérifier SHA et contexte avant modification. Préserver types, champs inconnus, commentaires YAML et texte non concerné. Les index sont reconstructibles ; aucun contenu Markdown intégral dupliqué dans les index de métadonnées. L'index plein texte peut contenir des termes dérivés privés.

## Manifest d'index (proposition)
```json
{"schemaVersion":1,"sourceCommit":"abc123","partitions":{"files":["files/00.json"],"tags":["tags/00.json"]}}
```
Partitionnement et format exact à déterminer par benchmark ; lecture cohérente au même commit de branche d'index.

## Page Clarity (proposition)
```yaml
schemaVersion: 1
title: Accueil
icon: home
widgets:
  - id: projets
    type: base
    source: Projets.base
    view: Actifs
    layout: {x: 0, y: 0, w: 8, h: 4}
  - id: roadmap
    type: canvas
    source: Roadmap.canvas
    layout: {x: 8, y: 0, w: 4, h: 4}
```
Les schémas de configuration sont versionnés et validés ; exemples non définitifs. Réutiliser les `.base` existantes plutôt que dupliquer leurs requêtes. Syntaxe de filtre native de référence : `file.hasTag("travail")`.

## Brouillon local
Chemin, opération, SHA de base, contenu de base si nécessaire, contenu modifié, identifiant d'opération et état. Ne supprimer qu'après confirmation du commit distant ou export/abandon explicite. Le brouillon n'est pas une deuxième source de vérité permanente.
