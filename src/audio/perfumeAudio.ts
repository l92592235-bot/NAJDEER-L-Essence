import type { NoteKind } from '../config/brandConfig';

/**
 * Pure Web Audio API luxury acoustic synthesizer.
 * Zero external audio assets: generates a velvet convolver reverb tail,
 * harmonic crystal chimes for botanical notes, a soft mist thud,
 * and a crystalline victory chord followed by an airy atomizer spray.
 */
class PerfumeAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.buildVelvetImpulseResponse(this.ctx, 2.5, 2.8);

      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.42;

      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.04);
    }
  }

  public toggleMute(): boolean {
    this.unlock();
    this.setMuted(!this.muted);
    return this.muted;
  }

  private buildVelvetImpulseResponse(
    ctx: AudioContext,
    duration: number,
    decay: number
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const envelope = Math.pow(1 - t, decay);
        // Slightly warm low-passed noise tail for silkier salon acoustics
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.14 * white) / 1.14;
        data[i] = lastOut * envelope * 2.2;
      }
    }
    return impulse;
  }

  private triggerCrystalTone(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    reverbSend = 0.65
  ): void {
    if (!this.ctx || !this.masterGain || !this.reverbNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const wetGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    wetGain.gain.setValueAtTime(reverbSend, startTime);

    osc.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(wetGain);
    wetGain.connect(this.reverbNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  public playNoteCatch(kind: NoteKind): void {
    if (this.muted || !this.unlocked || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;

    if (kind === 'oud') {
      // Warm amber resonance
      this.triggerCrystalTone(293.66, now, 0.9, 0.12, 'triangle', 0.6); // D4
      this.triggerCrystalTone(440.0, now + 0.025, 1.05, 0.1, 'sine', 0.72); // A4
      this.triggerCrystalTone(587.33, now + 0.045, 0.85, 0.055, 'sine', 0.8); // D5
    } else if (kind === 'saffron') {
      // Luminous crimson-gold shimmer
      this.triggerCrystalTone(739.99, now, 0.95, 0.09, 'sine', 0.78); // F#5
      this.triggerCrystalTone(880.0, now + 0.035, 1.05, 0.085, 'sine', 0.82); // A5
      this.triggerCrystalTone(1108.73, now + 0.07, 1.25, 0.055, 'triangle', 0.9); // C#6
    } else if (kind === 'rose') {
      // Velvety blush harmonic glass bell
      this.triggerCrystalTone(659.25, now, 1.0, 0.095, 'sine', 0.76); // E5
      this.triggerCrystalTone(830.61, now + 0.03, 0.9, 0.06, 'sine', 0.82); // G#5
      this.triggerCrystalTone(987.77, now + 0.055, 1.1, 0.05, 'sine', 0.85); // B5
    } else {
      // Understated muted vapor whisper
      this.playSoftMistDull(now);
    }
  }

  private playSoftMistDull(startTime: number): void {
    if (!this.ctx || !this.masterGain) return;

    const length = Math.floor(this.ctx.sampleRate * 0.28);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);
    filter.frequency.exponentialRampToValueAtTime(160, startTime + 0.26);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.11, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.27);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(startTime);
    noise.stop(startTime + 0.3);

    // Subtle descending muted sine sigh
    this.triggerCrystalTone(196, startTime, 0.24, 0.06, 'sine', 0.2);
  }

  public playStartChime(): void {
    this.unlock();
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.triggerCrystalTone(440, now, 1.1, 0.075, 'sine', 0.8);
    this.triggerCrystalTone(659.25, now + 0.07, 1.3, 0.065, 'sine', 0.85);
  }

  public playCopyTick(): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.triggerCrystalTone(1046.5, now, 0.45, 0.06, 'sine', 0.65);
    this.triggerCrystalTone(1318.5, now + 0.045, 0.55, 0.045, 'sine', 0.72);
  }

  /**
   * Victory soundscape:
   * Soft crystal glass chime chord (harmonic sine/triangle waves with gentle reverb tail)
   * followed by a delicate, airy perfume mist spray sound.
   */
  public playVictorySoundscape(): void {
    this.unlock();
    if (this.muted || !this.ctx || !this.masterGain || !this.reverbNode) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;

    // Warm Dmaj9 crystal glass chord, gracefully arpeggiated
    const chord: Array<{ freq: number; delay: number; vol: number; dur: number; type: OscillatorType }> = [
      { freq: 293.66, delay: 0.0, vol: 0.11, dur: 2.8, type: 'triangle' }, // D4
      { freq: 440.0, delay: 0.09, vol: 0.095, dur: 2.6, type: 'sine' },    // A4
      { freq: 554.37, delay: 0.18, vol: 0.085, dur: 2.5, type: 'sine' },   // C#5
      { freq: 659.25, delay: 0.27, vol: 0.08, dur: 2.4, type: 'sine' },    // E5
      { freq: 739.99, delay: 0.36, vol: 0.075, dur: 2.5, type: 'sine' },   // F#5
      { freq: 1174.66, delay: 0.46, vol: 0.045, dur: 2.7, type: 'sine' },  // D6 glass halo
      { freq: 1318.51, delay: 0.54, vol: 0.032, dur: 2.8, type: 'triangle' }, // E6 shimmer
    ];

    for (const note of chord) {
      this.triggerCrystalTone(note.freq, now + note.delay, note.dur, note.vol, note.type, 0.9);
    }

    // Airy perfume atomizer mist spray following the chord bloom
    this.playAtomizerMistSpray(now + 0.58);
  }

  private playAtomizerMistSpray(startTime: number): void {
    if (!this.ctx || !this.masterGain || !this.reverbNode) return;

    const duration = 1.25;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    // Band-pass + gentle high shelf creates a delicate crisp mist spritz
    const bandPass = this.ctx.createBiquadFilter();
    bandPass.type = 'bandpass';
    bandPass.frequency.setValueAtTime(3400, startTime);
    bandPass.frequency.exponentialRampToValueAtTime(6200, startTime + 0.16);
    bandPass.frequency.exponentialRampToValueAtTime(2600, startTime + duration);
    bandPass.Q.setValueAtTime(0.7, startTime);

    const highPass = this.ctx.createBiquadFilter();
    highPass.type = 'highpass';
    highPass.frequency.setValueAtTime(1800, startTime);

    const dryGain = this.ctx.createGain();
    dryGain.gain.setValueAtTime(0.0001, startTime);
    dryGain.gain.linearRampToValueAtTime(0.115, startTime + 0.055);
    dryGain.gain.exponentialRampToValueAtTime(0.055, startTime + 0.3);
    dryGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const wetGain = this.ctx.createGain();
    wetGain.gain.setValueAtTime(0.55, startTime);

    noise.connect(highPass);
    highPass.connect(bandPass);
    bandPass.connect(dryGain);
    dryGain.connect(this.masterGain);
    dryGain.connect(wetGain);
    wetGain.connect(this.reverbNode);

    noise.start(startTime);
    noise.stop(startTime + duration + 0.08);
  }
}

export const perfumeAudio = new PerfumeAudioEngine();
