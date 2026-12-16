// =========================================================
// SOUND.JS - 80S SYNTH SFX + GONG MUSIC.MP3 AUTO-LOOPER
// =========================================================

window.Game.Sound = (function () {
  let audioCtx = null;
  let muted = false;

  // Background music is the procedural synthwave engine in music.js
  const Music = () => window.Game.Music;

  function ensureCtx() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'square', gainVal = 0.12) {
    if (muted) return;
    const ctx = ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }
  return {
    startMusic(trackIdx) {
      if (muted || !Music()) return;
      Music().start(trackIdx);
    },
    stopMusic() {
      if (Music()) Music().stop();
    },
    toggleMute() {
      muted = !muted;
      if (Music()) Music().setMuted(muted);
      return !muted;
    },
    laser() { playTone(980, 210, 0.14, 'sawtooth', 0.11); },
    star() { playTone(620, 1180, 0.12, 'triangle', 0.13); },
    balloon() { playTone(340, 520, 0.11, 'sine', 0.14); },
    melee() { playTone(240, 75, 0.1, 'sawtooth', 0.13); },
    jump() { playTone(190, 480, 0.15, 'square', 0.09); },
    dash() { playTone(420, 120, 0.13, 'triangle', 0.12); },
    hit() { playTone(150, 45, 0.12, 'square', 0.14); },
    sweep() { playTone(310, 85, 0.14, 'triangle', 0.15); },
    throwWhoosh() { playTone(260, 680, 0.18, 'sine', 0.15); },
     rip() {
      playTone(180, 55, 0.22, 'sawtooth', 0.2);
      setTimeout(() => playTone(660, 1220, 0.16, 'square', 0.14), 90);
    },
    slam() {
      playTone(150, 32, 0.28, 'sawtooth', 0.22);
      setTimeout(() => playTone(520, 880, 0.14, 'triangle', 0.12), 110);
    },
    trapZap() { playTone(120, 65, 0.12, 'sawtooth', 0.11); },
    missileWarn() {
      playTone(880, 880, 0.08, 'square', 0.12);
      setTimeout(() => playTone(1175, 1175, 0.08, 'square', 0.12), 120);
    },
    boom() {
      playTone(130, 28, 0.38, 'sawtooth', 0.22);
      setTimeout(() => playTone(95, 22, 0.32, 'square', 0.16), 50);
    },
    powerup() {
      playTone(523, 659, 0.1, 'triangle', 0.14);
      setTimeout(() => playTone(659, 784, 0.1, 'triangle', 0.14), 80);
      setTimeout(() => playTone(784, 1046, 0.18, 'triangle', 0.15), 160);
    },
    overdrive() {
      playTone(330, 990, 0.35, 'sawtooth', 0.18);
      setTimeout(() => playTone(440, 1320, 0.4, 'square', 0.16), 120);
    },
    bossAlarm() {
      playTone(220, 110, 0.25, 'sawtooth', 0.18);
      setTimeout(() => playTone(220, 110, 0.25, 'sawtooth', 0.18), 280);
    }
  };
})();

// Title-screen music starts on the first click (browsers block audio until then)
let musicKickedOff = false;
document.addEventListener('pointerdown', () => {
  if (musicKickedOff) return;
  musicKickedOff = true;
  window.Game.Sound.startMusic(0);
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'muteBtn') {
    const on = window.Game.Sound.toggleMute();
    e.target.textContent = on ? 'AUDIO: ON' : 'AUDIO: OFF';
  }
});
