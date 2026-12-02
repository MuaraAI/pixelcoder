let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, endFreq = null, duration = 0.1, type = 'square', gain = 0.08, delay = 0 }, muted = false) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export const soundEngine = {
  playSlash(muted) {
    playTone({ freq: 520, endFreq: 160, duration: 0.11, type: 'sawtooth', gain: 0.07 }, muted);
  },
  playKatanaFlash(muted) {
    playTone({ freq: 920, endFreq: 340, duration: 0.09, type: 'sawtooth', gain: 0.06 }, muted);
    playTone({ freq: 1240, endFreq: 220, duration: 0.14, type: 'square', gain: 0.07, delay: 0.18 }, muted);
  },
  playDaggerBlink(muted) {
    [0, 0.1, 0.2].forEach((d, i) => {
      playTone({ freq: 740 + i * 110, endFreq: 280, duration: 0.07, type: 'square', gain: 0.06, delay: d }, muted);
    });
  },
  playGreatswordSlam(muted) {
    playTone({ freq: 240, endFreq: 55, duration: 0.22, type: 'sawtooth', gain: 0.09, delay: 0.12 }, muted);
    playTone({ freq: 110, endFreq: 42, duration: 0.24, type: 'square', gain: 0.08, delay: 0.15 }, muted);
  },
  playFlameWave(muted) {
    playTone({ freq: 300, endFreq: 680, duration: 0.16, type: 'sawtooth', gain: 0.07 }, muted);
    playTone({ freq: 480, endFreq: 140, duration: 0.2, type: 'triangle', gain: 0.08, delay: 0.1 }, muted);
  },
  playThunderStrike(muted) {
    playTone({ freq: 1320, endFreq: 160, duration: 0.18, type: 'sawtooth', gain: 0.08, delay: 0.1 }, muted);
    playTone({ freq: 980, endFreq: 80, duration: 0.22, type: 'square', gain: 0.07, delay: 0.12 }, muted);
  },
  playHalberdThrust(muted) {
    playTone({ freq: 420, endFreq: 140, duration: 0.14, type: 'square', gain: 0.08, delay: 0.08 }, muted);
  },
  playScytheBoomerang(muted) {
    playTone({ freq: 380, endFreq: 760, duration: 0.14, type: 'sawtooth', gain: 0.07 }, muted);
    playTone({ freq: 760, endFreq: 320, duration: 0.16, type: 'sawtooth', gain: 0.07, delay: 0.24 }, muted);
  },
  playBowShot(muted) {
    [0, 0.05, 0.1].forEach((d) => {
      playTone({ freq: 760, endFreq: 260, duration: 0.08, type: 'triangle', gain: 0.06, delay: d }, muted);
    });
  },
  playMagicCast(muted) {
    [0, 0.08, 0.16].forEach((d, idx) => {
      playTone({ freq: 440 + idx * 140, endFreq: 960 + idx * 140, duration: 0.11, type: 'sine', gain: 0.07, delay: d }, muted);
    });
  },
  playWeaponAttack(animStyle, muted) {
    if (animStyle === 'katana_iaijutsu') this.playKatanaFlash(muted);
    else if (animStyle === 'dagger_blink') this.playDaggerBlink(muted);
    else if (animStyle === 'greatsword_slam') this.playGreatswordSlam(muted);
    else if (animStyle === 'claymore_flame') this.playFlameWave(muted);
    else if (animStyle === 'blade_thunder') this.playThunderStrike(muted);
    else if (animStyle === 'halberd_thrust') this.playHalberdThrust(muted);
    else if (animStyle === 'scythe_boomerang') this.playScytheBoomerang(muted);
    else if (animStyle === 'bow_volley') this.playBowShot(muted);
    else if (animStyle === 'staff_arcane') this.playMagicCast(muted);
    else this.playSlash(muted);
  },
  playHit(isCrit = false, muted = false) {
    playTone({ freq: isCrit ? 260 : 180, endFreq: 65, duration: isCrit ? 0.16 : 0.1, type: 'square', gain: 0.09 }, muted);
    if (isCrit) {
      playTone({ freq: 880, endFreq: 1180, duration: 0.12, type: 'square', gain: 0.06, delay: 0.03 }, muted);
    }
  },
  playPlayerHit(muted) {
    playTone({ freq: 150, endFreq: 70, duration: 0.18, type: 'sawtooth', gain: 0.09 }, muted);
  },
  playHeal(muted) {
    playTone({ freq: 440, duration: 0.08, type: 'triangle', gain: 0.07, delay: 0 }, muted);
    playTone({ freq: 554, duration: 0.08, type: 'triangle', gain: 0.07, delay: 0.07 }, muted);
    playTone({ freq: 659, duration: 0.12, type: 'triangle', gain: 0.08, delay: 0.14 }, muted);
  },
  playEquip(muted) {
    playTone({ freq: 392, duration: 0.06, type: 'square', gain: 0.06, delay: 0 }, muted);
    playTone({ freq: 587, duration: 0.09, type: 'square', gain: 0.07, delay: 0.05 }, muted);
  },
  playUnlock(muted) {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      playTone({ freq, duration: 0.11, type: 'square', gain: 0.06, delay: idx * 0.07 }, muted);
    });
  },
  playVictory(muted) {
    [440, 554, 659, 880].forEach((freq, idx) => {
      playTone({ freq, duration: 0.12, type: 'triangle', gain: 0.08, delay: idx * 0.08 }, muted);
    });
  },
  playError(muted) {
    playTone({ freq: 210, endFreq: 120, duration: 0.14, type: 'sawtooth', gain: 0.07 }, muted);
    playTone({ freq: 150, endFreq: 90, duration: 0.16, type: 'sawtooth', gain: 0.07, delay: 0.11 }, muted);
  },
  playInteract(muted) {
    playTone({ freq: 587, duration: 0.06, type: 'triangle', gain: 0.06, delay: 0 }, muted);
    playTone({ freq: 880, duration: 0.09, type: 'triangle', gain: 0.07, delay: 0.05 }, muted);
  },
  playEncounter(muted) {
    [330, 440, 660, 880, 440].forEach((freq, idx) => {
      playTone({ freq, duration: 0.065, type: 'square', gain: 0.08, delay: idx * 0.045 }, muted);
    });
  },
  playUltimateBurst(muted) {
    [220, 440, 660, 880, 1180].forEach((freq, idx) => {
      playTone({ freq, endFreq: freq * 1.25, duration: 0.14, type: 'sawtooth', gain: 0.06, delay: idx * 0.045 }, muted);
    });
  },
  playGateOpen(muted) {
    [523, 659, 1046].forEach((freq, idx) => {
      playTone({ freq, duration: 0.11, type: 'triangle', gain: 0.07, delay: idx * 0.07 }, muted);
    });
  },
};
