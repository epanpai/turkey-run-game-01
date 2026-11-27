// Screenshot scenes behind ?shot=start|play|kitchen|end. Each plays the real
// rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (jump the oven, fence or stuck knife when it is close; duck
// behind hay when the farmer is near), so every frame is what a real game
// looks like and the same seed always gives the same frame.
import { FIELD, PLAYER } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 20;
const KITCHEN_DISTANCE = 1060;
const END_LIMIT_SECONDS = 120;

/** Seconds until `obstacle` (a falling knife) reaches the ground. */
function knifeLandTime(o) {
  const drop = FIELD.groundY - o.height - o.y;
  if (drop <= 0) return 0;
  // Solve drop = vy*t + 1300*t^2 (gravity 2600, half in the quadratic).
  const a = 1300;
  const b = o.vy || 0;
  const disc = b * b + 4 * a * drop;
  return (-b + Math.sqrt(disc)) / (2 * a);
}

/** The autopilot's move for this frame: jump, duck, or run on. */
export function autopilot(world, lazy = false) {
  const p = world.player;
  const px = p.x + PLAYER.width;
  // Jump window: the turkey is high enough to clear an 80-96 px hazard for
  // about 0.97 s of airtime, so jumping when the hazard is ~70 px ahead of
  // its beak clears it; the lazy pilot jumps far too early and lands on it.
  const near = lazy ? 230 : 70;
  let duck = false;
  let jump = false;

  for (const o of world.obstacles) {
    if (o.x + o.width < p.x - 10) continue;
    if (o.x > p.x + 420) continue;
    const ahead = o.x - px;
    if (o.kind === 'hay') {
      // Hide when the farmer is genuinely close (after a stumble, mostly).
      if (!lazy && o.x < px && o.x + o.width > p.x + 10 && world.gap < 140) duck = true;
      continue;
    }
    if (o.kind === 'knife' && o.state === 'falling') {
      const reach = (o.x - p.x) / world.speed;
      if (knifeLandTime(o) > reach + 0.15) continue; // it lands after we pass
      if (ahead < near && p.onGround) jump = true;
      continue;
    }
    if (ahead < near && p.onGround) jump = true;
  }
  // Duck under nothing here; ducking is only for hiding in the hay.
  return { jump, duckHeld: duck };
}

function runFor(world, seconds, lazy) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.screen !== SCREEN_PLAY) break;
    world.step(STEP, autopilot(world, lazy));
  }
}

/** Keep playing until a hazard is in view (an oven, when wantOven), or time runs out. */
function waitForHazard(world, seconds, wantOven, minX = 350, maxX = 1250) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    if (world.screen !== SCREEN_PLAY) break;
    const seen = world.obstacles.some(
      (o) => o.x > minX && o.x < maxX && (!wantOven || o.kind === 'oven'),
    );
    if (seen) break;
    world.step(STEP, autopilot(world, false));
  }
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play' || name === 'kitchen' || name === 'end') world.screen = SCREEN_PLAY;
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, { jump: false, duckHeld: false });
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, false);
    waitForHazard(world, 3, false);
    return { screen: world.screen === SCREEN_PLAY ? SCREEN_PLAY : world.screen, best: Math.floor(world.score) };
  }
  if (name === 'kitchen') {
    let guard = 0;
    while (world.distance < KITCHEN_DISTANCE && world.screen === SCREEN_PLAY && guard < 20000) {
      world.step(STEP, autopilot(world, false));
      guard += 1;
    }
    runFor(world, 2.5, false);
    waitForHazard(world, 6, true, 550, 1000);
    return { screen: world.screen === SCREEN_PLAY ? SCREEN_PLAY : world.screen, best: Math.floor(world.score) };
  }
  // end: a hurried player who jumps late and never hides — caught before long.
  runFor(world, END_LIMIT_SECONDS, true);
  const over = world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED;
  return { screen: over ? world.screen : SCREEN_CAUGHT, best: Math.floor(world.score) };
}
