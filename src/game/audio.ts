/**
 * Procedural Ancient Near-Eastern Web Audio Engine
 * Synthesizes Hijaz/Phrygian-dominant drones, Persian Daf drums,
 * Karna war horns, metallic akinakes sword clashes, spear flight,
 * hoofbeats, footsteps, chain-breaking, and sunlit liberation fanfare.
 */
export class AncientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private choirVoices: GainNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private initialized = false;
  private drumTimer = 0;
  private melodyTimer = 0;
  private stepIndex = 0;

  // Ancient Near-Eastern Hijaz scale in D (Hz): D3, Eb3, F#3, G3, A3, Bb3, C#4, D4
  private readonly hijazScale = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 277.18, 293.66];

  public init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.8;
      this.masterGain.connect(this.ctx.destination);

      // Shared white-noise buffer for sword whooshes, daf rim hits, footsteps, wind
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 2, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // Ambient filter & deep Mesopotamian drone
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 340;
      this.musicFilter.Q.value = 1.4;
      this.musicFilter.connect(this.masterGain);

      this.droneGain = this.ctx.createGain();
      this.droneGain.gain.value = 0.06;
      this.droneGain.connect(this.musicFilter);

      // Warm D1 + A1 + D2 drone oscillators
      const addDrone = (freq: number, type: OscillatorType, vol: number) => {
        if (!this.ctx || !this.droneGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        g.gain.value = vol;
        osc.connect(g);
        g.connect(this.droneGain);
        osc.start();
      };
      addDrone(73.42, 'sawtooth', 0.42); // D2
      addDrone(110.0, 'triangle', 0.38); // A2
      addDrone(146.83, 'sine', 0.22); // D3

      // Dawn Liberation chord voices (D major radiant Lydian chord: D4, F#4, A4, C#5, E5)
      this.choirVoices = [293.66, 369.99, 440.0, 554.37, 659.25].map((freq) => {
        const osc = this.ctx!.createOscillator();
        const osc2 = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = 'triangle';
        osc2.type = 'sine';
        osc.frequency.value = freq;
        osc2.frequency.value = freq * 1.003; // subtle chorus shimmer
        g.gain.value = 0;
        osc.connect(g);
        osc2.connect(g);
        g.connect(this.musicFilter!);
        osc.start();
        osc2.start();
        return g;
      });

      this.initialized = true;
    } catch {
      // AudioContext blocked or unavailable
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateAmbience(dt: number, dawn: number, inCombat: boolean, inEnding: boolean): void {
    if (!this.ctx || !this.musicFilter || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // Open filter smoothly with dawn or combat tension
    const targetFreq = inEnding ? 480 + dawn * 1950 : inCombat ? 680 : 310;
    this.musicFilter.frequency.setTargetAtTime(targetFreq, now, 0.25);

    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(inEnding ? 0.045 : inCombat ? 0.08 : 0.055, now, 0.25);
    }

    // Swell radiant dawn choir during ending
    this.choirVoices.forEach((v, idx) => {
      const target = inEnding ? (idx < 3 ? 0.032 : 0.018) * Math.max(0.15, dawn) : 0;
      v.gain.setTargetAtTime(target, now, 0.4);
    });

    // Rhythmic Persian Daf frame-drum pulse in combat or joyful finale
    if (inCombat || (inEnding && dawn > 0.35)) {
      const beatInterval = inEnding ? 0.42 : 0.34;
      this.drumTimer -= dt;
      if (this.drumTimer <= 0) {
        this.drumTimer = beatInterval;
        const accent = this.stepIndex % 4 === 0;
        const rim = this.stepIndex % 4 === 2;
        this.playDafHit(accent ? 1.0 : rim ? 0.55 : 0.35, rim);
        this.stepIndex++;
      }
    }

    // Sparse ancient harp / barbat (Persian lute) notes in quiet stealth or joyful dawn
    if (!inCombat) {
      this.melodyTimer -= dt;
      if (this.melodyTimer <= 0) {
        this.melodyTimer = inEnding ? 1.1 + Math.random() * 1.0 : 2.6 + Math.random() * 2.4;
        const pool = inEnding ? [0, 2, 4, 6, 7] : [0, 1, 2, 4, 5];
        const note = this.hijazScale[pool[Math.floor(Math.random() * pool.length)]];
        this.playBarbatPluck(inEnding ? note * 2 : note, inEnding ? 0.045 : 0.03);
      }
    }
  }

  private playDafHit(strength: number, isRim: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const startF = isRim ? 195 : 112;
    const endF = isRim ? 95 : 46;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.14);
    g.gain.setValueAtTime(0.13 * strength, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);

    // Subtle metallic jingle rings of Persian Daf
    if (this.noiseBuffer && (isRim || strength > 0.8)) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isRim ? 3800 : 2200;
      bp.Q.value = 3.5;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.03 * strength, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.1);
    }
  }

  private playBarbatPluck(freq: number, volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4.5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 0.9);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(volume, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  public playSwordSwing(comboStep: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const baseF = comboStep % 2 === 0 ? 1100 : 1400;
    bp.frequency.setValueAtTime(baseF * 1.5, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + 0.16);
    bp.Q.value = 2.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.2);

    // Subtle steel ring
    const ring = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(comboStep % 2 === 0 ? 880 : 1020, now);
    ring.frequency.exponentialRampToValueAtTime(420, now + 0.12);
    rg.gain.setValueAtTime(0.025, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    ring.connect(rg);
    rg.connect(this.masterGain);
    ring.start(now);
    ring.stop(now + 0.14);
  }

  public playSteelClash(heavy = false): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const partials = heavy ? [520, 790, 1290, 1840] : [760, 1180, 1920, 2650];
    partials.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = i % 2 === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(f * (0.96 + Math.random() * 0.08), now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + (heavy ? 0.32 : 0.18));
      g.gain.setValueAtTime((heavy ? 0.065 : 0.045) / (i + 1), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.34 : 0.2));
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  public playFleshHit(crit = false): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(crit ? 220 : 155, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.15);
    g.gain.setValueAtTime(crit ? 0.22 : 0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);

    if (crit) {
      this.playSteelClash(false);
    }
  }

  public playStealthKill(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playFleshHit(true);
    // Haunting golden chime
    [587.33, 880, 1174.66].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.06 / (i + 1), now + i * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now + i * 0.03);
      o.stop(now + 0.6);
    });
  }

  public playSpearThrow(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.26);
    bp.Q.value = 4.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.2, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.3);

    // Subtle spear-shaft whistle
    const o = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(920, now);
    o.frequency.exponentialRampToValueAtTime(440, now + 0.22);
    og.gain.setValueAtTime(0.035, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    o.connect(og);
    og.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.24);
  }

  public playSpearImpact(hitFlesh: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    if (hitFlesh) {
      this.playFleshHit(true);
    } else {
      // Heavy wood & stone thunk
      const now = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(240, now);
      o.frequency.exponentialRampToValueAtTime(55, now + 0.1);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.connect(g);
      g.connect(this.masterGain);
      o.start(now);
      o.stop(now + 0.13);
    }
  }

  public playWarHorn(pitch = 1.0): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'sawtooth';
    const f = 110 * pitch;
    osc.frequency.setValueAtTime(f * 0.92, now);
    osc.frequency.exponentialRampToValueAtTime(f, now + 0.18);
    osc2.frequency.setValueAtTime(f * 1.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.linearRampToValueAtTime(980, now + 0.25);
    filter.frequency.exponentialRampToValueAtTime(340, now + 1.05);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.15);
    g.gain.setValueAtTime(0.12, now + 0.65);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.2);
    osc2.stop(now + 1.2);
  }

  public playGuardBreak(): void {
    if (!this.ctx || !this.masterGain) return;
    this.playSteelClash(true);
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(310, now);
    o.frequency.exponentialRampToValueAtTime(48, now + 0.35);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.4);
  }

  public playShockwave(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(125, now);
    o.frequency.exponentialRampToValueAtTime(28, now + 0.55);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.62);
  }

  public playPlayerHurt(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(110, now);
    o.frequency.exponentialRampToValueAtTime(36, now + 0.24);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.28);
  }

  public playStep(mounted: boolean, sprinting: boolean, sneaking: boolean): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = mounted ? 420 : sprinting ? 950 : 620;
    filt.Q.value = 1.6;
    const g = this.ctx.createGain();
    const vol = sneaking ? 0.015 : mounted ? 0.085 : sprinting ? 0.065 : 0.04;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (mounted ? 0.09 : 0.06));
    src.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.1);
  }

  public playChainsShatter(): void {
    if (!this.ctx || !this.masterGain) return;
    this.playSteelClash(true);
    const now = this.ctx.currentTime;
    // Celebratory harmonic fanfare chord
    [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.085, now + i * 0.05 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now + i * 0.05);
      o.stop(now + 2.5);
    });
  }

  public playBowShoot(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Bowstring twang
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(340, now);
    o.frequency.exponentialRampToValueAtTime(115, now + 0.14);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.18);

    // Arrow fletching zip
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.14);
    bp.Q.value = 3.2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.12, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.16);
  }

  public playShieldBlock(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.playSteelClash(false);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(190, now);
    o.frequency.exponentialRampToValueAtTime(64, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.17);
  }

  public playTorchExtinguish(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2600, now);
    hp.frequency.exponentialRampToValueAtTime(580, now + 0.34);
    hp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.4);
  }

  public playFireball(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(640, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.42);
    lp.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.46);
  }

  public playSmokeVanish(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(220, now + 0.52);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.56);
  }

  public playElephantTrumpet(panicked = false): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const dur = panicked ? 1.15 : 1.05;

    // 1. Deep infrasound chest rumble (gives massive physical weight without shrillness)
    const subOsc = this.ctx.createOscillator();
    const subLp = this.ctx.createBiquadFilter();
    const subGain = this.ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(panicked ? 68 : 56, now);
    subOsc.frequency.exponentialRampToValueAtTime(panicked ? 82 : 66, now + 0.28);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + dur);
    subLp.type = 'lowpass';
    subLp.frequency.value = 150;
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.24, now + 0.12);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    subOsc.connect(subLp);
    subLp.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subOsc.stop(now + dur + 0.05);

    // 2. Warm brassy trunk bellow with organic 24 Hz throat-flutter vibrato (strictly capped low-pass!)
    const mainOsc = this.ctx.createOscillator();
    const harmOsc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoDepth = this.ctx.createGain();
    const formant = this.ctx.createBiquadFilter();
    const warmLp = this.ctx.createBiquadFilter();
    const bellowGain = this.ctx.createGain();

    mainOsc.type = 'sawtooth';
    harmOsc.type = 'triangle';

    const fStart = panicked ? 155 : 124;
    const fPeak = panicked ? 285 : 212;
    const fEnd = panicked ? 168 : 118;

    mainOsc.frequency.setValueAtTime(fStart, now);
    mainOsc.frequency.exponentialRampToValueAtTime(fPeak, now + 0.26);
    mainOsc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

    harmOsc.frequency.setValueAtTime(fStart * 1.49, now);
    harmOsc.frequency.exponentialRampToValueAtTime(fPeak * 1.48, now + 0.28);
    harmOsc.frequency.exponentialRampToValueAtTime(fEnd * 1.45, now + dur);

    // Natural guttural trunk flutter (~22-28 Hz)
    lfo.type = 'sine';
    lfo.frequency.value = panicked ? 28 : 22;
    lfoDepth.gain.value = panicked ? 9 : 6;
    lfo.connect(lfoDepth);
    lfoDepth.connect(mainOsc.frequency);

    // Warm nasal trunk resonance, heavily smoothed so zero harsh/annoying treble escapes
    formant.type = 'peaking';
    formant.frequency.setValueAtTime(panicked ? 460 : 350, now);
    formant.frequency.linearRampToValueAtTime(panicked ? 620 : 440, now + 0.32);
    formant.Q.value = 2.2;
    formant.gain.value = 5.5;

    warmLp.type = 'lowpass';
    warmLp.frequency.setValueAtTime(panicked ? 760 : 540, now);
    warmLp.frequency.linearRampToValueAtTime(panicked ? 880 : 640, now + 0.25);
    warmLp.frequency.exponentialRampToValueAtTime(240, now + dur);
    warmLp.Q.value = 1.1;

    bellowGain.gain.setValueAtTime(0.001, now);
    bellowGain.gain.linearRampToValueAtTime(panicked ? 0.14 : 0.11, now + 0.11);
    bellowGain.gain.setValueAtTime(panicked ? 0.12 : 0.09, now + 0.48);
    bellowGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    mainOsc.connect(formant);
    harmOsc.connect(formant);
    formant.connect(warmLp);
    warmLp.connect(bellowGain);
    bellowGain.connect(this.masterGain);

    mainOsc.start(now);
    harmOsc.start(now);
    lfo.start(now);
    mainOsc.stop(now + dur + 0.05);
    harmOsc.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);

    // 3. Soft breathy trunk air-blast layer
    if (this.noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const nBp = this.ctx.createBiquadFilter();
      nBp.type = 'bandpass';
      nBp.frequency.setValueAtTime(panicked ? 540 : 420, now);
      nBp.Q.value = 1.8;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(panicked ? 0.07 : 0.05, now + 0.1);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
      nSrc.connect(nBp);
      nBp.connect(nGain);
      nGain.connect(this.masterGain);
      nSrc.start(now);
      nSrc.stop(now + dur);
    }
  }

  public playElephantStomp(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(76, now);
    o.frequency.exponentialRampToValueAtTime(24, now + 0.22);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o.connect(g);
    g.connect(this.masterGain);
    o.start(now);
    o.stop(now + 0.26);
  }

  public playOilExplosion(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Deep sub-bass boom
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.52);
    sg.gain.setValueAtTime(0.36, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.6);

    // Roaring fire burst noise
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.72);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now);
    ng.gain.linearRampToValueAtTime(0.28, now + 0.04);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.8);
  }

  public playFormationOrder(kind: 1 | 2 | 3): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = kind === 1 ? [293.66, 369.99] : kind === 2 ? [369.99, 440.0, 587.33] : [293.66, 440.0, 587.33];
    notes.forEach((f, idx) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.001, now + idx * 0.05);
      g.gain.linearRampToValueAtTime(0.09, now + idx * 0.05 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.28);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now + idx * 0.05);
      o.stop(now + idx * 0.05 + 0.3);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.initialized = false;
  }
}
