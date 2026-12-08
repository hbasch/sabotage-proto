# Rapport de test : Sabotage, proto navigateur (slice 1939, 1941, 1942)

Test du 7 décembre 2026, chromium sans écran, WebGL2 logiciel. Captures dans `/home/claude/livrables/test_jeu/` (`A/`, `B/`, `C/`, `vues/`). Positions en mètres du jeu (x, z).

## Verdict

1. Oui, la slice se joue de bout en bout en 3D : deux parcours complets (A et B) jusqu'à « Fin de la slice », sans aucun saut `jeu.allerA`, aucune étape bloquée, aucune clé de texte brute, aucune erreur console (seulement des avertissements three.js).
2. La logique tient (choix, rumeurs, témoins, écoute, portes, contrôle). Ce qui pèche, c'est la mise en scène : plusieurs étapes se jouent face à un mur nu ou avec des personnages absents ou mal placés.
3. Aucun bloquant constaté. Un doute sur la sortie de la chambre à pied (voir Gênant 1), à revérifier puisque la chambre a été refaite depuis.

Parcours joués
- A (complet) : confiance de Mme Minot, arme acceptée et cachée sans être vue, enveloppe reprise, Blum refusé, barrage, contrôle, chez les Blum. 50 étapes, 121 appuis sur E.
- B (complet) : Minot braquée, arme refusée, écoutes plantée sans rien faire, Blum servi. 46 étapes, 105 appuis sur E.
- C (partiel, départ forcé à J41_000 par `allerA`, ce n'est pas un blocage) : arme cachée en étant vue, d'où la branche Eduardo (J42_060) et la rumeur de la cour. Interrompu à J42_090.

## Problèmes

### Bloquant
Aucun constaté.

### Gênant

1. **Chambre, sortie à pied** (J39_030, départ 24, 28 vers la porte 29.3, 28.2). En marchant en ligne droite (touche W réelle), le joueur bute à (26.84, 28.2), à 2,5 m du point de porte, alors que l'invite « Descendre dans la cour » ne s'affiche qu'à 1,8 m (`PORTEE_PORTE`). Pas de porte visible, l'invite apparaît dans un angle de béton. Je n'ai pas cherché de contournement, donc pas prouvé bloquant. Captures `A/J39_030_porte_chambre_porte.jpg`, `vues/39_chambre_c.jpg`. La chambre a été habillée depuis : à repasser.
2. **Sacs de sable dans le café, 1941 et 1942** (J41_050, vers -7.5, 11.5). Un tas traverse la vitrine et se retrouve à l'intérieur, contre la table près de la vitre. `vues/41_cafe_int_vers_vitre.jpg`, `A/J41_050_2ecoute.jpg`. Cause probable : sacs du contrôle posés contre la façade (`data/decor.csv` ou `props.csv`, modifiés pendant mon test) sans tenir compte de l'épaisseur du mur.
3. **Vitres du Bougnat non peintes en 1941 et 1942**. La vitrine reste claire avec son lettrage « CAFÉ ». `vues/41_cafe_facade_large.jpg`, `A/J42_050_0approche.jpg`. Cause : le calfeutrage (`mats.calfeutre`, `immeubles.calfeutrer`, `quartier.ts` ligne 240) ne touche que les fenêtres des immeubles, pas la couche `vitre` de `src/world/devantures.ts`. Aux étages, les volets tirés font le travail, mais le bleu ne se lit nulle part à hauteur d'yeux.
4. **J41_070 « Des soldats entrent. Servir la table voisine »** (table3, -15, 13). Aucun soldat n'entre. À la table de l'étape, Blum est assis seul et muet ; les répliques viennent de personnages assis à la table 1 et à la table 2, à 5 à 8 m. `A/J41_070_2ecoute.jpg`. Cause : `personnages.csv` (Lieu1941 de habitue_1, cliente, habitue_2) ne correspond pas aux locuteurs de ECOUTE_41_C. Même défaut, plus léger, pour ECOUTE_41_A (habitue_2 est à la table 2).
5. **J42_150 « Frapper chez les Blum »** (-41.5, 40.8). Mur nu, pas de porte, et Blum n'est pas là : il parle depuis nulle part, son personnage reste au café (Lieu1942 = bougnat_table3, sans condition). `A/J42_150_3BLUM_42_SOIR_01.jpg`.
6. **Blum en 1942** (J42_100, J42_110). Le texte dit « Monsieur Blum entre », il est assis depuis le matin. Après le refus (« remet son chapeau et sort »), il reste assis. Pas d'étoile visible, l'habitué ne se lève pas. Cause : placement fixe par jour dans `peupler()`.
7. **Le trou du mur est invisible** (J41_140 et J42_040, vers 22.5, 12.4). Mur lisse, ni pierre descellée ni trou ; seuls l'étiquette et l'invite guident. `A/J41_140_1avantE.jpg`, `A/J42_040_0lieu.jpg`.
8. **Chez Madame Minot** (J41_100, 3.3, -8.3). « Entrer », « monter les trois étages », mais la scène se joue sur le trottoir : elle est debout face à un mur aveugle, dos au joueur. `A/J41_100_3MINOT_41_01.jpg`. Cause : les personnages d'un lieu regardent le centre du lieu (`g.rotation.y` dans `peupler`), et le lieu est contre la façade.
9. **Librairie** (J41_120, -7.5, -3). « Rejoindre Émile dans l'arrière-boutique » : Émile est dans la rue, à côté des sacs de sable du contrôle allemand. La librairie est un mur nu avec une enseigne, sans porte ni vitrine. `A/J41_120_3EMILE_41_01.jpg`.
10. **Photo de 1939** (J39_100, -4.2, 14.6). « Rejoindre tout le monde » : personne ne se rassemble, et le point est contre le mur aveugle en face du café. En venant de la porte, on voit un mur gris et « E regarder ». `A/J39_100_0lieu.jpg`.
11. **Chapeaux et coiffes**. Mesuré : le fichu de la voisine flotte 5,35 m au-dessus de sa tête ; la coiffe de la patrouille est décalée de 23 cm. Vu en jeu : fichu de la gardienne sur les yeux en 1941 (`A/J41_030_3GARD_41_01.jpg`), absent en 1939 et 1942 ; béret de Marcel et feutre de Blum absents en 1941 (`A/J41_070_2ecoute.jpg`, `A/J41B_010_0lieu.jpg`) ; le soldat du barrage en 1942 porte un képi de policier, sans casque (`A/J42_140_0lieu.jpg`). Cause probable : `habiller()` dans `src/world/personnages.ts` pose le chapeau à `boite.max.y`, une hauteur monde, dans le repère local du groupe (faux pour un personnage en hauteur ou qui bouge). La disparition en cours de partie n'est pas expliquée : juste après un saut d'étape, tous les chapeaux sont à leur place.
12. **Personnages recréés à chaque regard d'un témoin** (lecture du code, non mesuré). Dans `partie3d.ts`, `peupler()` se relance quand `jour + JSON.stringify(jeu.flags)` change, et `vu_maintenant` y est écrit à chaque image. Chaque bascule vu / pas vu détruit et recrée tout le monde, et `creerTemoin` tire `t: Math.random() * 10` : la ronde de la patrouille et le cycle de la voisine repartent au hasard. Indice : à J42_040, « On te voit » et « Personne ne regarde » alternent d'une image à l'autre. Correctif : sortir `vu_maintenant` de la clé.
13. **Voix off avant l'acte** (J41_125). « Je n'ai jamais su si la voisine m'avait vue » arrive juste après avoir accepté l'arme, avant de l'avoir cachée. À déplacer après J41_140.
14. **Costumes hors époque**. Gardienne en blazer, jean et bottes ; Mme Minot en tailleur moderne ; le soldat est un modèle de policier (Police_Male_03). `A/J39_030_porte_apres.jpg`.

### Cosmétique

- Carton de départ : seulement « Été 1939 / E : continuer », pas de titre « Sabotage » (les clés `titre` et `sous_titre` ne servent qu'à la version texte). `vues/00_titre.jpg`.
- Invite « E lire » pour « Allumer le poste de radio » (verbe de type `lire`).
- Chambre vue le 7 décembre : béton nu, blocs, pas de lucarne, un pan ouvert sur la façade voisine, plafond brûlé. `vues/39_chambre_c.jpg`, `A/J41_000_1apres.jpg`. Refaite depuis.
- Cour : devantures coupées par des volumes de murs (« PHOTOGR… » à moitié enfouie, bandeau « BLANCHISSERIE » lu à l'envers), linge en rectangles plats qui flottent, porte de l'immeuble réduite à un poteau vert et une dalle grise. `vues/39_cour_bande.jpg`, `A/J41_130_0approche.jpg`.
- Cône de vue des témoins en rouge vif sur les pavés : se lit comme une peinture au sol. `A/J41_030_3GARD_41_01.jpg`.
- Place : blocs gris sans texture, horizon blanc vide, boule blanche dans un arbre. `vues/39_place_nord.jpg`. Façades et fontaine refaites depuis.
- Sol du fond du café en bitume ; sacs de charbon en boules sombres à arêtes blanches. `A/J41_060_2ecoute.jpg`, `A/J42_050_0approche.jpg`.
- Jardinière de Mme Minot : polyèdres rouges et verts criards.
- Étiquettes de lieux visibles à travers les murs et qui se chevauchent ; « Coin du café » affiché en 1939 alors qu'il n'y a rien.
- Photos de 1939 et de fin : fac-similés provisoires à 7 silhouettes ; celle de 1942 en garde 7 alors que le texte en retire deux ou trois.
- Eduardo posté à la porte du café en 1942 sur tous les parcours, alors que sa scène n'existe que si la planque est grillée.
- Écoute courte (ECOUTE_41_C) : entendue en entier sans rien faire, la table se tait après la dernière réplique.
- Avertissement console répété : `THREE.AttributeNode: Vertex attribute "uv" not found on geometry` (un maillage sans UV avec un matériau texturé).

Ce qui marche bien : porte chambre / cour dans les deux sens, collisions (comptoir, clients assis, barrage fermé avant le contrôle, entrée du café), écoute et interruption, alertes de témoin, « Sur elle », choix au clavier, rumeurs chez la gardienne et à la table, affiches de la colonne Morris lisibles et datées par année, journal du comptoir, mémoire (Tab), coin du café 1941 (`vues/41_coin_cafe.jpg`).

## Rythme

- 54 lignes dans `etapes.csv`, 46 à 50 étapes jouées selon les choix, 105 à 121 appuis sur E.
- Durée réelle non mesurable ici (1 à 3 s par image). Une écoute dure 7 à 9 s de temps de jeu.
- Long ou confus pour un joueur qui découvre : trois fois radio puis journal dans la chambre ; les allers-retours cour / café sans rien à voir en route ; trouver le mur de la cour, chez Minot, la librairie et chez les Blum sans repère dans le décor ; la consigne d'écoute n'est expliquée qu'en 1939.

## Les 5 améliorations graphiques qui changeraient le plus l'image

1. Des rez-de-chaussée aux lieux d'étape : porte et vitrine à la librairie, porte chez Minot et chez les Blum, pierre descellée visible au mur de la cour. Aujourd'hui quatre étapes se jouent face à du béton lisse.
2. L'Occupation à hauteur d'yeux : vitrine du Bougnat peinte en bleu ou barrée de papier collé, sacs de sable sortis du café, un vrai soldat casqué.
3. Les personnages : costumes d'époque (tablier et fichu pour la gardienne), chapeaux fixés, personnages tournés vers Suzanne quand ils parlent, Blum et Émile là où le texte les place.
4. La place et les fonds : remplacer les blocs gris, fermer l'horizon par des immeubles ou une brume plus dense.
5. La cour : dégager les devantures prises dans les murs, vraie porte d'immeuble, linge avec du volume, cône des témoins plus discret.

## Non testé

- Souris et verrouillage du pointeur, son (voix, radio, murmures, cœur), WebGPU, fluidité réelle.
- Trajets à pied entre les lieux : j'ai téléporté à 1,5 à 2 m de chaque lieu. Seuls cinq petits trajets à la touche W ont été faits. Le trajet cour vers place et la mesure de la patrouille ont été coupés par l'interruption.
- Contrôle avec rumeurs (CONTROLE_42_03 à 07), parcours C après J42_090, « Recommencer » en fin de partie, menu debug F2, version texte.
- Environ un quart des 200 captures a été regardé (surtout le parcours A et les vues de 1939). Les captures B, C et la plupart des vues 1941 et 1942 sont sur disque mais non relues.
- Tout ce qui a changé depuis mon passage (chambre, façades, fontaine). Certaines de mes vues `_0lieu` sont mal cadrées : après un dialogue, la caméra continue 0,6 s de tourner vers le dernier locuteur et j'ai téléporté pendant ce temps.
