import { Injectable } from '@angular/core';

/** A short bell made in the browser, so there is no audio file to download. */
@Injectable({ providedIn: 'root' })
export class Chime {
  private context: AudioContext | null = null;

  /** Browsers keep sound off until the person interacts with the page. */
  get blocked(): boolean {
    return this.open()?.state !== 'running';
  }

  /** Call from a click to lift the browser's block. */
  async unlock(): Promise<void> {
    await this.open()?.resume().catch(() => undefined);
  }

  /** Three notes that follow the star: first square, second square, light. */
  opening(): void {
    this.ring([[0.05, 293.66], [1.0, 440], [1.8, 587.33]]);
  }

  alert(): void {
    this.ring([[0, 440], [0.7, 587.33], [1.4, 440]]);
  }

  private open(): AudioContext | null {
    if (!this.context && 'AudioContext' in globalThis) this.context = new AudioContext();
    return this.context;
  }

  private ring(notes: readonly (readonly [at: number, frequency: number])[]): void {
    const context = this.open();
    if (!context || context.state !== 'running') return;
    for (const [at, frequency] of notes) {
      for (const [ratio, level, length] of [[1, 0.16, 2.4], [2, 0.05, 1.4], [2.76, 0.025, 0.7]]) {
        const start = context.currentTime + at;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.frequency.value = frequency * ratio;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(level, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(gain).connect(context.destination);
        tone.start(start);
        tone.stop(start + length);
      }
    }
  }
}
