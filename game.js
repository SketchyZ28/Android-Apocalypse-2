// =========================================================
// GAME.JS - 16-BIT PARALLAX, TRAPS, THROWS, KICKS & BOSSES
// =========================================================

const canvas = document.getElementById('gameCanvas');

window.Game.mode = 'hangar'; // 'hangar' | 'arena' | 'practice'
let ctx = canvas.getContext('2d');
let wave = 1;
let teamScore = 0;
let overdriveCharge = 0;
let freezeTimer = 0;
let shakeTimer = 0;
let scoreSavedThisRun = false;

let cameraX = 0;
let levelWidth = 2880;
let zoneIndex = 0;
let zoneLockX = 960;
let missileTimer = 420;

let squad = new Array();
let enemies = new Array();
let projectiles = new Array();
let powerups = new Array();
let barrels = new Array();
let pitGaps = new Array();
let floorTraps = new Array();
let droppedArms = new Array();
let incomingMissiles = new Array();
const popups = new Array();
const sparks = new Array();

function addPopup(x, y, text, color = '#ffd740') {
  popups.push({ x, y, text, color, life: 50 });
}

function addSparks(x, y, color = '#ffd740', count = 14) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 4.5;
    sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 1.5, color, life: 16 + Math.random() * 14 });
  }
}
const stars = Array.from({ length: 75 }, (_, i) => ({
  x: (i * 197) % 1400, y: (i * 83) % 155, s: (i % 3) + 1, phase: i * 0.9
}));

function drawTwinklingStars(time, parallaxFactor, color = '#ffffff') {
  stars.forEach(st => {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.004 + st.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = color;
    const sx = (st.x - cameraX * parallaxFactor + 2800) % 960;
    ctx.fillRect(sx, st.y, st.s, st.s);
  });
  ctx.globalAlpha = 1;
}

function drawArenaBg(time = 0) {
  const stage = window.Game.mode === 'practice' ? 2 : (wave - 1) % 3;

  if (stage === 0) {
    // STAGE 1: WASTELAND DREADNOUGHT RUINS (Inspired by Mega Drive Longplay)
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#04020a'); sky.addColorStop(0.65, '#1d0718'); sky.addColorStop(1, '#5c1118');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, canvas.width, 220);
    drawTwinklingStars(time, 0.10);

    // Ringed Gas Giant + Orbiting Moon (0.16x Parallax)
    const px = 740 - (cameraX * 0.16) % 450;
    ctx.fillStyle = '#3b154d'; ctx.beginPath(); ctx.arc(px, 68, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff9100'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(px, 68, 56, 11, -0.25, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(px + 68, 44, 9, 0, Math.PI * 2); ctx.fill();

    // Crashed Dreadnought Starship Silhouette (0.40x Parallax)
    const shipX = ((420 - cameraX * 0.40) % 1300 + 1300) % 1300 - 260;
    ctx.fillStyle = '#09060e'; ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shipX, 220); ctx.lineTo(shipX + 55, 118); ctx.lineTo(shipX + 340, 82);
    ctx.lineTo(shipX + 470, 148); ctx.lineTo(shipX + 430, 220); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (let lx = shipX + 95; lx < shipX + 380; lx += 38) {
      ctx.fillStyle = Math.sin(time * 0.005 + lx) > 0 ? '#ffd740' : '#ff5252';
      ctx.fillRect(lx, 132, 10, 6);
    }

    // Textured Alien Crater & Pebbled Ground (1.0x Foreground)
    const ground = ctx.createLinearGradient(0, 220, 0, 520);
    ground.addColorStop(0, '#361938'); ground.addColorStop(1, '#120816');
    ctx.fillStyle = ground; ctx.fillRect(0, 220, canvas.width, 300);
    drawFloorGrid('rgba(255, 82, 82, 0.24)');
    drawSurfaceTexture('#5c2d5e', '#1a0a1d');
  } else if (stage === 1) {
    // STAGE 2: COPPER REACTOR FOUNDRY (Inspired by Mega Drive Longplay)
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#04030c'); sky.addColorStop(1, '#1a1228');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, canvas.width, 220);
    drawTwinklingStars(time, 0.12);

    // Copper-Bronze Armored Bunker Walls (0.42x Parallax)
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 260 - cameraX * 0.42) % 1560 + 1560) % 1560 - 220;
      ctx.fillStyle = '#5e3819'; ctx.strokeStyle = '#ff9100'; ctx.lineWidth = 2;
      ctx.fillRect(bx, 95, 230, 125); ctx.strokeRect(bx, 95, 230, 125);
      ctx.fillStyle = '#2b1608';
      ctx.fillRect(bx + 24, 120, 48, 100); ctx.fillRect(bx + 155, 120, 48, 100);
      ctx.fillStyle = '#ff6d00'; ctx.fillRect(bx + 96, 132, 34, 14);
    }

    // Glowing Molten Plasma Floor Tiles (1.0x Foreground)
    const floor = ctx.createLinearGradient(0, 220, 0, 520);
    floor.addColorStop(0, '#3a220f'); floor.addColorStop(1, '#140a04');
    ctx.fillStyle = floor; ctx.fillRect(0, 220, canvas.width, 300);
    drawFloorGrid('rgba(255, 145, 0, 0.35)');
    for (let i = 0; i < 10; i++) {
      const tx = i * 310 + 90 - cameraX;
      if (tx < -120 || tx > canvas.width + 60) continue;
      ctx.fillStyle = 'rgba(255, 109, 0, 0.28)';
      ctx.fillRect(tx, i % 2 === 0 ? 275 : 395, 110, 44);
    }
  } else {
    // STAGE 3: MIDNIGHT INDIGO STARSHIP DECK (Battleship Hull, Crystal Pyramids & Shiny Tech Panels)
    ctx.fillStyle = '#03020d'; ctx.fillRect(0, 0, canvas.width, 220);
    drawTwinklingStars(time, 0.14, '#80d8ff');

    // Ringed Moon in Viewport (0.18x Parallax)
    const mx = 790 - (cameraX * 0.18) % 400;
    ctx.fillStyle = '#311b92'; ctx.beginPath(); ctx.arc(mx, 64, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(mx, 64, 48, 9, 0.2, 0, Math.PI * 2); ctx.stroke();

    // Diagonal Heavy Battleship Hull + Crystalline Pyramids (0.45x Parallax)
    const hullX = ((120 - cameraX * 0.45) % 1400 + 1400) % 1400 - 300;
    ctx.fillStyle = '#151042'; ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(hullX, 0); ctx.lineTo(hullX + 360, 0); ctx.lineTo(hullX + 410, 175); ctx.lineTo(hullX + 180, 215); ctx.closePath();
    ctx.fill(); ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const cx = ((i * 270 + 340 - cameraX * 0.45) % 1620 + 1620) % 1620 - 150;
      const cGrad = ctx.createLinearGradient(cx, 130, cx, 220);
      cGrad.addColorStop(0, '#80d8ff'); cGrad.addColorStop(1, '#1a237e');
      ctx.fillStyle = cGrad;
      ctx.beginPath(); ctx.moveTo(cx, 132); ctx.lineTo(cx - 52, 220); ctx.lineTo(cx + 52, 220); ctx.closePath(); ctx.fill();
    }

    // Shiny Metallic Star-Cruiser Deck + Tech Access Panels (1.0x Foreground)
    const deck = ctx.createLinearGradient(0, 220, 0, 520);
    deck.addColorStop(0, '#1a1548'); deck.addColorStop(0.5, '#100d30'); deck.addColorStop(1, '#07051a');
    ctx.fillStyle = deck; ctx.fillRect(0, 220, canvas.width, 300);
    drawFloorGrid('rgba(0, 229, 255, 0.34)');
    drawSpaceshipTechFloor(time);
  }
}
function drawFloorGrid(lineColor) {
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1.5;
  for (let gy = 250; gy < 520; gy += 42) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
  }
  const offset = cameraX % 75;
  for (let gx = -150 - offset; gx < canvas.width + 150; gx += 75) {
    ctx.beginPath(); ctx.moveTo(gx, 220); ctx.lineTo(gx + (gx - 480) * 0.45, 520); ctx.stroke();
  }
}

function drawSurfaceTexture(speckleColor, craterColor) {
  for (let i = 0; i < 45; i++) {
    const px = ((i * 173 - cameraX) % 1080 + 1080) % 1080 - 60;
    const py = 236 + (i * 59) % 270;
    ctx.fillStyle = i % 3 === 0 ? craterColor : speckleColor;
    if (i % 5 === 0) {
      ctx.beginPath(); ctx.ellipse(px, py, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillRect(px, py, 4, 2);
    }
  }
}

function drawSpaceshipTechFloor(time) {
  const sheenOffset = (cameraX * 0.8) % 500;
  ctx.fillStyle = 'rgba(0, 229, 255, 0.06)';
  ctx.beginPath(); ctx.moveTo(240 - sheenOffset, 220); ctx.lineTo(370 - sheenOffset, 220); ctx.lineTo(280 - sheenOffset, 520); ctx.lineTo(130 - sheenOffset, 520); ctx.fill();

  for (let i = 0; i < 8; i++) {
    const px = i * 360 + 110 - cameraX;
    if (px < -150 || px > canvas.width + 50) continue;
    const py = i % 2 === 0 ? 278 : 412;
    ctx.fillStyle = 'rgba(10, 8, 22, 0.78)'; ctx.strokeStyle = 'rgba(0, 229, 255, 0.42)'; ctx.lineWidth = 1.5;
    ctx.fillRect(px, py, 108, 46); ctx.strokeRect(px, py, 108, 46);
    const blink = Math.sin(time * 0.006 + i * 1.7) > 0;
    ctx.fillStyle = blink ? '#00e676' : '#ff4081';
    ctx.fillRect(px + 92, py + 10, 6, 6);
  }
}

function drawHazards(time) {
  pitGaps.forEach(gap => {
    const sx = gap.x - cameraX;
    if (sx + gap.w < -160 || sx > canvas.width + 160) return;

    // Perspective slant matches floor grid: top (y=220) is narrower, bottom (y=520) flares wider!
    const topL = sx + 22;
    const topR = sx + gap.w - 18;
    const botL = sx - 58;
    const botR = sx + gap.w + 48;

    // 1. Deep Pitch-Black Abyss Interior with Curved Jagged Edges
    ctx.fillStyle = '#030108';
    ctx.beginPath();
    ctx.moveTo(topL, 220);
    ctx.bezierCurveTo(sx - 18, 315, sx - 22, 420, botL, 520);
    ctx.lineTo(botR, 520);
    ctx.bezierCurveTo(sx + gap.w + 18, 420, sx + gap.w + 12, 315, topR, 220);
    ctx.closePath();
    ctx.fill();

    // 2. Steep Vertical Inner Cliff Wall (Creates true 3D depth dropping straight down!)
    const wallW = Math.min(46, gap.w * 0.45);
    const wallGrad = ctx.createLinearGradient(topL, 220, topL + wallW, 420);
    wallGrad.addColorStop(0, '#3a1c42');
    wallGrad.addColorStop(0.55, '#1b0b24');
    wallGrad.addColorStop(1, '#04010a');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.moveTo(topL, 220);
    ctx.lineTo(topL + wallW, 220);
    ctx.bezierCurveTo(sx + wallW - 14, 320, sx + wallW - 18, 425, botL + wallW * 0.85, 520);
    ctx.lineTo(botL, 520);
    ctx.bezierCurveTo(sx - 18, 420, sx - 22, 315, topL, 220);
    ctx.closePath();
    ctx.fill();

    // Vertical Striation Lines Dropping Straight Down Into the Abyss
    ctx.strokeStyle = 'rgba(255, 145, 0, 0.25)';
    ctx.lineWidth = 1.5;
    for (let t = 0.2; t <= 0.85; t += 0.22) {
      const vx = topL + wallW * t;
      ctx.beginPath();
      ctx.moveTo(vx, 222);
      ctx.lineTo(vx - 12 * (1 - t), 340 + (1 - t) * 140);
      ctx.stroke();
    }

    // 3. Glowing Cracked Rim Lip Along Both Sides of the Chasm
    ctx.strokeStyle = '#ff9100';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(topL, 220);
    ctx.bezierCurveTo(sx - 18, 315, sx - 22, 420, botL, 520);
    ctx.moveTo(topR, 220);
    ctx.bezierCurveTo(sx + gap.w + 18, 315, sx + gap.w + 12, 420, botR, 520);
    ctx.stroke();
  });

  floorTraps.forEach(tr => {
    const sx = tr.x - cameraX;
    if (sx < -60 || sx > canvas.width + 60) return;
    ctx.save(); ctx.translate(sx, tr.y);
    if (tr.kind === 'magnet') {
      const pulse = 18 + Math.sin(time * 0.012) * 8;
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 12, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#7c4dff';
      ctx.beginPath(); ctx.ellipse(0, 0, pulse, pulse * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#00e5ff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText('MAGNET', 0, 4);
    } else {
      ctx.fillStyle = '#26142e'; ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 32, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.rotate(time * 0.03);
      ctx.strokeStyle = '#ffd740';
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  });
}
function drawLimb(x, y, upperAngle, bendAngle, wristAngle, upperLen, lowerLen, width, fill, stroke, isLeg, armId, time, legId) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(upperAngle);

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-width / 2, 0, width, upperLen);
  ctx.strokeRect(-width / 2, 0, width, upperLen);

  ctx.translate(0, upperLen);
  ctx.rotate(bendAngle);

  const lowerW = isLeg && legId === 'heavyTreads' ? width + 2 : width - 1.5;
  ctx.fillStyle = fill;
  ctx.fillRect(-lowerW / 2, 0, lowerW, lowerLen);
  ctx.strokeRect(-lowerW / 2, 0, lowerW, lowerLen);

  ctx.fillStyle = stroke;
  ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();

  ctx.translate(0, lowerLen);
  ctx.rotate(wristAngle || 0);

  if (isLeg) {
    ctx.fillStyle = (legId === 'heavyTreads' || legId === 'mechWalkers') ? '#ffd740' : stroke;
    ctx.fillRect(-lowerW / 2 - 2, -2, lowerW + 7, legId === 'heavyTreads' ? 7 : 5);
  } else {
    ctx.fillStyle = stroke;
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();

    if (armId === 'saw') {
      ctx.save(); ctx.translate(0, 6); ctx.rotate((time || 0) * 0.035);
      ctx.strokeStyle = '#ffd740'; ctx.fillStyle = '#2b193d';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.stroke();
      ctx.restore();
    } else if (armId === 'laserBlaster') {
      ctx.fillStyle = '#19132e'; ctx.strokeStyle = '#ff4081';
      ctx.fillRect(-5, 0, 10, 14); ctx.strokeRect(-5, 0, 10, 14);
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(-2, 14, 4, 4);
    } else if (armId === 'starRod') {
      ctx.fillStyle = '#ff4081'; ctx.fillRect(-3, 0, 6, 12);
      ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(0, 14, 6, 0, Math.PI * 2); ctx.fill();
    } else if (armId === 'diamondSword') {
      ctx.fillStyle = '#00e5ff'; ctx.strokeStyle = '#ffffff';
      ctx.fillRect(-3, 2, 6, 22); ctx.strokeRect(-3, 2, 6, 22);
      ctx.fillStyle = '#ffd740'; ctx.fillRect(-8, 0, 16, 4);
    } else if (armId === 'balloonGun') {
      ctx.fillStyle = '#19132e'; ctx.strokeStyle = '#00e5ff';
      ctx.fillRect(-6, 0, 12, 11); ctx.strokeRect(-6, 0, 12, 11);
      ctx.fillStyle = '#ff4081'; ctx.beginPath(); ctx.arc(0, 14, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = stroke;
      ctx.fillRect(-lowerW / 2 - 1, 0, lowerW + 2, 7);
    }
  }
  ctx.restore();
}
function drawCyborg(c, time, scale = 1, isPreview = false) {
  ctx.save();
  const s = scale * (c.isBoss ? 1.55 : 1);
  const screenX = isPreview ? c.x : (c.x - cameraX);
  const zHeight = c.z || 0;
  const shadowScale = Math.max(0.45, 1 - zHeight / 180);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(screenX, c.y, 25 * s * shadowScale, 8 * s * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if ((c.dashTimer || 0) > 0) {
    ctx.fillStyle = c.neonColor || '#00e5ff';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(screenX - (c.facing || 1) * 26 - 12, c.y - zHeight - 75, 24, 65);
    ctx.globalAlpha = 1;
  }

  const crouchDrop = c.crouching && zHeight === 0 ? 14 : 0;
  ctx.translate(screenX, c.y - zHeight + crouchDrop);
  if (c.downed || (c.knockdownTimer || 0) > 0) ctx.rotate(-Math.PI / 2);
  if (c.spin) { ctx.translate(0, -45); ctx.rotate(c.spin); ctx.translate(0, 45); }
  ctx.scale((c.facing || 1) * s, s);

  const neon = freezeTimer > 0 && !c.isSquad ? '#80d8ff' : (c.neonColor || '#00e5ff');
  const accent = c.accentColor || '#ffd740';
  const isFlashing = c.hitFlash > 0;
  const inAir = zHeight > 2;

  const moving = !c.downed && !(c.knockdownTimer > 0) && (Math.abs(c.vx || 0) > 0.15 || Math.abs(c.vy || 0) > 0.15);
  const walkCycle = moving && !inAir && !c.crouching ? Math.sin(time * 0.015) : 0;
  const idleBob = inAir || c.downed || c.crouching ? 0 : (moving ? Math.abs(Math.cos(time * 0.015)) * -4 : Math.sin(time * 0.006) * 2.5);
  const bodyLean = c.stunned > 0 ? 0.42 : (c.crouching ? 0.28 : (c.attackTimer > 0 ? 0.25 : ((c.dashTimer || 0) > 0 ? 0.35 : (moving ? 0.12 : 0))));

  const armorGrad = ctx.createLinearGradient(-15, -80, 15, -20);
  if (isFlashing) { armorGrad.addColorStop(0, '#ffffff'); armorGrad.addColorStop(1, '#ffffff'); }
  else if (c.torsoId === 'creeper') { armorGrad.addColorStop(0, '#00e676'); armorGrad.addColorStop(1, '#0b3d1e'); }
  else if (c.torsoId === 'puff') { armorGrad.addColorStop(0, '#ff80ab'); armorGrad.addColorStop(1, '#4a1259'); }
  else if (c.torsoId === 'colossus') { armorGrad.addColorStop(0, '#ffd740'); armorGrad.addColorStop(0.5, '#2962ff'); armorGrad.addColorStop(1, '#0b0817'); }
  else { armorGrad.addColorStop(0, '#3a2e5c'); armorGrad.addColorStop(0.5, '#19132e'); armorGrad.addColorStop(1, '#0b0817'); }

  const backElbow = c.carrying ? -1.4 : (inAir ? -0.9 : -0.35 - Math.max(0, walkCycle) * 0.4);
  drawLimb(-6, -64 + idleBob, c.carrying ? -2.7 : -walkCycle * 0.55, backElbow, -0.15, 13, 12, 8.5, armorGrad, neon, false, null, time);

  const isKicking = (c.kickTimer || 0) > 0;
  const isSweep = (c.sweepTimer || 0) > 0;
  const isBike = (c.bikeKickTimer || 0) > 0;
  const bikeSpin = time * 0.045;
  const airExtend = isKicking && inAir && zHeight > 22;
  const rev = c.legId === 'mechWalkers' ? -1 : 1; // Reverse-jointed ostrich/ED-209 knees!

  const leg1Hip = isBike ? Math.sin(bikeSpin) * 1.15 : (airExtend ? -1.25 : (c.crouching ? -1.15 * rev : (inAir ? -0.55 * rev : -walkCycle * 0.5 + (rev < 0 ? 0.35 : 0))));
  const leg1Knee = isBike ? Math.max(0.2, Math.cos(bikeSpin) * 1.3) : (airExtend ? 0 : (c.crouching ? 2.15 * rev : (inAir ? 0.95 * rev : (rev < 0 ? -0.75 - Math.max(0, -walkCycle * 0.5) : Math.max(0, walkCycle * 0.65)))));

  const leg2Hip = isBike ? Math.sin(bikeSpin + Math.PI) * 1.15 : (isSweep ? -1.35 : (airExtend ? -1.45 : (isKicking ? (-Math.PI / 2 - bodyLean) : (c.crouching ? -0.95 * rev : (inAir ? 0.25 * rev : walkCycle * 0.5 + (rev < 0 ? 0.35 : 0))))));
  const leg2Knee = isBike ? Math.max(0.2, Math.cos(bikeSpin + Math.PI) * 1.3) : ((isSweep || isKicking) ? 0 : (c.crouching ? 1.85 * rev : (inAir ? 0.75 * rev : (rev < 0 ? -0.75 - Math.max(0, walkCycle * 0.5) : Math.max(0, -walkCycle * 0.65)))));

  const brokenLegs = (c.legsBroken || 0) > 0 && !c.downed;
  const bl1Hip = brokenLegs ? 0.55 + Math.sin(time * 0.01) * 0.08 : leg1Hip;
  const bl1Knee = brokenLegs ? -1.35 : leg1Knee;
  const bl2Hip = brokenLegs ? -0.25 : leg2Hip;
  const bl2Knee = brokenLegs ? 1.9 : leg2Knee;
  const legAccent = brokenLegs ? (Math.floor(time / 90) % 2 ? '#ff1744' : '#ffd740') : c.legId === 'heavyTreads' ? '#ffd740' : (c.legId === 'slime' ? '#00e676' : neon);
  drawLimb(-4, -34, bl1Hip, bl1Knee, (airExtend || isBike || brokenLegs) ? 0 : -leg1Knee * 0.4, 16, 16, 10.5, armorGrad, legAccent, true, null, time, c.legId);
  drawLimb(5, -34, bl2Hip, bl2Knee, (isSweep || isKicking || isBike || brokenLegs) ? 0 : -leg2Knee * 0.4, 16, 16, 10.5, armorGrad, legAccent, true, null, time, c.legId);
  ctx.save();
  ctx.translate(0, -34 + idleBob);
  ctx.rotate(bodyLean);

  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = isFlashing ? '#ffffff' : neon;
  ctx.lineWidth = 2;

  if (c.torsoId === 'puff') {
    ctx.beginPath(); ctx.arc(0, -18, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (c.torsoId === 'creeper') {
    ctx.fillRect(-18, -36, 36, 36); ctx.strokeRect(-18, -36, 36, 36);
  } else if (c.torsoId === 'colossus') {
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-27, -38); ctx.lineTo(27, -38); ctx.lineTo(22, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(-22, -33, 9, 0, Math.PI * 2); ctx.arc(22, -33, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-20, -36); ctx.lineTo(20, -36); ctx.lineTo(14, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = isFlashing ? '#ffffff' : accent;
  ctx.fillRect(-4, -27, 11, 8);

  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = isFlashing ? '#ffffff' : neon;
  ctx.fillRect(-11, -56, 22, 18); ctx.strokeRect(-11, -56, 22, 18);

  if (c.headId === 'bluey') {
    ctx.fillStyle = neon;
    ctx.beginPath(); ctx.moveTo(-9, -56); ctx.lineTo(-5, -69); ctx.lineTo(0, -56); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2, -56); ctx.lineTo(7, -69); ctx.lineTo(11, -56); ctx.fill();
  } else if (c.headId === 'kirby') {
    ctx.fillStyle = '#ff4081'; ctx.beginPath(); ctx.arc(0, -56, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(0, -68, 4, 0, Math.PI * 2); ctx.fill();
  } else if (c.headId === 'voxel') {
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2.5; ctx.strokeRect(-13, -59, 26, 10);
  }

  ctx.fillStyle = isFlashing ? '#ffffff' : (c.stunned > 0 ? '#ffd740' : neon);
  ctx.fillRect(1, -50, 11, 5);

  if (c.armId !== 'ripped') {
    const isAtk = c.attackTimer > 0;
    let shoulder = walkCycle * 0.5 + 0.15;
    let elbow = -0.45;
    let wrist = Math.sin(time * 0.008) * 0.18;

    if (c.carrying) {
      shoulder = -2.85; elbow = -0.35; wrist = 0;
    } else if (isAtk) {
      shoulder = -Math.PI / 2 - bodyLean; elbow = 0; wrist = 0;
    }

    drawLimb(4, -30, shoulder, elbow, wrist, 14, 13, 9.5, armorGrad, accent, false, c.armId, time);
  } else if (Math.floor(time / 120) % 2 === 0) {
    ctx.fillStyle = '#ffd740';
    ctx.fillRect(2, -33, 6, 6);
  }

  ctx.restore();
  ctx.restore();

  if (c.warpTimer > 0) {
    ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(screenX, c.y - zHeight - 42, 34 * s, 0, Math.PI * 2); ctx.stroke();
  }

  if (!isPreview && (c.hp > 0 || c.downed)) {
    ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    if (c.downed) {
      ctx.fillStyle = '#ffd740';
      ctx.fillText(`REBOOTING (${Math.ceil(c.reviveTimer / 60)}s) - PRESS GRAB!`, screenX, c.y - 36);
    } else if (c.isSquad) {
      ctx.fillStyle = neon;
      ctx.fillText(`${c.label}${c.isCpu ? ' [CPU]' : ''}`, screenX, c.y - zHeight - 98 + crouchDrop);
      if ((c.legsBroken || 0) > 0) {
        ctx.fillStyle = '#ff1744';
        ctx.fillText(`LEGS BROKEN ${Math.ceil(c.legsBroken / 60)}s`, screenX, c.y - zHeight - 110 + crouchDrop);
      }
    } else if (!c.isBoss) {
      const bw = 42;
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(screenX - bw / 2, c.y - zHeight - 98, bw, 5);
      ctx.fillStyle = c.stunned > 0 ? '#ffd740' : '#ff4081';
      ctx.fillRect(screenX - bw / 2, c.y - zHeight - 98, bw * Math.max(0, c.hp / c.maxHp), 5);
      if (c.counterPhase === 'warn' && Math.floor(time / 70) % 2 === 0) {
        ctx.font = 'bold 26px monospace'; ctx.fillStyle = '#ff1744';
        ctx.fillText('!', screenX + 30, c.y - zHeight - 105);
      }
    }
  }
}
function createFighter(cfg) {
  const cat = window.Game.Catalog;
  const torso = cat.torsos.find(t => t.id === cfg.torsoId) || cat.torsos.at(0);
  const baseHp = cfg.isBoss ? (340 + wave * 90) : (cfg.isSquad ? 160 : 75 + wave * 15);
  const maxHp = baseHp + torso.hpBonus;

  return {
    isSquad: !!cfg.isSquad, isCpu: !!cfg.isCpu, isBoss: !!cfg.isBoss, isDummy: !!cfg.isDummy,
    bossName: cfg.bossName || '', slot: cfg.slot ?? -1, label: cfg.label || 'BOT', points: 0,
    x: cfg.x ?? 200, y: cfg.y ?? 340, z: 0, vx: 0, vy: 0, vz: 0,
    facing: cfg.isSquad ? 1 : -1, hp: maxHp, maxHp,
    headId: cfg.headId || 'visor', armId: cfg.armId || 'saw',
    torsoId: cfg.torsoId || 'synth', legId: cfg.legId || 'cyber',
    neonColor: cfg.neonColor || '#00e5ff', accentColor: cfg.accentColor || '#ffd740',
    attackTimer: 0, kickTimer: 0, sweepTimer: 0, bikeKickTimer: 0, comboStep: 0, comboResetTimer: 0,
    attackCooldown: 0, hitFlash: 0, stunned: 0, knockdownTimer: 0, magnetLock: 0, pitSafeTimer: 0,
    crouching: false, moonwalk: false, warpTimer: 0, dashTimer: 0, dashCooldown: 0,
    downed: false, reviveTimer: 0, carrying: null, thrownVx: 0, thrownOwner: null,
    mountedOn: null, rider: null, poundCooldown: 0, legsBroken: 0, spin: 0,
    counterTimer: 0, counterPhase: null, counterT: 0
  };
}

window.Game.deploySquad = function (isPractice = false) {
  wave = 1; teamScore = 0; overdriveCharge = 0; freezeTimer = 0; scoreSavedThisRun = false;
  cameraX = 0; zoneIndex = 0; zoneLockX = 960; missileTimer = 420;
  squad = new Array(); enemies = new Array(); projectiles = new Array();
  powerups = new Array(); barrels = new Array(); droppedArms = new Array(); incomingMissiles = new Array();
  window.Game.mode = isPractice ? 'practice' : 'arena';

  const cat = window.Game.Catalog;
  window.Game.SquadSlots.forEach((s, i) => {
    const modeName = cat.modes[s.modeIdx];
    if (modeName === 'OFF') return;
    const col = cat.colors[s.colorIdx];
    squad.push(createFighter({
      isSquad: true, isCpu: modeName === 'CPU', slot: i, label: s.label,
      x: 130 + (i % 2) * 75, y: 275 + i * 52,
      headId: cat.heads[s.headIdx].id, armId: cat.arms[s.armIdx].id,
      torsoId: cat.torsos[s.torsoIdx].id, legId: cat.legs[s.legIdx].id,
      neonColor: col.hex, accentColor: col.accent
    }));
  });

  if (squad.length === 0) squad.push(createFighter({ isSquad: true, slot: 0, label: 'P1', x: 180, y: 340 }));
  if (window.Game.Sound) window.Game.Sound.startMusic();
  setupLevel(wave);
};
function setupLevel(waveNum) {
  enemies = new Array(); barrels = new Array(); pitGaps = new Array();
  floorTraps = new Array(); droppedArms = new Array(); incomingMissiles = new Array();
  cameraX = 0; zoneIndex = 0;

  if (window.Game.mode === 'practice') {
    levelWidth = 1400; zoneLockX = 1400;
    pitGaps.push({ x: 640, w: 95 });
    floorTraps.push({ kind: 'magnet', x: 860, y: 315 }, { kind: 'grinder', x: 860, y: 435 });
    barrels.push({ x: 460, y: 310 }, { x: 1050, y: 420 });
    enemies.push(
      createFighter({ isSquad: false, isDummy: true, x: 520, y: 365, headId: 'voxel', armId: 'diamondSword', torsoId: 'colossus', neonColor: '#00e676' }),
      createFighter({ isSquad: false, isDummy: true, x: 1120, y: 350, headId: 'kirby', armId: 'starRod', torsoId: 'puff', neonColor: '#ff4081' })
    );
    addPopup(canvas.width / 2, 185, 'TRAINING DOJO — TEST MOVES, THROWS & TRAPS!', '#00e676');
    if (window.Game.Props) window.Game.Props.setup(2, true);
    if (window.Game.Sound) window.Game.Sound.startMusic(2);
    return;
  }

  levelWidth = 2880;
  zoneLockX = 960;
  pitGaps.push({ x: 1120, w: 96 }, { x: 2040, w: 106 });
  floorTraps.push(
    { kind: 'magnet', x: 680, y: 315 }, { kind: 'grinder', x: 1460, y: 410 },
    { kind: 'magnet', x: 1780, y: 320 }, { kind: 'grinder', x: 2350, y: 375 }
  );
  barrels.push({ x: 420, y: 310 }, { x: 1380, y: 320 }, { x: 2280, y: 435 });

  const stageNames = new Array('NEON CITY', 'SCRAPYARD FOUNDRY', 'ORBITAL STATION');
  addPopup(canvas.width / 2, 185, `LEVEL ${waveNum} // ${stageNames[(waveNum - 1) % 3]}`, '#00e5ff');
  if (window.Game.Props) window.Game.Props.setup((waveNum - 1) % 3, false);
  if (window.Game.Sound) window.Game.Sound.startMusic((waveNum - 1) % 3);
  spawnZoneEnemies(0);
}

function spawnZoneEnemies(zIdx) {
  const isBossZone = (zIdx === 2) && (wave % 3 === 0);
  const spawnBaseX = zIdx * 960 + 780;

  if (isBossZone) {
    const bosses = new Array(
      { bossName: 'MEGA CREEPER-BOT', headId: 'voxel', armId: 'saw', torsoId: 'creeper', neonColor: '#00e676' },
      { bossName: 'COLOSSUS OVERLORD', headId: 'visor', armId: 'diamondSword', torsoId: 'colossus', neonColor: '#ffd740' },
      { bossName: 'CHATTERMAX PRIME', headId: 'bluey', armId: 'laserBlaster', torsoId: 'puff', neonColor: '#00e5ff' }
    );
    const bCfg = bosses[(Math.floor(wave / 3) - 1) % bosses.length];
    enemies.push(createFighter({ isSquad: false, isBoss: true, x: spawnBaseX, y: 365, ...bCfg, accentColor: '#ffd740' }));
    window.Game.Sound.bossAlarm();
    addPopup(canvas.width / 2, 185, `BOSS ALERT: ${bCfg.bossName}!`, '#ff4081');
    return;
  }

  const count = Math.min(2 + Math.floor(wave * 0.6) + Math.floor(squad.length * 0.4), 5);
  const armPool = new Array('saw', 'laserBlaster', 'starRod', 'diamondSword', 'balloonGun');
  const headPool = new Array('visor', 'voxel', 'kirby', 'bluey');
  const neonPool = new Array('#ff4081', '#b388ff', '#ff9100', '#00e676');

  for (let i = 0; i < count; i++) {
    enemies.push(createFighter({
      isSquad: false, x: spawnBaseX + (i % 2) * 75, y: 268 + ((i * 52) % 205),
      headId: headPool[i % headPool.length], armId: armPool[i % armPool.length],
      torsoId: i % 3 === 0 ? 'colossus' : 'synth', neonColor: neonPool[i % neonPool.length], accentColor: '#ffd740'
    }));
  }
}
function maybeSpawnPowerup(x, y) {
  if (Math.random() > 0.46 || powerups.length >= 3) return;
  const types = new Array(
    { id: 'warpStar', label: 'WARP STAR!', color: '#ffd740' },
    { id: 'goldenApple', label: 'GOLDEN APPLE +50HP', color: '#00e676' },
    { id: 'maximTomato', label: 'MAXIM TOMATO (FULL TEAM HEAL!)', color: '#ff4081' },
    { id: 'xylophoneFreeze', label: 'MAGIC XYLOPHONE FREEZE!', color: '#80d8ff' },
    { id: 'tntBlock', label: 'VOXEL TNT!', color: '#ff5252' }
  );
  const pick = types[Math.floor(Math.random() * types.length)];
  powerups.push({ x, y, ...pick, bob: 0 });
}

function triggerAttack(attacker, forceKick = false) {
  if (!attacker || attacker.downed || attacker.carrying || attacker.attackCooldown > 0 || attacker.stunned > 0 || (attacker.knockdownTimer || 0) > 0) return;

  const armInfo = window.Game.Catalog.arms.find(a => a.id === attacker.armId) || { dmg: 14, range: 78, type: 'melee' };
  const isRanged = !forceKick && (armInfo.type === 'laser' || armInfo.type === 'star' || armInfo.type === 'balloon');
  const inAir = (attacker.z || 0) > 6;
  const isDashing = (attacker.dashTimer || 0) > 0;
  const isCrouching = !!attacker.crouching && !inAir;

  if ((attacker.comboResetTimer || 0) <= 0) attacker.comboStep = 0;
  const step = attacker.comboStep % 4;
  attacker.comboStep++;
  attacker.comboResetTimer = 42;

  const doSweep = isCrouching;
  const doBikeKick = !doSweep && forceKick && !inAir && !!attacker.moonwalk;
  const doKick = !doSweep && !doBikeKick && (forceKick || (!isRanged && !isDashing && (inAir || step === 2)));

  if (doSweep) { attacker.sweepTimer = 14; window.Game.Sound.sweep(); }
  else if (doBikeKick) { attacker.bikeKickTimer = 18; window.Game.Sound.sweep(); addPopup(attacker.x, attacker.y - 95, 'BICYCLE KICK!', '#ff4081'); }
  else if (doKick) {
    attacker.kickTimer = 14;
    if (inAir) attacker.vx += attacker.facing * 3.5;
    window.Game.Sound.melee();
  } else { attacker.attackTimer = 11; }

  attacker.attackCooldown = attacker.warpTimer > 0 ? 9 : (step === 3 ? 24 : 16);

  if (isRanged && !doSweep) {
    const isLaser = armInfo.type === 'laser';
    if (isLaser) window.Game.Sound.laser();
    else if (armInfo.type === 'star') window.Game.Sound.star();
    else window.Game.Sound.balloon();

    const shootY = attacker.y - (attacker.z || 0) - (isCrouching ? 44 : 62);
    projectiles.push({
      fromSquad: attacker.isSquad, owner: attacker, kind: armInfo.type, isHigh: !isCrouching,
      x: attacker.x + attacker.facing * 42, y: shootY,
      vx: attacker.facing * (isLaser ? 14.5 : (armInfo.type === 'star' ? 8.5 : 6.2)),
      dmg: armInfo.dmg, color: isLaser ? '#00e5ff' : (armInfo.type === 'star' ? '#ffd740' : '#ff4081'),
      life: isLaser ? 45 : 70
    });
    return;
  }

  if (!doSweep && !doKick && !doBikeKick) window.Game.Sound.melee();
  const reach = doSweep ? 98 : (doBikeKick ? 92 : (isDashing ? 105 : (doKick ? 92 : armInfo.range)));

  for (let i = barrels.length - 1; i >= 0; i--) {
    const b = barrels[i];
    const dx = b.x - attacker.x;
    if (((attacker.facing === 1 && dx >= -10 && dx <= reach) || (attacker.facing === -1 && dx <= 10 && dx >= -reach)) && Math.abs(b.y - attacker.y) <= 38) {
      detonateBarrel(i, attacker);
    }
  }
  if (window.Game.Props) window.Game.Props.hitArc(attacker, reach, attacker.armId === 'ripped' ? 9 : armInfo.dmg);

  for (let i = incomingMissiles.length - 1; i >= 0; i--) {
    const m = incomingMissiles[i];
    if (m.warn <= 0 && Math.abs(m.x - attacker.x) <= reach + 25 && Math.abs(m.y - attacker.y) <= 38) {
      window.Game.Sound.boom();
      addSparks(m.x, m.y - 35, '#ffd740', 22);
      addPopup(m.x, m.y - 65, 'MISSILE DEFLECTED! +150', '#00e676');
      teamScore += 150;
      if (attacker.isSquad) attacker.points = (attacker.points || 0) + 150;
      incomingMissiles.splice(i, 1);
    }
  }
  const targets = attacker.isSquad ? enemies : squad;
  targets.forEach(t => {
    if (!t || t.downed || t.hp <= 0 || Math.abs((t.z || 0) - (attacker.z || 0)) > 42) return;
    const dx = t.x - attacker.x;
    const dy = Math.abs(t.y - attacker.y);
    const hitFront = doBikeKick
      ? (Math.abs(dx) <= reach)
      : ((attacker.facing === 1 && dx >= -12 && dx <= reach) || (attacker.facing === -1 && dx <= 12 && dx >= -reach));

    if (hitFront && dy <= 38) {
      let dmg = attacker.armId === 'ripped' ? 9 : armInfo.dmg;
      if (doSweep) {
        dmg = Math.round(dmg * 1.15);
        if (!t.isBoss) { t.knockdownTimer = 55; addPopup(t.x, t.y - 85, 'SWEEP TRIP!', '#00e5ff'); }
      } else if (doBikeKick) {
        dmg = Math.round(dmg * 1.45);
        addPopup(t.x, t.y - 95, 'BICYCLE CRUSH!', '#ff4081');
      } else if (isDashing) {
        dmg = Math.round(dmg * 1.4); addPopup(t.x, t.y - 95, 'DASH BLITZ!', '#00e5ff');
      } else if (step === 2) {
        dmg = Math.round(dmg * 1.25);
      } else if (step === 3) {
        dmg = Math.round(dmg * 1.65); t.vz = 9.5; addPopup(t.x, t.y - 98, 'COMBO FINISHER!', '#ff4081');
      }
      const knockDir = doBikeKick ? Math.sign(dx || -attacker.facing) : attacker.facing;
      damageFighter(t, dmg, knockDir * (step === 3 || isDashing || doBikeKick ? 28 : 13), attacker.neonColor, attacker);
    }
  });
}

function detonateBarrel(idx, attacker) {
  const b = barrels[idx];
  barrels.splice(idx, 1);
  shakeTimer = 14;
  window.Game.Sound.boom();
  addSparks(b.x, b.y - 22, '#ff5252', 32);
  addPopup(b.x, b.y - 55, 'TNT BOOM!', '#ff5252');
  enemies.forEach(e => {
    if (e.hp > 0 && Math.hypot(e.x - b.x, e.y - b.y) < 145) {
      damageFighter(e, 48, Math.sign(e.x - b.x || 1) * 32, '#ff5252', attacker);
    }
  });
}

function damageFighter(target, dmg, knockX, sparkColor, attacker = null) {
  if (target.downed) return;
  target.hp -= dmg;
  target.hitFlash = 6;
  target.x = Math.max(cameraX + 35, Math.min(zoneLockX - 35, target.x + knockX));
  shakeTimer = 4;
  window.Game.Sound.hit();

  addSparks(target.x, target.y - (target.z || 0) - 46, sparkColor, 14);
  addPopup(target.x, target.y - (target.z || 0) - 80, `-${dmg}`, '#ffd740');

  if (attacker && attacker.isSquad) overdriveCharge = Math.min(100, overdriveCharge + 7);

  if (target.isSquad && target.mountedOn && target.mountedOn.counterPhase !== 'flip') dismount(target, 6, false);

  if (target.hp > 0 && target.hp <= target.maxHp * 0.45 && target.armId !== 'ripped' && !target.isSquad && !target.isBoss && !target.rider) {
    target.stunned = 105;
    addPopup(target.x, target.y - 106, 'STUNNED! GRAB -> B TO SLAM!', '#00e5ff');
  }

  if (target.hp <= 0) {
    if (target.isDummy) {
      target.hp = target.maxHp;
      addPopup(target.x, target.y - 95, 'DOJO BOT RESET!', '#00e676');
      return;
    }
    target.hp = 0;
    if (target.rider) dismount(target.rider, 9, false);
    if (target.mountedOn) dismount(target, 0, false);
    if (target.isSquad) {
      target.downed = true; target.reviveTimer = 600; target.carrying = null;
      addPopup(target.x, target.y - 60, 'DOWN! TEAMMATE PRESS B TO REVIVE!', '#ff4081');
    } else {
      const pts = (target.isBoss ? 1000 : 100) * wave;
      teamScore += pts;
      if (attacker && attacker.isSquad) attacker.points = (attacker.points || 0) + pts;
      maybeSpawnPowerup(target.x, target.y);
    }
  }
}
// ===== SHOULDER MOUNT / HEAD POUND / PILEDRIVER COUNTER =====
const MOUNT_HEIGHT = 36;   // rider z while sitting on shoulders
const POUND_DMG = 6;       // damage per head pound
const POUND_DRAIN = 5;     // HP stolen per pound
const LEGS_BROKEN_TIME = 420; // 7 seconds

function mountEnemy(p, victim) {
  p.mountedOn = victim;
  victim.rider = p;
  victim.counterPhase = 'ride';
  victim.counterTimer = 110 + Math.floor(Math.random() * 80); // how long until they fight back
  victim.stunned = 0;
  p.vz = 0; p.z = MOUNT_HEIGHT; p.carrying = null;
  p.poundCooldown = 10;
  window.Game.Sound.rip();
  addSparks(victim.x, victim.y - 80, '#00e676', 20);
  addPopup(p.x, p.y - 125, 'ON THEIR SHOULDERS! [X]=POUND  [Y]=HOP OFF', '#00e676');
  damageFighter(victim, 12, 0, '#00e676', p);
}

function dismount(p, hopVz = 9, bounceOff = true) {
  const v = p.mountedOn;
  if (v) { v.rider = null; v.counterPhase = null; v.spin = 0; v.counterT = 0; }
  p.mountedOn = null;
  p.spin = 0;
  p.vz = hopVz;
  if (p.z <= 0 && hopVz <= 0) p.z = 0;
  if (bounceOff) p.x += p.facing * 10;
}

function poundHead(p) {
  const v = p.mountedOn;
  if (!v || p.poundCooldown > 0 || v.counterPhase === 'flip') return;
  p.poundCooldown = 15;
  p.attackTimer = 8;
  p.hp = Math.min(p.maxHp, p.hp + POUND_DRAIN);
  if (p.isSquad) overdriveCharge = Math.min(100, overdriveCharge + 3);
  v.counterTimer -= 10; // every pound makes them angrier
  window.Game.Sound.melee();
  addSparks(v.x, v.y - 88, '#00e676', 10);
  addPopup(p.x + (Math.random() - 0.5) * 30, p.y - 120, `+${POUND_DRAIN} DRAINED`, '#00e676');
  damageFighter(v, POUND_DMG, 0, '#00e676', p);
}

// Called every frame for an enemy that has a rider. Returns true if the enemy's normal AI should be skipped.
function updateRiddenEnemy(e) {
  const p = e.rider;
  if (!p || p.mountedOn !== e || p.hp <= 0 || p.downed) { if (p) dismount(p, 0, false); e.rider = null; e.counterPhase = null; e.spin = 0; return false; }

  if (e.counterPhase === 'ride') {
    // thrash around trying to shake them off
    e.x = Math.max(cameraX + 35, Math.min(zoneLockX - 35, e.x + (Math.random() - 0.5) * 3));
    e.vx = 0.3; // keeps the walk animation going
    e.counterTimer--;
    if (e.counterTimer <= 0) {
      e.counterPhase = 'warn';
      e.counterT = 34; // reaction window to hop off
      window.Game.Sound.dash();
      addPopup(e.x, e.y - 135, 'GRABBING YOUR LEGS! JUMP OFF!', '#ff1744');
    }
  } else if (e.counterPhase === 'warn') {
    e.hitFlash = e.counterT % 8 < 4 ? 2 : 0;
    e.counterT--;
    if (e.counterT <= 0) {
      e.counterPhase = 'flip';
      e.counterT = 0;
      e.vz = 13; e.z = Math.max(e.z, 1);
      e.flipFacing = e.facing;
      window.Game.Sound.throwWhoosh();
      addPopup(e.x, e.y - 140, 'SOMERSAULT PILEDRIVER!!', '#ff1744');
    }
  } else if (e.counterPhase === 'flip') {
    e.counterT++;
    e.z += e.vz; e.vz -= 0.65;
    const theta = Math.PI * Math.min(1, e.counterT / 28);
    e.spin = theta * e.flipFacing;
    if (theta >= Math.PI && e.vz < 0 && e.z <= 60) {
      // IMPACT: rider driven head-first into the floor
      p.mountedOn = null; e.rider = null; e.counterPhase = null; e.spin = 0; p.spin = 0;
      p.x = e.x; p.y = e.y; p.z = 0; p.vz = 0;
      p.knockdownTimer = 80;
      p.legsBroken = LEGS_BROKEN_TIME;
      p.dashTimer = 0;
      shakeTimer = 20;
      window.Game.Sound.slam();
      addSparks(p.x, p.y - 10, '#ff1744', 34);
      addPopup(p.x, p.y - 90, 'LEGS BROKEN!', '#ff1744');
      damageFighter(p, 35, 0, '#ff1744', e);
      e.attackCooldown = 45;
      return true;
    }
  }

  // keep the rider glued to the shoulders (rotates with the somersault)
  const th = e.spin || 0;
  p.facing = e.flipFacing && e.counterPhase === 'flip' ? e.flipFacing : e.facing;
  p.x = e.x + Math.sin(th) * 60;
  p.y = e.y;
  p.z = e.counterPhase === 'flip' ? Math.max(0, e.z + Math.cos(th) * 60) : (e.z || 0) + MOUNT_HEIGHT;
  p.spin = th;
  return true;
}

function triggerSquadOverdrive(user) {
  if (overdriveCharge < 100) return;
  overdriveCharge = 0;
  shakeTimer = 18;
  window.Game.Sound.overdrive();
  addPopup(cameraX + canvas.width / 2, 160, 'SQUAD OVERDRIVE // MEGA BEAM!', '#ffd740');
  enemies.forEach(e => {
    if (e.hp > 0) {
      addSparks(e.x, e.y - 45, '#00e5ff', 28);
      damageFighter(e, 75, 36, '#ffd740', user);
    }
  });
}

function throwCarriedEnemy(attacker) {
  const v = attacker.carrying;
  if (!v) return;
  attacker.carrying = null;
  v.z = 42;
  v.vz = 4;
  v.thrownVx = attacker.facing * 13.5;
  v.thrownOwner = attacker;
  v.knockdownTimer = 65;
  window.Game.Sound.throwWhoosh();
  addPopup(attacker.x, attacker.y - 108, 'OVERHEAD THROW!', '#ffd740');
}

function triggerGrabAction(attacker) {
  if (!attacker || attacker.downed || attacker.stunned > 0 || (attacker.z || 0) > 10) return;

  if (attacker.carrying) {
    const v = attacker.carrying;
    attacker.carrying = null;
    v.x = attacker.x + attacker.facing * 48;
    v.y = attacker.y;
    v.z = 0;
    v.knockdownTimer = 70;
    shakeTimer = 12;
    window.Game.Sound.slam();
    addSparks(v.x, v.y - 12, '#ff4081', 26);

    if (v.hp > 0 && v.armId !== 'ripped' && !v.isBoss) {
      const poppedArm = v.armId;
      v.armId = 'ripped';
      droppedArms.push({ armId: poppedArm, x: v.x + attacker.facing * 24, y: v.y + 8, bob: 0 });
      addPopup(v.x, v.y - 75, `SLAM! ${poppedArm.toUpperCase()} POPPED LOOSE!`, '#00e5ff');
    } else {
      addPopup(v.x, v.y - 75, 'SEISMIC BODY SLAM!', '#ff4081');
    }
    damageFighter(v, 38, attacker.facing * 22, '#ff4081', attacker);
    return;
  }

  if (attacker.isSquad) {
    for (const mate of squad) {
      if (mate !== attacker && mate.downed && Math.hypot(mate.x - attacker.x, mate.y - attacker.y) <= 75) {
        mate.downed = false; mate.hp = Math.round(mate.maxHp * 0.5); mate.legsBroken = 0;
        window.Game.Sound.powerup();
        addSparks(mate.x, mate.y - 30, '#00e676', 24);
        addPopup(mate.x, mate.y - 85, 'TEAMMATE REVIVED!', '#00e676');
        return;
      }
    }
  }

  const targets = attacker.isSquad ? enemies : squad;
  for (const t of targets) {
    if (!t || t.downed || t.hp <= 0 || t.isBoss || (t.z || 0) > 15 || t.rider) continue;
    if (Math.abs(t.x - attacker.x) <= 72 && Math.abs(t.y - attacker.y) <= 34) {
      attacker.carrying = t;
      addPopup(attacker.x, attacker.y - 108, 'CARRYING! [Y]=THROW  [B]=SLAM!', '#ffd740');
      return;
    }
  }
}
function applyFloorHazards(f) {
  if ((f.pitSafeTimer || 0) > 0) { f.pitSafeTimer--; return; }
  if (f.downed || f.hp <= 0 || (f.z || 0) > 4) return;

  for (const gap of pitGaps) {
    const depthRatio = (f.y - 220) / 300;
    const leftEdge = gap.x + 22 - depthRatio * 68;
    const rightEdge = gap.x + gap.w - 18 + depthRatio * 56;

    if (f.isCpu && f.z === 0 && f.x >= leftEdge - 55 && f.x <= leftEdge - 8 && f.vx > 0) {
      f.vz = 13;
      return;
    }
    if (f.x > leftEdge + 16 && f.x < rightEdge - 16) {
      window.Game.Sound.boom();
      addSparks(f.x, f.y, '#ff4081', 18);
      addPopup(f.x, f.y - 60, 'PIT FALL! -25HP', '#ff4081');
      f.x = Math.max(cameraX + 45, leftEdge - 60);
      f.vx = 0; f.vy = 0; f.z = 0; f.vz = 0;
      f.pitSafeTimer = 60;
      if (f.isSquad && window.Game.mode !== 'practice') damageFighter(f, 25, 0, '#ff4081');
      return;
    }
  }

  if (f.legId === 'heavyTreads') return;

  for (const tr of floorTraps) {
    const dist = Math.hypot(f.x - tr.x, f.y - tr.y);
    if (tr.kind === 'magnet' && dist < 56) {
      f.x += (tr.x - f.x) * 0.08;
      f.y += (tr.y - f.y) * 0.08;
      if (dist < 22 && f.magnetLock <= 0) {
        f.magnetLock = 65;
        window.Game.Sound.trapZap();
        addPopup(f.x, f.y - 88, 'MAGNETIZED! MASH JUMP!', '#00e5ff');
      }
    } else if (tr.kind === 'grinder' && dist < 28 && f.hitFlash <= 0) {
      window.Game.Sound.trapZap();
      if (f.isSquad && window.Game.mode !== 'practice') damageFighter(f, 8, 0, '#ff5252');
      else if (!f.isSquad) damageFighter(f, 8, 0, '#ff5252');
    }
  }
}

function updateSquad() {
  const cat = window.Game.Catalog;
  squad.forEach(p => {
    if (p.downed) {
      p.reviveTimer--;
      if (p.reviveTimer <= 0) { p.downed = false; p.hp = 0; }
      return;
    }

    if (p.hp <= 0) return;

    if (p.attackTimer > 0) p.attackTimer--;
    if (p.kickTimer > 0) p.kickTimer--;
    if (p.sweepTimer > 0) p.sweepTimer--;
    if (p.bikeKickTimer > 0) p.bikeKickTimer--;
    if (p.comboResetTimer > 0) p.comboResetTimer--;
    if (p.attackCooldown > 0) p.attackCooldown--;
    if (p.hitFlash > 0) p.hitFlash--;
    if (p.dashTimer > 0) p.dashTimer--;
    if (p.dashCooldown > 0) p.dashCooldown--;
    if (p.warpTimer > 0) p.warpTimer--;
    if (p.knockdownTimer > 0) p.knockdownTimer--;
    if (p.poundCooldown > 0) p.poundCooldown--;
    if (p.legsBroken > 0) {
      p.legsBroken--;
      if (p.legsBroken % 25 === 0) addSparks(p.x, p.y - 15, '#ffd740', 4);
      if (p.legsBroken === 0) addPopup(p.x, p.y - 100, 'LEGS REPAIRED!', '#00e676');
    }

    const inp = p.isCpu ? {} : window.Game.readSlotInput(p.slot);

    if (p.mountedOn) {
      const v = p.mountedOn;
      if (v.hp <= 0 || !enemies.includes(v)) { dismount(p, 8); return; }
      if (v.counterPhase === 'flip') return; // along for the ride...
      if (inp.jump) {
        const dodged = v.counterPhase === 'warn';
        dismount(p, 10.5);
        window.Game.Sound.jump();
        if (dodged) {
          v.knockdownTimer = 45;
          addPopup(p.x, p.y - 125, 'ESCAPED! THEY FELL OVER!', '#00e5ff');
        }
        return;
      }
      if (inp.attack || inp.kick) poundHead(p);
      return;
    }

    if (p.z > 0 || p.vz !== 0) {
      const isLongJumpKick = (p.kickTimer || 0) > 0;
      const grav = (p.legId === 'hover' && inp.jumpHeld && p.vz < 0) ? 0.16 : (isLongJumpKick && p.vz < 0 ? 0.34 : 0.65);
      p.z += p.vz; p.vz -= grav;

      if (p.isSquad && p.vz < 0 && p.z >= 45 && p.z <= 78) {
        const victim = enemies.find(e => !e.downed && e.hp > 0 && !e.isBoss && !e.rider && Math.abs(e.x - p.x) < 34 && Math.abs(e.y - p.y) < 28);
        if (victim && !victim.rider && !victim.knockdownTimer && (p.legsBroken || 0) <= 0) {
          mountEnemy(p, victim);
          return;
        }
      }

      if (p.z <= 0) {
        if (p.legId === 'slime' && p.vz < -9) {
          addSparks(p.x, p.y, '#00e676', 18);
          enemies.forEach(e => { if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 75) damageFighter(e, 18, 16, '#00e676', p); });
        }
        p.z = 0; p.vz = 0;
      }
    }
    if (p.stunned > 0 || p.knockdownTimer > 0) { if (p.stunned > 0) p.stunned--; return; }

    const torso = cat.torsos.find(t => t.id === p.torsoId) || cat.torsos.at(0);
    const legSpeed = p.legId === 'zoomies' ? 1.24 : 1.0;
    const dashMult = p.dashTimer > 0 ? 2.75 : 1;
    const brokenMult = p.legsBroken > 0 ? 0.35 : 1;
    const baseSpeed = 4.2 * torso.speedMult * legSpeed * (p.warpTimer > 0 ? 1.45 : 1) * dashMult * brokenMult;

    if (p.isCpu) {
      const downedMate = squad.find(m => m !== p && m.downed);
      const target = downedMate || enemies.find(e => e.hp > 0);
      if (target) {
        const dx = target.x - p.x; const dy = target.y - p.y;
        p.facing = dx >= 0 ? 1 : -1;
        const isRanged = p.armId === 'laserBlaster' || p.armId === 'starRod' || p.armId === 'balloonGun';
        const desiredDist = downedMate ? 45 : (isRanged ? 220 : 62);
        p.vx = Math.abs(dx) > desiredDist ? Math.sign(dx) * (baseSpeed * 0.78) : 0;
        p.vy = Math.abs(dy) > 18 ? Math.sign(dy) * (baseSpeed * 0.65) : 0;
        p.x = Math.max(cameraX + 35, Math.min(zoneLockX - 35, p.x + p.vx));
        p.y = Math.max(245, Math.min(495, p.y + p.vy));
        if (downedMate && Math.hypot(dx, dy) <= 68) triggerGrabAction(p);
        else if (!downedMate && Math.abs(dx) <= desiredDist + 25 && Math.abs(dy) <= 25 && Math.random() < 0.06) triggerAttack(p);
      } else {
        const lead = squad.find(m => !m.isCpu && m.hp > 0);
        if (lead && Math.abs(lead.x - p.x) > 110) {
          p.x += Math.sign(lead.x - p.x) * baseSpeed * 0.85;
          p.facing = Math.sign(lead.x - p.x);
        }
      }
    } else {
      if (inp.overdrive) triggerSquadOverdrive(p);

      if (p.magnetLock > 0) {
        p.magnetLock--;
        if (inp.jump) p.magnetLock -= 22;
        return;
      }

      p.crouching = !!inp.crouch && p.z === 0 && !p.carrying;
      let ix = inp.mx; let iy = inp.my;
      const mag = Math.hypot(ix, iy);
      if (mag > 1) { ix /= mag; iy /= mag; }

      const dirNow = ix > 0.4 ? 1 : (ix < -0.4 ? -1 : 0);
      if (dirNow !== 0 && p.lastDir === 0) {
        if (p.tapDir === dirNow && (p.tapTimer || 0) > 0) {
          p.moonwalk = !p.moonwalk;
          addPopup(p.x, p.y - 95, p.moonwalk ? 'MOONWALK!' : 'NORMAL WALK', '#ff4081');
        }
        p.tapDir = dirNow;
        p.tapTimer = 16;
      }
      if ((p.tapTimer || 0) > 0) p.tapTimer--;
      p.lastDir = dirNow;

      if (inp.jump) {
        if (p.carrying) { throwCarriedEnemy(p); }
        else if (p.legsBroken > 0) { if (p.legsBroken % 20 === 0) addPopup(p.x, p.y - 95, "CAN'T JUMP!", '#ff1744'); }
        else if (p.z === 0) {
          p.crouching = false;
          const jumpBoost = (p.legId === 'slime' || p.legId === 'mechWalkers') ? 14.5 : 11.5;
          p.vz = jumpBoost;
          window.Game.Sound.jump();
          addSparks(p.x, p.y, p.neonColor, 6);
        }
      }

      if (inp.dash && p.dashCooldown <= 0 && !p.crouching && p.legsBroken <= 0) {
        p.dashTimer = 13;
        p.dashCooldown = p.legId === 'zoomies' ? 20 : 32;
        p.dashDirX = mag > 0.2 ? ix : p.facing;
        p.dashDirY = mag > 0.2 ? iy : 0;
        window.Game.Sound.dash();
        addSparks(p.x, p.y - 30, p.neonColor, 12);
      }

      if (!p.crouching) {
        const moveX = p.dashTimer > 0 ? (p.dashDirX ?? p.facing) : ix;
        const moveY = p.dashTimer > 0 ? (p.dashDirY ?? 0) : iy;
        p.vx = moveX * baseSpeed; p.vy = moveY * (baseSpeed * 0.78);
        p.x = Math.max(cameraX + 35, Math.min(zoneLockX - 35, p.x + p.vx));
        p.y = Math.max(245, Math.min(495, p.y + p.vy));
      } else {
        p.vx = 0; p.vy = 0;
      }

      if (ix > 0.15 && p.dashTimer <= 0) p.facing = p.moonwalk ? -1 : 1;
      if (ix < -0.15 && p.dashTimer <= 0) p.facing = p.moonwalk ? 1 : -1;

      if (inp.attack) triggerAttack(p, false);
      if (inp.kick) triggerAttack(p, true);
      if (inp.grab) triggerGrabAction(p);
    }

    if (p.carrying) {
      if (p.carrying.hp <= 0) p.carrying = null;
      else { p.carrying.x = p.x; p.carrying.y = p.y; p.carrying.z = 74; p.carrying.facing = p.facing; }
    }
    // Warp any player/CPU who falls off the left camera edge forward to the lead teammate!
    if (p.x < cameraX + 18) {
      const lead = squad.find(m => m.hp > 0 && !m.downed && m.x > cameraX + 80);
      if (lead) { p.x = lead.x - 40; p.y = lead.y; p.z = 25; addSparks(p.x, p.y - 30, p.neonColor, 10); }
    }

    applyFloorHazards(p);

    for (let i = droppedArms.length - 1; i >= 0; i--) {
      const da = droppedArms[i];
      if (Math.hypot(da.x - p.x, da.y - p.y) < 36 && p.z < 20) {
        p.armId = da.armId;
        p.hp = Math.min(p.maxHp, p.hp + 20);
        window.Game.Sound.powerup();
        addPopup(p.x, p.y - 98, `ATTACHED ${da.armId.toUpperCase()}! +20HP`, '#00e5ff');
        droppedArms.splice(i, 1);
      }
    }

    for (let i = powerups.length - 1; i >= 0; i--) {
      const pu = powerups[i];
      if (Math.abs(pu.x - p.x) < 38 && Math.abs(pu.y - p.y) < 32 && p.z < 25) {
        window.Game.Sound.powerup();
        addPopup(p.x, p.y - 102, pu.label, pu.color);
        addSparks(pu.x, pu.y - 25, pu.color, 20);
        if (pu.id === 'warpStar') p.warpTimer = 360;
        if (pu.id === 'goldenApple') { p.hp = Math.min(p.maxHp, p.hp + 50); p.legsBroken = 0; }
        if (pu.id === 'maximTomato') squad.forEach(m => { if (m.hp > 0 && !m.downed) { m.hp = m.maxHp; m.legsBroken = 0; } });
        if (pu.id === 'xylophoneFreeze') freezeTimer = 260;
        if (window.Game.Items) window.Game.Items.apply(pu, p);
        if (pu.id === 'tntBlock') {
          shakeTimer = 14; window.Game.Sound.boom();
          enemies.forEach(e => { if (e.hp > 0) damageFighter(e, 42, 26, pu.color, p); });
        }
        powerups.splice(i, 1);
      }
    }
  });
}
function updateEnemiesAndScroll() {
  if (freezeTimer > 0) freezeTimer--;
  const livingSquad = squad.filter(p => p.hp > 0 && !p.downed);
  if (livingSquad.length === 0) return;

  enemies.forEach(e => {
    if (e.hp <= 0) return;
    if (e.attackTimer > 0) e.attackTimer--;
    if (e.kickTimer > 0) e.kickTimer--;
    if (e.sweepTimer > 0) e.sweepTimer--;
    if (e.bikeKickTimer > 0) e.bikeKickTimer--;
    if (e.attackCooldown > 0) e.attackCooldown--;
    if (e.hitFlash > 0) e.hitFlash--;
    if (e.knockdownTimer > 0) e.knockdownTimer--;

    if (squad.some(p => p.carrying === e)) return;
    if (e.rider && updateRiddenEnemy(e)) return;

    if (Math.abs(e.thrownVx || 0) > 0.5) {
      e.x += e.thrownVx;
      e.thrownVx *= 0.94;
      if (window.Game.Props) window.Game.Props.hitPoint(e.x, e.y, e.z, 30, e.thrownOwner);
      e.z = Math.max(0, e.z + e.vz);
      e.vz -= 0.55;
      enemies.forEach(other => {
        if (other !== e && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) < 48) {
          other.knockdownTimer = 50;
          damageFighter(other, 28, Math.sign(e.thrownVx) * 26, '#ffd740', e.thrownOwner);
        }
      });
      if (e.z <= 0) { e.z = 0; e.vz = 0; e.thrownVx = 0; damageFighter(e, 24, 0, '#ff4081', e.thrownOwner); }
      return;
    }

    if (e.z > 0 || e.vz !== 0) { e.z += e.vz; e.vz -= 0.65; if (e.z <= 0) { e.z = 0; e.vz = 0; } }
    if (e.isDummy) return;
    if (e.stunned > 0 || e.knockdownTimer > 0 || freezeTimer > 0) { if (e.stunned > 0) e.stunned--; return; }

    let target = livingSquad.at(0);
    let bestD = Infinity;
    livingSquad.forEach(p => { const d = Math.hypot(p.x - e.x, p.y - e.y); if (d < bestD) { bestD = d; target = p; } });

    const dx = target.x - e.x; const dy = target.y - e.y;
    e.facing = dx >= 0 ? 1 : -1;
    const isRanged = e.armId === 'laserBlaster' || e.armId === 'starRod' || e.armId === 'balloonGun';
    const stopDist = isRanged ? 235 : (e.isBoss ? 88 : 60);
    const spd = e.isBoss ? 1.65 : 2.0;

    if (Math.abs(dx) > stopDist || Math.abs(dy) > 18) {
      e.vx = Math.abs(dx) > stopDist ? Math.sign(dx) * spd : 0;
      e.vy = Math.abs(dy) > 18 ? Math.sign(dy) * (spd * 0.75) : 0;
      e.x = Math.max(cameraX + 35, Math.min(zoneLockX - 35, e.x + e.vx));
      e.y = Math.max(245, Math.min(495, e.y + e.vy));
    } else {
      e.vx = 0; e.vy = 0;
      if (e.attackCooldown <= 0 && Math.random() < (e.isBoss ? 0.065 : 0.04)) triggerAttack(e);
    }
  });

  enemies = enemies.filter(e => e.hp > 0);

  if (window.Game.mode === 'arena' && enemies.length === 0) {
    if (zoneIndex < 2) {
      zoneIndex++;
      zoneLockX = (zoneIndex + 1) * 960;
      addPopup(cameraX + canvas.width / 2, 180, 'ZONE CLEAR! MOVE RIGHT ->', '#00e676');
      spawnZoneEnemies(zoneIndex);
    } else {
      wave++;
      squad.forEach(p => {
        if (p.downed) { p.downed = false; p.hp = Math.round(p.maxHp * 0.5); }
        else if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 35);
      });
      window.Game.Sound.powerup();
      addPopup(cameraX + canvas.width / 2, 220, 'LEVEL CLEAR! SQUAD REPAIRED +35', '#ffd740');
      setupLevel(wave);
    }
  }

  const avgX = livingSquad.reduce((sum, p) => sum + p.x, 0) / livingSquad.length;
  const targetCam = Math.max(cameraX, Math.min(zoneLockX - canvas.width, avgX - 340));
  cameraX += (targetCam - cameraX) * 0.1;
}
function updateIncomingMissiles(time) {
  if (window.Game.mode !== 'arena') return;
  missileTimer--;
  if (missileTimer <= 0) {
    missileTimer = Math.max(320, 620 - wave * 35);
    const living = squad.filter(p => p.hp > 0 && !p.downed);
    if (living.length > 0) {
      const target = living[Math.floor(Math.random() * living.length)];
      const fromRight = Math.random() < 0.7;
      incomingMissiles.push({
        x: fromRight ? cameraX + canvas.width + 60 : cameraX - 60,
        y: target.y, vx: fromRight ? -9.5 : 9.5, warn: 85
      });
      window.Game.Sound.missileWarn();
    }
  }

  for (let i = incomingMissiles.length - 1; i >= 0; i--) {
    const m = incomingMissiles[i];
    if (m.warn > 0) {
      m.warn--;
      const wx = m.vx < 0 ? canvas.width - 55 : 55;
      ctx.fillStyle = Math.floor(time / 120) % 2 === 0 ? '#ff5252' : '#ffd740';
      ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
      ctx.fillText('! MISSILE !', wx, m.y - 34);
      ctx.fillRect(wx - 16, m.y - 26, 32, 4);
      continue;
    }

    m.x += m.vx;
    const sx = m.x - cameraX;
    ctx.fillStyle = '#ff5252'; ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 2;
    ctx.fillRect(sx - 18, m.y - 44, 36, 10); ctx.strokeRect(sx - 18, m.y - 44, 36, 10);
    addSparks(m.x - Math.sign(m.vx) * 20, m.y - 39, '#ffd740', 1);

    let hit = false;
    for (const p of squad) {
      if (!p.downed && p.hp > 0 && p.z < 24 && !p.crouching && Math.abs(p.x - m.x) < 26 && Math.abs(p.y - m.y) < 26) {
        window.Game.Sound.boom();
        addSparks(m.x, m.y - 35, '#ff5252', 24);
        damageFighter(p, 26, Math.sign(m.vx) * 24, '#ff5252');
        hit = true; break;
      }
    }
    if (hit || sx < -100 || sx > canvas.width + 100) incomingMissiles.splice(i, 1);
  }
}

function updateProjectilesAndFx(time) {
  barrels.forEach(b => window.Game.Items.drawTNT(b, time));
  droppedArms.forEach(da => window.Game.Items.drawDroppedArm(da, time));

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.x += pr.vx;
    if (pr.kind === 'balloon') pr.y += Math.sin(time * 0.02 + i) * 1.8;
    pr.life--;

    const sx = pr.x - cameraX;
    ctx.save(); ctx.translate(sx, pr.y);
    if (pr.kind === 'laser') {
      const pulseW = 28 + Math.sin(time * 0.08) * 6;
      ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 12;
      ctx.fillStyle = '#00e5ff'; ctx.fillRect(-pulseW / 2, -3, pulseW, 6);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-pulseW / 2 + 3, -1.5, pulseW - 6, 3);
      ctx.shadowBlur = 0;
    } else if (pr.kind === 'star') {
      ctx.rotate(time * 0.025);
      ctx.fillStyle = '#ffd740'; ctx.fillRect(-7, -7, 14, 14);
      ctx.strokeStyle = '#ff4081'; ctx.strokeRect(-7, -7, 14, 14);
    } else {
      ctx.fillStyle = '#00e5ff'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.stroke();
    }
    ctx.restore();

    let hit = false;
    for (let bi = barrels.length - 1; bi >= 0; bi--) {
      if (Math.abs(barrels[bi].x - pr.x) < 22 && Math.abs((barrels[bi].y - 18) - pr.y) < 28) {
        detonateBarrel(bi, pr.owner); hit = true; break;
      }
    }
    if (!hit && window.Game.Props && window.Game.Props.hitPoint(pr.x, pr.y + 42, 42, pr.dmg, pr.owner)) hit = true;
    if (!hit) {
      const targets = pr.fromSquad ? enemies : squad;
      for (const t of targets) {
        if (!t.downed && t.hp > 0 && !(t.crouching && pr.isHigh) && Math.abs(t.x - pr.x) < (t.isBoss ? 42 : 28) && Math.abs((t.y - (t.z || 0) - 42) - pr.y) < (t.isBoss ? 56 : 36)) {
          damageFighter(t, pr.dmg, Math.sign(pr.vx) * 12, pr.color, pr.owner);
          hit = true; break;
        }
      }
    }
    if (hit || pr.life <= 0 || sx < -60 || sx > canvas.width + 60) projectiles.splice(i, 1);
  }

  powerups.forEach(pu => window.Game.Items.drawPowerup(pu, time));
  if (window.Game.Props) window.Game.Props.drawDebris();
  window.Game.Items.drawSparks();

  ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    p.y -= 0.9; p.life--;
    ctx.globalAlpha = Math.min(1, p.life / 15);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x - cameraX, p.y);
    ctx.globalAlpha = 1;
    if (p.life <= 0) popups.splice(i, 1);
  }
}

const LEADERBOARD_KEY = 'cyberJustice88_topScores';
function getLeaderboard() {
  try {
    const raw = JSON.parse(localStorage.getItem(LEADERBOARD_KEY));
    return Array.isArray(raw) ? raw : new Array();
  } catch (e) { return new Array(); }
}
function renderLeaderboardBanner() {
  const box = document.getElementById('leaderboardBox');
  const list = getLeaderboard();
  if (!box || list.length === 0) return;
  box.innerHTML = 'ARCADE TOP 5: ' + list.map((r, i) => `#${i + 1} ${r.mvp || 'SQUAD'} — ${r.score || 0} PTS (LVL ${r.wave || 1})`).join(' &nbsp;|&nbsp; ');
}
function recordRunToLeaderboard() {
  if (scoreSavedThisRun || teamScore <= 0 || window.Game.mode === 'practice') return;
  scoreSavedThisRun = true;
  try {
    const sorted = squad.slice().sort((a, b) => (b.points || 0) - (a.points || 0));
    const mvpBot = sorted[0];
    const mvpLabel = mvpBot ? `${mvpBot.label}(${mvpBot.points || 0})` : 'SQUAD';
    const list = getLeaderboard();
    list.push({ mvp: mvpLabel, score: teamScore, wave });
    list.sort((a, b) => (b.score || 0) - (a.score || 0));
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list.slice(0, 5)));
    renderLeaderboardBanner();
  } catch (e) {}
}

function drawHud(time) {
  const cardW = 215;
  squad.forEach((p, idx) => {
    const hx = 16 + idx * (cardW + 14);
    ctx.fillStyle = 'rgba(13, 11, 26, 0.85)';
    ctx.strokeStyle = p.downed ? '#ffd740' : (p.hp > 0 ? p.neonColor : '#555');
    ctx.lineWidth = 2; ctx.fillRect(hx, 10, cardW, 46); ctx.strokeRect(hx, 10, cardW, 46);

    ctx.fillStyle = p.neonColor; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left';
    const livesTag = `x${p.lives ?? 0}`;
    ctx.fillText(p.downed ? `${p.label} ${livesTag} | DOWN!` : `${p.label} ${livesTag} | ${p.armId.toUpperCase()}`, hx + 8, 24);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd740';
    ctx.fillText(`${p.points || 0} PTS`, hx + cardW - 8, 24);

    ctx.fillStyle = '#1f1638'; ctx.fillRect(hx + 8, 32, cardW - 16, 14);
    ctx.fillStyle = p.downed ? '#ffd740' : (p.hp > 45 ? p.neonColor : '#ff4081');
    const ratio = p.downed ? (p.reviveTimer / 600) : Math.max(0, p.hp / p.maxHp);
    ctx.fillRect(hx + 8, 32, (cardW - 16) * ratio, 14);
  });

  ctx.fillStyle = 'rgba(13, 11, 26, 0.85)'; ctx.fillRect(16, 62, 220, 18);
  ctx.fillStyle = overdriveCharge >= 100 ? '#ffd740' : '#7c4dff';
  ctx.fillRect(16, 62, 220 * (overdriveCharge / 100), 18);
  ctx.strokeStyle = '#00e5ff'; ctx.strokeRect(16, 62, 220, 18);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
  ctx.fillText(overdriveCharge >= 100 ? 'OVERDRIVE READY! [R3 / Q]' : `SQUAD OVERDRIVE: ${overdriveCharge}%`, 126, 74);

  const stageNames = new Array('NEON CITY', 'SCRAPYARD FOUNDRY', 'ORBITAL STATION');
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd740'; ctx.font = 'bold 14px monospace';
  const modeTxt = window.Game.mode === 'practice' ? 'TRAINING DOJO [ESC=EXIT]' : `LVL ${wave} (${stageNames[(wave - 1) % 3]})  //  TEAM: ${teamScore}`;
  ctx.fillText(modeTxt, canvas.width - 20, 76);

  if (window.Game.mode === 'arena' && enemies.length === 0 && Math.floor(time / 250) % 2 === 0) {
    ctx.fillStyle = '#00e676'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'right';
    ctx.fillText('GO! ==>', canvas.width - 28, 130);
  }

  const boss = enemies.find(e => e.isBoss && e.hp > 0);
  if (boss) {
    ctx.fillStyle = 'rgba(13, 11, 26, 0.9)'; ctx.fillRect(230, 92, 500, 22);
    ctx.fillStyle = boss.neonColor; ctx.fillRect(230, 92, 500 * Math.max(0, boss.hp / boss.maxHp), 22);
    ctx.strokeStyle = '#ffd740'; ctx.strokeRect(230, 92, 500, 22);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`BOSS: ${boss.bossName}`, canvas.width / 2, 107);
  }

  if (squad.every(p => p.hp <= 0 && !p.downed)) {
    recordRunToLeaderboard();
    ctx.fillStyle = 'rgba(5, 3, 13, 0.90)'; ctx.fillRect(180, 118, 600, 320);
    ctx.strokeStyle = '#ffd740'; ctx.lineWidth = 2; ctx.strokeRect(180, 118, 600, 320);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ff4081'; ctx.font = 'bold 26px monospace';
    ctx.fillText('SQUAD SCRAPPED — TOP 5 LEADERBOARD', canvas.width / 2, 158);

    const top = getLeaderboard();
    ctx.font = 'bold 15px monospace';
    top.forEach((row, i) => {
      ctx.fillStyle = i === 0 ? '#ffd740' : '#00e5ff';
      ctx.fillText(`#${i + 1}   ${row.mvp || 'SQUAD'}   —   ${row.score || 0} PTS   (LEVEL ${row.wave || 1})`, canvas.width / 2, 198 + i * 30);
    });

    ctx.fillStyle = '#00e676'; ctx.font = 'bold 15px monospace';
    ctx.fillText('PRESS [A] / [SPACE] TO CONTINUE THIS LEVEL!', canvas.width / 2, 378);
    ctx.fillStyle = '#ffd740'; ctx.font = 'bold 13px monospace';
    ctx.fillText('PRESS [Y] / [ESC] TO RETURN TO HANGAR', canvas.width / 2, 412);

    let wantContinue = false;
    let wantHangar = false;
    for (let s = 0; s < 4; s++) {
      const inp = window.Game.readSlotInput(s);
      if (inp.kick || inp.attack) wantContinue = true;
      if (inp.jump) wantHangar = true;
    }

    if (wantContinue) {
      teamScore = 0;
      scoreSavedThisRun = false;
      window.Game.Sound.powerup();
      squad.forEach((p, idx) => {
        p.lives = 3;
        p.hp = p.maxHp;
        p.downed = false;
        p.z = 160; p.vz = 0;
        p.x = cameraX + 140 + (idx % 2) * 70;
        p.invulnTimer = 180;
      });
      addPopup(cameraX + canvas.width / 2, 180, 'ARCADE CONTINUE! SQUAD DEPLOYED!', '#00e676');
    } else if (wantHangar) {
      const overlay = document.getElementById('hangarOverlay');
      if (overlay) {
        overlay.style.display = 'flex';
        window.Game.mode = 'hangar';
        if (window.Game.Sound) window.Game.Sound.stopMusic();
      }
    }
  }
}


function gameLoop(time) {
  ctx.save();
  if (shakeTimer > 0) {
    shakeTimer--;
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawArenaBg(time);

  if (window.Game.mode === 'hangar') {
    const cat = window.Game.Catalog;
    window.Game.SquadSlots.forEach((s, i) => {
      if (cat.modes[s.modeIdx] === 'OFF') return;
      const col = cat.colors[s.colorIdx];
      // Exact center X and floor Y of each of the 4 Hangar card preview boxes!
      const cardX = 132 + i * 232;
      const cardY = 178;

      drawCyborg({
        x: cardX, y: cardY, z: 0, facing: 1,
        headId: cat.heads[s.headIdx].id, armId: cat.arms[s.armIdx].id,
        torsoId: cat.torsos[s.torsoIdx].id, legId: cat.legs[s.legIdx].id,
        neonColor: col.hex, accentColor: col.accent, hp: 100, maxHp: 100
      }, time, 0.78, true);
    });
  } else {


    drawHazards(time);
    updateSquad();
    updateEnemiesAndScroll();
    updateIncomingMissiles(time);

    const all = new Array(...squad, ...enemies).filter(f => f.hp > 0 || f.downed);
    const Props = window.Game.Props;
    if (Props) Props.collide(all);
    const drawables = all.concat(Props ? Props.list().map(p => ({ prop: p, y: p.y })) : []);
    drawables.sort((a, b) => (a.y + (a.mountedOn ? 0.5 : 0)) - (b.y + (b.mountedOn ? 0.5 : 0)));
    drawables.forEach(f => f.prop ? Props.drawProp(f.prop, time) : drawCyborg(f, time, 1, false));

    updateProjectilesAndFx(time);
    if (window.Game.Scenery) window.Game.Scenery.drawForeground(time);
    window.Game.Items.drawScreenFx();
    drawHud(time);
  }

  ctx.restore();
  requestAnimationFrame(gameLoop);
}

renderLeaderboardBanner();
requestAnimationFrame(gameLoop);
