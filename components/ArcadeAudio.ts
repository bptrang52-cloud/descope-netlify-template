class ArcadeAudio {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true; // Default to muted for polite web page loading, user can unmute
  private musicInterval: any = null;

  init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (mute) {
      this.stopMusic();
    } else {
      this.init();
      this.startMusic();
    }
  }

  getMuted() {
    return this.isMuted;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, volume = 0.1, delay = 0) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    setTimeout(() => {
      try {
        if (!this.ctx || this.ctx.state === 'suspended') return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        // Exponential decay
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (e) {
        console.error("Audio error", e);
      }
    }, delay * 1000);
  }

  playClick() {
    this.playTone(600, 'square', 0.1, 0.05);
  }

  playMove() {
    this.playTone(180, 'triangle', 0.06, 0.08);
  }

  playRotate() {
    this.playTone(320, 'square', 0.08, 0.04);
    this.playTone(480, 'square', 0.08, 0.04, 0.04);
  }

  playDrop() {
    this.playTone(90, 'triangle', 0.15, 0.12);
  }

  playLineClear() {
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((note, index) => {
      this.playTone(note, 'sine', 0.25, 0.06, index * 0.08);
    });
  }

  playTetrisClear() {
    const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 659.25]; // Triumphant scale
    notes.forEach((note, index) => {
      this.playTone(note, 'square', 0.3, 0.05, index * 0.06);
    });
  }

  playGameOver() {
    this.stopMusic();
    const notes = [320, 260, 200, 140];
    notes.forEach((note, index) => {
      this.playTone(note, 'sawtooth', 0.4, 0.06, index * 0.15);
    });
  }

  playStart() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((note, index) => {
      this.playTone(note, 'square', 0.2, 0.04, index * 0.06);
    });
  }

  startMusic() {
    if (this.isMuted) return;
    this.init();
    if (this.musicInterval) return;

    // A simple, nostalgic 8-bit Korobeiniki-style baseline loop
    const melody = [
      659.25, 493.88, 523.25, 587.33, 523.25, 493.88, 440.00, 440.00, 
      523.25, 659.25, 587.33, 523.25, 493.88, 493.88, 523.25, 587.33,
      659.25, 523.25, 440.00, 440.00, 0, 0, 0, 0
    ];
    let noteIdx = 0;

    const tick = () => {
      if (this.isMuted) return;
      const note = melody[noteIdx];
      if (note > 0) {
        // Bass and soft treble
        this.playTone(note / 2, 'triangle', 0.25, 0.02);
        this.playTone(note, 'sine', 0.2, 0.015);
      }
      noteIdx = (noteIdx + 1) % melody.length;
    };

    this.musicInterval = setInterval(tick, 280);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const arcadeAudio = new ArcadeAudio();
export default arcadeAudio;
