// Lecture CSV minimale (virgule, guillemets doubles, UTF-8). Rien de spécifique au jeu.
export type Ligne = Record<string, string>;

export function lireCsv(texte: string): Ligne[] {
  const lignes: string[][] = [];
  let champ = '', ligne: string[] = [], entreGuillemets = false;
  const t = texte.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (entreGuillemets) {
      if (c === '"' && t[i + 1] === '"') { champ += '"'; i++; }
      else if (c === '"') entreGuillemets = false;
      else champ += c;
    } else if (c === '"') entreGuillemets = true;
    else if (c === ',') { ligne.push(champ); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      ligne.push(champ); champ = '';
      if (ligne.length > 1 || ligne[0] !== '') lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  if (champ !== '' || ligne.length) { ligne.push(champ); lignes.push(ligne); }
  const [tete, ...reste] = lignes;
  return reste.map(l => Object.fromEntries(tete.map((nom, i) => [nom, l[i] ?? ''])));
}
