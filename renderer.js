const popups = new Array();
function addPopup(x, y, text, color) {
  popups.push({ x, y, text, color: color || '#ffd740', life: 38 });
}

function drawArenaBg() {
  const sky = ctx2d.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#140c28');
  sky.addColorStop(0.55, '#2b1654');
  sky.addColorStop(1, '#182b49');
  ctx2d.fillStyle = sky;
  ctx2d.fillRect(0, 0, canvas.width, 220);

  const beamColors = new Array('rgba(0,229,255,0.12)', 'rgba(255,64,129,0.12)', 'rgba(255,215,64,0.12)');
  for (let i = 0; i < 3; i++) {
    ctx2d.fillStyle = beamColors.at(i);
    ctx2d.beginPath();
    ctx2d.moveTo(160 + i * 320, 0);
    ctx2d.lineTo(40 + i * 320, 220);
    ctx2d.lineTo(280 + i * 320, 220);
    ctx2d.fill();
  }

  for (let bx = 24; bx < canvas.width; bx += 120) {
    ctx2d.fillStyle = '#1f2847';
    ctx2d.fillRect(bx, 90, 96, 130);
    ctx2d.fillStyle = '#00e5ff';
    ctx2d.fillRect(bx + 12, 108, 28, 10);
    ctx2d.fillStyle = '#ff4081';
    ctx2d.fillRect(bx + 52, 108, 28, 10);
  }

  ctx2d.fillStyle = '#243154';
  ctx2d.fillRect(0, 206, canvas.width, 14);
  ctx2d.fillStyle = '#00e5ff';
  ctx2d.fillRect(0, 206, canvas.width, 4);

  const floor = ctx2d.createLinearGradient(0, 220, 0, 500);
  floor.addColorStop(0, '#1d2744');
  floor.addColorStop(1, '#12182b');
  ctx2d.fillStyle = floor;
  ctx2d.fillRect(0, 220, canvas.width, 280);

  ctx2d.strokeStyle = 'rgba(0, 229, 255, 0.14)';
  ctx2d.lineWidth = 2;
  for (let gy = 270; gy < 500; gy += 55) {
    ctx2d.beginPath(); ctx2d.moveTo(0, gy); ctx2d.lineTo(canvas.width, gy); ctx2d.stroke();
  }
  for (let gx = 0; gx < canvas.width; gx += 80) {
    ctx2d.beginPath(); ctx2d.moveTo(gx, 220); ctx2d.lineTo(gx - 30, 500); ctx2d.stroke();
  }
}
function drawBox(x, y, w, h, color, border) {
  ctx2d.fillStyle = color;
  ctx2d.fillRect(x, y, w, h);
  ctx2d.fillStyle = 'rgba(255,255,255,0.22)';
  ctx2d.fillRect(x, y, w, 4);
  ctx2d.fillStyle = 'rgba(0,0,0,0.28)';
  ctx2d.fillRect(x, y + h - 4, w, 4);
  ctx2d.strokeStyle = border || '#0b0e17';
  ctx2d.lineWidth = 2;
  ctx2d.strokeRect(x, y, w, h);
}

function drawLegs(f, drawY) {
  const walk = (f.walkCycle || 0);
  const swing = Math.sin(walk) * 6;
  if (f.legs.name === 'HEAVY TREADS') {
    drawBox(f.x - 18, drawY - 16, 36, 16, '#37474f');
    ctx2d.fillStyle = '#00e5ff';
    for (let wx = -12; wx <= 10; wx += 11) {
      ctx2d.beginPath(); ctx2d.arc(f.x + wx, drawY - 8, 3.5, 0, Math.PI * 2); ctx2d.fill();
    }
  } else {
    drawBox(f.x - 13, drawY - 24 + swing, 10, 24 - swing, '#455a64');
    drawBox(f.x + 3, drawY - 24 - swing, 10, 24 + swing, '#546e7a');
    if (f.legs.name === 'JUMP JETS' && f.z > 2) {
      ctx2d.fillStyle = '#00e5ff';
      ctx2d.fillRect(f.x - 11, drawY + 2, 6, 12);
      ctx2d.fillRect(f.x + 5, drawY + 2, 6, 12);
    }
  }
}

function drawTorsoAndHead(f, drawY) {
  const bob = Math.abs(Math.sin(f.walkCycle || 0)) * 2.5;
  const ty = drawY - 58 + bob;
  const bodyCol = f.stun > 0 ? '#ffffff' : f.torso.color;

  if (f.torso.name === 'JUGGERNAUT') {
    drawBox(f.x - 21, ty - 2, 42, 36, bodyCol);
    drawBox(f.x - 25, ty - 4, 10, 14, '#cfd8dc');
    drawBox(f.x + 15, ty - 4, 10, 14, '#cfd8dc');
  } else {
    drawBox(f.x - 17, ty, 34, 34, bodyCol);
  }

  ctx2d.fillStyle = '#111827';
  ctx2d.beginPath(); ctx2d.arc(f.x, ty + 17, 6, 0, Math.PI * 2); ctx2d.fill();
  ctx2d.fillStyle = '#ffd740';
  ctx2d.beginPath(); ctx2d.arc(f.x, ty + 17, 3.5, 0, Math.PI * 2); ctx2d.fill();

  drawBox(f.x - 13, ty - 18, 26, 18, '#eceff1');
  const eyeX = f.x + (f.facing > 0 ? 3 : -11);
  ctx2d.fillStyle = '#111827';
  ctx2d.fillRect(eyeX - 1, ty - 13, 10, 9);
  ctx2d.fillStyle = f.isPlayer ? '#00e5ff' : '#ff1744';
  ctx2d.fillRect(eyeX, ty - 12, 8, 7);
  ctx2d.fillStyle = '#ffffff';
  ctx2d.fillRect(eyeX + 1, ty - 11, 3, 3);
}
function drawArm(f, drawY) {
  const bob = Math.abs(Math.sin(f.walkCycle || 0)) * 2.5;
  const ay = drawY - 50 + bob;
  if (!f.arm) {
    ctx2d.fillStyle = '#ff5252';
    ctx2d.fillRect(f.x + (f.facing > 0 ? 15 : -19), ay + 2, 4, 6);
    return;
  }
  const ext = f.attackAnim > 0 ? 18 : 0;
  const dir = f.facing;
  const ax = dir > 0 ? f.x + 14 : f.x - 32 - ext;
  drawBox(ax, ay, 18 + ext, 11, f.arm.color);
  if (f.arm.name === 'PLASMA SAW') {
    ctx2d.fillStyle = '#ffffff';
    ctx2d.beginPath();
    ctx2d.arc(dir > 0 ? ax + 20 + ext : ax - 2, ay + 5.5, 8, 0, Math.PI * 2);
    ctx2d.fill();
  } else if (f.arm.type === 'ranged') {
    ctx2d.fillStyle = '#111827';
    ctx2d.fillRect(dir > 0 ? ax + 14 + ext : ax - 4, ay + 2, 6, 7);
  }
}

function drawFighter(f) {
  if (f.hp <= 0) return;
  const drawY = f.y - f.z;
  ctx2d.fillStyle = 'rgba(0,0,0,0.42)';
  ctx2d.beginPath(); ctx2d.ellipse(f.x, f.y + 4, 24, 9, 0, 0, Math.PI * 2); ctx2d.fill();

  drawLegs(f, drawY);
  drawTorsoAndHead(f, drawY);
  drawArm(f, drawY);

  if (!f.isPlayer) {
    ctx2d.fillStyle = '#111827'; ctx2d.fillRect(f.x - 20, drawY - 86, 40, 6);
    ctx2d.fillStyle = '#ff4081'; ctx2d.fillRect(f.x - 19, drawY - 85, 38 * Math.max(0, f.hp / f.maxHp), 4);
  }
  if (f.grabbing) {
    ctx2d.fillStyle = '#ffd740';
    ctx2d.font = 'bold 14px monospace';
    ctx2d.fillText(f.grabbing.arm ? '[B] RIP ARM!' : '[B] THROW!', f.x - 42, drawY - 94);
  }
}

function drawPopups() {
  popups.forEach(p => {
    p.y -= 0.9; p.life--;
    ctx2d.fillStyle = p.color;
    ctx2d.font = 'bold 15px monospace';
    ctx2d.fillText(p.text, p.x - 16, p.y);
  });
  while (popups.length && popups.at(0).life <= 0) popups.shift();
}
