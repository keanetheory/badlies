// ---------- 03b-sprites: procedural cartoon golfers and props for the gags. No assets, just canvas paths. ----------
const INK = '#07160e';
const SKIN = ['#f2c9a0', '#e0a878', '#c68642', '#8d5524', '#f6d7b8'], HAIR = ['#3a2a1a', '#1c1c1c', '#b5651d', '#d9b44a', '#9a9a9a'];
const skinOf = id => SKIN[hashStr(String(id || 'x')) % SKIN.length];
const hairOf = id => HAIR[hashStr('h' + String(id || 'x')) % HAIR.length];
const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
const backOut = t => { const c = 1.7; return Math.max(0, 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)); };

function ell(c, x, y, rx, ry, fill, stroke = INK, lw = 2, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function poly(c, pts, fill, stroke = INK, lw = 2, close = true) {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function rrect(c, x, y, w, h, r, fill, stroke = INK, lw = 2) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function limb(c, x1, y1, x2, y2, col, w) {
  c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = w + 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => clamp(Math.round(v * k), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }

// Body poses. Arm and leg angles are measured from straight down, positive swings forward (towards +x), so PI is straight up.
function poseOf(name, t, k = 0) {
  const w = Math.sin(t * 9), b = Math.abs(Math.sin(t * 7)), q = Math.sin(t * 15);
  switch (name) {
    case 'cheer': return { bob: -b * 10, la: 2.7 + q * .35, ra: 2.7 - q * .35, ll: .25 * w, rl: -.25 * w, face: 'grin', ca: 3 };
    case 'slump': return { lean: 3, bob: 2, la: .12, ra: .25, ll: .06, rl: -.06, face: 'sad', ca: .6, head: 3 };
    case 'shock': return { bob: -Math.min(1, t * 9) * 4, la: 1.5, ra: 1.7, ll: .18, rl: -.18, face: 'oh', ca: 2 };
    case 'rage': return { bob: -b * 2, la: 2.4 + q * .15, ra: 2.9 + q * .2, ll: .3, rl: -.3, face: 'mad', ca: 3.3 + q * .3 };
    case 'shrug': return { la: 1.15, ra: 1.15, ll: .08, rl: -.08, face: 'meh', ca: 1.5, bob: -Math.sin(t * 5) * 1.5 };
    case 'run': return { lean: 4, bob: -b * 4, la: -w * 1.1, ra: w * 1.1 + .4, ll: w * .9, rl: -w * .9, face: 'mad', ca: 3 };
    case 'walk': return { bob: -b * 1.5, la: -w * .5, ra: w * .5, ll: w * .6, rl: -w * .6, face: 'meh', ca: .4 };
    case 'dance': return { bob: -b * 6, lean: Math.sin(t * 7) * 3, la: 2.2 + Math.sin(t * 7) * .8, ra: 1.2 - Math.sin(t * 7) * .8, ll: Math.sin(t * 7) * .35, rl: -Math.sin(t * 7) * .35, face: 'grin', ca: 2.4 };
    case 'swing': { const a = lerp(-2.2, 2.4, smooth(clamp(k, 0, 1))); return { la: a, ra: a, ll: .1, rl: -.1, face: 'meh', ca: a + .1 }; }
    case 'chase': return { lean: 5, bob: -b * 5, la: -w * 1.1, ra: 2.9 + Math.sin(t * 18) * .3, ll: w * 1.0, rl: -w * 1.0, face: 'mad', ca: 3.1 + Math.sin(t * 18) * .5 };
    case 'flee': return { lean: 4, bob: -b * 5, la: 2.3 + Math.sin(t * 12) * .8, ra: 2 - Math.sin(t * 12) * .8, ll: w * 1.0, rl: -w * 1.0, face: 'oh', ca: 2.4 };
    case 'fleesmug': return { lean: 3, bob: -b * 4, la: -w * 1.1, ra: w * 1.1 + .3, ll: w * 1.0, rl: -w * 1.0, face: 'smug', ca: 1 };
    case 'huff': return { lean: 2, bob: Math.sin(t * 11) * 1.6, la: .3, ra: 1.1, ll: .08, rl: -.08, face: 'mad', ca: 1.6 };
    case 'limp': return { la: .35, ra: .35, ll: .12, rl: -.12, face: 'sad', ca: .5 };
    case 'curtsy': return { bob: Math.sin(t * 3) > 0 ? 5 : 0, la: .5, ra: .5, ll: .5, rl: -.2, face: 'smug', ca: .5 };
    case 'smug': return { bob: -Math.sin(t * 4) * 1.5, la: .35, ra: .6, ll: .08, rl: -.08, face: 'smug', ca: .9 };
    default: return { bob: Math.sin(t * 3) * 1, la: .15, ra: .35, ll: .06, rl: -.06, face: 'meh', ca: .55 };
  }
}
// What a character wears, by id. Everyone else gets the plain look.
const SHIRT_OF = { rev: '#1d1d22' };
function accessory(c, id, hx, hy, sx, sy, t) {
  switch (id) {
    case 'chad': rrect(c, hx - 7.5, hy - 3, 15, 4.5, 2, '#111'); c.fillStyle = '#9cf'; c.fillRect(hx - 5.5, hy - 2.2, 3.5, 1.4); break;
    case 'peggy': ell(c, hx - 1, hy - 11, 5, 4.2, '#c9c9d3'); for (let i = 0; i < 6; i++) ell(c, sx - 6 + i * 2.4, sy + 1.5 + Math.sin(i / 5 * Math.PI) * 2, 1.3, 1.3, '#fff', INK, 1); break;
    case 'gary': ell(c, hx, hy - 6.5, 8.5, 4, '#8a6f3c'); poly(c, [[hx - 1, hy - 5], [hx + 12, hy - 4], [hx + 11, hy - 2], [hx - 1, hy - 3]], '#6e5629', INK, 1.5); break;
    case 'margot': rrect(c, hx - 8, hy - 6.5, 16, 3.6, 1.8, '#f4f4ec', INK, 1.6); poly(c, [[hx + 4, hy - 4], [hx + 14, hy - 3], [hx + 12, hy - 1], [hx + 4, hy - 2]], '#f4f4ec', INK, 1.5); break;
    case 'tom': ell(c, hx, hy - 6, 8.6, 3.8, '#6b7280'); poly(c, [[hx - 1, hy - 5], [hx + 12, hy - 4], [hx + 11, hy - 2], [hx - 1, hy - 3]], '#555b66', INK, 1.5); c.fillStyle = '#eee'; c.beginPath(); c.arc(hx, hy + 1, 7.4, .15, Math.PI - .15); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); break;
    case 'bunny': ell(c, hx + 5, hy - 8, 4, 3, '#ff4f8b', INK, 1.4, .5); ell(c, hx + 11, hy - 6, 4, 3, '#ff4f8b', INK, 1.4, -.5); ell(c, hx + 8, hy - 7, 1.8, 1.8, '#ffd23f', INK, 1); break;
    case 'rev': rrect(c, sx - 2.4, sy - 1.5, 4.8, 4, 1, '#fff', INK, 1.2); break;
    case 'kev': c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(hx, hy - 1, 9, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); ell(c, hx - 9, hy, 2.6, 4, '#3fe0c5', INK, 1.4); ell(c, hx + 9, hy, 2.6, 4, '#3fe0c5', INK, 1.4); break;
  }
}
// Draw a golfer with their feet at (x, y). o = { u, t, k, pose, look: m|f|n, id, shirt, flip, alpha, noClub }.
// Returns where the right hand and the head ended up on screen, so props can attach to them.
function drawGolfer(c, x, y, o = {}) {
  const u = o.u || 1, t = o.t || 0, P = poseOf(o.pose || 'idle', t, o.k), f = o.flip ? -1 : 1, look = o.look || 'n', id = o.id || 'x';
  const shirt = SHIRT_OF[id] || o.shirt || '#ff4f8b', skin = skinOf(o.gid || id), hair = hairOf(o.gid || id), pants = look === 'f' ? shade(shirt, .62) : '#3a4a63';
  const rot = o.rot || 0, sy = o.sy || 1, tr = (lx, ly) => { const px = f * u * lx, py = u * sy * ly, cs = Math.cos(rot), sn = Math.sin(rot); return { x: x + px * cs - py * sn, y: y + px * sn + py * cs }; };
  c.save(); c.globalAlpha *= o.alpha == null ? 1 : o.alpha; c.translate(x, y); c.rotate(rot); c.scale(u * f, u * sy); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 1, 15, 4.2, 0, 0, TAU); c.fill();
  const bob = P.bob || 0, lean = P.lean || 0, hipY = -25 + bob, shY = -42 + bob, sx = lean * .6, hx = sx + (P.head ? P.head * .4 : 0), hy = shY - 10 + (P.head || 0) * .6;
  const leg = (a) => ({ x: Math.sin(a) * 25, y: Math.cos(a) * 25 });
  const lL = leg(P.ll || 0), lR = leg(P.rl || 0);
  limb(c, -3, hipY, -3 + lL.x, hipY + lL.y, pants, 5.5); ell(c, -3 + lL.x + 2, hipY + lL.y, 5, 2.8, '#27272e', INK, 1.5);
  limb(c, 3, hipY, 3 + lR.x, hipY + lR.y, pants, 5.5); ell(c, 3 + lR.x + 2, hipY + lR.y, 5, 2.8, '#27272e', INK, 1.5);
  const hand = (a, ox) => ({ x: sx + ox + Math.sin(a) * 17, y: shY + 3 + Math.cos(a) * 17 });
  const hl = hand(P.la || 0, -6);
  limb(c, sx - 6, shY + 3, hl.x, hl.y, shirt, 5); ell(c, hl.x, hl.y, 2.8, 2.8, skin, INK, 1.4);
  // torso (and skirt)
  poly(c, [[sx - 8, shY], [sx + 8, shY], [9, hipY + 2], [-9, hipY + 2]], shirt, INK, 2.2);
  if (look === 'f') poly(c, [[-9, hipY - 2], [9, hipY - 2], [14, hipY + 12], [-14, hipY + 12]], pants, INK, 2.2);
  // head
  if (look === 'f') { ell(c, hx - 2, hy - 1, 9.6, 9.8, hair); const sw = Math.sin(t * 6) * 2; ell(c, hx - 10 + sw, hy + 4, 3.4, 6.5, hair, INK, 1.8, .3); }
  ell(c, hx, hy, 8.6, 8.8, skin);
  if (look === 'm') { c.fillStyle = hair; c.beginPath(); c.ellipse(hx, hy - 3.6, 8.7, 5.4, 0, Math.PI, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
  else if (look === 'f') { c.fillStyle = hair; c.beginPath(); c.ellipse(hx, hy - 3.4, 8.9, 5.8, 0, Math.PI * 1.02, Math.PI * 1.98); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
  else { c.fillStyle = hair; c.beginPath(); c.moveTo(hx - 5, hy - 7); c.lineTo(hx - 1, hy - 14); c.lineTo(hx + 2, hy - 8); c.lineTo(hx + 6, hy - 13); c.lineTo(hx + 7, hy - 6); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); }
  // face
  const fc = P.face, ey = hy + 0.5;
  if (fc === 'oh') { ell(c, hx - 3.2, ey, 2.2, 2.6, '#fff', INK, 1.2); ell(c, hx + 3.2, ey, 2.2, 2.6, '#fff', INK, 1.2); c.fillStyle = INK; c.fillRect(hx - 3.6, ey - .6, 1.4, 1.4); c.fillRect(hx + 2.8, ey - .6, 1.4, 1.4); ell(c, hx, hy + 5, 2.2, 3, '#4a1010', INK, 1.2); }
  else {
    c.fillStyle = INK; c.beginPath(); c.arc(hx - 3, ey, 1.25, 0, TAU); c.arc(hx + 3, ey, 1.25, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath();
    if (fc === 'grin') { c.moveTo(hx - 3.4, hy + 3.4); c.quadraticCurveTo(hx, hy + 8.5, hx + 3.4, hy + 3.4); c.fillStyle = '#fff'; c.fill(); }
    else if (fc === 'sad') { c.moveTo(hx - 3, hy + 5.6); c.quadraticCurveTo(hx, hy + 3, hx + 3, hy + 5.6); c.moveTo(hx - 5, ey - 3); c.lineTo(hx - 1.5, ey - 4.2); c.moveTo(hx + 5, ey - 3); c.lineTo(hx + 1.5, ey - 4.2); }
    else if (fc === 'mad') { c.moveTo(hx - 3.4, hy + 5.4); c.lineTo(hx + 3.4, hy + 5.4); c.moveTo(hx - 5, ey - 4); c.lineTo(hx - 1.2, ey - 2.2); c.moveTo(hx + 5, ey - 4); c.lineTo(hx + 1.2, ey - 2.2); }
    else if (fc === 'smug') { c.moveTo(hx - 3, hy + 4.4); c.quadraticCurveTo(hx + 1, hy + 6.5, hx + 4, hy + 3.6); c.moveTo(hx + 1.5, ey - 3.6); c.lineTo(hx + 5, ey - 3.6); }
    else { c.moveTo(hx - 2.6, hy + 4.8); c.lineTo(hx + 2.6, hy + 4.8); }
    c.stroke();
  }
  accessory(c, o.id, hx, hy, sx, shY, t);
  // right arm and club
  const hr = hand(P.ra || 0, 6), ca = P.ca == null ? .5 : P.ca;
  limb(c, sx + 6, shY + 3, hr.x, hr.y, shirt, 5);
  const ce = { x: hr.x + Math.sin(ca) * 30, y: hr.y + Math.cos(ca) * 30 };
  if (!o.noClub) { limb(c, hr.x, hr.y, ce.x, ce.y, '#c9ccd2', 1.6); ell(c, ce.x + Math.sin(ca + 1.5) * 2, ce.y + Math.cos(ca + 1.5) * 2, 4.4, 2.4, '#4b5563', INK, 1.4, -ca); }
  ell(c, hr.x, hr.y, 2.8, 2.8, skin, INK, 1.4);
  c.restore();
  return { rh: tr(hr.x, hr.y), head: tr(hx, hy), club: tr(ce.x, ce.y) };
}

// ---------- props ----------
function droplets(c, x, y, p, u, n = 10, col = '#dff3ff', spread = 80, up = 56) {
  if (p <= 0 || p >= 1) return; const r = mulberry32(7);
  for (let i = 0; i < n; i++) { const vx = (r() - .5) * spread * u, vy = (up * (.6 + r() * .7)) * u, q = p; c.globalAlpha = 1 - q * q; ell(c, x + vx * q, y - vy * 4 * q * (1 - q), 2.2 * u, 2.2 * u, col, INK, 1); }
  c.globalAlpha = 1;
}
function rings(c, x, y, p, u, n = 2, col = '255,255,255') {
  for (let i = 0; i < n; i++) { const q = clamp(p - i * .22, 0, 1); if (q <= 0 || q >= 1) continue; c.strokeStyle = `rgba(${col},${1 - q})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, (8 + q * 40) * u, (4 + q * 20) * u, 0, 0, TAU); c.stroke(); }
}
function puffs(c, x, y, p, u, n = 7, col = '#e6d8b0', size = 9, rise = 26) {
  if (p <= 0 || p >= 1) return; const r = mulberry32(11);
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = (6 + r() * 20) * u * p; c.globalAlpha = (1 - p) * .9; ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d * .5 - rise * u * p, (size * (.5 + r()) * (.4 + p)) * u, (size * (.5 + r()) * (.4 + p)) * u, col, INK, 1.2); }
  c.globalAlpha = 1;
}
function sparkStar(c, x, y, r, rot, fill = '#FFD23F') {
  c.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * .42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke();
}
function confetti(c, x, y, p, u, n = 26) {
  if (p <= 0 || p >= 1) return; const r = mulberry32(5), cols = ['#FF4F8B', '#FFD23F', '#7FC8F8', '#3fe0c5', '#fff'];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.2, v = (80 + r() * 120) * u, px = x + Math.cos(a) * v * p, py = y + Math.sin(a) * v * p + 150 * u * p * p; c.save(); c.translate(px, py); c.rotate(r() * TAU + p * 9 * (r() - .5)); c.globalAlpha = 1 - p * p; c.fillStyle = cols[i % 5]; c.fillRect(-3 * u, -1.6 * u, 6 * u, 3.2 * u); c.restore(); }
  c.globalAlpha = 1;
}
function wrapText(c, text, maxW) { const words = text.split(' '), lines = []; let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } lines.push(line); return lines; }
// Everything drawn over the stage in a frame claims a rectangle (centre x, y; size w, h). A later bubble or caption that would land on one is
// nudged up or down to the nearest free spot, and remembered by its text so it doesn't jump about from frame to frame. Returns the nudge.
function claim(key, x, y, w, h) {
  const S = G.slots; if (!S) return 0;
  const M = G.slotMemo || (G.slotMemo = {}), top = STAGE_TOP + 2, bot = stageBottom() + 40, step = h + 8;
  const hit = dy => S.some(r => Math.abs(x - r.x) < (w + r.w) / 2 + 4 && Math.abs(y + dy - r.y) < (h + r.h) / 2 + 4);
  const inside = dy => y + dy - h / 2 >= top && y + dy + h / 2 <= bot;
  let dy = M[key];
  if (dy === undefined || hit(dy)) {
    dy = null;
    for (const n of [0, -1, 1, -2, 2, -3, 3, -4, 4]) { if (!hit(n * step) && inside(n * step)) { dy = n * step; break; } }
    if (dy === null) dy = inside(0) ? 0 : (y - h / 2 < top ? top - (y - h / 2) : bot - (y + h / 2));
    M[key] = dy;
  }
  S.push({ x, y: y + dy, w, h }); return dy;
}
// Speech bubble with its tail pointing at (tx, ty). (x, y) is the bubble's bottom centre.
function bubble(c, x, y, text, p, u, tx, ty, w = 150) {
  if (p <= 0) return; text = tidy(text); const s = backOut(clamp(p, 0, 1));
  c.save(); c.font = `700 ${13 * u}px "Bricolage Grotesque", system-ui, sans-serif`;
  const lines = wrapText(c, text, w * u), lh = 15 * u, bw = Math.max(...lines.map(l => c.measureText(l).width)) + 18 * u, bh = lines.length * lh + 12 * u;
  x = clamp(x, bw / 2 + 6, (G.cw || 360) - bw / 2 - 6); y += claim('b:' + text, x, y - bh / 2 - 4 * u, bw, bh + 8 * u); c.translate(x, y); c.scale(s, s);
  const bx = -bw / 2, by = -bh, tipx = clamp((tx == null ? x : tx) - x, -bw / 2 + 8, bw / 2 - 8), tipy = (ty == null ? y + 12 * u : ty) - y;
  c.beginPath(); c.roundRect(bx, by, bw, bh, 10 * u); c.moveTo(tipx - 6 * u, 0); c.lineTo(tipx, Math.max(8 * u, tipy)); c.lineTo(tipx + 6 * u, 0);
  c.fillStyle = '#F6FBF1'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = '#F6FBF1'; c.fillRect(tipx - 5.5 * u, -2.5, 11 * u, 5);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, 0, by + 6 * u + lh * (i + .5)));
  c.restore();
}
// Big comic caption that pops in and wobbles.
function caption(c, text, x, y, p, u, col = '#FFD23F', size = 32) {
  if (p <= 0) return; text = tidy(text); const s = backOut(clamp(p * 1.6, 0, 1)), a = p > .86 ? 1 - (p - .86) / .14 : 1;
  c.save(); c.globalAlpha = Math.max(0, a); c.font = `${size * u}px Shrikhand, "Cooper Black", Georgia, serif`;
  const tw = c.measureText(text).width, cwid = G.cw || 360; if (tw > cwid - 24) c.font = `${size * u * (cwid - 24) / tw}px Shrikhand, "Cooper Black", Georgia, serif`;
  x = clamp(x, tw / 2 * Math.min(1, (cwid - 24) / tw) + 12, cwid - tw / 2 * Math.min(1, (cwid - 24) / tw) - 12);
  y += claim('c:' + text, x, y, Math.min(tw, cwid - 24) + 10, size * u * 1.2 + 8);
  c.translate(x, y); c.rotate(-.07 + Math.sin(p * 14) * .012); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = 8 * u; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = col; c.fillText(text, 0, 0);
  c.restore();
}
function eyesAt(c, x, y, look, u, r = 5.4, wide = false) {
  for (const dx of [-r * 1.05, r * 1.05]) { ell(c, x + dx * u, y, r * u, (wide ? r * 1.25 : r) * u, '#fff', INK, 1.8); c.fillStyle = INK; c.beginPath(); c.arc(x + dx * u + look.x * r * .55 * u, y + look.y * r * .55 * u, r * .42 * u, 0, TAU); c.fill(); }
}
function fishSprite(c, x, y, u, rot, open, col = '#ff9d3f') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(u, u);
  poly(c, [[-14, 0], [-27, -10], [-25, 0], [-27, 10]], shade(col, .85), INK, 2);
  ell(c, 0, 0, 17, 10, col, INK, 2.2);
  c.fillStyle = '#fff4d6'; c.beginPath(); c.ellipse(1, 3, 12, 5, 0, 0, Math.PI); c.fill();
  poly(c, [[-3, -8], [3, -16], [8, -8]], shade(col, .85), INK, 1.8);
  if (open) { poly(c, [[13, -4], [22, 0], [13, 4]], '#4a1010', INK, 1.8); } else { c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.moveTo(14, 1); c.lineTo(19, 1); c.stroke(); }
  ell(c, 8, -3.5, 3.2, 3.2, '#fff', INK, 1.4); c.fillStyle = INK; c.beginPath(); c.arc(9, -3.5, 1.4, 0, TAU); c.fill();
  c.restore();
}
function cowSprite(c, x, y, u, flip, headBob = 0) {
  c.save(); c.translate(x, y); c.scale(u * (flip ? -1 : 1), u);
  for (const lx of [-16, -9, 9, 16]) limb(c, lx, -12, lx, 0, '#f4f4ec', 4);
  ell(c, 0, -22, 25, 14, '#f7f7f0', INK, 2.2); ell(c, -8, -26, 7, 5, '#2b2b30', null); ell(c, 10, -19, 6, 4.5, '#2b2b30', null);
  ell(c, 8, -10, 5, 3.5, '#ffb3c1', INK, 1.4);
  c.save(); c.translate(25, -30 + headBob); ell(c, 5, 2, 10, 8.5, '#f7f7f0', INK, 2.2); ell(c, 11, 6, 6, 4.4, '#ffb3c1', INK, 1.6); poly(c, [[-1, -6], [-5, -14], [2, -9]], '#f7f7f0', INK, 1.6); ell(c, 4, -1, 2, 2, '#fff', INK, 1); c.fillStyle = INK; c.beginPath(); c.arc(4.6, -1, 1, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-25, -26); c.quadraticCurveTo(-34, -20, -30, -8); c.stroke();
  c.restore();
}
function crabSprite(c, x, y, u, t, claws = 0) {
  c.save(); c.translate(x, y); c.scale(u, u);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const w = Math.sin(t * 22 + i * 1.7 * s) * 2; limb(c, s * 8, -4, s * (15 + i * 2), 2 + w, '#e0442f', 2.2); }
  ell(c, 0, -7, 11, 7.5, '#f0583f', INK, 2.2);
  for (const s of [-1, 1]) { limb(c, s * 9, -9, s * 15, -16 - claws * 6, '#f0583f', 3); ell(c, s * 16, -19 - claws * 8, 5, 4, '#f0583f', INK, 2); poly(c, [[s * 16, -19 - claws * 8], [s * 20, -25 - claws * 8], [s * 13, -23 - claws * 8]], '#f0583f', INK, 1.5); limb(c, s * 4, -13, s * 5, -18, '#f0583f', 1.6); ell(c, s * 5, -19, 2.4, 2.4, '#fff', INK, 1.2); }
  c.restore();
}
function snailSprite(c, x, y, u, t, flip) {
  c.save(); c.translate(x, y); c.scale(u * (flip ? -1 : 1), u);
  const sq = Math.sin(t * 5) * 1.4; poly(c, [[-12, 0], [10 + sq, 0], [15 + sq, -6], [12 + sq, -14], [8, -6], [-12, -3]], '#d9c58a', INK, 2);
  limb(c, 13 + sq, -12, 17 + sq, -20, '#d9c58a', 1.8); limb(c, 10 + sq, -11, 11 + sq, -20, '#d9c58a', 1.8); ell(c, 17 + sq, -21, 1.8, 1.8, '#fff', INK, 1); ell(c, 11 + sq, -21, 1.8, 1.8, '#fff', INK, 1);
  ell(c, -3, -10, 10, 10, '#c0793c', INK, 2.2); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.arc(-3, -10, 6, 0, 4.6); c.arc(-3, -10, 2.6, 0, 4.2); c.stroke();
  c.restore();
}
function rabbitSprite(c, x, y, u, t, flip) {
  c.save(); c.translate(x, y - Math.abs(Math.sin(t * 12)) * 9 * u); c.scale(u * (flip ? -1 : 1), u);
  ell(c, -9, -5, 4.5, 4.5, '#fff', INK, 1.6); ell(c, 0, -7, 10, 7, '#c9b8a0', INK, 2); ell(c, 9, -12, 5.5, 5, '#c9b8a0', INK, 2);
  ell(c, 8, -21, 2.2, 6.5, '#c9b8a0', INK, 1.6, .15); ell(c, 12, -20, 2.2, 6.5, '#c9b8a0', INK, 1.6, -.1); ell(c, 11, -12.5, 1.1, 1.1, INK, null);
  c.restore();
}
function planeSprite(c, x, y, u, t) {
  c.save(); c.translate(x, y); c.scale(u, u);
  poly(c, [[-22, -2], [-34, -12], [-30, 0], [-22, 2]], '#c8243b', INK, 2); ell(c, 0, 0, 24, 8, '#f4f4ec', INK, 2.2);
  poly(c, [[-4, 0], [-12, 14], [6, 4]], '#c8243b', INK, 2); ell(c, 8, -3, 6, 3.6, '#7fc8f8', INK, 1.4);
  c.save(); c.translate(25, 0); c.scale(.4, 1); ell(c, 0, 0, 3, 11 * Math.abs(Math.cos(t * 40)) + 2, '#fff8', null); c.restore();
  c.restore();
}
function drawBallBig(c, x, y, r, face, t, mood) {
  r = Math.max(.2, r);
  ell(c, x, y, r, r, '#fff', INK, 2.2);
  c.fillStyle = INK; if (mood === 'dead') { c.strokeStyle = INK; c.lineWidth = 1.6; for (const dx of [-r * .35, r * .35]) { c.beginPath(); c.moveTo(x + dx - 2, y - 3); c.lineTo(x + dx + 2, y + 1); c.moveTo(x + dx + 2, y - 3); c.lineTo(x + dx - 2, y + 1); c.stroke(); } }
  else { c.beginPath(); c.arc(x - r * .35, y - r * .15, r * .14, 0, TAU); c.arc(x + r * .35, y - r * .15, r * .14, 0, TAU); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath();
  if (mood === 'tired') { c.moveTo(x - r * .3, y + r * .45); c.quadraticCurveTo(x, y + r * .15, x + r * .3, y + r * .45); }
  else if (mood === 'oh') { c.ellipse(x, y + r * .4, r * .16, r * .22, 0, 0, TAU); }
  else { c.moveTo(x - r * .3, y + r * .35); c.lineTo(x + r * .3, y + r * .35); }
  c.stroke();
}
