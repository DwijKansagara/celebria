import './styles.css';
import { AudioEngine } from './audio';
import {
  CELEBRATION_CUE_DELAY_SEC,
  FLOWER_NOTE_SUBTITLE,
  FLOWER_NOTE_TITLE,
  HOLD_TARGET_SEC,
  N_CANDLES,
  RECIPIENT_NAME,
  SILHOUETTE_BEAT_SEC,
  STAGE_H,
  STAGE_W,
  TULIP_CUE_DELAY_SEC,
  WISH_MADE_SEC,
} from './config';
import { approach, clamp, easeOutCubic, lerp } from './math';
import { CakeScene } from './scenes/cake';
import { FireworksSystem } from './scenes/fireworks';
import { MemoryReelController } from './scenes/memories';
import { TulipScene } from './scenes/tulip';

type SceneId =
  | 'title'
  | 'cake_enter'
  | 'ritual'
  | 'hold_wish'
  | 'silhouette'
  | 'wish_made'
  | 'celebration'
  | 'tulip'
  | 'memories';

interface Star {
  nx: number;
  ny: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
}

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

const layerTitle = document.getElementById('layer-title')!;
const layerUpper = document.getElementById('layer-upper')!;
const upperLine1 = document.getElementById('upper-line-1')!;
const upperLine2 = document.getElementById('upper-line-2')!;
const layerCountdown = document.getElementById('layer-countdown')!;
const countdownNum = document.getElementById('countdown-num')!;
const layerHold = document.getElementById('layer-hold')!;
const holdPrompt = document.getElementById('hold-prompt')!;
const holdBarWrap = document.getElementById('hold-bar-wrap')!;
const holdBarFill = document.getElementById('hold-bar-fill') as HTMLElement;
const layerWishMade = document.getElementById('layer-wish-made')!;
const layerCelebration = document.getElementById('layer-celebration')!;
const celebrationName = document.getElementById('celebration-name')!;
const tulipCue = document.getElementById('tulip-cue')!;
const layerTulip = document.getElementById('layer-tulip')!;
const tulipSubtitle = document.getElementById('tulip-subtitle')!;
const tulipTitle = document.getElementById('tulip-title')!;
const memoriesCue = document.getElementById('memories-cue')!;
const layerMemories = document.getElementById('layer-memories')!;

const hudTulip = document.getElementById('hud-tulip')!;
const hudCelebration = document.getElementById('hud-celebration')!;
const hudRestart = document.getElementById('hud-restart')!;
const hudFullscreen = document.getElementById('hud-fullscreen')!;
const hudSound = document.getElementById('hud-sound')!;

// Apply configurable copy
celebrationName.textContent = `${RECIPIENT_NAME}!`;
celebrationName.setAttribute('data-text', `${RECIPIENT_NAME}!`);
tulipSubtitle.textContent = FLOWER_NOTE_SUBTITLE;
tulipTitle.textContent = FLOWER_NOTE_TITLE;
tulipTitle.setAttribute('data-text', FLOWER_NOTE_TITLE);

const isTouchPrimary = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const defaultHoldText = isTouchPrimary
  ? 'Press and hold anywhere to make your wish.'
  : 'Press and hold SPACE to make your wish.';

const audio = new AudioEngine();
const cake = new CakeScene();
const fireworks = new FireworksSystem();
const tulip = new TulipScene();
const memoryReel = new MemoryReelController(layerMemories, {
  onReplay: () => restart(),
  onTulip: () => enterTulipFromMemories(),
  onCelebration: () => enterCelebrationFromTulip(),
});

fireworks.onBurst = (intensity) => audio.playFireworkPop(intensity);

// ~100 twinkling micro-stars across full viewport
const stars: Star[] = Array.from({ length: 108 }, (_, i) => {
  const s1 = Math.sin(i * 78.233 + 11.7) * 43758.5453;
  const s2 = Math.sin(i * 19.913 + 91.3) * 43758.5453;
  const s3 = Math.sin(i * 45.164 + 37.9) * 43758.5453;
  const rx = s1 - Math.floor(s1);
  const ry = s2 - Math.floor(s2);
  const rz = s3 - Math.floor(s3);
  return {
    nx: rx,
    ny: ry,
    r: 0.65 + rz * 1.45,
    baseAlpha: 0.22 + rz * 0.55,
    speed: 0.8 + rx * 1.8,
    phase: ry * Math.PI * 2,
  };
});

let viewW = window.innerWidth;
let viewH = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let stageScale = 1;
let stageOffsetX = 0;
let stageOffsetY = 0;

function resize(): void {
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  canvas.style.width = `${viewW}px`;
  canvas.style.height = `${viewH}px`;

  stageScale = Math.min(viewW / STAGE_W, viewH / STAGE_H);
  stageOffsetX = (viewW - STAGE_W * stageScale) / 2;
  stageOffsetY = (viewH - STAGE_H * stageScale) / 2;

  document.documentElement.style.setProperty('--stage-scale', stageScale.toFixed(6));
}
window.addEventListener('resize', resize);
resize();

// Experience State
let scene: SceneId = 'title';
let sceneTime = 0;
let totalTime = 0;

let cakeSlideY = 720;
let cakeOpacity = 0;
let tulipOpacity = 0;
let tulipOffsetY = 0;
let skyDim = 0; // 0 = starry midnight, 1 = deep candlelight
let silhouetteDim = 0; // 1 = near-black candle-out beat
let spotlight = 0; // 1 = warm champagne spotlight
let candleGlow = 0;
let confettiOpacity = 1;

let litCount = 0;
let candleLightTimer = 0;
let lastCountdown = -1;
let holdProgress = 0;
let holdingInput = false;
let spaceHeld = false;
let pointerHeld = false;

function setVisible(el: Element, show: boolean): void {
  el.classList.toggle('is-visible', show);
  el.setAttribute('aria-hidden', String(!show));
}

function setScene(next: SceneId): void {
  scene = next;
  sceneTime = 0;

  setVisible(layerTitle, next === 'title');
  setVisible(layerUpper, next === 'cake_enter' || next === 'ritual');
  setVisible(layerCountdown, next === 'ritual' && lastCountdown > 0);
  setVisible(layerHold, next === 'hold_wish');
  setVisible(layerWishMade, next === 'wish_made');
  setVisible(layerCelebration, next === 'celebration');
  setVisible(layerTulip, next === 'tulip');
  setVisible(layerMemories, next === 'memories');

  hudTulip.classList.toggle('hud-hidden', next !== 'memories');
  hudCelebration.classList.toggle('hud-hidden', next !== 'tulip' && next !== 'memories');
  if (next !== 'celebration') {
    tulipCue.classList.remove('is-ready');
  }
  if (next !== 'tulip') {
    memoriesCue.classList.remove('is-ready');
  }
  if (next === 'memories') {
    memoryReel.open();
  } else {
    memoryReel.close();
  }
}

function restart(): void {
  cake.reset();
  fireworks.reset();
  tulip.reset();
  memoryReel.close();

  cakeSlideY = 720;
  cakeOpacity = 0;
  tulipOpacity = 0;
  tulipOffsetY = 0;
  skyDim = 0;
  silhouetteDim = 0;
  spotlight = 0;
  candleGlow = 0;
  confettiOpacity = 1;

  litCount = 0;
  candleLightTimer = 0;
  lastCountdown = -1;
  holdProgress = 0;
  holdingInput = false;
  spaceHeld = false;
  pointerHeld = false;

  upperLine1.textContent = '';
  upperLine2.textContent = '';
  upperLine1.classList.remove('is-shown');
  upperLine2.classList.remove('is-shown');
  holdPrompt.textContent = defaultHoldText;
  holdBarWrap.classList.remove('is-active');
  holdBarFill.style.transform = 'scaleX(0)';

  audio.updateWind(0, false);
  setScene('title');
}

function startExperience(): void {
  if (scene !== 'title') return;
  setScene('cake_enter');
  try {
    audio.unlock();
  } catch {
    // Web Audio may be restricted in headless/sandboxed environments
  }
}

function enterCelebrationFromTulip(): void {
  if (scene !== 'tulip' && scene !== 'memories') return;
  confettiOpacity = 1;
  cakeOpacity = 1;
  tulipOpacity = 0;
  tulipOffsetY = 0;
  cakeSlideY = 0;
  fireworks.spawnInitialConfetti();
  fireworks.launchRocket(false);
  setScene('celebration');
  tulipCue.classList.add('is-ready');
  try {
    audio.unlock();
  } catch {}
}

function enterTulipFinale(): void {
  if (scene !== 'celebration') return;
  tulip.reset();
  tulipOffsetY = 0;
  setScene('tulip');
  try {
    audio.unlock();
    audio.playTulipArpeggio();
  } catch {}
}

function enterMemoriesReel(): void {
  if (scene !== 'tulip') return;
  setScene('memories');
}

function enterTulipFromMemories(): void {
  if (scene !== 'memories') return;
  tulipOffsetY = 0;
  setScene('tulip');
  memoriesCue.classList.add('is-ready');
}

function toggleFullscreen(): void {
  if (!document.fullscreenElement) {
    void document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    void document.exitFullscreen?.().catch(() => {});
  }
}

function toggleSound(): void {
  audio.unlock();
  const muted = audio.toggleMute();
  hudSound.classList.toggle('is-muted', muted);
  hudSound.textContent = muted ? 'M muted' : 'M sound';
}

// Micro-HUD & Cue handlers
hudRestart.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  restart();
});
hudFullscreen.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleFullscreen();
});
hudSound.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleSound();
});
hudCelebration.addEventListener('click', (e) => {
  e.stopPropagation();
  enterCelebrationFromTulip();
});
hudTulip.addEventListener('click', (e) => {
  e.stopPropagation();
  enterTulipFromMemories();
});
tulipCue.addEventListener('click', (e) => {
  e.stopPropagation();
  enterTulipFinale();
});
memoriesCue.addEventListener('click', (e) => {
  e.stopPropagation();
  enterMemoriesReel();
});

// Keyboard Controls
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'r') {
    e.preventDefault();
    audio.unlock();
    restart();
    return;
  }
  if (key === 'f') {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (key === 'm') {
    e.preventDefault();
    toggleSound();
    return;
  }
  if (key === 'b' && (scene === 'tulip' || scene === 'memories')) {
    e.preventDefault();
    enterCelebrationFromTulip();
    return;
  }
  if (key === 't' && scene === 'memories') {
    e.preventDefault();
    enterTulipFromMemories();
    return;
  }
  if (scene === 'memories' && e.key === 'ArrowLeft') {
    e.preventDefault();
    memoryReel.prev();
    return;
  }
  if (scene === 'memories' && e.key === 'ArrowRight') {
    e.preventDefault();
    memoryReel.next();
    return;
  }
  if (key === 'enter' || e.code === 'Space') {
    if (scene === 'title') {
      e.preventDefault();
      startExperience();
      return;
    }
    if (scene === 'celebration' && key === 'enter' && tulipCue.classList.contains('is-ready')) {
      e.preventDefault();
      enterTulipFinale();
      return;
    }
    if (scene === 'tulip' && key === 'enter' && memoriesCue.classList.contains('is-ready')) {
      e.preventDefault();
      enterMemoriesReel();
      return;
    }
    if (e.code === 'Space' && scene === 'hold_wish') {
      e.preventDefault();
      audio.unlock();
      spaceHeld = true;
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') {
    spaceHeld = false;
  }
});

// Pointer & Touch Controls
window.addEventListener('click', (e) => {
  const target = e.target as HTMLElement | null;
  if (target && target.closest('button')) return;
  if (scene === 'title') {
    startExperience();
  }
});

window.addEventListener('pointerdown', (e) => {
  const target = e.target as HTMLElement | null;
  if (target && target.closest('button')) return;

  try {
    audio.unlock();
  } catch {}
  if (scene === 'title') {
    startExperience();
  } else if (scene === 'hold_wish') {
    pointerHeld = true;
  } else if (scene === 'tulip') {
    const stageX = (e.clientX - stageOffsetX) / stageScale;
    const stageY = (e.clientY - stageOffsetY) / stageScale;
    tulip.spawnSwirl(stageX, stageY);
  }
});

window.addEventListener('pointerup', () => {
  pointerHeld = false;
});
window.addEventListener('pointercancel', () => {
  pointerHeld = false;
});
window.addEventListener('pointermove', (e) => {
  if (scene === 'tulip') {
    const normX = (e.clientX / Math.max(1, viewW) - 0.5) * 2;
    tulip.setPointerBias(normX);
  }
});

// Scene Timeline Logic
function updateTimeline(dt: number): void {
  sceneTime += dt;
  totalTime += dt;
  holdingInput = spaceHeld || pointerHeld;

  if (scene === 'title') {
    cakeOpacity = approach(cakeOpacity, 0, 6, dt);
    skyDim = approach(skyDim, 0, 3, dt);
    silhouetteDim = approach(silhouetteDim, 0, 3, dt);
    spotlight = approach(spotlight, 0, 3, dt);
    candleGlow = approach(candleGlow, 0, 4, dt);
    return;
  }

  if (scene === 'cake_enter') {
    // Cake slides up smoothly
    cakeOpacity = approach(cakeOpacity, 1, 6, dt);
    cakeSlideY = lerp(720, 0, easeOutCubic(clamp(sceneTime / 1.15)));

    // Upper narrative fades in
    if (sceneTime > 0.45 && !upperLine1.classList.contains('is-shown')) {
      upperLine1.textContent = 'Someone special is celebrating today...';
      upperLine1.classList.add('is-shown');
    }

    // Candles pop sequentially (starts at 0.9s)
    for (let i = 0; i < N_CANDLES; i++) {
      const popStart = 0.9 + i * 0.085;
      if (sceneTime > popStart) {
        cake.candles[i].popProgress = clamp((sceneTime - popStart) / 0.42);
      }
    }

    // Candles ignite sequentially left-to-right (starts at 1.7s)
    if (sceneTime > 1.7 && litCount < N_CANDLES) {
      candleLightTimer += dt;
      while (candleLightTimer >= 0.14 && litCount < N_CANDLES) {
        candleLightTimer -= 0.14;
        cake.candles[litCount].lit = true;
        audio.playCandleLight(litCount);
        litCount += 1;
      }
    }

    const litTarget = cake.getLitFactor();
    skyDim = approach(skyDim, litTarget * 0.95, 2.5, dt);
    candleGlow = approach(candleGlow, litTarget, 4.5, dt);

    if (sceneTime > 3.55) {
      upperLine1.classList.remove('is-shown');
      setScene('ritual');
    }
    return;
  }

  if (scene === 'ritual') {
    skyDim = approach(skyDim, 1, 3, dt);
    candleGlow = approach(candleGlow, 1, 4, dt);

    if (sceneTime > 0.25 && sceneTime < 3.4) {
      if (upperLine1.textContent !== 'Before we celebrate...') {
        upperLine1.textContent = 'Before we celebrate...';
        upperLine1.classList.add('is-shown');
      }
    }
    if (sceneTime > 1.15 && sceneTime < 3.4) {
      if (upperLine2.textContent !== 'Close your eyes and make a wish.') {
        upperLine2.textContent = 'Close your eyes and make a wish.';
        upperLine2.classList.add('is-shown');
      }
    }
    if (sceneTime >= 3.4) {
      upperLine1.classList.remove('is-shown');
      upperLine2.classList.remove('is-shown');
    }

    // Countdown 3 -> 2 -> 1
    if (sceneTime >= 3.85) {
      const cdElapsed = sceneTime - 3.85;
      const num = cdElapsed < 0.95 ? 3 : cdElapsed < 1.9 ? 2 : cdElapsed < 2.85 ? 1 : 0;
      if (num !== lastCountdown) {
        lastCountdown = num;
        if (num > 0) {
          countdownNum.textContent = String(num);
          countdownNum.setAttribute('data-text', String(num));
          setVisible(layerCountdown, true);
        } else {
          setVisible(layerCountdown, false);
          setScene('hold_wish');
        }
      }
    }
    return;
  }

  if (scene === 'hold_wish') {
    skyDim = approach(skyDim, 1, 3, dt);
    if (holdingInput) {
      holdProgress = clamp(holdProgress + dt / HOLD_TARGET_SEC);
      holdPrompt.textContent = 'Keep holding...';
      holdBarWrap.classList.add('is-active');
    } else {
      holdProgress = clamp(holdProgress - dt * 0.85);
      if (holdProgress <= 0.01) {
        holdPrompt.textContent = defaultHoldText;
        holdBarWrap.classList.remove('is-active');
      }
    }
    holdBarFill.style.transform = `scaleX(${holdProgress.toFixed(4)})`;
    audio.updateWind(holdProgress, holdingInput);
    candleGlow = approach(candleGlow, 1 - holdProgress * 0.25, 6, dt);

    if (holdProgress >= 1) {
      holdingInput = false;
      spaceHeld = false;
      pointerHeld = false;
      audio.updateWind(0, false);
      setScene('silhouette');
    }
    return;
  }

  if (scene === 'silhouette') {
    // Rapid left-to-right extinguish wave in first 0.28s
    const wave = clamp(sceneTime / 0.28);
    const killIndex = Math.floor(wave * N_CANDLES);
    for (let i = 0; i <= Math.min(killIndex, N_CANDLES - 1); i++) {
      if (!cake.candles[i].extinguished) {
        cake.candles[i].extinguished = true;
        cake.candles[i].emberHeat = 1;
      }
    }

    candleGlow = approach(candleGlow, 0, 9, dt);
    silhouetteDim = approach(silhouetteDim, 1, 5, dt);

    if (sceneTime >= SILHOUETTE_BEAT_SEC) {
      audio.playWishMadeChord();
      fireworks.spawnWishStardust(STAGE_W / 2, 540);
      setScene('wish_made');
    }
    return;
  }

  if (scene === 'wish_made') {
    silhouetteDim = approach(silhouetteDim, 0, 3.5, dt);
    spotlight = approach(spotlight, 1, 2.8, dt);
    skyDim = approach(skyDim, 0.35, 2, dt);

    if (sceneTime >= WISH_MADE_SEC) {
      fireworks.spawnInitialConfetti();
      fireworks.launchRocket(false);
      setScene('celebration');
    }
    return;
  }

  if (scene === 'celebration') {
    spotlight = approach(spotlight, 1, 3, dt);
    cakeOpacity = approach(cakeOpacity, 1, 4, dt);
    confettiOpacity = approach(confettiOpacity, 1, 4, dt);
    cakeSlideY = approach(cakeSlideY, 0, 5, dt);

    if (sceneTime >= CELEBRATION_CUE_DELAY_SEC && !tulipCue.classList.contains('is-ready')) {
      tulipCue.classList.add('is-ready');
    }
    return;
  }

  if (scene === 'tulip') {
    // Graceful transition: cake glides downward & dissolves out; confetti softens; tulip blooms
    cakeSlideY = approach(cakeSlideY, 220, 2.4, dt);
    cakeOpacity = approach(cakeOpacity, 0, 3.2, dt);
    confettiOpacity = approach(confettiOpacity, 0.16, 1.4, dt);
    tulipOpacity = approach(tulipOpacity, 1, 2.8, dt);
    tulipOffsetY = approach(tulipOffsetY, 0, 3.2, dt);
    spotlight = approach(spotlight, 0.72, 2, dt);
    skyDim = approach(skyDim, 0.25, 2, dt);

    if (sceneTime >= TULIP_CUE_DELAY_SEC && !memoriesCue.classList.contains('is-ready')) {
      memoriesCue.classList.add('is-ready');
    }
    return;
  }

  if (scene === 'memories') {
    // Tulip drifts down into soft backlit silhouette; starry sky & golden motes remain alive
    tulipOffsetY = approach(tulipOffsetY, 180, 2.2, dt);
    tulipOpacity = approach(tulipOpacity, 0.08, 2.4, dt);
    confettiOpacity = approach(confettiOpacity, 0.1, 1.8, dt);
    spotlight = approach(spotlight, 0.48, 2, dt);
    skyDim = approach(skyDim, 0.18, 2, dt);
  }
}

function drawBackdrop(): void {
  // Interpolate sky colors cleanly across scenes
  const rOut = Math.round(lerp(2, 2, skyDim));
  const gOut = Math.round(lerp(5, 3, skyDim) * (1 - silhouetteDim * 0.4));
  const bOut = Math.round(lerp(16, 8, skyDim) * (1 - silhouetteDim * 0.3));

  const rMid = Math.round(lerp(10, 5, skyDim) * (1 - silhouetteDim * 0.6));
  const gMid = Math.round(lerp(21, 9, skyDim) * (1 - silhouetteDim * 0.6));
  const bMid = Math.round(lerp(54, 22, skyDim) * (1 - silhouetteDim * 0.6));

  const rIn = Math.round(lerp(19, 8, skyDim) * (1 - silhouetteDim * 0.75));
  const gIn = Math.round(lerp(38, 13, skyDim) * (1 - silhouetteDim * 0.75));
  const bIn = Math.round(lerp(90, 30, skyDim) * (1 - silhouetteDim * 0.75));

  const cx = viewW * 0.5;
  const cy = viewH * 0.48;
  const maxR = Math.hypot(viewW, viewH) * 0.65;

  const skyGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
  skyGrad.addColorStop(0, `rgb(${rIn},${gIn},${bIn})`);
  skyGrad.addColorStop(0.45, `rgb(${rMid},${gMid},${bMid})`);
  skyGrad.addColorStop(1, `rgb(${rOut},${gOut},${bOut})`);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewW, viewH);

  // Twinkling micro-stars across full widescreen/mobile viewport
  const starVis = 1 - silhouetteDim * 0.38;
  ctx.save();
  for (const s of stars) {
    const twinkle = 0.62 + 0.38 * Math.sin(totalTime * s.speed + s.phase);
    const a = s.baseAlpha * twinkle * starVis;
    ctx.fillStyle = `rgba(245, 237, 217, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.nx * viewW, s.ny * viewH, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSpotlight(cx: number, cakeBaseY: number): void {
  if (spotlight <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Warm radial champagne-ivory spotlight behind cake
  const backGrad = ctx.createRadialGradient(cx, cakeBaseY - 125, 20, cx, cakeBaseY - 125, 360);
  backGrad.addColorStop(0, `rgba(245, 237, 217, ${(0.28 * spotlight).toFixed(3)})`);
  backGrad.addColorStop(0.42, `rgba(236, 200, 140, ${(0.12 * spotlight).toFixed(3)})`);
  backGrad.addColorStop(1, 'rgba(5, 9, 24, 0)');
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.arc(cx, cakeBaseY - 125, 360, 0, Math.PI * 2);
  ctx.fill();

  // Overhead volumetric spotlight cone
  if (cakeOpacity > 0.05) {
    const coneGrad = ctx.createLinearGradient(cx, 0, cx, cakeBaseY - 20);
    coneGrad.addColorStop(0, `rgba(245, 237, 217, ${(0.13 * spotlight * cakeOpacity).toFixed(3)})`);
    coneGrad.addColorStop(0.7, `rgba(236, 200, 140, ${(0.06 * spotlight * cakeOpacity).toFixed(3)})`);
    coneGrad.addColorStop(1, 'rgba(236, 200, 140, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 56, -20);
    ctx.lineTo(cx + 56, -20);
    ctx.lineTo(cx + 250, cakeBaseY + 20);
    ctx.lineTo(cx - 250, cakeBaseY + 20);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

let lastNow = performance.now();
function frame(now: number): void {
  const rawDt = (now - lastNow) / 1000;
  lastNow = now;
  const dt = Math.min(Math.max(rawDt, 0), 0.05);

  updateTimeline(dt);

  const cakeBaseY = 765 + cakeSlideY;
  const cx = STAGE_W / 2;

  cake.update(dt, totalTime, scene === 'hold_wish' && holdingInput, holdProgress, cx, cakeBaseY);
  fireworks.update(dt, totalTime, scene === 'celebration', scene === 'tulip');
  if (scene === 'tulip' || scene === 'memories') {
    tulip.update(dt, totalTime, scene === 'tulip' ? sceneTime : 4, cx, 775 + tulipOffsetY - 295);
  }
  if (scene === 'memories') {
    memoryReel.update(dt);
  }

  // Render HiDPI canvas
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawBackdrop();

  // Transform into centered 2:3 virtual stage (800x1200)
  ctx.translate(stageOffsetX, stageOffsetY);
  ctx.scale(stageScale, stageScale);

  drawSpotlight(cx, cakeBaseY);
  fireworks.draw(ctx, confettiOpacity);

  const ambientCakeLight = scene === 'silhouette' ? 0.16 : 1 - skyDim * 0.45;
  cake.draw(
    ctx,
    cx,
    cakeBaseY,
    totalTime,
    ambientCakeLight,
    candleGlow,
    spotlight,
    scene === 'hold_wish' && holdingInput,
    holdProgress,
    cakeOpacity,
  );

  if (scene === 'tulip' || tulipOpacity > 0.01) {
    tulip.draw(ctx, cx, 775 + tulipOffsetY, totalTime, scene === 'tulip' ? sceneTime : 4, tulipOpacity);
  }

  ctx.restore();

  requestAnimationFrame(frame);
}

setScene('title');
requestAnimationFrame(frame);
