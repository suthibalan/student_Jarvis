// Web Audio API synthesized sounds for Focus Pomodoro & Notifications

class AudioSynth {
  private ctx: AudioContext | null = null;
  private currentAmbientNode: { stop: () => void } | null = null;

  private getContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Play a soft pleasant bell/chime for completed Pomodoro session
  playCompletionChime() {
    try {
      const ctx = this.getContext();
      const now = ctx.currentTime;

      // Chord notes (C5, E5, G5, C6)
      const frequencies = [523.25, 659.25, 783.99, 1046.50];

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.8);
      });
    } catch (e) {
      console.warn('Audio chime failed:', e);
    }
  }

  // Play subtle feedback click
  playTick() {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      // ignore
    }
  }

  // Play ambient background generator (White Noise, Rain, Binaural Alpha 10Hz)
  startAmbient(type: 'rain' | 'whitenoise' | 'binaural' | 'waves', volume = 0.2) {
    this.stopAmbient();
    try {
      const ctx = this.getContext();

      if (type === 'binaural') {
        // Alpha binaural beat: 200Hz in left ear, 210Hz in right ear = 10Hz brainwave entrainment for focused studying
        const merger = ctx.createChannelMerger(2);
        const oscLeft = ctx.createOscillator();
        const oscRight = ctx.createOscillator();
        const gain = ctx.createGain();

        oscLeft.type = 'sine';
        oscLeft.frequency.value = 200;
        oscRight.type = 'sine';
        oscRight.frequency.value = 210;

        gain.gain.value = volume * 0.15;

        oscLeft.connect(merger, 0, 0);
        oscRight.connect(merger, 0, 1);
        merger.connect(gain);
        gain.connect(ctx.destination);

        oscLeft.start();
        oscRight.start();

        this.currentAmbientNode = {
          stop: () => {
            try {
              oscLeft.stop();
              oscRight.stop();
              oscLeft.disconnect();
              oscRight.disconnect();
            } catch (e) {}
          },
        };
      } else {
        // Synthesize filtered noise buffer for rain/white noise
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (type === 'rain') {
            // Brown/pink noise simulation
            lastOut = (lastOut + 0.02 * white) / 1.02;
            data[i] = lastOut * 3.5;
          } else {
            // Soft white noise
            data[i] = white * 0.4;
          }
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = buffer;
        noiseSource.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
        filter.frequency.value = type === 'rain' ? 800 : 1200;

        const gain = ctx.createGain();
        gain.gain.value = volume * 0.1;

        noiseSource.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noiseSource.start();

        this.currentAmbientNode = {
          stop: () => {
            try {
              noiseSource.stop();
              noiseSource.disconnect();
            } catch (e) {}
          },
        };
      }
    } catch (e) {
      console.warn('Ambient start failed:', e);
    }
  }

  stopAmbient() {
    if (this.currentAmbientNode) {
      this.currentAmbientNode.stop();
      this.currentAmbientNode = null;
    }
  }
}

export const audioSynth = new AudioSynth();
