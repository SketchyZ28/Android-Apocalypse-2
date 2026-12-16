// =========================================================
// PARTS-AND-INPUT.JS - 4P LOADOUTS, NAMES, G25 FILTER & INPUT
// =========================================================

window.Game.Catalog = {
  heads: new Array(
    { id: 'visor', name: 'CYBER VISOR' },
    { id: 'kirby', name: 'STAR PUFF' },
    { id: 'bluey', name: 'HEELER EARS' },
    { id: 'voxel', name: 'DIAMOND HELM' }
  ),
  arms: new Array(
    { id: 'saw', name: 'HYPER SAW', dmg: 22, range: 84, type: 'melee' },
    { id: 'laserBlaster', name: 'LASER BLASTER', dmg: 20, range: 520, type: 'laser' },
    { id: 'starRod', name: 'STAR ROD', dmg: 18, range: 420, type: 'star' },
    { id: 'diamondSword', name: 'DIAMOND BLADE', dmg: 28, range: 96, type: 'melee' },
    { id: 'balloonGun', name: 'KEEPY-UPPY GUN', dmg: 16, range: 360, type: 'balloon' }
  ),
  torsos: new Array(
    { id: 'synth', name: 'SYNTH ARMOR', hpBonus: 0, speedMult: 1.0 },
    { id: 'colossus', name: 'COLOSSUS MECH', hpBonus: 55, speedMult: 0.90 },
    { id: 'creeper', name: 'CREEPER BLOCK', hpBonus: 25, speedMult: 0.95 },
    { id: 'puff', name: 'STAR CHASSIS', hpBonus: 40, speedMult: 0.93 }
  ),
  legs: new Array(
    { id: 'cyber', name: 'CYBER LEGS' },
    { id: 'mechWalkers', name: 'MECH WALKERS' },
    { id: 'heavyTreads', name: 'HEAVY TREADS' },
    { id: 'hover', name: 'HOVER BOOTS' },
    { id: 'slime', name: 'SLIME BLOCKS' },
    { id: 'zoomies', name: 'ZOOMIES PAWS' }
  ),
  colors: new Array(
    { name: 'BLUEY CYAN', hex: '#00e5ff', accent: '#ffd740' },
    { name: 'KIRBY PINK', hex: '#ff4081', accent: '#ffd740' },
    { name: 'EMERALD BLOCK', hex: '#00e676', accent: '#00e5ff' },
    { name: 'SUNSET GOLD', hex: '#ffd740', accent: '#ff4081' }
  ),
  modes: new Array('HUMAN', 'CPU', 'OFF')
};
const NAMES_STORAGE_KEY = 'cyberJustice_playerNames';
function loadSavedNames() {
  try { return JSON.parse(localStorage.getItem(NAMES_STORAGE_KEY)) || new Array('P1', 'P2', 'P3', 'P4'); }
  catch (e) { return new Array('P1', 'P2', 'P3', 'P4'); }
}
const savedNames = loadSavedNames();

window.Game.SquadSlots = new Array(
  { slot: 0, label: savedNames[0] || 'P1', modeIdx: 0, headIdx: 2, armIdx: 4, torsoIdx: 0, legIdx: 5, colorIdx: 0 },
  { slot: 1, label: savedNames[1] || 'P2', modeIdx: 0, headIdx: 1, armIdx: 2, torsoIdx: 3, legIdx: 3, colorIdx: 1 },
  { slot: 2, label: savedNames[2] || 'P3', modeIdx: 1, headIdx: 3, armIdx: 3, torsoIdx: 1, legIdx: 1, colorIdx: 2 },
  { slot: 3, label: savedNames[3] || 'P4', modeIdx: 1, headIdx: 0, armIdx: 1, torsoIdx: 2, legIdx: 2, colorIdx: 3 }
);

function renderHangarCards() {
  const grid = document.getElementById('squadGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const cat = window.Game.Catalog;
  const pads = getValidGamepads();

  window.Game.SquadSlots.forEach((s, idx) => {
    const col = cat.colors[s.colorIdx];
    const modeName = cat.modes[s.modeIdx];
    const padTag = pads[idx] ? 'PAD OK' : (idx === 0 ? 'WASD/PAD' : (idx === 1 ? 'ARROWS/PAD' : 'NO PAD'));
    const card = document.createElement('div');
    card.className = 'pCard';
    card.style.borderColor = modeName === 'OFF' ? '#3a2e5c' : col.hex;
    card.style.opacity = modeName === 'OFF' ? '0.55' : '1';

    card.innerHTML = `
      <div class="pHeader">
        <input class="nameInput" data-name-slot="${idx}" maxlength="10" value="${s.label}" />
        <button class="cyberBtn" data-slot="${idx}" data-prop="mode">${modeName}</button>
      </div>
            <div class="previewSpacer">
        <canvas id="previewCanvas_${idx}" width="180" height="102" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none;"></canvas>
        <span style="position:relative; z-index:2;">${padTag}</span>
      </div>

      <div class="partRow"><div>HEAD: <span>${cat.heads[s.headIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="head">&gt;</button></div>
      <div class="partRow"><div>ARM: <span>${cat.arms[s.armIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="arm">&gt;</button></div>
      <div class="partRow"><div>BODY: <span>${cat.torsos[s.torsoIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="torso">&gt;</button></div>
      <div class="partRow"><div>LEGS: <span>${cat.legs[s.legIdx].name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="leg">&gt;</button></div>
      <div class="partRow"><div>NEON: <span style="color:${col.hex}">${col.name}</span></div><button class="cyberBtn" data-slot="${idx}" data-prop="color">&gt;</button></div>
    `;
    grid.appendChild(card);
  });
}

document.addEventListener('input', (e) => {
  const inp = e.target.closest('input.nameInput');
  if (!inp) return;
  const idx = Number(inp.getAttribute('data-name-slot'));
  const val = (inp.value || `P${idx + 1}`).toUpperCase().trim() || `P${idx + 1}`;
  window.Game.SquadSlots[idx].label = val;
  localStorage.setItem(NAMES_STORAGE_KEY, JSON.stringify(window.Game.SquadSlots.map(s => s.label)));
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.id === 'deployBtn' || btn.id === 'practiceBtn') {
    const overlay = document.getElementById('hangarOverlay');
    if (overlay) overlay.style.display = 'none';
    if (typeof window.Game.deploySquad === 'function') {
      window.Game.deploySquad(btn.id === 'practiceBtn');
    }
    return;
  }

  const slotAttr = btn.getAttribute('data-slot');
  const prop = btn.getAttribute('data-prop');
  if (slotAttr !== null && prop) {
    const s = window.Game.SquadSlots[Number(slotAttr)];
    const cat = window.Game.Catalog;
    if (prop === 'mode') s.modeIdx = (s.modeIdx + 1) % cat.modes.length;
    if (prop === 'head') s.headIdx = (s.headIdx + 1) % cat.heads.length;
    if (prop === 'arm') s.armIdx = (s.armIdx + 1) % cat.arms.length;
    if (prop === 'torso') s.torsoIdx = (s.torsoIdx + 1) % cat.torsos.length;
    if (prop === 'leg') s.legIdx = (s.legIdx + 1) % cat.legs.length;
    if (prop === 'color') s.colorIdx = (s.colorIdx + 1) % cat.colors.length;
    renderHangarCards();
  }
});

const keysDown = {};
const justPressed = { p1Atk: false, p1Grab: false, p1Jump: false, p2Atk: false, p2Grab: false, p2Jump: false };
const prevPadButtons = new Array({}, {}, {}, {});

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (!keysDown[k]) {
    if (k === 'j' || k === 'z') justPressed.p1Atk = true;
    if (k === 'k' || k === 'x') justPressed.p1Grab = true;
    if (k === ' ' || k === 'i') justPressed.p1Jump = true;
    if (k === 'n' || k === ',') justPressed.p2Atk = true;
    if (k === 'm' || k === '.') justPressed.p2Grab = true;
    if (k === 'enter' || k === '/') justPressed.p2Jump = true;
  }
  keysDown[k] = true;

  if (k === 'escape') {
    const overlay = document.getElementById('hangarOverlay');
    if (overlay) {
      overlay.style.display = 'flex';
      window.Game.mode = 'hangar';
      if (window.Game.Sound) window.Game.Sound.stopMusic();
      renderHangarCards();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keysDown[e.key.toLowerCase()] = false;
});
function getValidGamepads() {
  const rawPads = navigator.getGamepads ? navigator.getGamepads() : new Array();
  const valid = new Array();
  const ignoreWords = new Array(
    'g25', 'g27', 'g29', 'g920', 'g923', 'logitech',
    'wheel', 'pedal', 'handbrake', 'ebrake', 'shifter', 'thrustmaster', 'fanatec'
  );

  for (let i = 0; i < rawPads.length; i++) {
    const p = rawPads[i];
    if (!p || !p.connected) continue;
    const idLower = (p.id || '').toLowerCase();
    const isSimGear = ignoreWords.some(w => idLower.includes(w));
    if (isSimGear || p.buttons.length < 8) continue;
    valid.push(p);
  }
  return valid;
}

window.addEventListener('gamepadconnected', () => renderHangarCards());
window.addEventListener('gamepaddisconnected', () => renderHangarCards());
window.Game.readSlotInput = function (slotIndex) {
  let mx = 0; let my = 0;
  let attack = false; let kick = false; let grab = false; let jump = false; let jumpHeld = false;
  let crouch = false; let dash = false; let overdrive = false;

  if (slotIndex === 0) {
    if (keysDown['a']) mx -= 1;
    if (keysDown['d']) mx += 1;
    if (keysDown['w']) my -= 1;
    if (keysDown['s']) my += 1;
    if (justPressed.p1Atk) { attack = true; justPressed.p1Atk = false; }
    if (keysDown['u']) kick = true;
    if (justPressed.p1Grab) { grab = true; justPressed.p1Grab = false; }
    if (justPressed.p1Jump) { jump = true; justPressed.p1Jump = false; }
    if (keysDown[' '] || keysDown['i']) jumpHeld = true;
    if (keysDown['c']) crouch = true;
    if (keysDown['shift'] || keysDown['l']) dash = true;
    if (keysDown['q']) overdrive = true;
  }

  if (slotIndex === 1) {
    if (keysDown['arrowleft']) mx -= 1;
    if (keysDown['arrowright']) mx += 1;
    if (keysDown['arrowup']) my -= 1;
    if (keysDown['arrowdown']) my += 1;
    if (justPressed.p2Atk) { attack = true; justPressed.p2Atk = false; }
    if (keysDown['.']) kick = true;
    if (justPressed.p2Grab) { grab = true; justPressed.p2Grab = false; }
    if (justPressed.p2Jump) { jump = true; justPressed.p2Jump = false; }
    if (keysDown['enter'] || keysDown['/']) jumpHeld = true;
    if (keysDown['arrowdown'] && keysDown['control']) crouch = true;
    if (keysDown['control']) dash = true;
    if (keysDown['rightshift']) overdrive = true;
  }
  const pads = getValidGamepads();
  const pad = pads[slotIndex];
  if (pad) {
    const ax0 = pad.axes[0] || 0; const ax1 = pad.axes[1] || 0;
    if (Math.abs(ax0) > 0.22) mx = ax0;
    if (Math.abs(ax1) > 0.22) my = ax1;

    if (pad.buttons[14] && pad.buttons[14].pressed) mx = -1;
    if (pad.buttons[15] && pad.buttons[15].pressed) mx = 1;
    if (pad.buttons[12] && pad.buttons[12].pressed) my = -1;
    if (pad.buttons[13] && pad.buttons[13].pressed) my = 1;

    // X(2)=Arm Attack | A(0)=Dedicated Kick | B(1)=Grab/Slam/Revive | Y(3)=Jump/Throw
    // LB(4)/LT(6)/L3(10)=Crouch | RB(5)/RT(7)=Dash | R3(11)=Squad Overdrive
    const atkNow = !!(pad.buttons[2] && pad.buttons[2].pressed);
    const kickNow = !!(pad.buttons[0] && pad.buttons[0].pressed);
    const grabNow = !!(pad.buttons[1] && pad.buttons[1].pressed);
    const jumpNow = !!(pad.buttons[3] && pad.buttons[3].pressed);
    const leftShoulder = !!((pad.buttons[4] && pad.buttons[4].pressed) || (pad.buttons[6] && pad.buttons[6].pressed) || (pad.buttons[10] && pad.buttons[10].pressed));
    const rightShoulder = !!((pad.buttons[5] && pad.buttons[5].pressed) || (pad.buttons[7] && pad.buttons[7].pressed));
    const r3Now = !!(pad.buttons[11] && pad.buttons[11].pressed);

    if (leftShoulder) crouch = true;
    if (atkNow && !prevPadButtons[slotIndex].atk) attack = true;
    if (kickNow && !prevPadButtons[slotIndex].kick) kick = true;
    if (grabNow && !prevPadButtons[slotIndex].grab) grab = true;
    if (jumpNow && !prevPadButtons[slotIndex].jump) jump = true;
    if (jumpNow) jumpHeld = true;
    if (rightShoulder && !prevPadButtons[slotIndex].dash) dash = true;
    if (r3Now) overdrive = true;

    prevPadButtons[slotIndex].atk = atkNow;
    prevPadButtons[slotIndex].kick = kickNow;
    prevPadButtons[slotIndex].grab = grabNow;
    prevPadButtons[slotIndex].jump = jumpNow;
    prevPadButtons[slotIndex].dash = rightShoulder;
  }

  return { mx, my, attack, kick, grab, jump, jumpHeld, crouch, dash, overdrive };
};

renderHangarCards();
