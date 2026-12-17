type AudioContextCtor = typeof AudioContext;

const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Slow-moving add9 chords in D major — warm, unresolved, never percussive. */
const CHORDS: readonly (readonly number[])[] = [
  [50, 57, 62, 66, 69, 73], // Dmaj9
  [47, 54, 59, 62, 66, 69], // Bm9
  [43, 50, 55, 59, 62, 66], // Gmaj9
  [45, 52, 57, 61, 64, 71], // Aadd9
];

/** Upper-register D major pentatonic notes for the glass chimes. */
const BELL_NOTES = [74, 78, 81, 83, 86, 88] as const;

const CHORD_LENGTH = 11.5;
const CHORD_FADE = 4.6;
const CHORD_STEP = CHORD_LENGTH - CHORD_FADE;
const MASTER_LEVEL = 0.82;
const ATTACK_SECONDS = 4.2;

function createImpulseResponse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      const envelope = (1 - i / length) ** decay;
      data[i] = (Math.random() * 2 - 1) * envelope;
    }
  }
  return buffer;
}

function createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * A small generative soundscape built entirely in the Web Audio API:
 * a soft D-major pad, filtered air and occasional glass chimes.
 * `start()` must be called from a user gesture so the browser lets audio play.
 */
export class AmbientEngine {
  private readonly AudioCtor: AudioContextCtor;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private reverb: ConvolverNode | null = null;
  private running = false;
  private chordIndex = 0;
  private nextChordAt = 0;
  private chordTimer: number | null = null;
  private chimeTimer: number | null = null;

  constructor(AudioCtor: AudioContextCtor) {
    this.AudioCtor = AudioCtor;
  }

  get isRunning() {
    return this.running;
  }

  async start(): Promise<boolean> {
    if (this.ctx && this.running) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return true;
    }

    try {
      const ctx = new this.AudioCtor();
      this.ctx = ctx;
      this.build(ctx);
      this.running = true;
      if (ctx.state === "suspended") void ctx.resume();
      return true;
    } catch (error) {
      console.warn("Ambient sound could not start.", error);
      this.ctx = null;
      this.running = false;
      return false;
    }
  }

  stop(): void {
    const ctx = this.ctx;
    this.running = false;
    this.ctx = null;

    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }

    const { master, padFilter, reverb } = this;
    this.master = null;
    this.padFilter = null;
    this.reverb = null;

    if (!ctx) return;

    // Fade out gently, then release the audio graph.
    try {
      const now = ctx.currentTime;
      master?.gain.cancelScheduledValues(now);
      master?.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
      master?.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    } catch {
      // The context may already be closing; closing below still releases it.
    }

    window.setTimeout(() => {
      padFilter?.disconnect();
      reverb?.disconnect();
      if (ctx.state !== "closed") void ctx.close().catch(() => undefined);
    }, 720);
  }

  private build(ctx: AudioContext): void {
    // Output chain with a gentle safety compressor.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -20;
    limiter.knee.value = 18;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.05;
    limiter.release.value = 0.9;
    limiter.connect(ctx.destination);

    const master = ctx.createGain();
    const now = ctx.currentTime;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(MASTER_LEVEL, now + ATTACK_SECONDS);
    master.connect(limiter);
    this.master = master;

    // Hall-style space.
    const reverb = ctx.createConvolver();
    reverb.buffer = createImpulseResponse(ctx, 4.2, 2.6);
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.6;
    reverb.connect(reverbReturn).connect(master);
    this.reverb = reverb;

    // Pad bus: low-pass filter breathing slowly.
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 780;
    padFilter.Q.value = 0.35;
    padFilter.connect(master);
    const padSend = ctx.createGain();
    padSend.gain.value = 0.85;
    padFilter.connect(padSend).connect(reverb);
    this.padFilter = padFilter;

    const filterLfo = ctx.createOscillator();
    filterLfo.frequency.value = 0.05;
    const filterDepth = ctx.createGain();
    filterDepth.gain.value = 210;
    filterLfo.connect(filterDepth).connect(padFilter.frequency);
    filterLfo.start();

    // Filtered "air" layer: noise through a soft band-pass, breathing slowly.
    const air = ctx.createBufferSource();
    air.buffer = createNoiseBuffer(ctx, 5);
    air.loop = true;
    const airBand = ctx.createBiquadFilter();
    airBand.type = "bandpass";
    airBand.frequency.value = 520;
    airBand.Q.value = 0.45;
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.linearRampToValueAtTime(0.022, now + 6);
    air.connect(airBand).connect(airGain);
    airGain.connect(master);
    const airSend = ctx.createGain();
    airSend.gain.value = 0.9;
    airGain.connect(airSend).connect(reverb);
    air.start();

    const airLfo = ctx.createOscillator();
    airLfo.frequency.value = 0.043;
    const airDepth = ctx.createGain();
    airDepth.gain.value = 0.008;
    airLfo.connect(airDepth).connect(airGain.gain);
    airLfo.start();

    // Schedule the evolving chord progression and glass chimes.
    this.nextChordAt = now + 0.2;
    this.scheduleChords();
    this.chordTimer = window.setInterval(this.scheduleChords, 500);
    this.queueChime(2400);
  }

  private readonly scheduleChords = () => {
    const ctx = this.ctx;
    if (!ctx) return;
    const horizon = ctx.currentTime + 1.5;
    let guard = 0;

    while (this.nextChordAt < horizon && guard < 4) {
      const notes = CHORDS[this.chordIndex % CHORDS.length];
      this.playChord(ctx, notes, Math.max(this.nextChordAt, ctx.currentTime + 0.05));
      this.chordIndex += 1;
      this.nextChordAt += CHORD_STEP;
      guard += 1;
    }
  };

  private playChord(ctx: AudioContext, notes: readonly number[], at: number): void {
    const pad = this.padFilter;
    if (!pad) return;

    const end = at + CHORD_LENGTH;
    const peak = 0.046;

    for (const midi of notes) {
      const frequency = midiToHz(midi);
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, at);
      noteGain.gain.linearRampToValueAtTime(peak, at + CHORD_FADE);
      noteGain.gain.setValueAtTime(peak, end - CHORD_FADE);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, end);

      // A sine fundamental with a quiet, slightly detuned triangle for warmth.
      const sine = ctx.createOscillator();
      sine.type = "sine";
      sine.frequency.value = frequency;
      sine.detune.value = -5 + Math.random() * 3;

      const triangle = ctx.createOscillator();
      triangle.type = "triangle";
      triangle.frequency.value = frequency;
      triangle.detune.value = 5 + Math.random() * 4;

      const triangleGain = ctx.createGain();
      triangleGain.gain.value = 0.3;

      sine.connect(noteGain);
      triangle.connect(triangleGain).connect(noteGain);
      noteGain.connect(pad);

      sine.start(at);
      triangle.start(at);
      sine.stop(end + 0.2);
      triangle.stop(end + 0.2);
      sine.onended = () => {
        noteGain.disconnect();
        triangleGain.disconnect();
      };
    }
  }

  private readonly queueChime = (delayMs: number) => {
    this.chimeTimer = window.setTimeout(() => {
      const ctx = this.ctx;
      if (ctx && this.running && !document.hidden) this.playChime(ctx);
      if (this.running) this.queueChime(2600 + Math.random() * 3200);
    }, delayMs);
  };

  private playChime(ctx: AudioContext): void {
    const master = this.master;
    const reverb = this.reverb;
    if (!master || !reverb) return;

    const at = ctx.currentTime + 0.03;
    const midi = BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)];
    const frequency = midiToHz(midi);
    const partials: ReadonlyArray<readonly [number, number, number]> = [
      [frequency, 0.06, 3.6],
      [frequency * 2.004, 0.017, 2.2],
      [frequency * 3.012, 0.006, 1.3],
    ];

    for (const [partialHz, gain, decay] of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = partialHz;

      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0.0001, at);
      envelope.gain.linearRampToValueAtTime(gain, at + 0.035);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + decay);

      osc.connect(envelope);
      envelope.connect(master);
      envelope.connect(reverb);
      osc.start(at);
      osc.stop(at + decay + 0.05);
      osc.onended = () => envelope.disconnect();
    }
  }
}
