# Méthode de travail du proto

Hadrien écrit en français : réponds en français, bilans courts, avec la planche.
Le proto suit la même méthode que la slice Unreal (doc de méthode et PRD : https://claude.ai/artifact/Lb1M6sr9n5wAiVhindAXKH ; contenu de la slice : https://claude.ai/artifact/9rTUnZaJVeCLsRnhLHTW97). Ne touche jamais au projet Unreal depuis ce dépôt.

## 1. Tout part d'une photo d'époque

- Aucun travail visuel sans photo de référence réelle (Paris 1922-1942, Montmartre de préférence). Ce qui n'est pas appuyé sur une photo n'intéresse pas Hadrien.
- Les photos sont dans `references/paris/`. Avant de toucher un lieu, choisis la ou les photos qui le montrent. S'il n'y en a pas, cherches-en une (Atget, Gallica, Paris Musées, Bundesarchiv, agence Rol), ajoute-la avec sa source et sa licence, puis commence.
- Reproduis ce que la photo montre : matériaux, proportions, teintes, usure, densité. N'invente pas ce qu'elle ne montre pas.

## 2. Une planche par changement

- Pour chaque changement visuel, fais une planche à trois colonnes : photo de référence / avant / après, au même cadrage. Range-la dans `captures/` (voir `captures/LISEZMOI.md`).
- Les captures se prennent dans le navigateur sur `npm run dev` : le panneau F2 pose Suzanne à l'étape voulue, puis capture d'écran (navigateur intégré, Claude in Chrome, ou Playwright headless). Note la position et l'étape pour refaire le même cadrage après.
- Après un changement de décor, rejoue les déplacements autour (collisions, bords, portes) et lance `npm test`.

## 3. Relecteurs sous-agents à chaque lieu

Avant de rendre le bilan d'un lieu, lance des sous-agents relecteurs qui ne voient que la planche et les docs, pas ton raisonnement :
- **Fidélité** : compare l'après à la photo, note sur 5, liste les écarts.
- **PRD et slice** : intentions de jeu du lieu, lisibilité pour le joueur (on voit qui parle, les textes sont posés dans l'espace, l'objet de chaque geste est visible), rien sans rôle.
- **Histoire** : cohérence avec l'année affichée (1939, 1941, 1942) et l'Occupation.
Corrige ce qu'ils relèvent, ou dis pourquoi tu ne le fais pas. Donne leurs notes dans le bilan.

## 4. Ce qu'on ne fait pas

- Pas de fausses affiches, d'enseignes ou de décor sans rôle dans la slice. Si un objet ne sert ni au jeu ni à la lecture du lieu, il part.
- Réutilise l'existant (`props.ts`, `cafe.ts`, `textures.ts`, Rocketbox, les CSV) avant de créer quoi que ce soit.
- Pas d'italique dans les dialogues, pas de tiret cadratin (em-dash) dans les textes ni dans les messages.
- Rien n'est ajouté dans la chambre de bonne de Suzanne (Hadrien s'en charge).
- Aucune dépense de crédits (voix, génération d'images) sans accord d'Hadrien.

## 5. Visuels manquants

Si un visuel ne peut pas sortir du code (bandeau peint, plaque émaillée, lettrage de vitrine, texture), ne le dessine pas au jugé : propose à Hadrien un prompt Gemini qui part d'une photo de `references/paris/`. Ces visuels sont partagés avec Unreal : même nom de fichier des deux côtés, le texte reste dans les CSV.
