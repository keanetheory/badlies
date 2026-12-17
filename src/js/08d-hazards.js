// ---------- 08d-hazards: things that happen to you, and rivals who can't stand each other ----------
// Rules and lines are in 05b-mischief.js. These are the animated scenes, run by the same overlay as the chase (08c).
// A scene is { dur, sfx, draw(c, k) } with k = { t, u, W, gy, g }; g carries the players and any text.
const chaosK = () => chaosOf(G.R && G.R.chaos);

function gooseSprite(c, x, y, u, t, flip, neck, beak) {
  c.save(); c.translate(x, y); c.scale(flip ? -u : u, u);
  const st = Math.sin(t * 12) * 3; limb(c, -4, -4, -4 + st, 4, '#ff8a1f', 2.4); limb(c, 5, -4, 5 - st, 4, '#ff8a1f', 2.4);
  poly(c, [[-14, -16], [-24, -22], [-17, -11]], '#f4f4ec', INK, 2); ell(c, 0, -15, 18, 11, '#f4f4ec', INK, 2.2); ell(c, -3, -13, 9, 5, '#e1e1d6', INK, 1.4, -.3);
  const nx = 14 + neck * .15, ny = -26 - neck; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(11, -18); c.quadraticCurveTo(nx + 4, -22 - neck * .4, nx, ny); c.stroke();
  c.strokeStyle = '#f4f4ec'; c.lineWidth = 5; c.stroke();
  ell(c, nx + 2, ny - 2, 6.5, 5.6, '#f4f4ec', INK, 2); poly(c, [[nx + 7, ny - 4], [nx + 18, ny - 2 + beak * 2], [nx + 7, ny + 1 + beak * 5]], '#ff8a1f', INK, 1.8); ell(c, nx + 3, ny - 4, 1.5, 1.8, INK, null); c.restore();
}
function dogSprite(c, x, y, u, t, flip, ball, run = 1) {
  c.save(); c.translate(x, y); c.scale(flip ? -u : u, u); const g = Math.sin(t * 16 * run) * 5 * run, w = Math.sin(t * 22) * 8;
  limb(c, -12, -9, -12 + g, 2, '#9a6b3c', 3.6); limb(c, -5, -9, -5 - g, 2, '#9a6b3c', 3.6); limb(c, 10, -9, 10 + g, 2, '#9a6b3c', 3.6); limb(c, 16, -9, 16 - g, 2, '#9a6b3c', 3.6);
  limb(c, -18, -16, -26 + w * .3, -26 - Math.abs(w) * .3, '#9a6b3c', 3.4); ell(c, 0, -15, 20, 9, '#c58a4d', INK, 2.2); ell(c, 4, -12, 11, 4.5, '#e6c08a', null);
  ell(c, 22, -22, 9, 8, '#c58a4d', INK, 2.2); ell(c, 29, -19, 6, 4.4, '#e6c08a', INK, 1.8); ell(c, 34, -20, 1.8, 1.4, INK, null); ell(c, 21, -25, 1.6, 1.8, INK, null);
  poly(c, [[17, -27], [15, -37], [23, -29]], '#8a5a2c', INK, 1.8);
  if (ball) ell(c, 30, -15, 4.4, 4.4, '#fff', INK, 1.4); else ell(c, 32, -14, 2.2, 3, '#ff6b81', INK, 1);
  c.restore();
}
function buggySprite(c, x, y, u, t, rev) {
  c.save(); c.translate(x, y + Math.sin(t * 24) * 1.2 * u); c.scale(u, u);
  rrect(c, -38, -34, 76, 8, 3, '#2f7d4a', INK, 2.2); limb(c, -26, -42, -26, -30, '#8a929c', 2.4); limb(c, 28, -42, 28, -30, '#8a929c', 2.4); rrect(c, -34, -48, 66, 7, 3, '#f4f4ec', INK, 2.2);
  rrect(c, -38, -28, 76, 20, 5, '#e6e6dc', INK, 2.4); rrect(c, -30, -24, 22, 12, 3, '#7fc8f8', INK, 1.5); rrect(c, 12, -30, 6, 10, 2, '#555', INK, 1.4); rrect(c, -10, -4, 10, 4, 1, '#555', INK, 1.2);
  for (const wx of [-24, 24]) { ell(c, wx, 0, 9, 9, '#2a2d34', INK, 2.4); ell(c, wx, 0, 3.2, 3.2, '#9aa3ad', null); const a = t * 18 * (rev ? -1 : 1); limb(c, wx, 0, wx + Math.cos(a) * 6, Math.sin(a) * 6, '#9aa3ad', 1.6); }
  c.restore();
}
function boomSprite(c, x, y, u, t) {
  const b = Math.abs(Math.sin(t * 9)) * .12; c.save(); c.translate(x, y); c.scale(u * (1 + b), u * (1 - b * .6)); c.translate(0, -26);
  rrect(c, -34, -24, 68, 48, 7, '#2a2d34', INK, 2.6); limb(c, -22, -24, -18, -34, '#8a929c', 2); limb(c, -18, -34, 18, -34, '#8a929c', 2.4); limb(c, 18, -34, 22, -24, '#8a929c', 2);
  for (const sx of [-18, 18]) { ell(c, sx, 0, 14 + b * 18, 14 + b * 18, '#3a3f4a', INK, 2.2); ell(c, sx, 0, 6 + b * 10, 6 + b * 10, '#9aa3ad', INK, 1.6); } ell(c, 0, -12, 2.6, 2.6, '#3fe08a', null); c.restore();
}

const scenePt = (k, fx) => ({ x: k.W * fx, y: k.gy });
const SCENES = {
  goose: { dur: 4.3, sfx: [[.1, 'whoosh'], [1.3, 'honk'], [2.1, 'honk'], [2.9, 'honk']], draw(c, k) {
    const { t, u, W, gy, g } = k, mx = W * .26, gx = t < 1.3 ? lerp(W + 70 * u, W * .56, smooth(seg(t, .1, 1.3))) : t < 2.7 ? W * .56 : lerp(W * .56, -90 * u, smooth(seg(t, 2.7, 4.2)));
    const flee = seg(t, 2.5, 4.2), my = lerp(mx, -90 * u, flee * flee);
    chaseSprite(c, g.me, my, gy, u, t, t < 2.5 ? 'shock' : 'flee', { flip: t < 2.5 });
    const hon = t > 1.3 && t < 2.7 ? Math.abs(Math.sin(t * 9)) : 0, face = t > 2.7;
    gooseSprite(c, gx, gy, u * 1.15, t, !face, hon * 12 + (t > 1.3 ? 8 : 0), hon);
    caption(c, 'HONK!', W * .56, capY(gy - 120 * u), seg(t, 1.3, 2.6), u, '#FFD23F');
    bubble(c, W * .56, capY(gy - 88 * u), 'HONK. FUCK OFF.', seg(t, 1.4, 1.6) * (1 - seg(t, 2.4, 2.6)), u, W * .56, gy - 60 * u, 60);
    bubble(c, my, capY(gy - 120 * u), 'It’s looking at me. It’s fucking LOOKING at me.', seg(t, .6, .85) * (1 - seg(t, 2.2, 2.4)), u, my, gy - 90 * u, 100);
  } },
  buggy: { dur: 3.9, sfx: [[.2, 'whoosh'], [.9, 'airhorn'], [1.9, 'screech']], draw(c, k) {
    const { t, u, W, gy, g } = k, bx = lerp(-130 * u, W + 140 * u, seg(t, .3, 2.5)), my = W * .3;
    if (t > .3 && t < 2.5) for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - 50 * u - i * 18 * u, gy - 10 * u - i * 7 * u); c.lineTo(bx - 90 * u - i * 18 * u, gy - 10 * u - i * 7 * u); c.stroke(); }
    const hop = t > .9 && t < 1.5 ? -Math.sin(seg(t, .9, 1.5) * Math.PI) * 28 * u : 0;
    chaseSprite(c, g.me, my, gy + hop, u, t, t < .9 ? 'idle' : 'shock');
    buggySprite(c, bx, gy + 6 * u, u * 1.2, t, false);
    caption(c, 'RUNAWAY BUGGY', W / 2, capY(gy - 205 * u), seg(t, .5, 3.6), u, '#FF4F8B', 26);
    bubble(c, bx, capY(gy - 100 * u), 'Driver: nobody. Cheers, health and safety.', seg(t, .5, .75) * (1 - seg(t, 1.3, 1.5)), u, bx, gy - 66 * u, 90);
    bubble(c, my, capY(gy - 110 * u), 'WHO THE FUCK’S DRIVING THAT?!', seg(t, 1.6, 1.85) * (1 - seg(t, 3.1, 3.4)), u, my, gy - 80 * u, 110);
  } },
  sprinklers: { dur: 4, sfx: [[.1, 'splash'], [1.3, 'splash'], [2.5, 'splash']], draw(c, k) {
    const { t, u, W, gy, g } = k, heads = [.2, .5, .8], wet = seg(t, .5, 2.8);
    c.fillStyle = `rgba(80,160,220,${.35 * wet})`; for (const f of heads) { c.beginPath(); c.ellipse(W * f, gy + 8 * u, 46 * u * wet, 11 * u * wet, 0, 0, TAU); c.fill(); }
    heads.forEach((f, i) => { const hx = W * f, dir = Math.sin(t * 2.4 + i * 2) > 0 ? 1 : -1; rrect(c, hx - 5 * u, gy + 2 * u, 10 * u, 8 * u, 2, '#555', INK, 1.6);
      for (let j = 0; j < 12; j++) { const q = (t * 1.5 + j / 12) % 1; ell(c, hx + dir * q * 70 * u, gy - 4 * u - Math.sin(q * Math.PI) * 62 * u, 2.4 * u, 2.4 * u, '#bfe6ff', INK, 1); } });
    chaseSprite(c, g.me, W * .5, gy, u, t, t < 1 ? 'idle' : 'shock');
    for (let j = 0; j < 8; j++) { const q = (t * 1.6 + j / 8) % 1; ell(c, W * .5 + Math.sin(j * 3) * 20 * u, gy - 90 * u + q * 90 * u, 2 * u, 3 * u, '#bfe6ff', INK, 1); }
    caption(c, 'SOGGY!', W * .5, capY(gy - 205 * u), seg(t, .8, 4), u, '#7FC8F8');
    bubble(c, W * .5, capY(gy - 120 * u), 'Soaked. Slow greens. Cheers, sprinklers.', seg(t, 1.6, 1.85), u, W * .5, gy - 90 * u, 110);
  } },
  gust: { dur: 3.6, sfx: [[0, 'whoosh'], [.7, 'whoosh'], [1.4, 'whoosh']], draw(c, k) {
    const { t, u, W, gy, g } = k, gu = seg(t, .2, 2.8);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.8; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const q = (t * 1.3 + i * .21) % 1, y0 = gy - 150 * u + i * 26 * u, x0 = -60 + q * (W + 160); c.globalAlpha = Math.sin(q * Math.PI) * .9; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 28 * u, y0 - 12 * u, x0 + 50 * u, y0 + 12 * u, x0 + 80 * u, y0 - 4 * u); c.stroke(); } c.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const q = (t * .8 + i * .17) % 1; ell(c, -20 + q * (W + 40), gy - 20 * u - Math.sin(q * 7 + i) * 50 * u - i * 14 * u, 5 * u, 2.8 * u, i & 1 ? '#7aa84a' : '#c9a34a', INK, 1, q * 12); }
    const mx = W * .45, lean = Math.sin(t * 7) * .04 + .12 * gu;
    const hg = chaseSprite(c, g.me, mx, gy, u, t, 'shock', { rot: lean });
    const hq = seg(t, 1, 2.6), hx = hg.head.x + hq * (W - hg.head.x + 60), hy = hg.head.y - 14 * u - Math.sin(hq * 3) * 40 * u * hq;
    c.save(); c.translate(hx, hy); c.rotate(hq * 10); ell(c, 0, 4 * u, 12 * u, 4 * u, '#e8d3a2', INK, 1.8); ell(c, 0, -2 * u, 8 * u, 6 * u, '#e8d3a2', INK, 1.8); c.restore();
    caption(c, 'GUST!', W * .5, capY(gy - 150 * u), seg(t, .2, 3.6), u, '#7FC8F8');
    bubble(c, mx, capY(gy - 118 * u), 'My fucking hat!', seg(t, 1.2, 1.45) * (1 - seg(t, 2.8, 3)), u, mx, gy - 90 * u, 70);
    if (g.wind) txt(c, `Wind now ${g.wind} mph`, W / 2, capY(gy + 30 * u), 15 * u, '#fff', 800);
  } },
  dog: { dur: 4.6, sfx: [[.3, 'whoosh'], [1.15, 'pop'], [2.2, 'whoosh'], [3.1, 'pop']], draw(c, k) {
    const { t, u, W, gy, g } = k, bx = W * .5, ballOn = t < 1.15, ret = t > 2.6 && t < 3.1;
    const dx = t < 1.15 ? lerp(-60 * u, bx - 22 * u, smooth(seg(t, .1, 1.15))) : t < 2.4 ? lerp(bx - 22 * u, W + 80 * u, smooth(seg(t, 1.2, 2.4))) : t < 3.1 ? lerp(W + 80 * u, bx + 40 * u, smooth(seg(t, 2.4, 3.1))) : bx + 40 * u;
    const fl = t > 1.2 && t < 2.4;
    if (ballOn) ell(c, bx, gy + 3 * u, 5.6 * u, 5.6 * u, '#fff', INK, 1.6);
    if (t > 3.1) ell(c, bx + 70 * u * Math.min(1, seg(t, 3.1, 3.4)), gy + 3 * u, 5.6 * u, 5.6 * u, '#fff', INK, 1.6);
    dogSprite(c, dx, gy + 4 * u, u * 1.2, t, t > 2.4 && t < 3.1 ? true : fl ? false : false, t > 1.15 && t < 3.1, t > 3.1 ? .2 : 1);
    chaseSprite(c, g.me, W * .18, gy, u, t, t < 1.3 ? 'idle' : t < 3.1 ? 'shock' : 'shrug', { flip: false });
    caption(c, 'FETCH!', W / 2, capY(gy - 120 * u), seg(t, 1.2, 3.4), u, '#FFD23F');
    bubble(c, W * .18, capY(gy - 112 * u), t < 3.1 ? 'Oi! That’s MY ball, you furry bastard!' : (g.moved ? 'Good boy. Furry little shit.' : 'Dropped it. Useless mutt.'), seg(t, 1.4, 1.65), u, W * .18, gy - 84 * u, 120);
  } },
  speaker: { dur: 4.2, sfx: [[.2, 'airhorn'], [.9, 'thud'], [1.5, 'thud'], [2.1, 'thud'], [2.7, 'thud']], draw(c, k) {
    const { t, u, W, gy, g } = k, sh = (Math.sin(t * 40) * 2.4 * seg(t, .2, 3.6)) * u;
    c.save(); c.translate(sh, 0); boomSprite(c, W * .5, gy + 8 * u, u * 1.25, t);
    for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i * .33) % 1; c.strokeStyle = `rgba(255,255,255,${1 - q})`; c.lineWidth = 3; c.beginPath(); c.arc(W * .5, gy - 26 * u, (30 + q * 120) * u, -2.4, -.7); c.stroke(); }
    for (let i = 0; i < 5; i++) { const q = (t * .8 + i * .2) % 1; c.globalAlpha = 1 - q; txt(c, i & 1 ? '♫' : '♪', W * .5 + (i - 2) * 30 * u + Math.sin(q * 6 + i) * 10 * u, gy - 70 * u - q * 70 * u, 22 * u, ['#FF4F8B', '#FFD23F', '#7FC8F8', '#3fe0c5', '#fff'][i], 900); } c.globalAlpha = 1;
    chaseSprite(c, g.kev, W * .8, gy, u, t, 'dance', { flip: true }); chaseSprite(c, g.me, W * .2, gy, u, t, 'shock'); c.restore();
    caption(c, 'BASS DROP!', W * .5, capY(gy - 150 * u), seg(t, .3, 4.2), u, '#3fe0c5');
    bubble(c, W * .8, capY(gy - 110 * u), 'You’re welcome, wankers!', seg(t, 1.2, 1.45) * (1 - seg(t, 3.5, 3.8)), u, W * .8, gy - 80 * u, 90);
    bubble(c, W * .2, capY(gy - 110 * u), 'I can’t HEAR my fucking swing!', seg(t, 2, 2.25) * (1 - seg(t, 3.5, 3.8)), u, W * .2, gy - 80 * u, 110);
  } },
  feud: { dur: 8.6, sfx: [[.4, 'whoosh']], draw(c, k) {
    const { t, u, W, gy, g } = k, a = g.a, b = g.b, ax = W * .24, bx = W * .76, lines = g.talk, T0 = .7, STEP = 1.5, idx = Math.min(lines.length, Math.floor((t - T0) / STEP) + 1), done = t > T0 + STEP * lines.length;
    const who = idx >= 1 && !done ? lines[idx - 1][0] : null, walk = seg(t, 0, .6);
    const pa = chaseSprite(c, a, lerp(-40 * u, ax, smooth(walk)), gy, u, t, done ? (g.winner === a ? 'smug' : 'slump') : who === a.id ? 'rage' : 'idle', {});
    const pb = chaseSprite(c, b, lerp(W + 40 * u, bx, smooth(walk)), gy, u, t, done ? (g.winner === b ? 'smug' : 'slump') : who === b.id ? 'rage' : 'idle', { flip: true });
    if (!done && who) { const sp = who === a.id ? pa : pb; txt(c, '!', sp.head.x + (who === a.id ? 18 : -18) * u, sp.head.y - 22 * u, 22 * u, '#ff4f8b', 900); }
    if (who && !done) { const sp = who === a.id ? pa : pb, bt = T0 + STEP * (idx - 1); bubble(c, sp.head.x, capY(sp.head.y - 46 * u), lines[idx - 1][1], seg(t, bt, bt + .25), u, sp.head.x, sp.head.y - 18 * u, 150); }
    if (done) { caption(c, g.end, W / 2, capY(gy - 150 * u), seg(t, T0 + STEP * lines.length, T0 + STEP * lines.length + 1.4), u, '#FF4F8B', 24);
      bubble(c, g.winner === a ? pa.head.x : pb.head.x, capY(gy - 112 * u), g.winLine, seg(t, T0 + STEP * lines.length + .4, T0 + STEP * lines.length + .65), u, (g.winner === a ? pa : pb).head.x, gy - 84 * u, 110); }
    c.fillStyle = 'rgba(12,20,15,.85)'; c.beginPath(); c.roundRect(W / 2 - 66 * u, gy + 26 * u, 132 * u, 22 * u, 11 * u); c.fill(); txt(c, `GRUDGE ${Math.round(g.heat)}/12`, W / 2, gy + 37 * u, 12 * u, '#FFD23F', 900);
  } },
};

// A rival-versus-rival spat. Heat stays in the career save.
async function maybeSpat(run) {
  const R = G.R, feuds = G.hooks.feuds ? G.hooks.feuds() : {}, k = chaosK() * (G.hooks.fx && G.hooks.fx() === 'less' ? .7 : 1);
  const pair = rollSpat(R, feuds, k); if (!pair) return;
  const r = applySpat(R, pair, feuds); if (G.hooks.feudsChanged) G.hooks.feudsChanged();
  const a = R.players.find(p => p.id === pair[0]), b = R.players.find(p => p.id === pair[1]), talk = pick(FEUD_TALK[feudKey(...pair)]);
  const winLine = pick(SPAT_WINS);
  if (G.hooks.fx && G.hooks.fx() === 'off') { talk.slice(0, 2).forEach(([id, line]) => chirp(R.players.find(p => p.id === id), line)); }
  else { await playScene('feud', { a, b, talk: talk.map(([id, s]) => [id, s]), winner: r.winner, loser: r.loser, heat: r.heat, end: pick(SPAT_ENDS), winLine }); if (G.run !== run) throw ABORT; }
  toast(`${esc(r.winner.short)} won that argument. ${esc(r.loser.short)} is fuming, and it will show in their golf.`, 3600);
}
// A rival has a go at their sworn enemy when that enemy messes up.
function feudJab(pl) {
  const R = G.R, id = feudPartner(pl.id, R); if (!id) return; const other = R.players.find(p => p.id === id);
  chirp(other, pick(FEUD_JAB[id])); pl.tiltNow = Math.min(1, (pl.tiltNow || 0) + .15);
  const f = G.hooks.feuds ? G.hooks.feuds() : null; if (f) { const key = feudKey(pl.id, id); f[key] = Math.min(12, (f[key] || 0) + .25); }
}

// Something random befalls you before your shot. Effects are small and last one shot, except the sprinklers (the rest of the hole).
async function maybeHazard(ball, run) {
  const R = G.R, h = R.h, me = R.players[0], mode = G.hooks.fx ? G.hooks.fx() : 'full';
  if (mode === 'off') return; G.hazCool = (G.hazCool || 0) - 1; if (G.hazCool > 0) return;
  const id = pickHazard({ k: chaosK() * (mode === 'less' ? .6 : 1), onGreen: ball.lie === 'green', lie: ball.lie, hasKev: R.players.some(p => p.id === 'kev'), wet: R.wet });
  if (!id) return; G.hazCool = 4;
  const ctx = { quip: pick(HAZARD_QUIPS[id]), kev: R.players.find(p => p.id === 'kev') };
  let note = '';
  if (id === 'goose') { me.spooked = 1; note = 'The goose has put you off. Your next swing will be wobblier, you big wet shirt.'; }
  else if (id === 'buggy' || id === 'speaker') { me.jitter = 1; note = id === 'buggy' ? 'You’ve nearly shat yourself. The meter will be racing too.' : 'The bass is rattling your head. The meter will run fast.'; }
  else if (id === 'sprinklers') { R.wet = true; note = 'Greens are soaked for this hole. Putts will run slow, and the preview line is a liar.'; }
  else if (id === 'gust') { const mph = Math.round(clamp(R.wind.mph + 3 + Math.random() * 6, 3, 24)), ang = Math.random() * TAU; R.wind = { x: Math.cos(ang) * mph, y: Math.sin(ang) * mph, mph, ang }; ctx.wind = mph; setWindBox(ball.lie === 'green'); note = `The wind’s swung round to ${mph} mph. Check the arrow, you sheep.`; }
  else if (id === 'dog') { const p = dogDrop(h, ball); if (p) { ball.pos = p; ctx.moved = true; } note = p ? 'The dog dropped your ball somewhere else. Maybe better, maybe worse. Dogs don’t care.' : 'The dog changed its mind and dropped it right back. Cheeky little bastard.'; }
  await playScene(id, ctx); if (G.run !== run) throw ABORT;
  toast(note, 3600); setWindBox(ball.lie === 'green');
}
// What is currently making your next shot worse, for the shot panel.
function shotNotes() {
  const me = G.R.players[0], n = [];
  if (me.shaken > 0) n.push('Rattled. Your swing is shaky, you snivelling wreck.'); if (me.spooked) n.push('Spooked by a bloody goose.'); if (me.jitter) n.push('The meter is running fast.'); if (G.R.wet && G.turn && G.turn.cat === 'putt') n.push('Soaked greens. Hit it harder, you wet lettuce.');
  const T = G.turn; if (T && me.glitter && (T.cat === 'drive' || T.cat === 'approach')) n.push('Glitter ball: a fifth further, but it may swerve out of bounds.'); if (T && T.laser) n.push('Laser on. Aim is set to the best line.'); if (T && T.cat === 'drive' && me.gear && me.gear.driver) n.push('Gunpowder driver loaded.');
  return n.length ? `<br><small>${n.join(' ')}</small>` : '';
}
