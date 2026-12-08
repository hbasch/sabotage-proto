# Prompt Gemini : enseignes et lettrages de rue (Montmartre, 1939-1942)

À coller dans Gemini (génération d'images), une image par demande. Les affiches de propagande et de cinéma restent les vraies archives (Wikimedia, data/archives.csv) : on ne les fait pas générer.

---

Tu es directeur artistique sur un jeu vidéo historique situé à Montmartre (Paris 18e), entre l'été 1939 et juin 1942. Tout doit être exact pour l'époque : aucun élément postérieur à 1942, aucun logo de marque réelle, aucun texte en anglais.

Génère une texture plane, vue strictement de face, sans perspective, sans ombre portée, sans personnage, sans cadre de photo, pour un bandeau d'enseigne de boutique parisienne des années 1930.

Contraintes :
- Format 4:1 (par exemple 2048 × 512), le bandeau remplit toute l'image, bord à bord.
- Support : panneau de bois peint, laque légèrement écaillée et patinée par dix ans de pluie, petites fissures, poussière dans les angles. Pas d'éclairage néon, pas de lettres lumineuses.
- Lettrage : peint à la main par un peintre en lettres, capitales romaines à empattements ou égyptiennes (style Didot, Clarendon ou bâton condensé des années 1920-30), dorure ou crème filetée d'un liseré, sans faute d'orthographe, accents corrects (É, È, Ê, Œ).
- Le texte exact à écrire est : « {TEXTE} ».
- Couleur de fond du panneau : {COULEUR} (garder cette teinte, mate).
- Pas d'autre mot, pas de numéro de téléphone, pas de date, pas de signature.

---

## Textes et couleurs (data/devantures.csv)

| Enseigne | Couleur |
|---|---|
| BOULANGERIE · PÂTISSERIE | #6b2a22 |
| CRÈMERIE · BEURRE · ŒUFS · FROMAGES | #2f4f3a |
| MERCERIE · BONNETERIE | #34405c |
| QUINCAILLERIE · COULEURS | #4a3b2a |
| COIFFEUR · DAMES ET MESSIEURS | #1f3b4a |
| CORDONNERIE · RESSEMELAGE | #5a3a20 |
| HERBORISTERIE | #33503a |
| TEINTURERIE · NETTOYAGE | #5c2f3f |
| BOUCHERIE | #7a1f1a |
| PAPETERIE · JOURNAUX | #2a3a50 |
| HORLOGERIE · BIJOUTERIE | #2b2b2b |
| FRUITS ET PRIMEURS | #3d5a2a |
| CHARCUTERIE · SALAISONS | #6a2420 |
| LAITERIE · CRÈME FRAÎCHE | #3c5566 |
| PHARMACIE | #25483a |
| CHAPELLERIE · MODES | #4b3350 |
| PHOTOGRAPHIE · CARTES POSTALES | #2d2d36 |
| BLANCHISSERIE | #47607a |
| VINS · CHARBONS · BOIS | #3a2e22 |
| TAPISSIER · LITERIE | #5a4636 |
| LIBRAIRIE · LIVRES ANCIENS & MODERNES | #22302a |
| ÉPICERIE GÉNÉRALE | #2c3442 |

## Variante 1941-1942

Même prompt, ajouter : « Le panneau a vieilli de deux ans de plus, peinture plus terne, une bande de papier collée en travers d'un coin. »

## Où déposer les images

`assets-jeu/textures/enseignes/` avec le nom de la ligne (ex. `DEV_BOULANGERIE.jpg`, `DEV_BOULANGERIE_41.jpg`). Préviens-moi quand c'est fait, je branche la lecture dans le code.
