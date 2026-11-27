// Turkey Run — all drawing: autumn farm / barn / kitchen parallax, the turkey,
// the chasing farmer, hazards, pickups, HUD and every screen. Original art,
// drawn with canvas paths only.
import { FIELD, PLAYER, FARMER, STAGES, PALETTE, ESCAPE_DISTANCE } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_CAUGHT, SCREEN_ESCAPED, KIND_OVEN, KIND_FENCE, KIND_KNIFE, KIND_HAY, KIND_CORN, KIND_GOLDEN, KIND_PIE } from './world.js';

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_CAUGHT, SCREEN_ESCAPED };

const BTN = { x: 490, y: 560, w: 300, h: 64 };

export function draw(ctx, world, best) {
  const stage = world.stage();
  drawSky(ctx, stage, world.distance);
  drawGround(ctx, stage, world.distance);
  drawPickups(ctx, world);
  drawObstacles(ctx, world);
  drawTurkey(ctx, world);
  drawFarmer(ctx, world);
  drawParticles(ctx, world);
  if (world.screen === SCREEN_PLAY || world.screen === SCREEN_PAUSED) drawHud(ctx, world);
  if (world.screen === SCREEN_TITLE) drawTitle(ctx, world, best);
  if (world.screen === SCREEN_PAUSED) drawPaused(ctx);
  if (world.screen === SCREEN_CAUGHT) drawEnd(ctx, world, best, false);
  if (world.screen === SCREEN_ESCAPED) drawEnd(ctx, world, best, true);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(210, 40, 20, ${Math.min(0.45, world.flash)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  if (world.message && world.messageTimer > 0) {
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(60, 30, 5, 0.85)';
    ctx.fillText(world.message, FIELD.width / 2, 150);
  }
}

/** Which on-screen button (if any) sits under (x, y) for the given screen. */
export function buttonAt(screen, x, y) {
  if (screen !== SCREEN_TITLE && screen !== SCREEN_CAUGHT && screen !== SCREEN_ESCAPED) return null;
  if (x >= BTN.x && x <= BTN.x + BTN.w && y >= BTN.y && y <= BTN.y + BTN.h) return 'start';
  return null;
}

function drawSky(ctx, stage, distance) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  g.addColorStop(0, stage.sky);
  g.addColorStop(1, '#fbe3a1');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  // Sun
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1080, 90, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.4)';
  ctx.beginPath();
  ctx.arc(1080, 90, 66, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds (parallax 0.2)
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - distance * 14) % 1400 + 1400) % 1400 - 60;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Far hills / barn roofs / trees (parallax 0.45)
  ctx.fillStyle = stage.far;
  const off = (distance * 22) % 320;
  for (let i = -1; i < 6; i += 1) {
    const hx = i * 320 - off;
    ctx.beginPath();
    ctx.moveTo(hx, FIELD.groundY);
    ctx.quadraticCurveTo(hx + 160, FIELD.groundY - 150, hx + 320, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }
  // Near trees and fences (parallax 0.8)
  ctx.fillStyle = stage.near;
  const off2 = (distance * 40) % 420;
  for (let i = -1; i < 5; i += 1) {
    const tx = i * 420 - off2;
    // round autumn tree
    ctx.beginPath();
    ctx.arc(tx, FIELD.groundY - 96, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(tx - 7, FIELD.groundY - 96, 14, 96);
    // fence posts
    ctx.fillRect(tx + 120, FIELD.groundY - 44, 10, 44);
    ctx.fillRect(tx + 260, FIELD.groundY - 44, 10, 44);
    ctx.fillRect(tx + 120, FIELD.groundY - 44, 150, 8);
    ctx.fillRect(tx + 120, FIELD.groundY - 24, 150, 8);
  }
}

function drawGround(ctx, stage, distance) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
  // Scrolling dirt dashes
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  const off = (distance * 22) % 90;
  for (let x = -off; x < FIELD.width; x += 90) {
    ctx.fillRect(x, FIELD.groundY + 40, 44, 8);
    ctx.fillRect(x + 30, FIELD.groundY + 84, 30, 7);
  }
  // Fallen leaves
  ctx.fillStyle = '#e08a2e';
  for (let i = 0; i < 8; i += 1) {
    const lx = ((i * 173 - distance * 22) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(lx, FIELD.groundY + 18 + (i % 3) * 34, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPickups(ctx, world) {
  for (const u of world.pickups) {
    const bob = Math.sin(world.time * 4 + u.bob) * 4;
    const y = u.y + bob;
    if (u.kind === KIND_CORN) drawCorn(ctx, u.x, y, 1);
    else if (u.kind === KIND_GOLDEN) {
      ctx.fillStyle = 'rgba(255, 210, 62, 0.25)';
      ctx.beginPath();
      ctx.arc(u.x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      drawCorn(ctx, u.x, y, 1.35);
    } else drawPie(ctx, u.x, y);
  }
}

function drawCorn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a12';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -14);
    ctx.lineTo(i * 6, 14);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-11, 8);
  ctx.quadraticCurveTo(-20, 22, -8, 20);
  ctx.quadraticCurveTo(0, 16, 8, 20);
  ctx.quadraticCurveTo(20, 22, 11, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPie(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, -12);
  ctx.lineTo(20, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.pie;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, -12);
  ctx.lineTo(20, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a34d12';
  ctx.beginPath();
  ctx.arc(8, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawObstacles(ctx, world) {
  for (const o of world.obstacles) {
    if (o.kind === KIND_OVEN) drawOven(ctx, o);
    else if (o.kind === KIND_FENCE) drawFence(ctx, o);
    else if (o.kind === KIND_KNIFE) drawKnife(ctx, o, world);
    else if (o.kind === KIND_HAY) drawHay(ctx, o);
  }
}

function drawOven(ctx, o) {
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(o.x, o.y, o.width, o.height);
  ctx.fillStyle = '#22252a';
  ctx.fillRect(o.x + 8, o.y + 8, o.width - 16, o.height - 16);
  // Glowing door
  const flick = 0.75 + Math.sin(Date.now() / 130) * 0.25;
  ctx.fillStyle = `rgba(255, 122, 26, ${flick})`;
  ctx.fillRect(o.x + 16, o.y + 20, o.width - 32, o.height - 32);
  ctx.fillStyle = '#3a3f46';
  ctx.fillRect(o.x + 16, o.y + 20, o.width - 32, 8);
  // Chimney + heat shimmer
  ctx.fillRect(o.x + o.width - 26, o.y - 26, 18, 26);
  ctx.fillStyle = 'rgba(255, 180, 60, 0.85)';
  ctx.beginPath();
  ctx.moveTo(o.x + 10, o.y);
  ctx.quadraticCurveTo(o.x + 22, o.y - 26, o.x + 34, o.y);
  ctx.closePath();
  ctx.fill();
  // Dials
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.arc(o.x + 20, o.y + 12, 4, 0, Math.PI * 2);
  ctx.arc(o.x + 34, o.y + 12, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawFence(ctx, o) {
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(o.x, o.y, 8, o.height);
  ctx.fillRect(o.x + o.width - 8, o.y, 8, o.height);
  ctx.fillRect(o.x, o.y + 12, o.width, 9);
  ctx.fillRect(o.x, o.y + 32, o.width, 9);
  ctx.beginPath();
  ctx.moveTo(o.x, o.y);
  ctx.lineTo(o.x + 4, o.y - 8);
  ctx.lineTo(o.x + 8, o.y);
  ctx.moveTo(o.x + o.width - 8, o.y);
  ctx.lineTo(o.x + o.width - 4, o.y - 8);
  ctx.lineTo(o.x + o.width, o.y);
  ctx.fill();
}

function drawKnife(ctx, o, world) {
  // Ground shadow telegraph while it aims or falls
  if (o.state === 'aiming' || o.state === 'falling') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.width / 2, FIELD.groundY + 6, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', o.x + o.width / 2, FIELD.groundY - 8);
  }
  ctx.save();
  ctx.translate(o.x + o.width / 2, o.y + o.height / 2);
  ctx.rotate(0.5);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-6, -46);
  ctx.lineTo(6, -46);
  ctx.lineTo(10, 10);
  ctx.lineTo(0, 26);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-7, -58, 14, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillRect(-3, -42, 2, 48);
  ctx.restore();
  void world;
}

function drawHay(ctx, o) {
  ctx.fillStyle = PALETTE.hay;
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2, o.y + o.height - 8, o.width / 2, o.height / 2, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(o.x, o.y + o.height / 2 - 8, o.width, o.height / 2);
  ctx.strokeStyle = '#b98f1e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(o.x + 12 + i * 20, o.y + 14);
    ctx.quadraticCurveTo(o.x + 16 + i * 20, o.y + 34, o.x + 10 + i * 20, o.y + 52);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(o.x + o.width / 2 - 18, o.y + 22, 26, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, world) {
  const p = world.player;
  const run = world.screen === SCREEN_PLAY && p.onGround;
  const legSwing = run ? Math.sin(world.time * 18) * 10 : 0;
  const alpha = p.invincible > 0 && Math.floor(world.time * 14) % 2 === 0 ? 0.35 : 1;
  const height = p.ducking ? PLAYER.duckHeight : PLAYER.height;
  ctx.save();
  ctx.globalAlpha = p.hidden ? 0.55 : alpha;
  ctx.translate(p.x + PLAYER.width / 2, p.y);
  const squash = p.ducking ? 0.62 : 1;
  ctx.scale(1, squash);
  const bob = run ? Math.abs(Math.sin(world.time * 18)) * -4 : 0;
  ctx.translate(0, bob);
  // Tail fan
  for (let i = -2; i <= 2; i += 1) {
    ctx.fillStyle = [PALETTE.tailB, PALETTE.tailA, PALETTE.tailC, PALETTE.tailA, PALETTE.tailB][i + 2];
    ctx.save();
    ctx.rotate(i * 0.38);
    ctx.beginPath();
    ctx.ellipse(-26, -58, 10, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -44, 30, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-6, -44, 18, 22, -0.4 + (run ? Math.sin(world.time * 18) * 0.25 : 0), 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.strokeStyle = '#f2a007';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Head + neck
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(24, -72, 13, 17, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Beak
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(32, -76);
  ctx.lineTo(46, -70);
  ctx.lineTo(32, -66);
  ctx.closePath();
  ctx.fill();
  // Wattle
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(34, -60, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(28, -78, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(29, -79, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  void height;
}

function drawFarmer(ctx, world) {
  const f = world.farmer;
  const run = world.screen === SCREEN_PLAY;
  const legSwing = run ? Math.sin(world.time * 16) * 12 : 0;
  const x = f.x;
  const groundY = FIELD.groundY;
  ctx.save();
  ctx.translate(x + FARMER.width / 2, groundY);
  // Legs
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-10, -52);
  ctx.lineTo(-10 + legSwing, 0);
  ctx.moveTo(10, -52);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Body: overalls + shirt
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-24, -96, 48, 48);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-24, -96, 48, 22);
  // Reaching arm
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(20, -88);
  ctx.lineTo(40 + Math.sin(world.time * 16) * 4, -78);
  ctx.stroke();
  // Head
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  // Beard
  ctx.fillStyle = PALETTE.farmerBeard;
  ctx.beginPath();
  ctx.ellipse(4, -100, 13, 9, 0, 0, Math.PI);
  ctx.fill();
  // Straw hat
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -124, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -140, 26, 17);
  // Angry eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(8, -114, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Searching: "?" bubble
  if (f.mood === 'search') {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + FARMER.width / 2, groundY - 168, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a12';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + FARMER.width / 2, groundY - 160);
  }
  // "GOTCHA!" shout when very close
  if (world.gap < 90 && world.screen === SCREEN_PLAY) {
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOTCHA!', x + FARMER.width / 2, groundY - 150);
  }
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 2);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  const stage = world.stage();
  ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 20, 42);
  // Distance + progress to the forest gate
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(world.distance)} m / ${ESCAPE_DISTANCE} m`, FIELD.width / 2, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.fillRect(FIELD.width / 2 - 150, 42, 300, 10);
  ctx.fillStyle = '#7fc24a';
  ctx.fillRect(FIELD.width / 2 - 150, 42, 300 * Math.min(1, world.distance / ESCAPE_DISTANCE), 10);
  // Hearts
  ctx.textAlign = 'right';
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < world.lives ? '♥ ' : '♡ ';
  ctx.fillStyle = '#ff5a4a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(hearts, FIELD.width - 20, 44);
  // Stage + farmer proximity (second row sits on a dark band so it reads
  // against the bright sky).
  ctx.fillStyle = 'rgba(40, 20, 5, 0.45)';
  ctx.fillRect(0, 64, FIELD.width, 68);
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(stage.name, 20, 92);
  ctx.fillText('FARMER', 20, 118);
  const gapRatio = Math.max(0, Math.min(1, world.gap / FARMER.startGap));
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(110, 104, 160, 12);
  ctx.fillStyle = gapRatio > 0.5 ? '#7fc24a' : gapRatio > 0.25 ? '#ffb347' : '#d23b2e';
  ctx.fillRect(110, 104, 160 * gapRatio, 12);
  // Controls hint
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 233, 176, 0.8)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('SPACE jump · ↓ hide · P pause · M mute', FIELD.width - 20, 92);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(40, 22, 6, 0.72)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

function drawTitle(ctx, world, best) {
  panel(ctx, 190, 90, 900, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('TURKEY RUN', FIELD.width / 2, 185);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillText('The Great Thanksgiving Escape', FIELD.width / 2, 232);
  ctx.fillStyle = '#fff';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Tom the turkey is on the menu tonight — run for the forest!', FIELD.width / 2, 285);
  ctx.fillText('Jump the ovens, dodge the carving knives,', FIELD.width / 2, 318);
  ctx.fillText('hide in the hay when the farmer gets close.', FIELD.width / 2, 348);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ — duck & hide      P — pause', FIELD.width / 2, 400);
  ctx.fillText('Reach the forest gate at 1500 m to escape. 3 hearts. Corn = points.', FIELD.width / 2, 432);
  if (best > 0) {
    ctx.fillStyle = '#7fc24a';
    ctx.fillText(`Best escape so far: ${best} points`, FIELD.width / 2, 472);
  }
  drawButton(ctx, '▶  START THE ESCAPE');
  ctx.fillStyle = 'rgba(255, 233, 176, 0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('An original game — art, sounds and names made for this bounty.', FIELD.width / 2, 660);
}

function drawPaused(ctx) {
  panel(ctx, 390, 240, 500, 160);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('PAUSED', FIELD.width / 2, 310);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press P or click to keep running', FIELD.width / 2, 352);
}

function drawEnd(ctx, world, best, escaped) {
  panel(ctx, 240, 130, 800, 400);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.fillStyle = '#7fc24a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('ESCAPED!', FIELD.width / 2, 225);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('Tom made it to the forest — no Thanksgiving dinner tonight!', FIELD.width / 2, 272);
  } else {
    ctx.fillStyle = '#ff5a4a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('CAUGHT!', FIELD.width / 2, 225);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('The farmer got Tom… dinner is served. Run again!', FIELD.width / 2, 272);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`Score ${Math.floor(world.score)}   ·   Distance ${Math.floor(world.distance)} m`, FIELD.width / 2, 330);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(
    `Corn ${world.stats.corn} · Golden corn ${world.stats.golden} · Pie ${world.stats.pie} · Hides ${world.stats.hides}`,
    FIELD.width / 2, 368,
  );
  if (Math.floor(world.score) >= best && world.score > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('★ NEW BEST SCORE ★', FIELD.width / 2, 404);
  }
  drawButton(ctx, '↻  RUN AGAIN');
  ctx.fillStyle = 'rgba(255, 233, 176, 0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('or press R to restart', FIELD.width / 2, 660);
}

function drawButton(ctx, label) {
  ctx.fillStyle = '#c96a1e';
  ctx.fillRect(BTN.x, BTN.y, BTN.w, BTN.h);
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.strokeRect(BTN.x, BTN.y, BTN.w, BTN.h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, BTN.x + BTN.w / 2, BTN.y + 42);
}
