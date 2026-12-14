import { AmbientSoundType, TimerMode } from '../types';

let audioCtx: AudioContext | null = null;
let soundVolume = 0.5;
let ambientVolume = 0.3;

// References to running oscillators or noise nodes for ambient sounds
let ambientSourceNode: AudioNode | null = null;
let ambientGainNode: GainNode | null = null;
let campfireCrackleInterval: any = null;
let birdsChirpInterval: any = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const setSoundVolume = (vol: number) => {
  soundVolume = Math.max(0, Math.min(1, vol));
};

export const setAmbientVolume = (vol: number) => {
  ambientVolume = Math.max(0, Math.min(1, vol));
  if (ambientGainNode && audioCtx) {
    ambientGainNode.gain.setValueAtTime(ambientVolume, audioCtx.currentTime);
  }
};

/**
 * Play a cozy tactile button click sound
 */
export const playClick = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(120, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.08);

  gain.gain.setValueAtTime(soundVolume * 0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.08);
};

/**
 * Play a cozy soft mechanical wooden timer tick
 */
export const playTick = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Simulate a soft wooden block or mechanical mechanical dial tick
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.03);

  gain.gain.setValueAtTime(soundVolume * 0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.03);
};

/**
 * Play a rich completion chime depending on the timer mode
 */
export const playCompletion = (mode: TimerMode) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (mode === 'work') {
    // Beautiful metal singing bowl / zen bowl sound
    const frequencies = [220, 330, 440, 550, 660];
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      // Add subtle vibrato
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      mod.frequency.value = 5; // 5Hz
      modGain.gain.value = 2; // 2Hz pitch deviation
      mod.connect(modGain);
      modGain.connect(osc.frequency);
      mod.start();

      const duration = 2.5 - idx * 0.3;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(soundVolume * 0.15, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
      mod.stop(ctx.currentTime + duration);
    });
  } else {
    // A cute, cozy double-whistle bird chirp chime for break completion
    const now = ctx.currentTime;
    
    const playChirp = (delay: number, pitch: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      
      osc.frequency.setValueAtTime(pitch, now + delay);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + delay + 0.15);
      
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(soundVolume * 0.25, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.2);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    };

    playChirp(0, 600);
    playChirp(0.12, 800);
  }
};

/**
 * Synthesizes real-time sound loops
 */
export const stopAmbient = () => {
  if (campfireCrackleInterval) {
    clearInterval(campfireCrackleInterval);
    campfireCrackleInterval = null;
  }
  if (birdsChirpInterval) {
    clearInterval(birdsChirpInterval);
    birdsChirpInterval = null;
  }

  if (ambientSourceNode) {
    try {
      (ambientSourceNode as any).disconnect();
      (ambientSourceNode as any).stop();
    } catch (e) {}
    ambientSourceNode = null;
  }
  ambientGainNode = null;
};

export const startAmbient = (type: AmbientSoundType) => {
  stopAmbient();
  if (type === 'none') return;

  const ctx = getAudioContext();
  if (!ctx) return;

  // Create primary gain control for ambiance
  ambientGainNode = ctx.createGain();
  ambientGainNode.gain.setValueAtTime(ambientVolume, ctx.currentTime);
  ambientGainNode.connect(ctx.destination);

  const bufferSize = ctx.sampleRate * 2; // 2 seconds of noise
  
  if (type === 'rain') {
    // Rain: Low-pass filtered pink/white noise with random amplitude modulation
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, ctx.currentTime);

    // Subtle random modulation for gusts or rain density variations
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.2, ctx.currentTime); // very slow 0.2Hz

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(150, ctx.currentTime); // modulate frequency up and down by 150Hz

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noiseSource.connect(filter);
    filter.connect(ambientGainNode);

    lfo.start();
    noiseSource.start();
    ambientSourceNode = noiseSource;

  } else if (type === 'campfire') {
    // Campfire: Warm low rumble (filtered pink noise) + high-frequency crackle spikes
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Generate pink noise approximation
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11; // scale back
      b6 = white * 0.115926;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, ctx.currentTime); // Deep warm fireplace crackle bass

    noiseSource.connect(filter);
    filter.connect(ambientGainNode);
    noiseSource.start();
    ambientSourceNode = noiseSource;

    // Trigger random wood crackles
    campfireCrackleInterval = setInterval(() => {
      if (Math.random() > 0.45 && audioCtx && ambientGainNode) {
        const crackleOsc = audioCtx.createOscillator();
        const crackleGain = audioCtx.createGain();
        crackleOsc.connect(crackleGain);
        crackleGain.connect(ambientGainNode);

        crackleOsc.type = 'triangle';
        crackleOsc.frequency.setValueAtTime(1000 + Math.random() * 2000, audioCtx.currentTime);
        crackleGain.gain.setValueAtTime(0.03 * Math.random(), audioCtx.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.02 + Math.random() * 0.04);

        crackleOsc.start();
        crackleOsc.stop(audioCtx.currentTime + 0.08);
      }
    }, 150);

  } else if (type === 'forest') {
    // Forest: Rustling wind (soft modulated bandpass noise) + occasional distant bird chirping
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.5, ctx.currentTime);
    filter.frequency.setValueAtTime(500, ctx.currentTime);

    // LFO for swaying wind
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.1, ctx.currentTime); // slow 10-second swaying
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(180, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noiseSource.connect(filter);
    filter.connect(ambientGainNode);

    lfo.start();
    noiseSource.start();
    ambientSourceNode = noiseSource;

    // Distant soft bird chirps
    birdsChirpInterval = setInterval(() => {
      if (Math.random() > 0.6 && audioCtx && ambientGainNode) {
        const now = audioCtx.currentTime;
        const startPitch = 1200 + Math.random() * 800;
        
        // Single quick chirp sequence
        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        osc.connect(oscGain);
        oscGain.connect(ambientGainNode);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startPitch, now);
        osc.frequency.exponentialRampToValueAtTime(startPitch * 1.3, now + 0.12);
        
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.015, now + 0.02);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

        osc.start();
        osc.stop(now + 0.13);
      }
    }, 4000);

  } else if (type === 'lofi-hum') {
    // Lofi-hum: Deep low 80Hz humming sine combined with some soft pink static tape hiss
    const osc = ctx.createOscillator();
    const subGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(85, ctx.currentTime); // Deep warm ground frequency

    // Filter to make it extremely soft/round
    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.setValueAtTime(100, ctx.currentTime);

    // Tape hiss noise
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = (Math.random() * 2 - 1) * 0.03; // quiet tape hiss
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.Q.setValueAtTime(0.7, ctx.currentTime);
    noiseFilter.frequency.setValueAtTime(1000, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.12, ctx.currentTime);

    osc.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(ambientGainNode);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ambientGainNode);

    osc.start();
    noiseSource.start();

    ambientSourceNode = {
      disconnect: () => {
        try { osc.stop(); } catch (e) {}
        try { noiseSource.stop(); } catch (e) {}
        try { osc.disconnect(); } catch (e) {}
        try { noiseSource.disconnect(); } catch (e) {}
      }
    } as any;
  }
};
