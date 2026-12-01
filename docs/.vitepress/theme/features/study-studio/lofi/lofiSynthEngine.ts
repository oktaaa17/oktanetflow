import type { AmbientMix, LofiMoodKey } from "../types";

interface ChordStep {
  notes: number[];
}

const MOOD_PROGRESSIONS: Record<LofiMoodKey, { bpm: number; chords: ChordStep[] }> = {
  "midnight-jazz": {
    bpm: 74,
    chords: [
      { notes: [65, 69, 72, 76] }, // Fmaj7
      { notes: [64, 67, 71, 74] }, // Em7
      { notes: [62, 65, 69, 72] }, // Dm7
      { notes: [60, 64, 67, 71] }, // Cmaj7
    ],
  },
  "vlan-rain": {
    bpm: 68,
    chords: [
      { notes: [60, 64, 67, 71] }, // Cmaj7
      { notes: [69, 72, 76, 79] }, // Am7
      { notes: [65, 69, 72, 74] }, // F6
      { notes: [67, 71, 74, 77] }, // G7
    ],
  },
  "bgp-minor": {
    bpm: 78,
    chords: [
      { notes: [57, 60, 64, 67] }, // Am7
      { notes: [62, 65, 69, 72] }, // Dm7
      { notes: [67, 70, 74, 77] }, // Gm7
      { notes: [64, 67, 71, 74] }, // Em7
    ],
  },
  "warm-tape": {
    bpm: 72,
    chords: [
      { notes: [63, 67, 70, 74] }, // Ebmaj7
      { notes: [60, 63, 67, 70] }, // Cm7
      { notes: [65, 68, 72, 75] }, // Fm7
      { notes: [58, 62, 65, 68] }, // Bb7
    ],
  },
  "noc-ambient": {
    bpm: 64,
    chords: [
      { notes: [62, 66, 69, 73] }, // Dmaj7
      { notes: [59, 62, 66, 69] }, // Bm7
      { notes: [67, 71, 74, 78] }, // Gmaj7
      { notes: [64, 67, 71, 74] }, // Em7
    ],
  },
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class LofiSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private warmFilter: BiquadFilterNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private schedulerId: ReturnType<typeof setInterval> | null = null;
  private stepCounter = 0;
  private currentMood: LofiMoodKey = "midnight-jazz";

  public isSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      (typeof window.AudioContext !== "undefined" ||
        typeof (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext !== "undefined")
    );
  }

  private ensureContext(mix: AmbientMix) {
    if (!this.isSupported()) return;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtor();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = mix.masterVolume;

      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = "lowpass";
      this.warmFilter.frequency.value = 1150;
      this.warmFilter.Q.value = 0.6;

      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.setupAmbientLayers(mix);
    }
  }

  private setupAmbientLayers(mix: AmbientMix) {
    if (!this.ctx || !this.masterGain) return;
    const sampleRate = this.ctx.sampleRate;

    // Soft pink-noise rain buffer
    const rainLength = sampleRate * 3;
    const rainBuffer = this.ctx.createBuffer(1, rainLength, sampleRate);
    const rainData = rainBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < rainLength; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      rainData[i] = (b0 + b1 + b2 + white * 0.04) * 0.14;
    }

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 900;
    rainFilter.Q.value = 0.5;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = mix.rainLevel * 0.28;

    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = rainBuffer;
    this.rainSource.loop = true;
    this.rainSource.connect(rainFilter);
    rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    this.rainSource.start();

    // Subtle dusty vinyl crackle buffer
    const vinylBuffer = this.ctx.createBuffer(1, sampleRate * 4, sampleRate);
    const vinylData = vinylBuffer.getChannelData(0);
    for (let i = 0; i < vinylData.length; i += 1) {
      vinylData[i] = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.35 : 0;
    }
    this.vinylGain = this.ctx.createGain();
    this.vinylGain.gain.value = mix.vinylLevel * 0.16;

    this.vinylSource = this.ctx.createBufferSource();
    this.vinylSource.buffer = vinylBuffer;
    this.vinylSource.loop = true;
    this.vinylSource.connect(this.vinylGain);
    this.vinylGain.connect(this.masterGain);
    this.vinylSource.start();
  }

  public updateMix(mix: AmbientMix) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.setTargetAtTime(mix.masterVolume, now, 0.05);
    this.rainGain?.gain.setTargetAtTime(mix.rainLevel * 0.28, now, 0.05);
    this.vinylGain?.gain.setTargetAtTime(mix.vinylLevel * 0.16, now, 0.05);
  }

  public async start(mood: LofiMoodKey, mix: AmbientMix) {
    this.currentMood = mood;
    this.ensureContext(mix);
    if (!this.ctx) return;

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    this.updateMix(mix);

    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
    }

    const progression = MOOD_PROGRESSIONS[mood];
    const stepMs = Math.round((60 / progression.bpm / 2) * 1000); // eighth-note grid
    this.stepCounter = 0;
    this.triggerBeat();

    this.schedulerId = setInterval(() => {
      this.triggerBeat();
    }, stepMs);
  }

  public setMood(mood: LofiMoodKey, mix: AmbientMix, restartIfPlaying: boolean) {
    this.currentMood = mood;
    if (restartIfPlaying) {
      void this.start(mood, mix);
    }
  }

  public stop() {
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  private triggerBeat() {
    if (!this.ctx || !this.warmFilter || this.ctx.state !== "running") return;
    const prog = MOOD_PROGRESSIONS[this.currentMood];
    const barStep = this.stepCounter % 8;
    const chordIdx = Math.floor(this.stepCounter / 8) % prog.chords.length;

    if (barStep === 0) {
      this.playChord(prog.chords[chordIdx].notes, 2.2);
    }
    if (barStep === 0 || barStep === 5) {
      this.playSoftKick();
    }
    if (barStep === 4) {
      this.playSoftSnareBrush();
    }

    this.stepCounter += 1;
  }

  private playChord(notes: number[], durationSec: number) {
    if (!this.ctx || !this.warmFilter) return;
    const now = this.ctx.currentTime;

    notes.forEach((midi, idx) => {
      if (!this.ctx || !this.warmFilter) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.value = midiToFreq(midi);
      osc.detune.value = (idx % 2 === 0 ? 1 : -1) * 4;

      const start = now + idx * 0.025;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.045, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

      osc.connect(gain);
      gain.connect(this.warmFilter);
      osc.start(start);
      osc.stop(start + durationSec + 0.05);
    });
  }

  private playSoftKick() {
    if (!this.ctx || !this.warmFilter) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 0.14);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.warmFilter);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  private playSoftSnareBrush() {
    if (!this.ctx || !this.warmFilter) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * 0.08);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1600;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.08);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.warmFilter);
    src.start(now);
  }

  public async playGentleChime() {
    if (!this.isSupported()) return;
    if (!this.ctx) {
      this.ensureContext({ masterVolume: 0.45, rainLevel: 0, vinylLevel: 0 });
    }
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    const tones = [523.25, 659.25, 783.99]; // C5 - E5 - G5 soft arpeggio
    tones.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.06, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + 1.2);
    });
  }
}

export const sharedLofiEngine = new LofiSynthEngine();
