// Turkey Run — world state: the run, the farmer's chase, hazards, pickups.
// The turkey auto-runs right at the stage speed; the player only jumps,
// ducks and hides. The farmer trails behind by `gap` pixels: a stumble
// (hit) lets him close in, hiding behind hay makes him lose the trail.
import { FIELD, PLAYER, FARMER, STAGES, SCORE, START_LIVES, SPAWN, ESCAPE_DISTANCE, METRES_PER_PIXEL } from './config.js';
import { makeRng, pick, range } from './random.js';
import { sfx } from './audio.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_STAGE = 8;
export const EVENT_PICKUP = 16;

const KIND_OVEN = 'oven';
const KIND_FENCE = 'fence';
const KIND_KNIFE = 'knife';
const KIND_HAY = 'hay';
const KIND_CORN = 'corn';
const KIND_GOLDEN = 'golden';
const KIND_PIE = 'pie';

export { KIND_OVEN, KIND_FENCE, KIND_KNIFE, KIND_HAY, KIND_CORN, KIND_GOLDEN, KIND_PIE };

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = makeRng(this.seed);
    this.screen = SCREEN_TITLE;
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.lives = START_LIVES;
    this.stageIndex = 0;
    this.speed = STAGES[0].speed;
    this.player = {
      x: PLAYER.x, y: FIELD.groundY, vy: 0, onGround: true,
      ducking: false, invincible: 0, stumble: 0, hidden: false,
    };
    this.gap = FARMER.startGap;
    this.farmer = { x: PLAYER.x - FARMER.width - this.gap, mood: 'chase', searchTimer: 0 };
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.spawnTimer = SPAWN.firstDelay;
    this.titleBob = 0;
    this.stats = { corn: 0, golden: 0, pie: 0, hits: 0, hides: 0, jumps: 0 };
    this.flash = 0;
    this.message = null;
    this.messageTimer = 0;
  }

  stage() { return STAGES[this.stageIndex]; }

  start() {
    this.reset();
    this.screen = SCREEN_PLAY;
    sfx.gobble();
  }

  togglePause() {
    if (this.screen === SCREEN_PLAY) this.screen = SCREEN_PAUSED;
    else if (this.screen === SCREEN_PAUSED) this.screen = SCREEN_PLAY;
  }

  /** One fixed step. `input` is {jump, duckHeld}. Returns an event bitmask. */
  step(dt, input) {
    this.time += dt;
    if (this.screen !== SCREEN_PLAY) return EVENT_NONE;
    let events = EVENT_NONE;
    const p = this.player;

    // --- stage progress ---
    const prevStage = this.stageIndex;
    while (this.stageIndex < STAGES.length - 1 && this.distance >= STAGES[this.stageIndex + 1].from) {
      this.stageIndex += 1;
    }
    if (this.stageIndex !== prevStage) {
      this.speed = STAGES[this.stageIndex].speed;
      events |= EVENT_STAGE;
      this.showMessage(`${this.stage().name} — FASTER!`);
      sfx.stage();
    }

    // --- player vertical ---
    p.ducking = input.duckHeld && p.onGround;
    if (input.jump && p.onGround && p.stumble <= 0) {
      p.vy = PLAYER.jumpVelocity;
      p.onGround = false;
      this.stats.jumps += 1;
      sfx.jump();
    }
    p.vy += PLAYER.gravity * dt;
    p.y += p.vy * dt;
    if (p.y >= FIELD.groundY) {
      if (!p.onGround) sfx.land();
      p.y = FIELD.groundY;
      p.vy = 0;
      p.onGround = true;
    }

    // --- timers ---
    if (p.invincible > 0) p.invincible -= dt;
    if (p.stumble > 0) p.stumble -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.messageTimer > 0) this.messageTimer -= dt;

    // --- distance & score ---
    const runSpeed = p.stumble > 0 ? this.speed * 0.45 : this.speed;
    this.distance += runSpeed * METRES_PER_PIXEL * dt;
    this.score += runSpeed * METRES_PER_PIXEL * dt * SCORE.metre;

    // --- farmer chase: he matches pace while the turkey runs clean ---
    const wasHidden = p.hidden;
    p.hidden = false;
    if (p.stumble <= 0) {
      // Running clean, the turkey slowly pulls away again (up to the start gap).
      this.gap = Math.min(FARMER.startGap, this.gap + 10 * dt);
    }
    this.farmer.x = p.x - FARMER.width - this.gap;
    this.farmer.mood = 'chase';

    // --- spawn hazards & pickups ---
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) this.spawnGroup();

    // --- move everything left ---
    for (const o of this.obstacles) {
      o.x -= runSpeed * dt;
      if (o.kind === KIND_KNIFE && o.state === 'aiming') {
        // The knife hovers above, telegraphed, and drops when the turkey is
        // about 1.1 s away: it lands ~0.45 s before the turkey arrives, so
        // the turkey must jump the stuck blade. Recomputed every frame, so
        // a stage speed-up or a stumble cannot desync the landing.
        o.hover += dt;
        const reach = (o.x - PLAYER.x) / runSpeed;
        if (o.hover >= 0.4 && reach <= 1.1) {
          o.state = 'falling';
          sfx.whoosh();
        }
      } else if (o.kind === KIND_KNIFE && o.state === 'falling') {
        o.vy += 2600 * dt;
        o.y += o.vy * dt;
        if (o.y >= FIELD.groundY - o.height) {
          o.y = FIELD.groundY - o.height;
          o.state = 'stuck';
          o.stuckTimer = 0.9;
        }
      } else if (o.kind === KIND_KNIFE && o.state === 'stuck') {
        o.stuckTimer -= dt;
        if (o.stuckTimer <= 0) o.gone = true;
      }
    }
    for (const u of this.pickups) u.x -= runSpeed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x + o.width > -80 && !o.gone);
    this.pickups = this.pickups.filter((u) => u.x > -60 && !u.taken);

    // --- hiding: ducking behind a hay bale ---
    for (const o of this.obstacles) {
      if (o.kind !== KIND_HAY) continue;
      const overlap = o.x < p.x + PLAYER.width - 10 && o.x + o.width > p.x + 10;
      if (overlap && p.ducking) {
        p.hidden = true;
        this.gap = Math.min(FARMER.startGap + 60, this.gap + FARMER.searchGainPerSecond * dt);
        this.farmer.mood = 'search';
        this.farmer.searchTimer += dt;
        if (!wasHidden) {
          this.stats.hides += 1;
          this.showMessage('HIDDEN! The farmer lost your trail…');
        }
        break;
      }
    }

    // --- collisions ---
    const pBox = this.playerBox();
    for (const o of this.obstacles) {
      if (o.gone) continue;
      if (o.kind === KIND_HAY) continue; // hay never hurts
      if (p.invincible > 0) continue;
      const box = { x: o.x + 8, y: o.y + 6, width: o.width - 16, height: o.height - 6 };
      if (this.overlaps(pBox, box)) {
        this.hit(o);
        events |= EVENT_HIT;
        break;
      }
    }

    // --- pickups ---
    for (const u of this.pickups) {
      if (u.taken) continue;
      const box = { x: u.x - 14, y: u.y - 14, width: 28, height: 28 };
      if (this.overlaps(pBox, box)) {
        u.taken = true;
        this.collect(u);
        events |= EVENT_PICKUP;
      }
    }

    // --- particles ---
    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 900 * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    // --- caught? ---
    if (this.gap <= 0) {
      this.screen = SCREEN_CAUGHT;
      sfx.caught();
      return events | EVENT_OVER;
    }

    // --- escaped? ---
    if (this.distance >= ESCAPE_DISTANCE) {
      this.distance = ESCAPE_DISTANCE;
      this.score += SCORE.escapeBonus;
      this.screen = SCREEN_ESCAPED;
      sfx.escape();
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  playerBox() {
    const p = this.player;
    const height = p.ducking ? PLAYER.duckHeight : PLAYER.height;
    return {
      x: p.x + 10,
      y: p.y - height + 8,
      width: PLAYER.width - 20,
      height: height - 8,
    };
  }

  overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  hit(obstacle) {
    const p = this.player;
    this.lives -= 1;
    this.stats.hits += 1;
    p.invincible = 1.4;
    p.stumble = PLAYER.stumbleSeconds;
    this.gap -= FARMER.catchUpPerStumble;
    this.flash = 0.35;
    this.burst(p.x + 40, p.y - 50, '#e8b98a', 14);
    sfx.hit();
    sfx.farmerGrumble();
    if (this.lives <= 0) {
      this.gap = 0; // the farmer catches up at once
      this.screen = SCREEN_CAUGHT;
      sfx.caught();
    } else {
      this.showMessage(obstacle.kind === KIND_KNIFE ? 'OUCH! The carving knife!' : 'OUCH! Too hot!');
    }
  }

  collect(u) {
    if (u.kind === KIND_CORN) {
      this.score += SCORE.corn;
      this.stats.corn += 1;
      sfx.corn();
    } else if (u.kind === KIND_GOLDEN) {
      this.score += SCORE.goldenCorn;
      this.stats.golden += 1;
      sfx.golden();
    } else {
      this.score += SCORE.pie;
      this.stats.pie += 1;
      sfx.pie();
    }
    this.burst(u.x, u.y, u.kind === KIND_GOLDEN ? '#ffd23e' : '#ffb347', 8);
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x, y,
        vx: (this.rng() - 0.5) * 320,
        vy: -this.rng() * 260,
        life: 0.5 + this.rng() * 0.3,
        color,
      });
    }
  }

  showMessage(text) {
    this.message = text;
    this.messageTimer = 1.8;
  }

  spawnGroup() {
    const d = this.distance;
    const gap = Math.max(SPAWN.minGap, range(this.rng, SPAWN.minGap, SPAWN.maxGap) - d * SPAWN.gapShrinkPerMetre);
    this.spawnTimer = gap;
    // Every obstacle scrolls left at the same speed, so the distance between
    // two obstacles never changes: guarantee at least 600 px between this
    // group's leftmost hazard and the previous group's rightmost one, or a
    // jump over one hazard lands the turkey on the next (jump travel is
    // 333 px at farmyard speed, 477 px in the kitchen) — and so the corn
    // placed past a hazard's landing point stays ahead of the next hazard.
    let right = -Infinity;
    for (const o of this.obstacles) right = Math.max(right, o.x + o.width);
    const x0 = Math.max(FIELD.width + 40, right + 600);
    const roll = this.rng();
    const stage = this.stageIndex;
    // Pickups sit on the ground in the gaps, never beside a hazard: the
    // turkey is airborne while jumping a hazard, so corn placed there sails
    // under it uncollected. `after` is just past the landing point of a jump
    // started at the hazard (the turkey lands jumpTravel px after the jump
    // starts, the hazard 70 px ahead of its beak then).
    const jumpTravel = 1.11 * this.speed;
    const after = (x) => x + jumpTravel + 10;
    const groundY = FIELD.groundY - 40;

    if (roll < 0.22) {
      // Oven to jump; corn before it and after landing, golden past that.
      this.addObstacle(KIND_OVEN, x0, FIELD.groundY - 72, 80, 72);
      this.addPickup(KIND_CORN, x0 - 200, groundY);
      this.addPickup(KIND_CORN, after(x0 + 80), groundY);
      this.addPickup(KIND_GOLDEN, after(x0 + 80) + 70, groundY);
    } else if (roll < 0.38) {
      // Fence, sometimes two in a row.
      this.addObstacle(KIND_FENCE, x0, FIELD.groundY - 56, 36, 56);
      if (this.rng() < 0.5) this.addObstacle(KIND_FENCE, x0 + 130, FIELD.groundY - 56, 36, 56);
      this.addPickup(KIND_CORN, x0 - 200, groundY);
      this.addPickup(KIND_CORN, after(x0 + 166), groundY);
    } else if (roll < 0.56) {
      // Falling carving knife, aimed to land just before the turkey arrives.
      const kx = x0 + range(this.rng, 0, 160);
      this.addObstacle(KIND_KNIFE, kx, -90, 34, 96, { state: 'aiming', vy: 60, hover: 0 });
      this.addPickup(KIND_CORN, x0 - 200, groundY);
      this.addPickup(KIND_CORN, after(kx + 34), groundY);
    } else if (roll < 0.72) {
      // Hay bale to hide behind, knife sweeping over it.
      this.addObstacle(KIND_HAY, x0, FIELD.groundY - 68, 112, 68);
      if (stage >= 1 && this.rng() < 0.6) {
        const kx = x0 + 300;
        this.addObstacle(KIND_KNIFE, kx, -90, 34, 96, { state: 'aiming', vy: 60, hover: 0 });
      }
      this.addPickup(KIND_CORN, x0 - 200, groundY);
      this.addPickup(KIND_GOLDEN, after(x0 + 112), groundY);
    } else if (roll < 0.86) {
      // Kitchen stretch: oven + knife together (stage 2 leans in earlier too).
      this.addObstacle(KIND_OVEN, x0, FIELD.groundY - 72, 80, 72);
      const kx = x0 + 480;
      this.addObstacle(KIND_KNIFE, kx, -90, 34, 96, { state: 'aiming', vy: 60, hover: 0 });
      this.addPickup(KIND_CORN, x0 - 200, groundY);
      this.addPickup(KIND_CORN, after(kx + 34), groundY);
      this.addPickup(KIND_GOLDEN, after(kx + 34) + 70, groundY);
    } else {
      // A breather: a line of corn, maybe a pie.
      for (let i = 0; i < 4; i += 1) this.addPickup(KIND_CORN, x0 + i * 55, groundY);
      if (this.rng() < 0.5) this.addPickup(KIND_PIE, x0 + 260, groundY);
    }
    // Golden corn sometimes waits in the gap before the group.
    if (this.rng() < 0.18) this.addPickup(KIND_GOLDEN, x0 - 260, groundY);
  }

  addObstacle(kind, x, y, width, height, extra = {}) {
    this.obstacles.push({ kind, x, y, width, height, gone: false, ...extra });
  }

  addPickup(kind, x, y) {
    this.pickups.push({ kind, x, y, taken: false, bob: this.rng() * Math.PI * 2 });
  }
}
