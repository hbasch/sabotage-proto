# Journal

Une ligne par tâche terminée : ce qui a changé, ce qui gêne.

- 2026-12-09 : 1941 et 1942 de nouveau jouables à pied. Le tonneau devant le Bougnat bouchait le seul passage entre la façade et les sacs de sable (trajet cour → Bougnat : 269 m en 1941, impossible en 1942 ; maintenant 84 m). Le test vitest ne voit que les murs du relevé : nouvel outil `node tools/verifier-parcours.mjs` qui vérifie le parcours avec les murs réels du jeu, à lancer avant chaque commit qui touche au décor. Gêne : l'habillage a pris 62 des 79 derniers commits ; on revient aux couches 2 et 3 du PRD (conséquences de 1941 sur 1942, présences des personnages, fin).
- 2026-12-09 : présences par étape (data/presences.csv) : tout le monde devant le Bougnat pour la photo de 1939, deux soldats attablés au café à J41_070, Blum absent le matin de 1942, entre à J42_100, sort après le dilemme et attend chez lui le soir s'il n'a pas été servi. Rue : plus de devanture ni de mur invisible au milieu de la rue (murs du relevé remplacés par les Hero). Gêne : la photo finale (FIN_010) montre encore tout le monde, et les conséquences de 1941 sur 1942 restent faibles (décisions à écrire dans le doc de slice).
