# tools

Scripts hors jeu.

- `convertir-releve.mjs` : lit `releve/montmartre_layout.json` (export du blockout Unreal, en cm) et écrit `src/world/quartier.json` (volumes et murs, en mètres, repère three.js). L'intérieur du Bougnat y est ajouté : le relevé n'en donne que l'emprise.

- `galerie/` : tous les objets de `src/world/props.ts` côte à côte. `npx vite tools/galerie`.
