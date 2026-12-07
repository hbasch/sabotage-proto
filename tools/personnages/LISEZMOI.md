# Personnages

Personnages [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (licence MIT), convertis pour le navigateur.

Sortie : `assets-jeu/personnages/` (un `.glb` par modèle, textures incluses, et `anim_m.json` / `anim_f.json` : debout, assis, parle).
Le modèle de chaque personnage est choisi dans la colonne `Modele` de `data/personnages.csv`.

Pour régénérer :

1. Copier dans `source/` les dossiers `Assets/Avatars/...` et `Assets/Animations/all_animations_max_motextr_static/` utiles du dépôt Rocketbox.
2. Mettre dans `tex/` les textures `*_color.tga` réduites en 512 px (JPG, PNG pour `opacity`). Le soldat utilise des textures teintées `*_feldgrau.jpg`.
3. Lancer `npx vite tools/personnages`, ouvrir `convertir.html` : quand la page a fini, `window.sortie` contient les fichiers en base64.

Choix d'époque : Rocketbox habille ses personnages en vêtements actuels. On a pris les plus neutres (chemises, costumes, robes) ; le soldat est un policier repeint en gris-vert. À remplacer dans Unreal par les vrais personnages.
