// =========================================================
// PARTS-AND-INPUT.JS - CLEAN CATALOG, HANGAR & INPUT
// =========================================================

window.Game.Catalog = {
  modes: new Array('HUMAN', 'CPU', 'OFF'),
  heads: new Array(
    { id: 'visor', name: 'CYBER VISOR' },
    { id: 'bluey', name: 'HEELER EARS' },
    { id: 'kirby', name: 'STAR PUFF' },
    { id: 'voxel', name: 'DIAMOND HELM' }
  ),
  arms: new Array(
    { id: 'saw', name: 'HYPER SAW', dmg: 22, range: 84, type: 'melee' },
    { id: 'flamethrower', name: 'FLAMETHROWER', dmg: 14, range: 215, type: 'flame' },
    { id: 'laserBlaster', name: 'LASER BLASTER', dmg: 20, range: 520, type: 'laser' },
    { id: 'starRod', name: 'STAR ROD', dmg: 18, range: 420, type: 'star' },
    { id: 'diamondSword', name: 'DIAMOND BLADE', dmg: 28, range: 96, type: 'melee' },
    { id: 'balloonGun', name: 'KEEPY-UPPY GUN', dmg: 16, range: 360, type: 'balloon' }
  ),
  torsos: new Array(
    { id: 'synth', name: 'SYNTH ARMOR', hpBonus: 0, speedMult: 1.0 },
    { id: 'creeper', name: 'CREEPER BLOCK', hpBonus: 45, speedMult: 0.9 },
    { id: 'puff', name: 'STAR CHASSIS', hpBonus: -15, speedMult: 1.18 },
    { id: 'colossus', name: 'COLOSSUS MECH', hpBonus: 80, speedMult: 0.82 }
  ),
  legs: new Array(
    { id: 'cyber', name: 'CYBER BOOTS' },
    { id: 'mechWalkers', name: 'MECH WALKERS' },
    { id: 'heavyTreads', name: 'HEAVY TREADS' },
    { id: 'hover', name: 'HOVER JETS' },
    { id: 'zoomies', name: 'ZOOMIES PAWS' },
    { id: 'slime', name: 'SLIME BOOTS' },
    { id: 'jetBoots', name: 'JET BOOTS' },
    { id: 'rollerSkates', name: 'ROLLER SKATES' },
    { id: 'iceSkates', name: 'ICE SKATES' }
  ),
  colors: new Array(
    { name: 'ELECTRIC CYAN', hex: '#00e5ff', accent: '#ffd740' },
    { name: 'HOT MAGENTA', hex: '#ff4081', accent: '#00e5ff' },
    { name: 'EMERALD NEON', hex: '#00e676', accent: '#ffd740' },
    { name: 'SUNSET GOLD', hex: '#ffd740', accent: '#ff4081' }
  )
};

window.Game.SquadSlots = new Array(
  { label: 'P1', modeIdx: 0, headIdx: 1, armIdx: 0, torsoIdx: 0, legIdx: 4, colorIdx: 0 },
  { label: 'P2', modeIdx: 0, headIdx: 2, armIdx: 1, torsoIdx: 2, legIdx: 3, colorIdx: 1 },
  { label: 'P3', modeIdx: 1, headIdx: 3, armIdx: 4, torsoIdx: 3, legIdx: 1, colorIdx: 2 },
  { label: 'P4', modeIdx: 1, headIdx: 0, armIdx: 2, torsoIdx: 1, legIdx: 2, colorIdx: 3 }
);

function getValidGamepads() {
  if (!navigator.getGamepads) return new Array();
  const raw = navigator.getGamepads();
  const valid = new Array();
  for (let i = 0; i < raw.length; i++) {
    const gp = raw[i];
    if (!gp || !gp.connected) continue;
    const id = (gp.id || '').toLowerCase();
    if (id.includes('g25') || id.includes('wheel') || id.includes('pedal') || id.includes('handbrake') || id.includes('flight')) continue;
    valid.push(gp);
  }
  return valid;
}

function renderHangarCards() {
  const container = document.getElementById('squadGrid');
  if (!container) return;
  const cat = window.Game.Catalog;
  const pads = getValidGamepads();
  container.innerHTML = '';

  window.Game.SquadSlots.forEach((s, idx) => {
    const col = cat.colors[s.colorIdx];
    const modeName = cat.modes[s.modeIdx];
    const padTag = pads[idx] ? 'PAD OK' : (idx === 0 ? 'WASD / PAD 1' : (idx === 1 ? 'ARROWS / PAD 2' : 'AI / PAD'));

    const card = document.createElement('div');
    card.className = 'pCard';
    card.style.borderColor = modeName === 'OFF' ? '#444' : col.hex;
    card.style.opacity = modeName === 'OFF' ? '0.45' : '1';
    card.innerHTML = `
      <div class="pHeader">
        <input class="nameInput" data-slot="${idx}" value="${s.label}" maxlength="10" style="color:${col.hex}" />
        <button class="cyberBtn" data-slot="${idx}" data-prop="mode">${modeName}</button>
      </div>
      <div class="previewSpacer">${padTag}</div>
      <div class="partRow"><div>HEAD: <span>${cat.heads[s.headIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="head">&gt;</button></div>
      <div class="partRow"><div>ARM: <span>${cat.arms[s.armIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="arm">&gt;</button></div>
      <div class="partRow"><div>BODY: <span>${cat.torsos[s.torsoIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="torso">&gt;</button></div>
      <div class="partRow"><div>LEGS: <span>${cat.legs[s.legIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="leg">&gt;</button></div>
      <div class="partRow"><div>NEON: <span style="color:${col.hex}">${col.name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="color">&gt;</button></div>
    `;
    container.appendChild(card);
  });
}

document.addEventListener('input', (e) => {
  if (e.target.classList.contains('nameInput')) {
    const slot = parseInt(e.target.getAttribute('data-slot'), 10);
    window.Game.SquadSlots[slot].label = (e.target.value || `P${slot + 1}`).toUpperCase();
  }
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.id === 'deployBtn' || btn.id === 'practiceBtn') {
    document.getElementById('hangarOverlay').style.display = 'none';
    if (window.Game.deploySquad) window.Game.deploySquad(btn.id === 'practiceBtn');
    return;
  }
  const slotAttr = btn.getAttribute('data-slot');
  const prop = btn.getAttribute('data-prop');
  if (slotAttr === null || !prop) return;

  const s = window.Game.SquadSlots[parseInt(slotAttr, 10)];
  const cat = window.Game.Catalog;
  if (prop === 'mode') s.modeIdx = (s.modeIdx + 1) % cat.modes.length;
  if (prop === 'head') s.headIdx = (s.headIdx + 1) % cat.heads.length;
  if (prop === 'arm') s.armIdx = (s.armIdx + 1) % cat.arms.length;
  if (prop === 'torso') s.torsoIdx = (s.torsoIdx + 1) % cat.torsos.length;
  if (prop === 'leg') s.legIdx = (s.legIdx + 1) % cat.legs.length;
  if (prop === 'color') s.colorIdx = (s.colorIdx + 1) % cat.colors.length;
  renderHangarCards();
});
// Keyboard + gamepad reading, remapping and the CONTROLS menu now live in input.js
window.addEventListener('gamepadconnected', () => renderHangarCards());
window.addEventListener('gamepaddisconnected', () => renderHangarCards());

renderHangarCards();
