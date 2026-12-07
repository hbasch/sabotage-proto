// Clavier et souris à la première personne. Les touches sont lues par position physique (event.code) :
// ZQSD sur un clavier français et WASD sur un clavier américain sont les mêmes touches.
export class Controles {
  lacet = 0; tangage = 0;                     // orientation du regard, en radians
  private bas = new Set<string>();
  private frappes: string[] = [];             // touches pressées depuis la dernière lecture
  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', e => { if (!e.repeat) this.frappes.push(e.code); this.bas.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
    window.addEventListener('keyup', e => this.bas.delete(e.code));
    window.addEventListener('blur', () => this.bas.clear());
    canvas.addEventListener('click', () => { canvas.requestPointerLock?.()?.catch?.(() => {}); });
    document.addEventListener('mousemove', e => {
      // Souris capturée : on regarde en bougeant. Sinon (capture refusée) : en glissant, bouton gauche enfoncé.
      if (document.pointerLockElement !== canvas && !(e.buttons & 1 && e.target === canvas)) return;
      this.lacet -= e.movementX * 0.0022;
      this.tangage = Math.max(-1.45, Math.min(1.45, this.tangage - e.movementY * 0.0022));
    });
  }
  get souriePrise(): boolean { return document.pointerLockElement === this.canvas; }
  /** Déplacement voulu dans le repère du regard : [droite, avant], chacun entre -1 et 1. */
  deplacement(fleches: boolean): [number, number] {
    const t = (...c: string[]) => c.some(k => this.bas.has(k)) ? 1 : 0;
    const d = t('KeyD', ...(fleches ? ['ArrowRight'] : [])) - t('KeyA', ...(fleches ? ['ArrowLeft'] : []));
    const a = t('KeyW', ...(fleches ? ['ArrowUp'] : [])) - t('KeyS', ...(fleches ? ['ArrowDown'] : []));
    return [d, a];
  }
  get presse(): boolean { return this.bas.has('ShiftLeft') || this.bas.has('ShiftRight'); }
  /** Vide et renvoie les touches frappées depuis le dernier appel. */
  lireFrappes(): string[] { const f = this.frappes; this.frappes = []; return f; }
}
