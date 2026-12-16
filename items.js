// =========================================================
// ITEMS.JS - DISTINCT ITEM ART, NEW PICKUPS, CHUNKIER FX
// Every power-up gets its own sprite, glow and pickup beam.
// New pickups: SCRAP COIN, CYBER COLA, ENERGY CELL.
// Load AFTER game.js.
// =========================================================

window.Game.Items = (function () {
  const NEW_TYPES = {
    scrapCoin:  { label: '+100 SCRAP!', color: '#ffd740' },
    sodaCan:    { label: 'CYBER COLA +20HP', color: '#ff1744' },
    energyCell: { label: 'ENERGY CELL +35% OVERDRIVE', color: '#00e5ff' }
  };
  const rings = [];
  let flash = 0, lastShake = 0;

  function spawn(id, x, y) {
    const T = NEW_TYPES[id];
    if (!T) return;
    powerups.push({ x, y, id, label: T.label, color: T.color, bob: Math.random() * 6, pop: 14 });
  }

  // effects for the new pickup types (the originals are handled in game.js)
  function apply(pu, p) {
    if (pu.id === 'scrapCoin') { teamScore += 100; p.points = (p.points || 0) + 100; }
    if (pu.id === 'sodaCan') p.hp = Math.min(p.maxHp, p.hp + 20);
    if (pu.id === 'energyCell') overdriveCharge = Math.min(100, overdriveCharge + 35);
  }

  function star5(r1, r2) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? r2 : r1;
      ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function drawPowerup(pu, time) {
    pu.bob += 0.07;
    const sx = pu.x - cameraX;
    if (sx < -40 || sx > canvas.width + 40) return;
    let lift = 0;
    if (pu.pop > 0) { lift = Math.sin((pu.pop / 14) * Math.PI) * 30; pu.pop--; }
    const py = pu.y - 22 + Math.sin(pu.bob) * 5 - lift;

    // shadow + pickup beam + halo
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(sx, pu.y, 13 - Math.sin(pu.bob) * 2, 4, 0, 0, Math.PI * 2); ctx.fill();
    const beam = ctx.createLinearGradient(0, pu.y - 70, 0, pu.y);
    beam.addColorStop(0, 'rgba(255,255,255,0)'); beam.addColorStop(1, pu.color + '55');
    ctx.fillStyle = beam; ctx.fillRect(sx - 9, pu.y - 70, 18, 70);
    const halo = ctx.createRadialGradient(sx, py, 2, sx, py, 26);
    halo.addColorStop(0, pu.color + 'aa'); halo.addColorStop(1, pu.color + '00');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, py, 26, 0, Math.PI * 2); ctx.fill();

    ctx.save(); ctx.translate(sx, py);
    switch (pu.id) {
      case 'warpStar': {
        for (let k = 1; k <= 3; k++) { ctx.globalAlpha = 0.25 / k; ctx.fillStyle = '#ffd740'; ctx.save(); ctx.translate(-k * 7, k * 2); star5(10, 4.5); ctx.fill(); ctx.restore(); }
        ctx.globalAlpha = 1; ctx.rotate(time * 0.004);
        ctx.fillStyle = '#ffd740'; ctx.strokeStyle = '#ff4081'; ctx.lineWidth = 2;
        star5(12, 5.5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#000'; ctx.fillRect(-3, -3, 2, 4); ctx.fillRect(2, -3, 2, 4);
        break;
      }
      case 'goldenApple': {
        const g = ctx.createRadialGradient(-4, -4, 1, 0, 0, 12);
        g.addColorStop(0, '#fffde7'); g.addColorStop(0.35, '#ffd740'); g.addColorStop(1, '#ff8f00');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(-4, 1, 9, 0, 7); ctx.arc(4, 1, 9, 0, 7); ctx.fill();
        ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(2, -13); ctx.stroke();
        ctx.fillStyle = '#00e676'; ctx.beginPath(); ctx.ellipse(6, -11, 5, 2.5, -0.5, 0, 7); ctx.fill();
        if (Math.floor(time / 200) % 3 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(-9, -6, 2, 2); }
        break;
      }
      case 'maximTomato': {
        ctx.fillStyle = '#e53935'; ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 1, 12, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2e7d32';
        for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(0, -8); ctx.rotate(-1.2 + k * 0.6); ctx.fillRect(-1.5, -7, 3, 7); ctx.restore(); }
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.fillText('M', 0, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-6, -2, 2.5, 4, 0.4, 0, 7); ctx.fill();
        break;
      }
      case 'xylophoneFreeze': {
        const cols = ['#ff1744', '#ffd740', '#00e676', '#2979ff', '#d500f9'];
        cols.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(-13 + k * 5.4, -8 + k * 1.5, 4.5, 16 - k * 3); });
        ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, -9); ctx.lineTo(13, -3); ctx.moveTo(-14, 8); ctx.lineTo(13, 4); ctx.stroke();
        ctx.save(); ctx.translate(10, -13); ctx.rotate(time * 0.003); ctx.strokeStyle = '#e1f5fe'; ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke(); }
        ctx.restore();
        break;
      }
      case 'tntBlock': {
        // voxel cube
        ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(12, -8); ctx.lineTo(0, -2); ctx.lineTo(-12, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c62828'; ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(0, -2); ctx.lineTo(0, 12); ctx.lineTo(-12, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8e0000'; ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(0, -2); ctx.lineTo(0, 12); ctx.lineTo(12, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(-12, -1, 12, 4); ctx.fillRect(0, -1, 12, 4);
        ctx.fillStyle = '#000'; ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.fillText('TNT', -6, 3); ctx.fillText('TNT', 6, 3);
        break;
      }
      case 'scrapCoin': {
        const sq = Math.cos(time * 0.008 + pu.bob);
        ctx.scale(Math.max(0.15, Math.abs(sq)), 1);
        ctx.fillStyle = sq > 0 ? '#ffd740' : '#ffab00'; ctx.strokeStyle = '#ff6f00'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 7); ctx.stroke();
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.fillStyle = '#ff8f00'; ctx.fillRect(Math.cos(a) * 6.5 - 1, Math.sin(a) * 6.5 - 1, 2, 2); }
        break;
      }
      case 'sodaCan': {
        ctx.rotate(Math.sin(time * 0.004 + pu.bob) * 0.2);
        ctx.fillStyle = '#d50000'; ctx.fillRect(-6, -11, 12, 22);
        ctx.fillStyle = '#bdbdbd'; ctx.fillRect(-6, -13, 12, 3); ctx.fillRect(-6, 10, 12, 2);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -6, 6, 2); ctx.lineTo(6, 4); ctx.quadraticCurveTo(0, -3, -6, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-4, -9, 2, 18);
        break;
      }
      case 'energyCell': {
        ctx.fillStyle = '#0b2a3a'; ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 2;
        ctx.fillRect(-7, -11, 14, 22); ctx.strokeRect(-7, -11, 14, 22);
        ctx.fillStyle = '#00e5ff'; ctx.fillRect(-3, -14, 6, 3);
        const lvl = (Math.sin(time * 0.006) * 0.5 + 0.5);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.55)'; ctx.fillRect(-5, 9 - 18 * lvl, 10, 18 * lvl);
        ctx.fillStyle = '#ffff8d'; ctx.beginPath(); ctx.moveTo(1, -8); ctx.lineTo(-4, 1); ctx.lineTo(0, 1); ctx.lineTo(-1, 8); ctx.lineTo(4, -1); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
        break;
      }
      default: {
        ctx.fillStyle = pu.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.fillRect(-11, -11, 22, 22); ctx.strokeRect(-11, -11, 22, 22);
      }
    }
    ctx.restore();

    // twinkle
    if (Math.floor(time / 90 + pu.bob) % 5 === 0) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx + 12, py - 14, 2, 6); ctx.fillRect(sx + 10, py - 12, 6, 2);
    }
  }

  function drawDroppedArm(da, time) {
    da.bob += 0.08;
    const sx = da.x - cameraX;
    if (sx < -60 || sx > canvas.width + 60) return;
    const py = da.y - 14 + Math.sin(da.bob) * 4;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.ellipse(sx, da.y, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
    const halo = ctx.createRadialGradient(sx, py, 2, sx, py, 28);
    halo.addColorStop(0, 'rgba(0,229,255,0.45)'); halo.addColorStop(1, 'rgba(0,229,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, py, 28, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(sx - 4, py - 6);
    ctx.rotate(Math.sin(da.bob * 0.6) * 0.5 - 0.4);
    try {
      drawLimb(0, 0, -1.2, -0.2, 0, 14, 13, 9.5, '#2a2050', '#00e5ff', false, da.armId, time);
    } catch (e) {
      ctx.fillStyle = '#19132e'; ctx.fillRect(-14, -6, 28, 12);
    }
    ctx.restore();
    // torn wires
    ctx.strokeStyle = Math.floor(time / 100) % 2 ? '#ffd740' : '#ff4081'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx - 6, py - 4); ctx.lineTo(sx - 12, py - 10); ctx.moveTo(sx - 4, py - 2); ctx.lineTo(sx - 13, py - 1); ctx.stroke();
    ctx.fillStyle = '#ffd740'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(da.armId.toUpperCase(), sx, py - 32);
  }

  // TNT bundle: dynamite sticks with sparking fuse
  function drawTNT(b, time) {
    const sx = b.x - cameraX;
    if (sx < -40 || sx > canvas.width + 40) return;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath(); ctx.ellipse(sx, b.y, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    // wooden pallet
    ctx.fillStyle = '#5d4037'; ctx.fillRect(sx - 20, b.y - 6, 40, 6);
    ctx.fillStyle = '#3e2723'; ctx.fillRect(sx - 18, b.y - 2, 6, 2); ctx.fillRect(sx - 3, b.y - 2, 6, 2); ctx.fillRect(sx + 12, b.y - 2, 6, 2);
    for (let k = 0; k < 4; k++) {
      const x = sx - 15 + k * 8;
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, '#b71c1c'); g.addColorStop(0.5, '#ff5252'); g.addColorStop(1, '#8e0000');
      ctx.fillStyle = g; ctx.fillRect(x, b.y - 38 + (k % 2) * 3, 7, 32 - (k % 2) * 3);
    }
    ctx.fillStyle = '#212121'; ctx.fillRect(sx - 16, b.y - 26, 32, 6); ctx.fillRect(sx - 16, b.y - 15, 32, 4);
    ctx.fillStyle = '#ffd740'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillText('DANGER', sx, b.y - 21);
    ctx.strokeStyle = '#9e9e9e'; ctx.lineWidth = 1.5;
    const fx = sx + 6 + Math.sin(time * 0.01) * 2, fy = b.y - 50;
    ctx.beginPath(); ctx.moveTo(sx + 2, b.y - 38); ctx.quadraticCurveTo(sx + 10, b.y - 46, fx, fy); ctx.stroke();
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = k % 2 ? '#ffd740' : '#ffffff';
      ctx.fillRect(fx + (Math.random() - 0.5) * 8, fy + (Math.random() - 0.5) * 8, 2, 2);
    }
  }

  // glowing streak sparks (replaces the 3x3 squares)
  function drawSparks() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life--;
      const sx = s.x - cameraX;
      const w = s.life > 18 ? 3 : 2;
      ctx.strokeStyle = s.color; ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, s.life / 12);
      ctx.beginPath(); ctx.moveTo(sx, s.y); ctx.lineTo(sx - s.vx * 2.2, s.y - s.vy * 2.2); ctx.stroke();
      if (s.life > 20) { ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 1, s.y - 1, 2, 2); }
      if (s.life <= 0) sparks.splice(i, 1);
    }
    // shockwave rings on big hits
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += 4.5; r.life--;
      ctx.globalAlpha = r.life / 16;
      ctx.strokeStyle = r.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(r.x - cameraX, r.y, r.r, r.r * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      if (r.life <= 0) rings.splice(i, 1);
    }
    ctx.restore();
  }

  // white impact flash on big slams / explosions
  function drawScreenFx() {
    if (shakeTimer >= 12 && shakeTimer > lastShake) flash = Math.max(flash, shakeTimer >= 18 ? 0.42 : 0.26);
    lastShake = shakeTimer;
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(255, 240, 255, ${flash})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      flash *= 0.72;
    }
  }

  return { spawn, apply, drawPowerup, drawDroppedArm, drawTNT, drawSparks, drawScreenFx, rings, NEW_TYPES };
})();

// Wrap addSparks so big bursts also throw a shockwave ring
(function () {
  const baseAddSparks = addSparks;
  // eslint-disable-next-line no-func-assign
  addSparks = function (x, y, color = '#ffd740', count = 14) {
    baseAddSparks(x, y, color, count);
    if (count >= 20) window.Game.Items.rings.push({ x, y: y + 20, r: 8, life: 16, color });
  };
})();
