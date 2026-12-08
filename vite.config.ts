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
  // Dépendances pré-compilées d'un coup : sinon, passer d'une page outil au jeu relance l'optimisation et casse le chargement (erreur 504).
  optimizeDeps: {
    include: ['three/webgpu', 'three/tsl', 'three/addons/loaders/GLTFLoader.js', 'three/addons/loaders/HDRLoader.js', 'three/addons/tsl/display/DenoiseNode.js',
      'three/addons/tsl/display/GTAONode.js', 'three/addons/utils/BufferGeometryUtils.js', 'three/addons/utils/SkeletonUtils.js'],
  },
});
