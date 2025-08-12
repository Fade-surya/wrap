// Web Audio API based sound generation for focus sounds
export class SoundGenerator {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private currentSound: string = 'none';
  private volume: number = 0.5;

  constructor() {
    this.initAudioContext();
  }

  private async initAudioContext() {
    try {
      this.audioContext = new AudioContext();
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = this.volume;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  async playSound(soundType: string) {
    if (!this.audioContext || !this.gainNode) return;

    this.stopAllSounds();
    this.currentSound = soundType;

    if (soundType === 'none') return;

    // Resume audio context if suspended
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    switch (soundType) {
      case 'rain':
        this.generateRainSound();
        break;
      case 'forest':
        this.generateForestSound();
        break;
      case 'ocean':
        this.generateOceanSound();
        break;
      case 'coffee':
        this.generateCoffeeShopSound();
        break;
      case 'library':
        this.generateLibrarySound();
        break;
    }
  }

  private generateRainSound() {
    if (!this.audioContext || !this.gainNode) return;

    // Create white noise for rain
    const bufferSize = this.audioContext.sampleRate * 0.1;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    // Filter for rain-like sound
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2000;
    filter.Q.value = 0.5;

    const rainGain = this.audioContext.createGain();
    rainGain.gain.value = 0.3;

    source.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.gainNode);

    source.start();
    this.oscillators.push(source as any);
  }

  private generateForestSound() {
    if (!this.audioContext || !this.gainNode) return;

    // Generate nature sounds with multiple frequencies
    const frequencies = [200, 400, 800, 1600];
    
    frequencies.forEach((freq, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const oscillatorGain = this.audioContext!.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.value = freq + Math.random() * 100;
      
      oscillatorGain.gain.value = 0.1 / frequencies.length;
      
      // Add subtle modulation
      const lfo = this.audioContext!.createOscillator();
      const lfoGain = this.audioContext!.createGain();
      lfo.frequency.value = 0.1 + Math.random() * 0.2;
      lfoGain.gain.value = 20;
      
      lfo.connect(lfoGain);
      lfoGain.connect(oscillator.frequency);
      
      oscillator.connect(oscillatorGain);
      oscillatorGain.connect(this.gainNode!);
      
      oscillator.start();
      lfo.start();
      
      this.oscillators.push(oscillator, lfo);
    });
  }

  private generateOceanSound() {
    if (!this.audioContext || !this.gainNode) return;

    // Create ocean wave sounds
    const bufferSize = this.audioContext.sampleRate * 2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate wave-like pattern
    for (let i = 0; i < bufferSize; i++) {
      const wave1 = Math.sin(2 * Math.PI * i * 0.5 / this.audioContext.sampleRate);
      const wave2 = Math.sin(2 * Math.PI * i * 0.7 / this.audioContext.sampleRate);
      const noise = (Math.random() * 2 - 1) * 0.1;
      data[i] = (wave1 + wave2) * 0.3 + noise;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;

    const oceanGain = this.audioContext.createGain();
    oceanGain.gain.value = 0.4;

    source.connect(filter);
    filter.connect(oceanGain);
    oceanGain.connect(this.gainNode);

    source.start();
    this.oscillators.push(source as any);
  }

  private generateCoffeeShopSound() {
    if (!this.audioContext || !this.gainNode) return;

    // Ambient coffee shop sounds
    const bufferSize = this.audioContext.sampleRate * 1;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.2;
    }

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 2;

    const coffeeGain = this.audioContext.createGain();
    coffeeGain.gain.value = 0.2;

    source.connect(filter);
    filter.connect(coffeeGain);
    coffeeGain.connect(this.gainNode);

    source.start();
    this.oscillators.push(source as any);
  }

  private generateLibrarySound() {
    if (!this.audioContext || !this.gainNode) return;

    // Very subtle ambient sound
    const oscillator = this.audioContext.createOscillator();
    const oscillatorGain = this.audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 60;
    oscillatorGain.gain.value = 0.05;

    oscillator.connect(oscillatorGain);
    oscillatorGain.connect(this.gainNode);

    oscillator.start();
    this.oscillators.push(oscillator);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.gainNode) {
      this.gainNode.gain.value = volume;
    }
  }

  stopAllSounds() {
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Oscillator might already be stopped
      }
    });
    this.oscillators = [];
  }

  getCurrentSound() {
    return this.currentSound;
  }
}

export const soundGenerator = new SoundGenerator();
