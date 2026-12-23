# Avis

Un fichier par personne. Chacun devient une carte de la section « Avis », entre les repères et le parcours, dans les deux langues. Tant qu'aucun avis n'est publié, la section n'existe pas : mieux vaut rien qu'un avis inventé.

## Ajouter un avis

1. Copier `modele.md` et le renommer (`precious.md`).
2. Remplir l'en-tête.
3. Mettre la date de l'accord, enlever `draft: true`, puis faire un commit sur `main`.

| Clé | Obligatoire | Rôle |
| --- | --- | --- |
| `nom` | oui | le nom, comme la personne veut le voir écrit |
| `role` | oui | son rôle, et où |
| `role_en` | non | le même en anglais, pour la page anglaise |
| `phrase` | oui | une phrase de son message, telle qu'elle a été écrite |
| `phrase_en` ou `phrase_fr` | non | sa traduction pour l'autre page, qui dit alors « Traduit » ; sans elle, l'original s'affiche avec sa langue |
| `langue` | non | la langue du message : `fr` (par défaut) ou `en` |
| `projet` | non | `precious`, `glorious-hall`, `veille-animation`, `lynx-eyes`, `easytravel`, `easy-life` ou `erp` : ajoute « Voir le projet » |
| `photo` | non | une image carrée de `images/`, en WebP, 192 px de côté |
| `accord` | pour publier | la date (`AAAA-MM-JJ`) où la personne a accepté d'être citée avec son nom |
| `draft` | non | `true` : visible avec `npm run dev` et sur les aperçus Vercel, jamais en ligne |

Sous l'en-tête, le message entier (facultatif) s'ouvre avec « Tout lire ». Un fichier mal rempli arrête le build et dit quoi corriger ; le site en ligne reste sur sa version précédente.

## Les règles

- Les mots sont ceux de la personne. Je peux couper une phrase, jamais la réécrire.
- Je lui envoie la phrase choisie avant de publier, et je garde son accord écrit.
- Si elle change d'avis, je retire le fichier le jour même.

## Demander un avis

> Bonjour [prénom], j'ajoute à mon site quelques mots des personnes avec qui j'ai travaillé. En deux ou trois phrases, pourriez-vous dire ce que le site a changé pour vous, et comment s'est passé le travail avec moi ? Je vous enverrai la phrase choisie avant de la publier, avec votre nom et votre rôle. Si vous préférez ne pas apparaître, aucun souci.
