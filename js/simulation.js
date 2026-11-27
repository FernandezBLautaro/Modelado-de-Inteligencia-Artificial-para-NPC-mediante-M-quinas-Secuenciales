/* Simulación 2D */
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const W = cv.width;
const Ht = cv.height;
const npc = { x: 120, y: 110, tx: 0, ty: 0 };
const pl = { x: 470, y: 320, s: 22 };
const route = [[120, 110], [520, 110], [520, 340], [120, 340]];
let wp = 0;
let seen = null;
let corner = [40, 40];
let pulse = 0;
let tAcc = 0;
let wasSees = false;
let wasR = false;
let dragging = false;

function onEnter(a, b) {
  if (b === A) seen = { x: pl.x, y: pl.y };
  if (b === H && a !== H) {
    corner = [[40, 40], [W - 40, 40], [40, Ht - 40], [W - 40, Ht - 40]]
      .sort((m, n) => Math.hypot(n[0] - pl.x, n[1] - pl.y) - Math.hypot(m[0] - pl.x, m[1] - pl.y))[0];
  }
}

function resetSimulationState() {
  npc.x = 120;
  npc.y = 110;
  wp = 0;
  seen = null;
  corner = [40, 40];
  pulse = 0;
  tAcc = 0;
  wasSees = false;
  wasR = false;
}

function moveTo(x, y, sp) {
  const dx = x - npc.x;
  const dy = y - npc.y;
  const d = Math.hypot(dx, dy);
  if (d > sp) {
    npc.x += dx / d * sp;
    npc.y += dy / d * sp;
  } else {
    npc.x = x;
    npc.y = y;
  }
  return d;
}

function physics(dt) {
  const k = dt / 16.7;
  if (state === P) {
    const [x, y] = route[wp];
    if (moveTo(x, y, 1.4 * k) < 2) wp = (wp + 1) % route.length;
  } else if (state === A) {
    if (seen) {
      if (moveTo(seen.x, seen.y, 0.9 * k) < 3) seen = null;
    } else {
      npc.x += Math.cos(performance.now() / 500) * 0.4 * k;
      npc.y += Math.sin(performance.now() / 420) * 0.4 * k;
    }
  } else if (state === C) {
    moveTo(pl.x, pl.y, 2.3 * k);
  } else if (state === T) {
    const d = Math.hypot(pl.x - npc.x, pl.y - npc.y);
    if (d > 44) moveTo(pl.x, pl.y, 2.3 * k);
    pulse += dt / 300;
  } else {
    moveTo(corner[0], corner[1], 3.2 * k);
  }
}

function sensors(dt) {
  if (!document.getElementById('auto').checked) {
    wasSees = false;
    wasR = false;
    tAcc = 0;
    return;
  }
  const d = Math.hypot(pl.x - npc.x, pl.y - npc.y);
  const sees = d < 170;
  const inR = d < 46;
  if (sees && !wasSees) step('v');
  if (!sees && wasSees) step('p');
  if (inR && !wasR) step('r');
  wasSees = sees;
  wasR = inR;
  tAcc += dt;
  if (tAcc > 4500) {
    tAcc = 0;
    step('t');
  }
}

function draw() {
  ctx.clearRect(0, 0, W, Ht);
  ctx.strokeStyle = '#131b2c';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, Ht); ctx.stroke(); }
  for (let y = 0; y < Ht; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = '#1e2a44';
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  route.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  route.forEach(([x, y]) => { ctx.fillStyle = '#2a3a5f'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); });
  if (state === H) { ctx.strokeStyle = '#a36bff55'; ctx.strokeRect(corner[0] - 26, corner[1] - 26, 52, 52); }
  const col = COL[state];
  if (document.getElementById('auto').checked) {
    ctx.strokeStyle = col + '44';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(npc.x, npc.y, 170, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state === A && seen) { ctx.strokeStyle = '#ffd23f88'; ctx.beginPath(); ctx.arc(seen.x, seen.y, 10, 0, 7); ctx.stroke(); }
  if (state === T) {
    const r = 20 + Math.abs(Math.sin(pulse)) * 26;
    ctx.strokeStyle = 'rgba(255,77,94,' + (1 - Math.abs(Math.sin(pulse)) * 0.7) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(npc.x, npc.y, r, 0, 7);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  ctx.shadowColor = col;
  ctx.shadowBlur = 18;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(npc.x, npc.y, 17, 0, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e4e9f5';
  ctx.font = '600 11px Inter,Roboto,sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state, npc.x, npc.y - 26);
  ctx.shadowColor = '#3b82f6';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(pl.x - pl.s / 2, pl.y - pl.s / 2, pl.s, pl.s);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#8592b0';
  ctx.fillText('Jugador', pl.x, pl.y + 26);
}

let last = performance.now();
(function loop(now) {
  const dt = Math.min(50, now - last);
  last = now;
  sensors(dt);
  physics(dt);
  draw();
  requestAnimationFrame(loop);
})(last);

function pt(e) {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * Ht / r.height];
}

function setPl(e) {
  const [x, y] = pt(e);
  pl.x = Math.max(12, Math.min(W - 12, x));
  pl.y = Math.max(12, Math.min(Ht - 12, y));
}

cv.addEventListener('pointerdown', (e) => { dragging = true; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; setPl(e); });
cv.addEventListener('pointermove', (e) => { if (dragging) setPl(e); });
cv.addEventListener('pointerup', () => { dragging = false; cv.style.cursor = 'grab'; });
cv.addEventListener('keydown', (e) => {
  const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
  if (m) {
    e.preventDefault();
    pl.x = Math.max(12, Math.min(W - 12, pl.x + m[0]));
    pl.y = Math.max(12, Math.min(Ht - 12, pl.y + m[1]));
  }
});
