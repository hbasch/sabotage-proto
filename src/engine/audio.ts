// Sons fabriqués par le code (Web Audio), en attendant de vrais enregistrements.
// Un « murmure » est un bruit filtré et haché au rythme de la parole : on entend qu'on parle, sans comprendre.
export class Audio {
  private ctx: AudioContext | null = null;
  private bruit: AudioBuffer | null = null;
  private murmures = new Map<string, { gain: GainNode; filtre: BiquadFilterNode }>();
  private maitre: GainNode | null = null;
  /** Son coupé (bouton du HUD, touche M) : mémorisé d'une partie à l'autre. */
  coupe = (() => { try { return localStorage.getItem('sabotage_son') === '0'; } catch { return false; } })();
  basculer(): boolean {
    this.coupe = !this.coupe; try { localStorage.setItem('sabotage_son', this.coupe ? '0' : '1'); } catch { /* stockage indisponible */ }
    if (this.maitre && this.ctx) this.maitre.gain.setTargetAtTime(this.coupe ? 0 : 1, this.ctx.currentTime, 0.05);
    if (this.voix) this.voix.muted = this.coupe;
    return this.coupe;
  }

  /** À appeler sur un clic ou une touche : les navigateurs refusent le son avant un geste. */
  reveiller(): void {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext(); const n = this.ctx.sampleRate * 4; this.bruit = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
        const d = this.bruit.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }
        this.maitre = this.ctx.createGain(); this.maitre.gain.value = this.coupe ? 0 : 1; this.maitre.connect(this.ctx.destination);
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
      src.connect(filtre).connect(hache).connect(gain).connect(this.maitre!); src.start(Math.random()); lfo.start();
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
    this.voix = new window.Audio(`${this.racine}voix/${nom}.mp3`); this.voix.volume = 0.9; this.voix.muted = this.coupe; void this.voix.play().catch(() => {});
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
      o.connect(g).connect(this.maitre!); o.start(quand); o.stop(quand + 0.2);
    };
    const force = 0.15 + tension * 0.55;
    coup(debut, force); coup(debut + 0.22 * 70 / bpm, force * 0.6);       // « poum-poum »
    this.prochainBattement = debut + 60 / bpm;
  }
  // ---------- Poste de TSF : tout ce qui passe à la radio traverse le même filtre, pour un son uniforme
  // (bande étroite, petite bosse dans les médiums, saturation douce, souffle et craquements).
  private radioSrc = ''; private radioArret: (() => void) | null = null; private craq: AudioBuffer | null = null;
  /** Joue un enregistrement par le poste. '' coupe ; '-' : pas encore d'enregistrement, souffle et voix indistincte. */
  radio(src: string): void {
    if (src === this.radioSrc) return; this.radioSrc = src;
    this.radioArret?.(); this.radioArret = null;
    const ctx = this.ctx; if (!src || !ctx || !this.bruit) return;
    const t = ctx.currentTime;
    const sortie = ctx.createGain(); sortie.gain.setValueAtTime(0, t); sortie.gain.setTargetAtTime(src === '-' ? 0.22 : 0.6, t, 0.4); sortie.connect(this.maitre!);
    const bq = (type: BiquadFilterType, f: number, q: number, g = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
    const sat = ctx.createWaveShaper(); const courbe = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; courbe[i] = Math.tanh(1.3 * x) / Math.tanh(1.3); } sat.curve = courbe;
    const entree = bq('highpass', 300, 0.7); entree.connect(bq('lowpass', 3300, 0.9)).connect(bq('peaking', 1300, 1, 5)).connect(sat).connect(sortie);
    const sources: AudioScheduledSourceNode[] = []; let el: HTMLAudioElement | null = null;
    if (src !== '-') { el = new window.Audio(src); ctx.createMediaElementSource(el).connect(entree); void el.play().catch(() => {}); }
    else {                                                                    // une voix qu'on ne distingue pas
      const v = ctx.createBufferSource(); v.buffer = this.bruit; v.loop = true; const f = bq('bandpass', 700, 1.2); const hache = ctx.createGain(); hache.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 4.2; const prof = ctx.createGain(); prof.gain.value = 0.5; lfo.connect(prof).connect(hache.gain);
      const g = ctx.createGain(); g.gain.value = 0.3; v.connect(f).connect(hache).connect(g).connect(entree); v.start(); lfo.start(); sources.push(v, lfo);
    }
    const souffle = ctx.createBufferSource(); souffle.buffer = this.craquements(ctx); souffle.loop = true;
    const gs = ctx.createGain(); gs.gain.value = src === '-' ? 0.05 : 0.04; souffle.connect(gs).connect(entree); souffle.start(); sources.push(souffle);
    this.radioArret = () => {
      const t2 = ctx.currentTime; sortie.gain.setTargetAtTime(0, t2, 0.12);
      for (const s of sources) s.stop(t2 + 0.6); setTimeout(() => { el?.pause(); sortie.disconnect(); }, 700);
    };
  }
  private craquements(ctx: AudioContext): AudioBuffer {
    if (this.craq) return this.craq;
    const n = ctx.sampleRate * 3; const b = ctx.createBuffer(1, n, ctx.sampleRate); const d = b.getChannelData(0);
    let prochain = 0;
    for (let i = 0; i < n; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.12;
      if (i >= prochain) { const fort = 0.15 + Math.random() * 0.25; const long = 20 + Math.random() * 120; for (let k = 0; k < long && i + k < n; k++) d[i + k] += (Math.random() * 2 - 1) * fort * (1 - k / long); prochain = i + ctx.sampleRate * (0.04 + Math.random() * 0.35); }
    }
    return (this.craq = b);
  }
  taire(): void { for (const [cle] of this.murmures) this.murmure(cle, 0, 0); }
}
