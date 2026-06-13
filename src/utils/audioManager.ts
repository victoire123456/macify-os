/**
 * Global audio manager for Macify OS.
 * Synthesizes clear, aesthetic, macOS-inspired UI sound effects using the Web Audio API. This avoids any external resource loading or missing file errors, providing perfect offline support and zero-latency playback.
 */

class AudioManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private initContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    // Resume if suspended (browsers auto-suspend AudioContext until user interaction)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  getMuted() {
    return this.isMuted;
  }

  /**
   * Sound 1: Window Open (macOS "Chime" vibe)
   * High-tier delicate glass-like synth chord.
   */
  playWindowOpen() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Primary notes for the chime: C5 (523.25 Hz), E5 (659.25 Hz), G5 (783.99 Hz)
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      
      freqs.forEach((f, index) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + index * 0.03); // slight arpeggio delay

        // Volume envelope
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.08 / freqs.length, now + 0.05 + index * 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.75);
      });
    } catch (e) {
      console.warn('Audio check skipped:', e);
    }
  }

  /**
   * Sound 2: Close / Dismiss / Notification (macOS "Basso" or low-soft dismiss wave)
   * A gentle warm sliding low tone.
   */
  playDismiss() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, now); // E4 to C4 slide
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.28);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(150, now + 0.3);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn('Audio check skipped:', e);
    }
  }

  /**
   * Sound 3: Toggle Dock / Click / Alert (macOS "Pop" click)
   * A very soft pluck sound.
   */
  playClick() {
    if (this.isMuted) return;
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.15, now + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch (e) {
      console.warn('Audio check skipped:', e);
    }
  }
}

export const audioManager = new AudioManager();
