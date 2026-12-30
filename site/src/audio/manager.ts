/*
 * Central sound manager (Web Audio API).
 * Every cue is synthesised in code: original, no samples, nothing licensed from anyone.
 * Buses: master → { ambient, sfx }. Video playback ducks the ambient bus.
 * Sound is off until the visitor opts in; the choice is saved in localStorage.
 * To swap a cue for a recorded file, see SOUND_DESIGN.md.
 */

export type Cue =
  | "logoReveal" // Soft Metallic Reveal
  | "pulse" // Digital Pulse
  | "click" // Subtle Click (drawing points)
  | "snap" // Snap Sound
  | "air" // Air Movement (world change)
  | "whoosh" // Directional Whoosh
  | "keyframe" // Short Digital Click
  | "granular" // Granular Texture (break apart)
  | "reverseImpact" // Reverse Impact (assemble)
  | "codeShift" // Soft Digital Transition
  | "openProject" // Subtle Bass Transition
  | "resolve" // Controlled Cinematic Resolve
  | "rise" // Soft Cinematic Rise
  | "impact"; // Deep Impact

const KEY = "eh-sound";
const COOLDOWN: Partial<Record<Cue, number>> = { click: 70, keyframe: 90, whoosh: 350, air: 600, pulse: 400 };

class SoundManager {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private ambient!: GainNode;
  private ambientNodes: AudioNode[] = [];
  private last: Partial<Record<Cue, number>> = {};
  private listeners = new Set<(on: boolean) => void>();
  enabled = false;

  constructor() {
    if (typeof window === "undefined") return;
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else if (this.enabled) this.ctx.resume();
    });
  }

  /** Stored preference ("on" | "off" | null when never chosen). */
  stored(): "on" | "off" | null {
    try { return (localStorage.getItem(KEY) as "on" | "off" | null) ?? null; } catch { return null; }
  }

  subscribe(fn: (on: boolean) => void) { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; }

  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    // gentle limiter so cues never clip
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
    this.master.connect(comp).connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.ambient = this.ctx.createGain(); this.ambient.gain.value = 0.0; this.ambient.connect(this.master);
  }

  /** Must be called from a user gesture. */
  setEnabled(on: boolean, persist = true) {
    if (on) this.ensure();
    this.enabled = on && !!this.ctx;
    if (persist) { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* private mode */ } }
    if (this.ctx) {
      const t = this.ctx.currentTime;
      if (this.enabled) { this.ctx.resume(); this.startAmbient(); }
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(this.enabled ? 0.8 : 0, t, 0.12);
    }
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  toggle() { this.setEnabled(!this.enabled); }

  /** Lower the ambient bed while a video plays. */
  duck(on: boolean) {
    if (!this.ctx) return;
    this.ambient.gain.setTargetAtTime(on ? 0.0 : 0.16, this.ctx.currentTime, 0.3);
  }

  private startAmbient() {
    if (!this.ctx || this.ambientNodes.length) return;
    const c = this.ctx;
    // Atmospheric bed: two detuned low sines through a slow-moving lowpass.
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420; lp.Q.value = 0.6;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.05;
    const lfoGain = c.createGain(); lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(lp.frequency);
    const a = c.createOscillator(); a.type = "sine"; a.frequency.value = 55;
    const b = c.createOscillator(); b.type = "triangle"; b.frequency.value = 82.6; b.detune.value = 6;
    const g = c.createGain(); g.gain.value = 0.35;
    a.connect(g); b.connect(g); g.connect(lp).connect(this.ambient);
    [a, b, lfo].forEach((o) => o.start());
    this.ambientNodes = [a, b, lfo, g, lp];
    this.ambient.gain.setTargetAtTime(0.16, c.currentTime + 0.2, 1.4);
  }

  private noise(dur: number) {
    const c = this.ctx!;
    const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf; return src;
  }

  private env(g: GainNode, t: number, peak: number, attack: number, release: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  }

  private tone(type: OscillatorType, f0: number, f1: number, peak: number, attack: number, release: number, delay = 0) {
    const c = this.ctx!; const t = c.currentTime + delay;
    const o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + attack + release);
    const g = c.createGain(); this.env(g, t, peak, attack, release);
    o.connect(g).connect(this.sfx); o.start(t); o.stop(t + attack + release + 0.05);
  }

  private sweep(dur: number, f0: number, f1: number, peak: number, q = 1.2, delay = 0) {
    const c = this.ctx!; const t = c.currentTime + delay;
    const n = this.noise(dur); const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain(); this.env(g, t, peak, dur * 0.45, dur * 0.55);
    n.connect(bp).connect(g).connect(this.sfx); n.start(t); n.stop(t + dur + 0.05);
  }

  play(cue: Cue) {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    const now = performance.now();
    const cd = COOLDOWN[cue] ?? 160;
    if (now - (this.last[cue] ?? 0) < cd) return;
    this.last[cue] = now;
    switch (cue) {
      case "pulse": this.tone("sine", 660, 520, 0.12, 0.01, 0.35); break;
      case "click": this.tone("square", 2400, 1800, 0.025, 0.002, 0.03); break;
      case "keyframe": this.tone("triangle", 1500, 1300, 0.05, 0.003, 0.05); break;
      case "snap": this.tone("triangle", 900, 300, 0.09, 0.002, 0.08); this.sweep(0.06, 4000, 2500, 0.04, 2); break;
      case "air": this.sweep(0.9, 300, 1800, 0.07, 0.7); break;
      case "whoosh": this.sweep(0.45, 2400, 400, 0.08, 1); break;
      case "granular": for (let i = 0; i < 8; i++) this.tone("square", 2000 + Math.random() * 2500, 1200, 0.015, 0.002, 0.025, i * 0.03); break;
      case "reverseImpact": this.sweep(0.5, 200, 3000, 0.06, 0.8); this.tone("sine", 70, 45, 0.25, 0.01, 0.5, 0.5); break;
      case "codeShift": for (let i = 0; i < 5; i++) this.tone("triangle", 800 + i * 160, 900 + i * 160, 0.03, 0.005, 0.06, i * 0.045); break;
      case "openProject": this.tone("sine", 110, 55, 0.22, 0.02, 0.6); this.sweep(0.4, 800, 200, 0.03); break;
      case "logoReveal": this.tone("sine", 880, 880, 0.05, 0.02, 1.4); this.tone("sine", 1320, 1310, 0.03, 0.04, 1.2); this.tone("triangle", 1760, 1750, 0.015, 0.05, 1.0); break;
      case "rise": this.sweep(1.6, 150, 2600, 0.06, 0.6); this.tone("sine", 220, 440, 0.04, 1.4, 0.3); break;
      case "impact": this.tone("sine", 90, 38, 0.35, 0.005, 0.9); this.sweep(0.25, 1200, 200, 0.05); break;
      case "resolve": [220, 277.2, 329.6, 440].forEach((f, i) => this.tone("sine", f, f, 0.04, 0.3, 2.2, i * 0.08)); break;
    }
  }
}

export const sound = new SoundManager();
