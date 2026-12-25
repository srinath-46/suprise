"use client";

class SoundEffects {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playKeyBeep(freq = 720, duration = 0.06) {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  public playError() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  public playTaskComplete() {
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const start = ctx.currentTime + idx * 0.075;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.19);
    });
  }

  public playScanPulse() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.27);
  }

  public playVictory() {
    const ctx = this.getContext();
    if (!ctx) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      const start = ctx.currentTime + idx * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playShhh() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.5;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, duration);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2000, now);
    filter.Q.setValueAtTime(1.1, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Soft low chime underneath
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(293.66, now + 0.03);
    chimeGain.gain.setValueAtTime(0.06, now + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now + 0.03);
    chime.stop(now + 0.5);
  }

  public playEmergencyAlarm() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const pulses = [
      { freq: 920, start: 0, dur: 0.14 },
      { freq: 640, start: 0.15, dur: 0.14 },
      { freq: 920, start: 0.34, dur: 0.14 },
      { freq: 640, start: 0.49, dur: 0.16 },
    ];

    pulses.forEach(({ freq, start, dur }) => {
      const t0 = now + start;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscA.type = "sawtooth";
      oscA.frequency.setValueAtTime(freq, t0);
      oscB.type = "square";
      oscB.frequency.setValueAtTime(freq * 0.5, t0);

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq * 1.45, t0);
      filter.Q.setValueAtTime(1.6, t0);

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.095, t0 + 0.012);
      gain.gain.setValueAtTime(0.085, t0 + dur - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      oscA.start(t0);
      oscB.start(t0);
      oscA.stop(t0 + dur + 0.015);
      oscB.stop(t0 + dur + 0.015);
    });
  }

  public playBodyReport() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.65);
    filter.Q.setValueAtTime(2.0, now);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.18, now + 0.025);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Dramatic low-brass / synth chord sting (D minor + sub)
    const chord = [
      { freq: 73.42, type: "sawtooth" as OscillatorType, detune: -6 },
      { freq: 146.83, type: "sawtooth" as OscillatorType, detune: 5 },
      { freq: 174.61, type: "sawtooth" as OscillatorType, detune: -4 },
      { freq: 220.0, type: "triangle" as OscillatorType, detune: 4 },
      { freq: 293.66, type: "sawtooth" as OscillatorType, detune: 0 },
    ];

    chord.forEach(({ freq, type, detune }) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + 0.75);
    });
  }

  public playKill() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Sharp metallic slash sweep
    const slashNoise = ctx.createBufferSource();
    slashNoise.buffer = this.createNoiseBuffer(ctx, 0.18);
    const slashFilter = ctx.createBiquadFilter();
    slashFilter.type = "bandpass";
    slashFilter.frequency.setValueAtTime(4400, now);
    slashFilter.frequency.exponentialRampToValueAtTime(780, now + 0.15);
    slashFilter.Q.setValueAtTime(2.4, now);

    const slashGain = ctx.createGain();
    slashGain.gain.setValueAtTime(0.001, now);
    slashGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    slashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    slashNoise.connect(slashFilter);
    slashFilter.connect(slashGain);
    slashGain.connect(ctx.destination);
    slashNoise.start(now);
    slashNoise.stop(now + 0.18);

    const bladeOsc = ctx.createOscillator();
    const bladeGain = ctx.createGain();
    bladeOsc.type = "sawtooth";
    bladeOsc.frequency.setValueAtTime(2400, now);
    bladeOsc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    bladeGain.gain.setValueAtTime(0.09, now);
    bladeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    bladeOsc.connect(bladeGain);
    bladeGain.connect(ctx.destination);
    bladeOsc.start(now);
    bladeOsc.stop(now + 0.13);

    // 2. Low punchy bass thud
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = "sine";
    thudOsc.frequency.setValueAtTime(145, now + 0.02);
    thudOsc.frequency.exponentialRampToValueAtTime(36, now + 0.24);
    thudGain.gain.setValueAtTime(0.24, now + 0.02);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thudOsc.connect(thudGain);
    thudGain.connect(ctx.destination);
    thudOsc.start(now + 0.02);
    thudOsc.stop(now + 0.27);
  }

  public playVent() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Metallic grate clank
    const clankFilter = ctx.createBiquadFilter();
    clankFilter.type = "bandpass";
    clankFilter.frequency.setValueAtTime(980, now);
    clankFilter.Q.setValueAtTime(3.2, now);

    const clankGain = ctx.createGain();
    clankGain.gain.setValueAtTime(0.11, now);
    clankGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    clankFilter.connect(clankGain);
    clankGain.connect(ctx.destination);

    [310, 485].forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.68, now + 0.09);
      osc.connect(clankFilter);
      osc.start(now);
      osc.stop(now + 0.12);
    });

    // 2. Air whoosh
    const whooshNoise = ctx.createBufferSource();
    whooshNoise.buffer = this.createNoiseBuffer(ctx, 0.3);
    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = "bandpass";
    whooshFilter.frequency.setValueAtTime(420, now + 0.03);
    whooshFilter.frequency.exponentialRampToValueAtTime(1650, now + 0.14);
    whooshFilter.frequency.exponentialRampToValueAtTime(480, now + 0.29);
    whooshFilter.Q.setValueAtTime(1.4, now + 0.03);

    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.001, now + 0.03);
    whooshGain.gain.linearRampToValueAtTime(0.09, now + 0.11);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    whooshNoise.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(ctx.destination);
    whooshNoise.start(now + 0.03);
    whooshNoise.stop(now + 0.31);
  }

  public playFootstep() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Very soft, subtle low-volume deck tap
    const tapOsc = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tapOsc.type = "sine";
    tapOsc.frequency.setValueAtTime(115, now);
    tapOsc.frequency.exponentialRampToValueAtTime(52, now + 0.045);

    tapGain.gain.setValueAtTime(0.025, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    tapOsc.connect(tapGain);
    tapGain.connect(ctx.destination);
    tapOsc.start(now);
    tapOsc.stop(now + 0.055);
  }

  public playEject() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.95;

    // Space wind sweep
    const windNoise = ctx.createBufferSource();
    windNoise.buffer = this.createNoiseBuffer(ctx, duration);

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.setValueAtTime(240, now);
    windFilter.frequency.exponentialRampToValueAtTime(1150, now + 0.38);
    windFilter.frequency.exponentialRampToValueAtTime(210, now + duration);
    windFilter.Q.setValueAtTime(2.2, now);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.001, now);
    windGain.gain.linearRampToValueAtTime(0.11, now + 0.24);
    windGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    windNoise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    windNoise.start(now);
    windNoise.stop(now + duration);

    // Subtle drifting space tone
    const driftOsc = ctx.createOscillator();
    const driftGain = ctx.createGain();
    driftOsc.type = "sine";
    driftOsc.frequency.setValueAtTime(320, now + 0.05);
    driftOsc.frequency.exponentialRampToValueAtTime(130, now + 0.85);
    driftGain.gain.setValueAtTime(0.001, now + 0.05);
    driftGain.gain.linearRampToValueAtTime(0.04, now + 0.25);
    driftGain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    driftOsc.connect(driftGain);
    driftGain.connect(ctx.destination);
    driftOsc.start(now + 0.05);
    driftOsc.stop(now + 0.9);
  }

  public playVoteClick() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1080, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

export const sfx = new SoundEffects();
