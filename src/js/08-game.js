// ---------- 08-game: the play screen ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ABORT = Symbol('abort');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const G = { R: null, run: 0, cam: { x: 0, y: 0, s: 1 }, camT: { x: 0, y: 0, s: 1 }, turn: null, anim: null, fx: [], img: null, green: null, skip: false, overview: false, cw: 0, ch: 0, cyU: 0, dpr: 1, xp: {}, onEnd: null, hooks: {} };
const TOP_PAD = 104, BOTTOM_PAD = 190;
// Where text and animation are allowed to go, so nothing lands on top of anything else:
//   top lane  (LANE_Y to STAGE_TOP): everything that is read, never watched. The sarcastic subtitle is drawn here while an animation plays.
//             Toasts and rival chatter (the HTML #lanes box) sit in the same place, in separate rows, and are held back while an animation plays.
//   stage     (STAGE_TOP to stageBottom()): the animation. Its own bubbles and captions are nudged apart by claim() in 03b-sprites.js.
const LANE_Y = TOP_PAD + 4, LANE_H = 52, STAGE_TOP = LANE_Y + LANE_H + 8;
const stageBottom = () => G.ch - BOTTOM_PAD + 24;

function resizeCanvas() {
  const cv = $('cv'); G.cw = cv.clientWidth || 360; G.ch = cv.clientHeight || 640; G.dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(G.cw * G.dpr); cv.height = Math.round(G.ch * G.dpr);
  G.cyU = TOP_PAD + Math.max(120, G.ch - TOP_PAD - BOTTOM_PAD) / 2;
}
function frame(pts, pad = 22, minSpan = 60, snap = false) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) { if (!p) continue; a = Math.min(a, p.x); b = Math.min(b, p.y); c = Math.max(c, p.x); d = Math.max(d, p.y); }
  const bw = Math.max(c - a + pad * 2, minSpan), bh = Math.max(d - b + pad * 2, minSpan), uh = Math.max(120, G.ch - TOP_PAD - BOTTOM_PAD);
  G.camT = { x: (a + c) / 2, y: (b + d) / 2, s: clamp(Math.min(G.cw / bw, uh / bh), .4, 60) };
  if (snap) G.cam = { ...G.camT };
}

// ---------- drawing ----------
function ballColor(b) { const R = G.R, p = R.players[b.owner]; return p.human ? '#ffffff' : p.color; }
function drawBall(c, x, y, r, col, ring) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + r * .5, y + r * .55, r, r * .7, 0, 0, TAU); c.fill();
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.lineWidth = 1.5; c.strokeStyle = 'rgba(0,0,0,.65)'; c.stroke();
  if (ring) { c.strokeStyle = '#FF4F8B'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke(); }
}
function tag(c, x, y, text) {
  c.font = '600 12px "Bricolage Grotesque", system-ui, sans-serif'; const w = c.measureText(text).width + 12;
  c.fillStyle = 'rgba(6,20,12,.8)'; c.beginPath(); c.roundRect(x - w / 2, y - 30, w, 18, 6); c.fill();
  c.fillStyle = '#EAF6E2'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y - 20.5);
}
function animState(a, now) {
  const e = Math.max(0, now - a.t0), r = a.res;
  if (r.putt) { const i = Math.min(r.pts.length - 1, Math.floor(e / 1000 * a.rate / .02)); return { p: r.pts[i], z: 0, done: i >= r.pts.length - 1 }; }
  if (e < a.flight) {
    const t = e / a.flight, al = r.aimLand; // a swerving ball sets off at the target, then hooks or slices away to where it lands
    return { p: al ? { x: r.from.x + (al.x - r.from.x) * t + (a.land.x - al.x) * t * t, y: r.from.y + (al.y - r.from.y) * t + (a.land.y - al.y) * t * t } : { x: lerp(r.from.x, a.land.x, t), y: lerp(r.from.y, a.land.y, t) }, z: Math.sin(Math.PI * t) };
  }
  const t = Math.min(1, (e - a.flight) / a.roll), k = 1 - (1 - t) * (1 - t);
  if (r.event === 'water' || r.event === 'ob') return { p: a.land, z: 0, hide: true, done: t >= 1, landed: true };
  return { p: { x: lerp(a.land.x, r.end.x, k), y: lerp(a.land.y, r.end.y, k) }, z: 0, done: t >= 1, landed: true };
}
// The sparkly or smoky trail behind a ball that has been hit with something special. Drawn from where the ball was a moment ago.
const GLIT_COLS = ['#FF4F8B', '#FFD23F', '#3FE0C5', '#B48CF2', '#7FC8F8'];
function trailFx(c, a, now, P, s, br) {
  const n = 12;
  for (let k = 1; k <= n; k++) {
    const ts = now - k * 34; if (ts < a.t0) break;
    const st = animState(a, ts); if (st.hide) continue;
    const q = P(st.p), y = q.y - st.z * Math.min(110, 14 + a.res.carry * .22 * Math.max(1, s)), f = 1 - k / (n + 1);
    if (a.res.trail === 'glitter') sparkStar(c, q.x + Math.sin(k * 5 + now / 90) * 5, y + Math.cos(k * 4) * 4, 2 + f * 5, k + now / 120, GLIT_COLS[(k + (now / 60 | 0)) % 5]);
    else { c.globalAlpha = f * .85; ell(c, q.x, y, br * (1.2 + (1 - f) * 2.2), br * (1.2 + (1 - f) * 2.2), k < 4 ? '#FFB02E' : k < 7 ? '#FF6A2A' : '#8A8A8A', null); c.globalAlpha = 1; }
  }
}
function draw(now) {
  const c = G.ctx, R = G.R, h = R && R.h; if (!h || !G.img) return;
  const { cw, ch, dpr } = G, s = G.cam.s, ox = cw / 2 - G.cam.x * s, oy = G.cyU - G.cam.y * s, P = p => ({ x: ox + p.x * s, y: oy + p.y * s });
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = G.outer || '#0b2114'; c.fillRect(0, 0, cw, ch);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(G.img.cv, ox, oy, h.w * s, h.h * s);
  if (s > 5.5 && G.green) { const g = G.green; c.drawImage(g.cv, ox + g.x0 * s, oy + g.y0 * s, g.w * s, g.h * s); }
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.setLineDash([2, 8]); c.lineWidth = 2; c.strokeRect(ox, oy, h.w * s, h.h * s); c.setLineDash([]);

  // the pin
  const pp = P(h.pin), pole = clamp(s * 3.2, 24, 60), wave = Math.sin(now / 260) * 2;
  c.fillStyle = '#0a160e'; c.beginPath(); c.ellipse(pp.x, pp.y, Math.max(2.4, CUP_R * 1.3 * s), Math.max(1.8, CUP_R * 1.05 * s), 0, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(pp.x, pp.y); c.lineTo(pp.x + pole * .5, pp.y + pole * .32); c.stroke();
  c.strokeStyle = '#f4f4ec'; c.lineWidth = 2; c.beginPath(); c.moveTo(pp.x, pp.y); c.lineTo(pp.x, pp.y - pole); c.stroke();
  c.fillStyle = '#FF4F8B'; c.beginPath(); c.moveTo(pp.x, pp.y - pole); c.quadraticCurveTo(pp.x + pole * .3, pp.y - pole * .95 + wave, pp.x + pole * .55, pp.y - pole * .78); c.lineTo(pp.x, pp.y - pole * .58); c.closePath(); c.fill();

  // aiming aids
  const T = G.turn;
  if (T && T.mode !== 'fly') {
    const bp = P(T.ball.pos), tp = P(T.target);
    if (T.cat !== 'putt') {
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.setLineDash([4, 7]); c.beginPath(); c.arc(bp.x, bp.y, T.max * s, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(bp.x, bp.y); c.lineTo(tp.x, tp.y); c.stroke(); c.setLineDash([]);
    } else if (T.preview) {
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(bp.x, bp.y); c.lineTo(tp.x, tp.y); c.stroke();
      c.strokeStyle = T.laser ? '#FF2A2A' : '#FFD23F'; c.lineWidth = T.laser ? 2.5 : 3; c.setLineDash(T.laser ? [] : [2, 7]); c.lineCap = 'round'; c.beginPath();
      T.preview.forEach((p, i) => { const q = P(p); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
      if (T.laser) { const e = P(T.preview[T.preview.length - 1]), pulse = 1 + Math.sin(now / 90) * .25; c.fillStyle = 'rgba(255,42,42,.35)'; c.beginPath(); c.arc(e.x, e.y, 9 * pulse, 0, TAU); c.fill(); c.fillStyle = '#FF2A2A'; c.beginPath(); c.arc(e.x, e.y, 3.4, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); }
    }
    c.fillStyle = 'rgba(255,79,139,.3)'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(tp.x, tp.y, 12, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(tp.x - 5, tp.y); c.lineTo(tp.x + 5, tp.y); c.moveTo(tp.x, tp.y - 5); c.lineTo(tp.x, tp.y + 5); c.stroke();
  }
  // balls at rest
  const br = clamp(s * .5, 4, 7.5), active = T ? T.ball : G.anim ? G.anim.ball : G.npcBall;
  for (const b of [...R.balls].sort((x, y) => (x === active) - (y === active))) {
    if (G.anim && G.anim.ball === b) continue;
    if (b.holed || (b.shots === 0 && b !== active)) continue; // nobody needs to see four balls queueing on the tee
    const q = P(b.pos); drawBall(c, q.x, q.y, br, ballColor(b), b === active);
    if (b === G.npcBall && G.npcName) tag(c, q.x, q.y, G.npcName);
  }
  // ball in motion
  if (G.anim) {
    const a = G.anim, st = animState(a, now);
    if (st.landed && !a.landed) { a.landed = true; if (a.res.event === 'water') G.fx.push({ p: a.land, t0: now }); else if (a.res.event === 'ob') G.fx.push({ p: a.land, t0: now, kind: 'ob', dur: 1200 }); }
    if (!st.hide && a.res.trail) trailFx(c, a, now, P, s, br);
    if (!st.hide) { const q = P(st.p), lift = st.z * Math.min(110, 14 + a.res.carry * .22 * Math.max(1, s)); if (lift > 1) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(q.x, q.y, br, br * .6, 0, 0, TAU); c.fill(); } drawBall(c, q.x, q.y - lift, br * (1 + st.z * .5), ballColor(a.ball), false); if (a.name) tag(c, q.x, q.y - lift, a.name); }
    if (st.done) { G.anim = null; a.done(); }
  }
  G.fx = G.fx.filter(f => now - f.t0 < (f.dur || 700)); G.slots = [];
  for (const f of G.fx) {
    const q = P(f.p), t = (now - f.t0) / (f.dur || 700);
    if (f.kind === 'bang') { c.save(); c.globalAlpha = 1 - t; sparkStar(c, q.x, q.y, 14 + t * 46, t * 2, '#FFD23F'); sparkStar(c, q.x, q.y, 8 + t * 24, -t * 3, '#FF6A2A'); c.restore(); puffs(c, q.x, q.y, t, 1.3, 9, '#9a9a9a', 10, 24); continue; }
    if (f.kind === 'ob') { const o = clampPt(q); caption(c, 'OB!', o.x, capY(o.y - 10), t, 1, '#FF4F8B', 30); continue; }
    c.strokeStyle = `rgba(255,255,255,${1 - t})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(q.x, q.y, 6 + t * 26, 3 + t * 13, 0, 0, TAU); c.stroke(); }
  if (G.gag) drawGag(c, now, P);
  if (G.chase) drawChase(c, now);
}
function tick(now) {
  if (G.running) requestAnimationFrame(tick);
  const dt = Math.min(.05, (now - (G.last || now)) / 1000); G.last = now;
  const k = 1 - Math.pow(.002, dt); G.cam.x = lerp(G.cam.x, G.camT.x, k); G.cam.y = lerp(G.cam.y, G.camT.y, k); G.cam.s = lerp(G.cam.s, G.camT.s, k);
  const T = G.turn;
  if (T && (T.mode === 'power' || T.mode === 'acc')) {
    if (T.mode === 'power') { T.pos += T.dir * T.speed * dt; if (T.pos >= 1.15) { T.pos = 1.15; T.dir = -1; } if (T.pos <= 0 && T.dir < 0) { T.mode = 'aim'; T.pos = 0; refreshControls(); } }
    else { T.pos -= T.speed * dt; if (T.pos <= -.1) { T.pos = -.1; lockStrike(); } }
    paintMeter();
  }
  draw(now);
}
function startLoop() { if (!G.running) { G.running = true; G.last = 0; requestAnimationFrame(tick); } }
function stopLoop() { G.running = false; }

// ---------- HUD ----------
// Toasts (what happened) and chirps (who said what) take turns in their own rows of the top lane. While an animation plays the lane
// belongs to its subtitle, so both are put back in line and come out again when it ends.
let toastTimer = 0, chirpTimer = 0, chirpNow = null, laneWake = 0;
const toastQ = [], chirpQ = [];
const laneBusy = () => !!(G.gag || G.chase);
function toast(html, ms = 2600) { toastQ.push({ html: tidy(html), ms }); if (toastQ.length > 3) toastQ.shift(); pumpToast(); }
function pumpToast() {
  const t = $('toast'); if (toastTimer || laneBusy()) return;
  const q = toastQ.shift(); if (!q) { t.classList.remove('show'); return; }
  t.innerHTML = q.html; t.classList.add('show');
  toastTimer = setTimeout(() => { toastTimer = 0; t.classList.remove('show'); setTimeout(pumpToast, 200); }, q.ms);
}
function chirp(pl, line, ai) { chirpQ.push({ pl, line, ai }); if (chirpQ.length > 3) chirpQ.shift(); if (!chirpTimer && !laneBusy()) nextChirp(); }
function nextChirp() {
  const el = $('chirp'), q = chirpQ.shift();
  if (!q || laneBusy()) { if (q) chirpQ.unshift(q); el.classList.remove('show'); chirpTimer = 0; chirpNow = null; return; }
  chirpNow = q; el.innerHTML = `<b>${faceOf(q.pl, 'face big') || `<i class="dot" style="background:${q.pl.color}"></i>`}${esc(q.pl.short)}</b>${esc(tidy(q.line))}`;
  el.classList.add('show'); chirpTimer = setTimeout(nextChirp, 2400 + q.line.length * 28);
}
// An animation is starting: clear the text rows, keeping what hasn't been read.
function holdLane() {
  const t = $('toast'), el = $('chirp'); clearTimeout(laneWake);
  if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; if (t.classList.contains('show')) toastQ.unshift({ html: t.innerHTML, ms: 2000 }); }
  if (chirpTimer) { clearTimeout(chirpTimer); chirpTimer = 0; if (chirpNow) chirpQ.unshift(chirpNow); }
  chirpNow = null; t.classList.remove('show'); el.classList.remove('show'); G.slotMemo = {};
}
function resumeLane() { clearTimeout(laneWake); laneWake = setTimeout(() => { pumpToast(); if (!chirpTimer && !laneBusy()) nextChirp(); }, 260); }
function paintMeter() {
  const T = G.turn, m = $('meter'); if (!T) return;
  const pct = v => (v + .1) / 1.25 * 100;
  m.querySelector('.m-needle').style.left = pct(T.pos) + '%';
  m.querySelector('.m-fill').style.width = pct(T.mode === 'acc' ? T.power : T.pos) + '%';
}
function refreshControls() {
  const T = G.turn, sw = $('swing'), m = $('meter');
  updateTalk();
  if (!T || T.mode === 'fly') { sw.classList.add('hidden'); m.classList.add('hidden'); return; }
  sw.classList.remove('hidden'); m.classList.remove('hidden'); $('skip').classList.add('hidden');
  m.classList.toggle('idle', T.mode === 'aim');
  const putt = T.cat === 'putt', L = G.R.players[0].skills[T.cat], za = (.03 + .004 * L) / 1.25 * 100;
  const acc = m.querySelector('.m-acc'), tgt = m.querySelector('.m-tgt');
  acc.style.display = putt ? 'none' : ''; m.querySelector('.m-l').style.display = putt ? 'none' : '';
  acc.style.left = (8 - za) + '%'; acc.style.width = za * 2 + '%'; tgt.style.left = (88 - 2.8) + '%'; tgt.style.width = '5.6%';
  sw.textContent = T.mode === 'aim' ? (putt ? 'Putt' : 'Swing') : T.mode === 'power' ? 'Set power' : 'Strike!';
  if (T.mode === 'aim') { T.pos = 0; m.querySelector('.m-needle').style.left = '8%'; m.querySelector('.m-fill').style.width = '0'; }
}
function slopeWord() { const m = Math.hypot(G.R.h.slope.x, G.R.h.slope.y); return m < .17 ? 'gentle' : m < .27 ? 'sneaky' : 'vicious'; }
function setWindBox(putting) {
  const R = G.R, box = $('h-windbox'); box.classList.toggle('slope', putting);
  if (putting) { $('h-arrow').style.transform = `rotate(${Math.atan2(R.h.slope.y, R.h.slope.x)}rad)`; $('h-wind').textContent = `${slopeWord()} slope`; }
  else { $('h-arrow').style.transform = `rotate(${R.wind.ang}rad)`; $('h-wind').textContent = `${R.wind.mph} mph`; }
}
function updateInfo() {
  const T = G.turn, h = G.R.h; if (!T) return;
  const dT = dist(T.ball.pos, T.target), dP = dist(T.ball.pos, h.pin), first = !G.hooks.seenHint;
  if (T.cat === 'putt') $('shotinfo').innerHTML = `<b>${T.laser ? 'Laser putter' : 'Putter'}</b> ${Math.round(dP * 3)} ft to the hole<br><span>${first ? 'Drag the target until the yellow line finds the hole, then tap for power.' : `Aiming ${Math.round(dT * 3)} ft. The slope is ${slopeWord()}.`}</span>`;
  else $('shotinfo').innerHTML = `<b>${clubName(T.cat, dT, T.max, G.R.players[0].gear)}</b> ${Math.round(dT)} yd<br><span>${first ? 'Drag the target. Tap Swing, then tap for power, then again on the strike line.' : `${LIE_NAME[T.ball.lie] || 'Rough'}, ${Math.round(dP)} yd to the pin`}</span>`;
  $('shotinfo').innerHTML += shotNotes();
}
function updateHud() {
  const R = G.R, h = R.h;
  $('h-no').textContent = `${R.hi + 1}. ${h.name}`; $('h-meta').textContent = `Par ${h.par}, ${h.yards} yd`;
  let f = FORMATS[R.fmt].name;
  if (R.wolf) { const w = R.wolf, n = i => i === 0 ? 'you' : R.players[i].short; f = !w.decided ? `Wolf: ${n(w.idx)}` : w.partner >= 0 ? `Wolf ${n(w.idx)} + ${n(w.partner)}` : `Lone Wolf: ${n(w.idx)}`; }
  if (R.teams) f += ` with ${R.players[1].short}`;
  $('h-fmt').textContent = f; $('h-status').textContent = statusText(R);
}
function modal(html) {
  return new Promise(res => {
    const el = document.createElement('div'); el.className = 'modal'; el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${tidy(html)}</div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-val]'); if (b) { el.remove(); res(b.dataset.val); } });
    $('s-play').appendChild(el); const b = el.querySelector('[data-val]'); if (b) b.focus({ preventScroll: true });
  });
}

// ---------- the human's shot ----------
function defaultTarget(h, ball, cat, max) {
  const d = dist(ball.pos, h.pin);
  if (cat === 'putt' || d <= max) return { ...h.pin };
  const i0 = nearestIdx(h.path, ball.pos).i; let best = null;
  for (let i = i0 + 1; i < h.path.length; i++) { const p = h.path[i]; if (dist(ball.pos, p) <= max * .95 && dist(p, h.pin) < d && surfaceAt(h, p) === 'fairway') best = p; }
  return best ? { ...best } : { x: ball.pos.x + (h.pin.x - ball.pos.x) / d * max * .95, y: ball.pos.y + (h.pin.y - ball.pos.y) / d * max * .95 };
}
function aimCamera(snap) {
  const T = G.turn, h = G.R.h; if (!T) return;
  if (G.overview) frame([h.tee, h.pin, ...h.path], 30, 80, snap);
  else if (T.cat === 'putt') frame([T.ball.pos, h.pin], 3, 9, snap);
  else frame([T.ball.pos, T.target0, dist(T.ball.pos, h.pin) < T.max * 1.5 ? h.pin : null], 30, 70, snap);
}
function puttPreview(T) {
  const h = G.R.h, b = T.ball.pos, pr = simulatePutt(h, b, Math.atan2(T.target.y - b.y, T.target.x - b.x), dist(b, T.target) + .3);
  T.preview = pr.pts.slice(0, T.laser ? pr.pts.length : Math.max(2, Math.ceil(pr.pts.length * clamp(.35 + .065 * G.R.players[0].skills.putt, 0, 1))));
}
function setTarget(w) {
  const T = G.turn, b = T.ball.pos, d = dist(b, w) || .01, lim = T.cat === 'putt' ? 55 : T.max, mn = T.cat === 'putt' ? .4 : 4, k = clamp(d, mn, lim) / d;
  T.target = { x: b.x + (w.x - b.x) * k, y: b.y + (w.y - b.y) * k };
  if (T.cat === 'putt') puttPreview(T);
  updateInfo();
}
function humanShot(ball) {
  return new Promise(resolve => {
    const R = G.R, h = R.h, me = R.players[0], cat = shotCat(h, ball), max = maxDist(me, cat, ball.lie);
    const T = G.turn = { ball, cat, max, mode: 'aim', resolve, pos: 0, dir: 1, power: 1, acc: 0, sg: sigma(me, cat, ball.lie), speed: 1.25 / (1.05 + .05 * me.skills[cat]) * (me.shaken > 0 ? RATTLE_SPEED : 1) * (me.jitter ? 1.3 : 1), rat: me.shaken > 0, jit: !!me.jitter, laser: cat === 'putt' && !!(me.gear && me.gear.putter) };
    me.jitter = 0;
    T.target = T.target0 = defaultTarget(h, ball, cat, max);
    if (T.laser) { const b = bestPuttAim(h, ball.pos); T.target = T.target0 = { x: ball.pos.x + Math.cos(b.ang) * (b.d - .3), y: ball.pos.y + Math.sin(b.ang) * (b.d - .3) }; }
    if (cat === 'putt') puttPreview(T);
    G.skip = false; G.npcBall = null; setWindBox(cat === 'putt'); aimCamera(); updateInfo(); refreshControls();
  });
}
function onSwing() {
  const T = G.turn; if (!T || G.chase) return;
  if (T.mode === 'aim') { T.mode = 'power'; T.pos = 0; T.dir = 1; refreshControls(); }
  else if (T.mode === 'power') { T.power = Math.max(.08, T.pos); if (T.cat === 'putt') fire(); else { T.mode = 'acc'; refreshControls(); } }
  else if (T.mode === 'acc') lockStrike();
}
function lockStrike() { const T = G.turn; if (!T || T.mode !== 'acc') return; T.acc = T.pos; fire(); }
async function fire() {
  const T = G.turn, R = G.R, h = R.h, me = R.players[0], ball = T.ball, sg = rattleSg(me, T.sg), rnd = Math.random, run = G.run; let res;
  T.mode = 'fly'; refreshControls(); G.hooks.seenHint = true;
  const before = dist(ball.pos, h.pin);
  if (T.cat === 'putt') {
    const b = ball.pos, base = Math.atan2(T.target.y - b.y, T.target.x - b.x);
    res = puttRes(h, b, base + gauss(rnd) * sg.a * .5, (dist(b, T.target) + .3) * T.power * (R.wet ? .9 : 1) * (1 + gauss(rnd) * sg.d * .3));
  } else {
    const ang = clamp(T.acc / .055, -3, 3) * sg.a * .9 + gauss(rnd) * sg.a * .4 + (T.power > 1.04 ? gauss(rnd) * sg.a * (T.power - 1) * 8 : 0);
    const exec = { power: T.power * (1 + gauss(rnd) * sg.d * .45), ang, aceK: 1 }, gear = me.gear || {}, glit = !!me.glitter && (T.cat === 'drive' || T.cat === 'approach');
    if (glit && rnd() < GLITTER_OB) exec.swerve = rnd() < .5 ? -1 : 1;
    res = resolveShot(h, { ...ball.pos }, ball.lie, T.target, exec, T.cat, R.wind);
    res.duff = T.power < .45;
    const powder = !!gear.driver && T.cat === 'drive' && clubName('drive', dist(ball.pos, T.target), T.max) === 'Driver';
    if (glit) { res.glitter = true; res.trail = 'glitter'; SFX.play('sparkle'); } else if (powder) res.trail = 'fire';
    if (powder) { G.fx.push({ p: { ...ball.pos }, t0: performance.now(), kind: 'bang', dur: 900 }); SFX.play('bang'); }
  }
  res.cat = T.cat; res.before = before; me.spooked = 0;
  const q = shotQuality(h, T.cat, before, res);
  applyShot(R, ball, res);
  await animate(ball, res, false);
  if (G.run !== run) return;
  if (res.ace && G.hooks.ace) G.hooks.ace();
  let msg = sassFor(res, ball, h) + settleBet(res);
  const gain = G.hooks.xp ? G.hooks.xp(T.cat, Math.round(8 + 28 * q)) : null;
  if (gain) msg += `<br><small>${SKILL_NAME[T.cat]} is now level ${gain}. Look at you. Don’t get cocky.</small>`;
  toast(msg, gain ? 3600 : 2600);
  heckle(res);
  G.turn = null; updateHud();
  await playGag(gagFor(res), res, me);
  if (G.run !== run) return;
  T.resolve();
}
function sassFor(res, ball, h) {
  const s = k => pick(SASS[k]);
  if (res.pickedUp) return s('pickup');
  if (res.holed) return ball.strokes === 1 ? s('ace') : !res.putt ? s('chipin') : res.before > 8 ? s('bomb') : s('holed');
  if (res.tapin) return res.putt ? s('tapin') : s('close');
  if (res.event === 'water') return s('water');
  if (res.event === 'ob') return s('ob');
  if (res.duff) return s('duff');
  if (res.putt && res.lie === 'green') { const gone = dist(res.from, res.end); return gone < res.before - .4 ? s('short') : res.minD < .35 ? s('long') : s('wide'); }
  if (res.lie === 'green') return dist(res.end, h.pin) < 3 ? s('close') : s('green');
  return s(res.lie === 'trees' ? 'trees' : res.lie === 'sand' ? 'sand' : res.lie === 'fairway' ? 'fairway' : 'rough');
}
// A rival passes comment on the human's shot.
function heckle(res) {
  const R = G.R, npcs = R.players.filter(p => !p.human); if (!npcs.length) return;
  const bad = res.penalty || res.lie === 'sand' || res.lie === 'trees' || res.duff || res.pickedUp, good = (res.holed && res.before > 3) || (res.tapin && !res.putt);
  if ((bad || good) && Math.random() < .5) { const p = pick(npcs); chirp(p, cannedLine(p, bad ? 'needle' : 'grudge')); }
}
function animate(ball, res, npc, name) {
  if (npc && G.skip) return Promise.resolve();
  return new Promise(done => {
    const h = G.R.h, land = res.event === 'water' && res.splash ? res.splash : (res.land || res.end);
    if (res.putt) frame([res.from, h.pin, res.end], 3, 9); else frame([res.from, land, res.end, dist(res.end, h.pin) < 90 ? h.pin : null], 26, 70);
    G.anim = { ball, res, land, t0: performance.now(), flight: res.putt ? 0 : clamp(450 + res.carry * 4.5, 500, 1700) * (npc ? .6 : 1), roll: res.putt ? 0 : Math.min(750, 260 + dist(land, res.end) * 18), rate: npc ? 2.6 : 1.5, done, name };
  });
}

// ---------- rivals' shots ----------
async function npcTurn(ball, pl, run) {
  const R = G.R, h = R.h, live = () => { if (G.run !== run) throw ABORT; };
  G.npcBall = ball; G.npcName = pl.short;
  $('swing').classList.add('hidden'); $('meter').classList.add('hidden'); $('skip').classList.toggle('hidden', G.skip);
  $('shotinfo').innerHTML = `<b style="color:${pl.color}">${esc(pl.name)}</b><br><span>${G.skip ? 'Fast-forwarding the others.' : `${LIE_NAME[ball.lie] || 'Rough'}, ${ball.lie === 'green' ? Math.round(dist(ball.pos, h.pin) * 3) + ' ft' : Math.round(dist(ball.pos, h.pin)) + ' yd'} out.`}</span>`;
  if (!G.skip) { setWindBox(ball.lie === 'green'); if (ball.lie === 'green') frame([ball.pos, h.pin], 3, 9); else frame([ball.pos, h.pin], 30, 70); G.talkWin = pl; updateTalk(); await sleep(850); G.talkWin = null; if (G.talking) await G.talking; live(); updateTalk(); }
  const res = npcShot(R, ball, pl);
  await animate(ball, res, true, pl.short); live();
  G.npcBall = null; G.npcName = null; updateTalk();
  const good = (res.holed && res.before > 2.5) || (res.tapin && !res.putt), bad = res.penalty || res.pickedUp || (res.putt && !res.holed && !res.tapin && res.before < 2.5);
  if (!G.skip && (good || bad) && Math.random() < .45) chirp(pl, cannedLine(pl, good ? 'brag' : 'sulk'));
  if (!G.skip && bad && Math.random() < .35 * chaosK()) feudJab(pl);
  if (!G.skip) { await playGag(gagFor(res), res, pl, { npc: true }); live(); }
  if (!G.skip) { await sleep(res.holed || res.tapin ? 380 : 180); live(); }
  updateHud();
}
async function wolfCall(run) {
  const R = G.R, h = R.h, w = R.wolf, wolf = R.players[w.idx], n = i => i === 0 ? 'you' : R.players[i].short;
  let choice;
  if (wolf.human) {
    const rows = R.players.map((p, i) => i === 0 ? '' : `<button class="btn" data-val="${i}">Partner with ${esc(p.short)} <span class="note">(${LIE_NAME[R.balls[i].lie] || 'rough'}, ${Math.round(dist(R.balls[i].pos, h.pin))} yd out${R.balls[i].strokes > 1 ? ', lying ' + R.balls[i].strokes : ''})</span></button>`).join('');
    choice = +(await modal(`<p class="kicker">You’re the Wolf</p><h3>Pick your pack</h3><p>You are ${LIE_NAME[R.balls[0].lie] || 'in the rough'}, ${Math.round(dist(R.balls[0].pos, h.pin))} yd out. Win with a partner for 2 points each, or go alone for 4.</p>${rows}<button class="btn pink" data-val="-1">Go lone wolf</button>`));
  } else {
    choice = npcWolfChoice(wolf, w.idx, R.players, R.balls, h);
    toast(choice < 0 ? `${esc(wolf.short)} is going lone wolf. Bold. Stupid, but bold.` : `${esc(wolf.short)} is the Wolf and picks ${choice === 0 ? 'you. Don’t let it go to your head, you lucky sod' : esc(n(choice))}.`, 3000);
    await sleep(G.skip ? 0 : 1500);
  }
  if (G.run !== run) throw ABORT;
  setWolf(R, choice); updateHud();
}

// ---------- game plans and tee-box chat ----------
function rivalsPlan() {
  const R = G.R, left = R.total - R.hi, points = !MATCH_FORMATS.includes(R.fmt), npcs = [];
  R.players.forEach((p, i) => {
    if (p.human) return; npcs.push(p);
    const others = R.pts.filter((v, j) => j !== i);
    const lead = R.fmt === 'strokeplay' ? Math.min(...others) - R.pts[i] : points ? R.pts[i] - Math.max(...others) : (R.teams && i === 1 ? R.up : -R.up);
    planHole(p, lead, left, points);
  });
  const talkers = shuffle(npcs).slice(0, R.hi === 0 ? 2 : Math.random() < .65 ? 1 : 0);
  talkers.forEach(p => chirp(p, cannedLine(p, 'tee')));
}

// ---------- hole and round flow ----------
async function playHole(run) {
  const R = G.R, live = () => { if (G.run !== run) throw ABORT; }, me = R.players[0];
  const h = startHole(R);
  G.img = renderHole(h, R.theme); G.green = renderGreen(h, R.theme); G.outer = { lush: '#143820', links: '#4d4c2a', desert: '#7a5c38' }[R.theme] || '#143820';
  R.wet = false; me.spooked = 0; me.jitter = 0; G.bet = null; me.glitter = G.hooks.glitter ? G.hooks.glitter() : false; G.hazCool = Math.min(G.hazCool || 0, 1);
  G.turn = null; G.anim = null; G.npcBall = null; G.skip = false; G.overview = false; G.talkWin = null; G.talking = null; endChase(); updateTalk(); $('b-view').classList.remove('on');
  frame([h.tee, h.pin, ...h.path], 30, 80, true); updateHud(); setWindBox(false);
  $('shotinfo').innerHTML = ''; $('swing').classList.add('hidden'); $('meter').classList.add('hidden'); $('skip').classList.add('hidden');
  let extra = '';
  if (R.fmt === 'wolf') extra = R.wolf.idx === 0 ? 'You’re the Wolf this hole. Watch the tee shots, then choose.' : `${esc(R.players[R.wolf.idx].short)} is the Wolf this hole. Hit a good one and you might get picked.`;
  if (R.fmt === 'strokeplay' && R.hi === 0) extra = `Strokeplay with ${esc(R.players.slice(1).map(p => p.short).join(', ').replace(/, ([^,]*)$/, ' and $1'))}. Every shot counts, and the lowest total after ${R.total} holes wins.`;
  if (R.fmt === 'foursomes') extra = R.hi % 2 === 0 ? `You tee off. ${esc(R.players[1].short)} plays the next one.` : `${esc(R.players[1].short)} tees off. You get whatever is left.`;
  if (R.stake && R.hi === 0) extra += `${extra ? '<br>' : ''}${money(R.stake * R.players.length)} in the pot (${money(R.stake)} each). ${R.teams ? 'The winning side splits it.' : 'Winner takes it.'}`;
  await modal(`<p class="kicker">Hole ${R.hi + 1} of ${R.total}</p><h3>${esc(h.name)}</h3><p><b>Par ${h.par}, ${h.yards} yards.</b> Wind ${R.wind.mph} mph.</p>${me.glitter ? `<p class="note">✨ Glitter ball in play (${G.hooks.glitterLeft ? G.hooks.glitterLeft() : 0} left after this). Long, sparkly and not entirely trustworthy.</p>` : ''}${h.blurb ? `<p>${esc(h.blurb)}</p>` : ''}${extra ? `<p class="note">${extra}</p>` : ''}<button class="btn pink big" data-val="go">Tee it up</button>`);
  live();
  rivalsPlan();
  await maybeSpat(run); live();
  for (;;) {
    if (needsWolfCall(R)) await wolfCall(run);
    const b = nextBall(R); if (!b) break;
    const pl = R.players[hitterOf(R, b)];
    if (pl.human) { await maybeHazard(b, run); live(); await maybeBet(b, run); live(); await humanShot(b); live(); await sleep(650); live(); }
    else await npcTurn(b, pl, run);
  }
  await garyCard(run); live();
  const out = finishHole(R);
  if (G.hooks.holeDone) G.hooks.holeDone(out);
  updateHud(); G.skip = false; $('skip').classList.add('hidden'); $('shotinfo').innerHTML = '';
  const stroke = R.fmt === 'strokeplay', pointsy = !MATCH_FORMATS.includes(R.fmt) && !stroke, par = parSoFar(R);
  const rows = R.players.map((p, i) => `<tr class="${i === 0 ? 'me' : ''}"><td>${i === 0 ? 'You' : esc(p.short)}</td><td>${out.strokes[i]}</td><td>${SCORE_NAME(out.strokes[i] - out.par)}</td>${pointsy ? `<td>${out.delta[i] ? '+' + out.delta[i] : '0'}</td>` : stroke ? `<td>${toParText(R.pts[i] - par)}</td>` : ''}</tr>`).join('');
  await modal(`<p class="kicker">${esc(h.name)}, par ${h.par}</p><h3>${esc(out.headline)}</h3>${out.sub ? `<p><b>${esc(out.sub)}</b></p>` : ''}<p>${SCORE_SASS(out.strokes[0] - out.par)}</p>${G.garyNote ? `<p class="note">${esc(G.garyNote)}</p>` : ''}<table class="sc"><tr><th></th><th>Shots</th><th></th>${pointsy ? '<th>Pts</th>' : stroke ? '<th>Total</th>' : ''}</tr>${rows}</table><button class="btn pink big" data-val="go">${R.over ? 'See the damage' : 'Next hole'}</button>`);
  live(); R.hi++;
}
async function playRound(R) {
  const run = ++G.run; G.R = R; G.xp = {}; chirpQ.length = 0; toastQ.length = 0; G.gag = null; G.lastGag = null; G.gagCool = 0; G.gagBag = {}; G.chase = null; G.talking = null; G.talkWin = null; G.bet = null; G.hazCool = 2; G.garyNote = '';
  resizeCanvas(); startLoop();
  try { while (!R.over) await playHole(run); } catch (e) { if (e !== ABORT) throw e; return; }
  stopLoop(); if (G.onEnd) G.onEnd(R, run);
}
function scorecardHtml(R) {
  const n = R.results.length, head = R.results.map(r => `<th>${r.hole}</th>`).join(''), pars = R.results.map(r => `<td>${r.par}</td>`).join('');
  const stroke = R.fmt === 'strokeplay', extra = stroke ? '±' : MATCH_FORMATS.includes(R.fmt) ? '' : 'Pts', par = parSoFar(R);
  const rows = R.players.map((p, i) => `<tr class="${i === 0 ? 'me' : ''}"><td>${i === 0 ? faceOf(p) + 'You' : esc(p.short)}</td>${R.strokes[i].map((s, k) => `<td class="${s < R.results[k].par ? 'u' : s > R.results[k].par ? 'o' : ''}">${s}</td>`).join('')}<td><b>${R.strokes[i].reduce((a, b) => a + b, 0) || ''}</b></td>${extra ? `<td><b>${stroke ? toParText(R.strokes[i].reduce((a, b) => a + b, 0) - par) : R.pts[i]}</b></td>` : ''}</tr>`).join('');
  return n ? `<div class="scwrap"><table class="sc"><tr><th>Hole</th>${head}<th>Tot</th>${extra ? `<th>${extra}</th>` : ''}</tr><tr class="o"><td>Par</td>${pars}<td>${par}</td>${extra ? '<td></td>' : ''}</tr>${rows}</table></div>` : '<p class="note">Nothing on the card yet. Go and hit something.</p>';
}
function quitRound() { G.run++; G.turn = null; G.anim = null; endGag(); endChase(); stopLoop(); document.querySelectorAll('#s-play .modal').forEach(m => m.remove()); }

function bindPlay() {
  const cv = $('cv'); G.ctx = cv.getContext('2d');
  const world = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - G.cw / 2) / G.cam.s + G.cam.x, y: (e.clientY - r.top - G.cyU) / G.cam.s + G.cam.y }; };
  cv.addEventListener('pointerdown', e => { if (G.chase) { endChase(); return; } if (G.gag && !G.turn) { endGag(); return; } const T = G.turn; if (!T) return; if (T.mode === 'aim') { G.drag = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} setTarget(world(e)); } else onSwing(); });
  cv.addEventListener('pointermove', e => { if (G.drag && G.turn && G.turn.mode === 'aim') setTarget(world(e)); });
  const up = () => { G.drag = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('swing').addEventListener('click', onSwing); $('talk').addEventListener('click', onTalk);
  $('skip').addEventListener('click', () => { G.skip = true; $('skip').classList.add('hidden'); endGag(); updateTalk(); if (G.anim) { const a = G.anim; G.anim = null; a.done(); } });
  window.addEventListener('resize', () => { if (!$('s-play').classList.contains('hidden')) { resizeCanvas(); aimCamera(); } });
  // Inside an embedding iframe (itch.io), Space and the arrow keys would otherwise scroll the host page.
  cv.addEventListener('pointerdown', () => { try { window.focus(); } catch (_) {} });
  window.addEventListener('keydown', e => {
    if (!$('s-play').classList.contains('hidden') && (e.code === 'Space' || e.code.startsWith('Arrow')) && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) e.preventDefault();
    const T = G.turn; if (!T || $('s-play').classList.contains('hidden') || document.querySelector('#s-play .modal')) return;
    if (e.code === 'Space' || e.code === 'Enter') { if (e.target === $('swing')) return; e.preventDefault(); onSwing(); }
    else if (T.mode === 'aim' && e.code.startsWith('Arrow')) {
      e.preventDefault(); const b = T.ball.pos, st = T.cat === 'putt' ? .25 : 3; let a = Math.atan2(T.target.y - b.y, T.target.x - b.x), d = dist(b, T.target);
      if (e.code === 'ArrowLeft') a -= st / Math.max(d, 4); if (e.code === 'ArrowRight') a += st / Math.max(d, 4); if (e.code === 'ArrowUp') d += st; if (e.code === 'ArrowDown') d -= st;
      setTarget({ x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d });
    }
  });
}
