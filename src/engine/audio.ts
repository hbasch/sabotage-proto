// Sons fabriqués par le code (Web Audio), en attendant de vrais enregistrements.
// Un « murmure » est un bruit filtré et haché au rythme de la parole : on entend qu'on parle, sans comprendre.
export class Audio {
  private ctx: AudioContext | null = null;
  private bruit: AudioBuffer | null = null;
  private murmures = new Map<string, { gain: GainNode; filtre: BiquadFilterNode }>();

  /** À appeler sur un clic ou une touche : les navigateurs refusent le son avant un geste. */
  reveiller(): void {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext(); const n = this.ctx.sampleRate * 4; this.bruit = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = this.bruit.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch { this.ctx = null; }
  }

  /** Règle le murmure d'une source (créée au besoin). volume 0 à 1 ; clarte 0 (étouffé) à 1 (net). */
  murmure(cle: string, volume: number, clarte: number): void {
    const ctx = this.ctx; if (!ctx || !this.bruit || !Number.isFinite(volume) || !Number.isFinite(clarte)) return;
    let m = this.murmures.get(cle);
    if (!m) {
      if (volume <= 0) return;
      const src = ctx.createBufferSource(); src.buffer = this.bruit; src.loop = true; src.playbackRate.value = 0.85 + Math.random() * 0.3;
      const filtre = ctx.createBiquadFilter(); filtre.type = 'bandpass'; filtre.Q.value = 0.9;
      const hache = ctx.createGain(); const lfo = ctx.createOscillator(); lfo.frequency.value = 3 + Math.random() * 2.5; const prof = ctx.createGain(); prof.gain.value = 0.5;
      lfo.connect(prof).connect(hache.gain); hache.gain.value = 0.6;
      const gain = ctx.createGain(); gain.gain.value = 0;
      src.connect(filtre).connect(hache).connect(gain).connect(ctx.destination); src.start(Math.random()); lfo.start();
      m = { gain, filtre }; this.murmures.set(cle, m);
    }
    const t = ctx.currentTime;
    m.gain.gain.setTargetAtTime(Math.max(0, volume) * 0.5, t, 0.15);
    m.filtre.frequency.setTargetAtTime(350 + clarte * 900, t, 0.2);
  }
  private voix: HTMLAudioElement | null = null; private dispo: Set<string> | null = null; private derniere = '';
  /** Charge la liste des répliques enregistrées (voix/liste.json). */
  async chargerVoix(racine: string): Promise<void> {
    this.racine = racine;
    try { this.dispo = new Set(await (await fetch(`${racine}voix/liste.json`)).json()); } catch { this.dispo = new Set(); }
  }
  private racine = './';
  /** Joue la voix d'une réplique si elle existe, et coupe la précédente. Rien si nom vide. */
  dire(nom: string): void {
    if (nom === this.derniere) return; this.derniere = nom;
    if (this.voix) { this.voix.pause(); this.voix = null; }
    if (!nom || !this.dispo?.has(nom)) return;
    this.voix = new window.Audio(`${this.racine}voix/${nom}.mp3`); this.voix.volume = 0.9; void this.voix.play().catch(() => {});
  }
  private prochainBattement = 0;
  /** Battements de cœur : tension 0 (rien) à 1 (au contrôle). Appelé à chaque image. */
  coeur(tension: number): void {
    const ctx = this.ctx; if (!ctx || tension < 0.05) return;
    const t = ctx.currentTime; if (t < this.prochainBattement - 0.05) return;
    const bpm = 64 + tension * 66; const debut = Math.max(t, this.prochainBattement);
    const coup = (quand: number, force: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(70, quand); o.frequency.exponentialRampToValueAtTime(38, quand + 0.12);
      g.gain.setValueAtTime(0.0001, quand); g.gain.exponentialRampToValueAtTime(force, quand + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, quand + 0.18);
      o.connect(g).connect(ctx.destination); o.start(quand); o.stop(quand + 0.2);
    };
    const force = 0.15 + tension * 0.55;
    coup(debut, force); coup(debut + 0.22 * 70 / bpm, force * 0.6);       // « poum-poum »
    this.prochainBattement = debut + 60 / bpm;
  }
  taire(): void { for (const [cle] of this.murmures) this.murmure(cle, 0, 0); }
}
