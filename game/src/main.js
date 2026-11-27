// Turkey Run — entry point: fixed-step loop, screens, mouse buttons, and the
// ?shot= scenes the screenshots are taken from.
import { FIELD } from './config.js';
import { World, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_CAUGHT, SCREEN_ESCAPED, EVENT_OVER, EVENT_ESCAPED } from './world.js';
import { draw, buttonAt } from './render.js';
import { createInput } from './input.js';
import { sfx, unlockAudio, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const world = new World(7);
let best = 0;
try { best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch { best = 0; }
let accumulator = 0;
let last = performance.now();

// Screenshot scenes: ?shot=start|play|kitchen|end&seed=N — deterministic,
// no input needed; the frame is ready once staged.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  const seed = Number(params.get('seed') || 7);
  world.seed = seed;
  const staged = stageShot(shot, world);
  best = staged.best;
  draw(ctx, world, best);
  window.__game = { world };
  window.__shotReady = true;
} else {
  window.__game = { world };
  requestAnimationFrame(frame);
}

function saveBest() {
  if (Math.floor(world.score) > best) {
    best = Math.floor(world.score);
    try { window.localStorage.setItem('turkey-run-best', String(best)); } catch { /* private mode */ }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  const pressed = input.consume();

  if (pressed.mute) setMuted(!isMuted());
  if (pressed.pause && (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED)) {
    world.togglePause();
    sfx.click();
  }

  if (world.screen === SCREEN_TITLE) {
    if (pressed.jump || pressed.restart || (pressed.click && buttonAt(SCREEN_TITLE, input.mouse.x, input.mouse.y) === 'start')) {
      unlockAudio();
      world.start();
    }
  } else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) {
    if (pressed.restart || (pressed.click && buttonAt(world.screen, input.mouse.x, input.mouse.y) === 'start')) {
      unlockAudio();
      world.start();
    }
  } else if (world.screen === SCREEN_PLAY) {
    if (pressed.click) pressed.jump = true; // mouse click jumps too
    let guard = 0;
    while (accumulator >= STEP && guard < 5) {
      const events = world.step(STEP, { jump: pressed.jump, duckHeld: input.isDuckHeld() });
      pressed.jump = false;
      accumulator -= STEP;
      guard += 1;
      if (events & (EVENT_OVER | EVENT_ESCAPED)) saveBest();
      if (world.screen !== SCREEN_PLAY) { accumulator = 0; break; }
    }
  } else if (world.screen === SCREEN_PAUSED) {
    if (pressed.click) world.togglePause();
    accumulator = 0;
  }

  draw(ctx, world, best);
}
