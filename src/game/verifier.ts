// Contrôle de cohérence des CSV : références cassées, flags inconnus, conditions illisibles.
import type { Donnees } from './donnees';
import { appliquer, evaluer } from './conditions';

export function verifier(d: Donnees): string[] {
  const err: string[] = [];
  const unique = (noms: string[], table: string) => { const vus = new Set<string>(); for (const n of noms) { if (vus.has(n)) err.push(`${table} : Name en double "${n}"`); vus.add(n); } };
  unique(d.etapes.map(e => e.Name), 'etapes'); unique(d.dialogues.map(r => r.Name), 'dialogues'); unique(d.flags.map(f => f.Name), 'flags');
  unique(d.lieux.map(l => l.Name), 'lieux'); unique(d.personnages.map(p => p.Name), 'personnages'); unique(d.rumeurs.map(r => r.Name), 'rumeurs'); unique(d.memoire.map(m => m.Name), 'memoire');

  const flags = Object.fromEntries(d.flags.map(f => [f.Name, f.Defaut]));
  const etapes = new Set(d.etapes.map(e => e.Name));
  const ctx = {
    valeur: (n: string) => { if (n === 'rumeurs' || n === 'jour' || n === 'mode') return 0; if (!(n in flags)) throw new Error(`variable inconnue "${n}"`); return 0; },
    etapeFaite: (n: string) => { if (!etapes.has(n)) throw new Error(`étape inconnue "${n}"`); return true; },
    aEntendu: (n: string) => { if (!d.dialogues.some(r => r.Name === n && r.Type === 'ecoute')) throw new Error(`réplique d'écoute inconnue "${n}"`); return true; },
  };
  const cond = (c: string, ou: string) => { for (const part of c.split('&')) { try { evaluer(part, ctx); } catch (e) { err.push(`${ou} : ${(e as Error).message}`); } } };
  const eff = (e: string, ou: string) => { try { appliquer(e, { ...flags }); } catch (x) { err.push(`${ou} : ${(x as Error).message}`); } };

  const scenes = new Set(d.dialogues.map(r => r.Scene));
  const lieux = new Set(d.lieux.map(l => l.Name));
  const persos = new Set(d.personnages.map(p => p.Name));
  const types = new Set(['fondu', 'lire', 'aller', 'parler', 'servir', 'balayer', 'ecouter', 'cacher', 'recuperer', 'controle', 'photo', 'voixoff']);
  for (const e of d.etapes) {
    if (!types.has(e.Type)) err.push(`etapes ${e.Name} : Type inconnu "${e.Type}"`);
    if (!lieux.has(e.Lieu)) err.push(`etapes ${e.Name} : Lieu inconnu "${e.Lieu}"`);
    if (e.Cible && !scenes.has(e.Cible)) err.push(`etapes ${e.Name} : Cible sans scène "${e.Cible}"`);
    if (!d.textes[`verbe_${e.Type}`]) err.push(`textes : verbe_${e.Type} manquant`);
    if (!d.textes[`jour_${e.Jour}`]) err.push(`textes : jour_${e.Jour} manquant`);
    if (!d.textes[`phase_${e.Phase}`]) err.push(`textes : phase_${e.Phase} manquant`);
    cond(e.Condition, `etapes ${e.Name}`); eff(e.Effet, `etapes ${e.Name}`);
  }
  const typesD = new Set(['replique', 'choix', 'ecoute', 'voixoff', 'archive', 'rumeurs']);
  for (const r of d.dialogues) {
    if (!typesD.has(r.Type)) err.push(`dialogues ${r.Name} : Type inconnu "${r.Type}"`);
    if (!persos.has(r.Locuteur)) err.push(`dialogues ${r.Name} : Locuteur inconnu "${r.Locuteur}"`);
    if (r.Suivant && !d.dialogues.some(x => x.Scene === r.Scene && x.Noeud === r.Suivant)) err.push(`dialogues ${r.Name} : Suivant inconnu "${r.Suivant}"`);
    if (r.Type !== 'rumeurs' && !r.Texte) err.push(`dialogues ${r.Name} : Texte vide`);
    if (/—/.test(r.Texte)) err.push(`dialogues ${r.Name} : tiret cadratin`);
    cond(r.Condition, `dialogues ${r.Name}`); eff(r.Effet, `dialogues ${r.Name}`);
  }
  for (const s of scenes) if (!d.etapes.some(e => e.Cible === s)) err.push(`dialogues : scène jamais appelée "${s}"`);
  for (const r of d.rumeurs) cond(r.Declencheur, `rumeurs ${r.Name}`);
  for (const m of d.memoire) cond(m.Condition, `memoire ${m.Name}`);
  for (const p of d.personnages) for (const l of [p.Lieu1939, p.Lieu1941, p.Lieu1942]) if (l && !lieux.has(l)) err.push(`personnages ${p.Name} : Lieu inconnu "${l}"`);
  for (const p of d.personnages) cond(p.Condition, `personnages ${p.Name}`);
  for (const p of d.portes) for (const l of [p.LieuA, p.LieuB]) if (!lieux.has(l)) err.push(`portes ${p.Name} : Lieu inconnu "${l}"`);
  // Archives : types connus, liens depuis les dialogues, les affiches du décor et la colonne Morris
  unique(d.archives.map(a => a.Name), 'archives');
  const arch = new Map(d.archives.map(a => [a.Name, a]));
  const typesA = new Set(['radio', 'carnet', 'journal', 'photo', 'affiche', 'avis', 'tract']);
  for (const a of d.archives) {
    if (!typesA.has(a.Type)) err.push(`archives ${a.Name} : Type inconnu "${a.Type}"`);
    if (a.Usure < 0 || a.Usure > 1) err.push(`archives ${a.Name} : Usure hors de 0 à 1`);
    for (const c of [a.Titre, a.Texte]) if (/—/.test(c)) err.push(`archives ${a.Name} : tiret cadratin`);
  }
  for (const r of d.dialogues) if (r.Archive && !arch.has(r.Archive)) err.push(`dialogues ${r.Name} : Archive inconnue "${r.Archive}"`);
  for (const l of d.decor) if (l.Objet === 'affiche') for (const v of l.Texte.split(' ;; ')) if (/^ARC_/.test(v) && !arch.has(v)) err.push(`decor ${l.Name} : Archive inconnue "${v}"`);
  for (const l of d.decor) if (l.Objet === 'document' && !arch.has(l.Texte)) err.push(`decor ${l.Name} : Archive inconnue "${l.Texte}"`);
  for (const l of d.lieux) for (const v of [l.Etat1939, l.Etat1941, l.Etat1942]) if (/^ARC_/.test(v) && !arch.has(v)) err.push(`lieux ${l.Name} : Archive inconnue "${v}"`);
  return err;
}
