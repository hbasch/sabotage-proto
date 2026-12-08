# Personnages

Personnages [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (licence MIT), convertis pour le navigateur.

Sortie : `assets-jeu/personnages/` (un `.glb` par modèle, textures incluses, et `anim_m.json` / `anim_f.json` : debout, assis, parle).
Le modèle de chaque personnage est choisi dans la colonne `Modele` de `data/personnages.csv`.

Pour régénérer :

1. Copier dans `source/` les dossiers `Assets/Avatars/...` et `Assets/Animations/all_animations_max_motextr_static/` utiles du dépôt Rocketbox.
2. Mettre dans `tex/` les textures `*_color.tga` réduites en 512 px (JPG, PNG pour `opacity`).
3. Lancer `npx vite tools/personnages`, ouvrir `convertir.html` : quand la page a fini, `window.sortie` contient les fichiers en base64.

Vêtements d'époque : `textures.py` retisse le corps de chaque modèle (nouvelle étoffe et couleur, plis d'origine gardés) à
partir des TGA 2048 du dépôt : `python3 -I tools/personnages/textures.py <dépôt Rocketbox>`, puis `convertir.html`.
Exemples : jean de la gardienne devenu jupe de lainage et gilet gris-bleu, blouse à fleurettes de la voisine, bleu de
travail d'Eduardo, policier en drap feldgrau sans inscriptions.

Tissus pris dans Unreal : `etoffes_unreal.py` lit les scans de tissu du projet Sabotage_V2 (CitySampleCrowd : laine,
toile, tricot, tweed, carreaux fenêtre) directement dans les `.uasset`, sans ouvrir l'éditeur, et les range dans
`etoffes/` (ignoré par git) : `python3 -I tools/personnages/etoffes_unreal.py "<Sabotage_V2>/Content"`, avant `textures.py`.
Ils donnent le grain des vêtements et une carte de relief par corps (`tex/<code>_body_normal.jpg`, chargée par
`convertir.html`). Licence : contenu Epic (City Sample, scans Quixel), à vérifier avant une diffusion publique.
Les GLB embarquent leurs textures en JPEG (sauf la découpe des cheveux, en PNG).

Coiffures, tablier et accessoires sont modelés dans `src/world/costumes.ts` (colonnes Chapeau, Tablier, Accessoires de
personnages.csv ; `etoile@1942` : seulement ce jour-là). Planche de contrôle : `/outils/personnages.html` (`?zoom=buste`).
Limites : les chaussures restent celles des modèles (bottes de la voisine et de la cliente) ; le soldat garde la coupe
d'une tenue de police. À remplacer dans Unreal par les vrais personnages.
