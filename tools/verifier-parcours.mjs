// Vérifie le parcours à pied avec les murs RÉELS du jeu (relevé + immeubles Hero + décor + mobilier), que le test
// vitest ne voit pas. Prérequis : serveur Vite sur le port 5173 et Playwright avec un Chrome.
// Usage : node tools/verifier-parcours.mjs [url] ; code de sortie 1 s'il y a une panne.
const url = process.argv[2] ?? 'http://localhost:5173/';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const nav = await chromium.launch({ executablePath: process.env.CHROME ?? undefined, args: ['--disable-features=WebGPU', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
const page = await nav.newPage({ viewport: { width: 320, height: 200 } });
await page.goto(url + '#texte'); await page.waitForFunction(() => window.jeu, null, { timeout: 120000 });
const src = '/@fs' + new URL('../src/', import.meta.url).pathname;
const pannes = await page.evaluate(async (racine) => {
  const Q = await import(racine + 'world/quartier.ts'); const P = await import(racine + 'game/parcours.ts');
  const d = window.jeu.d; const q = Q.construireQuartier(d, { value: 1 });
  return P.pannesParcours(d, (jour, ouvert) => q.murs(jour, new Set(ouvert ? ['barrage'] : [])));
}, src);
await nav.close();
console.log(pannes.length ? 'Parcours bloqué :\n' + pannes.join('\n') : 'Parcours à pied : OK (murs réels du jeu)');
process.exit(pannes.length ? 1 : 0);
