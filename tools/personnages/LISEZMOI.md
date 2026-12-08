# Personnages

Personnages [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (licence MIT), convertis pour le navigateur.

Sortie : `assets-jeu/personnages/` (un `.glb` par modèle, textures incluses, et `anim_m.json` / `anim_f.json` : debout, assis, parle).
Le modèle de chaque personnage est choisi dans la colonne `Modele` de `data/personnages.csv`.

Pour régénérer :

1. Copier dans `source/` les dossiers `Assets/Avatars/...` et `Assets/Animations/all_animations_max_motextr_static/` utiles du dépôt Rocketbox.
2. Mettre dans `tex/` les textures `*_color.tga` réduites en 512 px (JPG, PNG pour `opacity`). Le soldat utilise des textures teintées `*_feldgrau.jpg`.
3. Lancer `npx vite tools/personnages`, ouvrir `convertir.html` : quand la page a fini, `window.sortie` contient les fichiers en base64.

Vêtements d'époque : `textures.py` retisse le corps de chaque modèle (nouvelle étoffe et couleur, plis d'origine gardés) à
partir des TGA 2048 du dépôt : `python3 -I tools/personnages/textures.py <dépôt Rocketbox>`, puis `convertir.html`.
Exemples : jean de la gardienne devenu jupe de lainage et gilet gris-bleu, blouse à fleurettes de la voisine, bleu de
travail d'Eduardo, policier en drap feldgrau sans inscriptions.

Coiffures, tablier et accessoires sont modelés dans `src/world/costumes.ts` (colonnes Chapeau, Tablier, Accessoires de
personnages.csv ; `etoile@1942` : seulement ce jour-là). Planche de contrôle : `/outils/personnages.html` (`?zoom=buste`).
Limites : les chaussures restent celles des modèles (bottes de la voisine et de la cliente) ; le soldat garde la coupe
d'une tenue de police. À remplacer dans Unreal par les vrais personnages.
