/**
 * Optional procedural Web Audio API cinematic soundscape for APEX Concept D.
 * - Strictly OFF by default; starts only after explicit user interaction.
 * - Zero external audio files / zero copyright risk.
 * - Generates warm architectural low-frequency room tone, scroll-velocity-reactive
 *   filtered metallic air resonance, and damped titanium mechanical act chimes.
 */
export class ApexSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private shimmerGain: GainNode | null = null;
  private shimmerFilter: BiquadFilterNode | null = null;
  private active = false;

  enable(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Sub-harmonic obsidian gallery room tone (46Hz + 69Hz fifth)
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 140;
      droneFilter.Q.value = 0.9;
      droneFilter.connect(master);
      this.droneFilter = droneFilter;

      const oscA = ctx.createOscillator();
      oscA.type = 'sine';
      oscA.frequency.value = 46;
      const gainA = ctx.createGain();
      gainA.gain.value = 0.18;
      oscA.connect(gainA).connect(droneFilter);
      oscA.start();

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.value = 69.3;
      const gainB = ctx.createGain();
      gainB.gain.value = 0.055;
      oscB.connect(gainB).connect(droneFilter);
      oscB.start();

      // Subtle velocity-reactive filtered air/chrome texture
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const shimmerFilter = ctx.createBiquadFilter();
      shimmerFilter.type = 'bandpass';
      shimmerFilter.frequency.value = 320;
      shimmerFilter.Q.value = 2.6;
      this.shimmerFilter = shimmerFilter;

      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.008;
      this.shimmerGain = shimmerGain;

      noise.connect(shimmerFilter).connect(shimmerGain).connect(master);
      noise.start();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.active = true;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.setTargetAtTime(0.45, now, 0.45);
    return true;
  }

  disable() {
    this.active = false;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
  }

  /** Modulate spatial warmth and metallic air based on scroll progress & velocity */
  updateMotion(progress: number, velocity: number) {
    if (!this.active || !this.ctx || !this.droneFilter || !this.shimmerFilter || !this.shimmerGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const speed = Math.min(1, Math.abs(velocity) * 14);
    // Open filter subtly as Atelier gallery expands in Act 06
    const baseFreq = 125 + progress * 90 + speed * 140;
    this.droneFilter.frequency.setTargetAtTime(baseFreq, now, 0.15);
    this.shimmerFilter.frequency.setTargetAtTime(280 + progress * 420 + speed * 550, now, 0.12);
    this.shimmerGain.gain.setTargetAtTime(0.006 + speed * 0.032, now, 0.1);
  }

  /** Soft damped titanium precision chime when crossing an Act boundary */
  triggerActAccent(actIndex: number) {
    if (!this.active || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Pentatonic architectural frequencies
    const freqs = [196, 220, 261.6, 293.7, 329.6, 392];
    const freq = freqs[actIndex % freqs.length];

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 0.55);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(env).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  dispose() {
    this.active = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.masterGain = null;
    this.droneFilter = null;
    this.shimmerGain = null;
    this.shimmerFilter = null;
  }
}
