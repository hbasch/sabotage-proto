import { defineConfig } from 'vite';
// La page du jeu est web/index.html. La version compilée va dans jeu/, qui est enregistrée dans le dépôt :
// GitHub Pages la sert telle quelle, quel que soit son réglage. Chemins relatifs : le site marche dans un sous-dossier.
export default defineConfig({
  root: 'web',
  base: './',
  // Les gros fichiers (personnages) sont dans assets-jeu/ : servis tels quels en développement, et à côté de jeu/ une fois en ligne.
  publicDir: '../assets-jeu',
  build: { outDir: '../jeu', emptyOutDir: true, chunkSizeWarningLimit: 1500, copyPublicDir: false },
  server: { fs: { allow: ['..'] } },
});
