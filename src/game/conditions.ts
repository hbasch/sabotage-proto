// Conditions et effets écrits dans les CSV.
// Condition : "a=1&b>=2&etape:J41_050&entendu:ECOUTE_41_A_03"  (toutes vraies). Effet : "a=1|b+1".
export interface Contexte { valeur(nom: string): number | string; etapeFaite(nom: string): boolean; aEntendu(nom: string): boolean }

export function evaluer(condition: string, ctx: Contexte): boolean {
  if (!condition.trim()) return true;
  return condition.split('&').every(brut => {
    const c = brut.trim();
    if (c.startsWith('etape:')) return ctx.etapeFaite(c.slice(6));
    if (c.startsWith('entendu:')) return ctx.aEntendu(c.slice(8));
    const m = c.match(/^([\w]+)\s*(>=|<=|!=|=)\s*(.+)$/);
    if (!m) throw new Error(`Condition illisible : "${c}"`);
    const [, nom, op, droite] = m; const g = ctx.valeur(nom);
    if (op === '=') return String(g) === droite;
    if (op === '!=') return String(g) !== droite;
    return op === '>=' ? Number(g) >= Number(droite) : Number(g) <= Number(droite);
  });
}

export function appliquer(effet: string, flags: Record<string, number>): void {
  if (!effet.trim()) return;
  for (const brut of effet.split('|')) {
    const m = brut.trim().match(/^(\w+)\s*(=|\+|-)\s*(-?\d+)$/);
    if (!m) throw new Error(`Effet illisible : "${brut}"`);
    const [, nom, op, n] = m;
    if (!(nom in flags)) throw new Error(`Flag inconnu dans un effet : "${nom}"`);
    flags[nom] = op === '=' ? Number(n) : flags[nom] + (op === '+' ? 1 : -1) * Number(n);
  }
}
