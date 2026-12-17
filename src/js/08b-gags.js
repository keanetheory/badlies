// ---------- 08b-gags: silly screen-space animations for the shots that deserve them ----------
// gagFor() (06-round.js) says which gag a shot earns. playGag() decides whether it plays this time, picks a variant,
// and hands it to the draw loop. Each variant is { dur, sfx: [[seconds, name]], pose, draw(c, k) }, drawn over the course
// in screen pixels so it looks the same at any camera zoom. k carries: t (seconds in), A (where the ball ended),
// L (splash point), H (the hole), F (where the golfer stands), u (size scale), gr (golfer's hand and head), g (the gag spec).
// Everything is kept inside the stage (08-game.js): below the subtitle lane, above the controls.
const clampPt = p => ({ x: clamp(p.x, 28, G.cw - 28), y: clamp(p.y, STAGE_TOP + 30, stageBottom()) });
const capY = y => clamp(y, STAGE_TOP + 40, stageBottom() - 46);
const txt = (c, s, x, y, px, col = INK, w = 800) => { s = tidy(s); c.font = `${w} ${px}px "Bricolage Grotesque", system-ui, sans-serif`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
function heart(c, x, y, s, col = '#FF4F8B') { c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x + s, y - s * .4, x + s * .5, y - s * 1.1, x, y - s * .45); c.bezierCurveTo(x - s * .5, y - s * 1.1, x - s, y - s * .4, x, y + s * .35); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
function duckSprite(c, x, y, u, t, ball) {
  c.save(); c.translate(x, y + Math.sin(t * 8) * 1.5 * u); c.scale(u, u);
  poly(c, [[-12, -6], [-22, -13], [-14, -2]], '#ffd23f', INK, 2); ell(c, 0, -6, 14, 9, '#ffd23f', INK, 2.2); ell(c, -1, -5, 7, 4.5, '#f2b705', INK, 1.4, -.2);
  ell(c, 11, -17, 7, 7, '#ffd23f', INK, 2.2); poly(c, [[16, -17], [26, -15], [16, -13]], '#ff8a1f', INK, 1.6); ell(c, 12, -19, 1.6, 1.6, INK, null);
  if (ball) ell(c, 24, -13, 3.6, 3.6, '#fff', INK, 1.4);
  c.restore();
}
function sheepSprite(c, x, y, u, card, t) {
  c.save(); c.translate(x, y); c.scale(u, u);
  for (const lx of [-9, -3, 5, 11]) limb(c, lx, -8, lx, 0, '#3a3a40', 3.2);
  for (const [bx, by, r] of [[-10, -17, 8], [0, -21, 9.5], [10, -17, 8], [-4, -12, 8], [6, -12, 8]]) ell(c, bx, by, r, r, '#f4f4ec', INK, 2);
  ell(c, 15, -21, 6, 7, '#3a3a40', INK, 2); ell(c, 13, -23, 1.5, 1.5, '#fff', null); ell(c, 19, -23, 1.5, 1.5, '#fff', null);
  if (card) { limb(c, 12, -14, 15, -34 + Math.sin(t * 9) * 1.5, '#3a3a40', 3); rrect(c, 5, -62 + Math.sin(t * 9) * 1.5, 24, 28, 3, '#fff', INK, 2); txt(c, card, 17, -48 + Math.sin(t * 9) * 1.5, 16, '#c8243b', 900); }
  c.restore();
}
function rocketSprite(c, x, y, u, t) {
  c.save(); c.translate(x, y); c.scale(u, u);
  const fl = 14 + Math.sin(t * 40) * 5; poly(c, [[-5, 14], [0, 14 + fl], [5, 14]], '#ff8a1f', INK, 1.8); poly(c, [[-3, 14], [0, 14 + fl * .6], [3, 14]], '#ffd23f', null, 0);
  poly(c, [[-9, 14], [-15, 22], [-6, 8]], '#c8243b', INK, 2); poly(c, [[9, 14], [15, 22], [6, 8]], '#c8243b', INK, 2);
  ell(c, 0, 0, 9, 17, '#f4f4ec', INK, 2.2); poly(c, [[-8, -9], [0, -26], [8, -9]], '#c8243b', INK, 2); ell(c, 0, 0, 4, 4, '#7fc8f8', INK, 1.6);
  c.restore();
}

// ---------- the gags ----------
const GAGS = {
  water: [
    { dur: 2, sfx: [[0, 'splash'], [.35, 'boing'], [1.45, 'plop']], pose: 'slump', draw(c, k) { // a fish spits it straight back
      const { t, u, L } = k, up = Math.sin(seg(t, .3, 1.3) * Math.PI), q = seg(t, .7, 1.45);
      rings(c, L.x, L.y, seg(t, 0, .9), u, 3); droplets(c, L.x, L.y, seg(t, 0, .8), u, 12);
      if (t > .3 && t < 1.32) fishSprite(c, L.x - 8 * u, L.y - 46 * u * up + 6 * u, u * 1.1, -.9 + seg(t, .3, 1.3) * 1.8, t < 1);
      if (t > .7 && t < 1.46) drawBall(c, L.x + 8 * u + 50 * u * q, lerp(L.y - 36 * u, L.y, q) - 44 * u * Math.sin(q * Math.PI), 5 * u, '#fff', false);
      if (t > 1.46 && t < 1.9) rings(c, L.x + 58 * u, L.y, seg(t, 1.46, 1.9), u, 2);
      caption(c, 'NO THANKS', L.x, capY(L.y - 92 * u), seg(t, .8, 2), u);
    } },
    { dur: 2.4, sfx: [[0, 'splash'], [.7, 'quack'], [1.25, 'quack']], pose: 'slump', draw(c, k) { // a duck makes off with it
      const { t, u, L } = k, arrive = smooth(seg(t, 0, .7)), leave = smooth(seg(t, 1.05, 2.3)), x = L.x + (t < .9 ? lerp(-190 * u, 0, arrive) : lerp(0, 210 * u, leave)), y = L.y + 6 * u;
      rings(c, L.x, L.y, seg(t, 0, .9), u, 2); droplets(c, L.x, L.y, seg(t, 0, .7), u, 8);
      rings(c, x - 6 * u, y, (t * 1.6) % 1, u * .6, 1);
      duckSprite(c, x, y, u * 1.15, t, t > 1);
      bubble(c, x, y - 40 * u, 'Finders keepers, dickhead.', seg(t, 1.05, 1.3), u, x + 10 * u, y - 28 * u, 120);
    } },
    { dur: 2.1, sfx: [[0, 'splash'], [.35, 'pop']], pose: 'slump', draw(c, k) { // a hand holds up the penalty
      const { t, u, L } = k, h = 50 * u * smooth(seg(t, .15, .55)) - 50 * u * smooth(seg(t, 1.6, 1.95)), w = Math.sin(t * 9) * .08;
      rings(c, L.x, L.y, seg(t, 0, .9), u, 2); droplets(c, L.x, L.y, seg(t, 0, .7), u, 9);
      if (h > 1) {
        limb(c, L.x, L.y, L.x, L.y - h, '#f4f4ec', 6 * u); ell(c, L.x, L.y - h, 5 * u, 5 * u, '#f4f4ec', INK, 1.8);
        c.save(); c.translate(L.x, L.y - h - 4 * u); c.rotate(w); limb(c, 0, 0, 0, -26 * u, '#8a6f3c', 3 * u); rrect(c, -24 * u, -58 * u, 48 * u, 32 * u, 4 * u, '#fff', INK, 2.4); txt(c, '-1', 0, -42 * u, 22 * u, '#c8243b', 900); c.restore();
      }
      caption(c, 'WET!', L.x, capY(L.y - 110 * u), seg(t, .5, 2.1), u, '#7FC8F8');
    } },
    { dur: 2.2, sfx: [[0, 'splash'], [.5, 'pop']], pose: 'slump', draw(c, k) { // a periscope has a look
      const { t, u, L } = k, up = smooth(seg(t, .2, .6)) - smooth(seg(t, 1.8, 2.1)), h = 44 * u * up, dir = L.x < k.F.x ? 1 : -1, look = t > .9 && t < 1.7 ? dir : -dir;
      rings(c, L.x, L.y, seg(t, 0, .9), u, 2); droplets(c, L.x, L.y, seg(t, 0, .7), u, 9);
      for (let i = 0; i < 4; i++) { const q = (t * .8 + i * .27) % 1; ell(c, L.x + Math.sin(q * 9 + i) * 6 * u, L.y - q * 40 * u, 2.4 * u, 2.4 * u, '#dff3ff', INK, 1); }
      if (h > 1) { rrect(c, L.x - 3 * u, L.y - h, 6 * u, h, 2, '#8a929c', INK, 1.8); rrect(c, L.x - 3 * u + (look > 0 ? 0 : -10 * u), L.y - h - 2 * u, 13 * u, 7 * u, 2, '#8a929c', INK, 1.8); ell(c, L.x + look * 8 * u, L.y - h + 1.5 * u, 2.4 * u, 2.4 * u, '#dff6ff', INK, 1.2); }
      bubble(c, L.x, L.y - 74 * u, '...fucking bold.', seg(t, .95, 1.2) * (1 - seg(t, 1.75, 1.9)), u, L.x, L.y - 56 * u, 90);
    } },
  ],
  miss_short: [
    { dur: 2.1, sfx: [[.1, 'whoosh'], [.62, 'crack']], pose: k => k.t < .6 ? 'rage' : 'slump', noClub: true, draw(c, k) { // snaps the club
      const { t, u, gr } = k, a = gr.rh, e = gr.club;
      if (t < .6) { limb(c, a.x, a.y, e.x, e.y, '#c9ccd2', 2 * u); ell(c, e.x, e.y, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); }
      else {
        const m = { x: lerp(a.x, e.x, .5), y: lerp(a.y, e.y, .5) }, q = t - .6;
        limb(c, a.x, a.y, m.x, m.y, '#c9ccd2', 2 * u);
        c.save(); c.translate(m.x + (e.x - a.x) * .25 + 70 * u * q, m.y + (e.y - a.y) * .25 - 90 * u * q + 160 * u * q * q); c.rotate(q * 9); limb(c, -14 * u, 0, 14 * u, 0, '#c9ccd2', 2 * u); ell(c, 15 * u, 0, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); c.restore();
        sparkStar(c, m.x, m.y, 10 * u * (1 - seg(q, 0, .4)), q * 5);
      }
      caption(c, 'SNAP!', gr.head.x, capY(gr.head.y - 60 * u), seg(t, .6, 2.1), u, '#FF4F8B');
    } },
    { dur: 2.1, sfx: [[.15, 'whoosh']], pose: 'shrug', draw(c, k) { // blames the wind
      const { t, u, A } = k, cx = A.x - 58 * u, cy = capY(A.y - 70 * u), s = backOut(seg(t, 0, .35));
      c.save(); c.translate(cx, cy); c.scale(s * u, s * u);
      for (const [x, y, r] of [[-16, 4, 11], [0, -6, 15], [17, 3, 12], [4, 8, 12]]) ell(c, x, y, r, r, '#f4f8ff', INK, 2.2);
      for (const [x, y, r] of [[-16, 4, 11], [4, 8, 12]]) ell(c, x, y, r - 2, r - 2, '#f4f8ff', null);
      ell(c, -3, -1, 2, 2.4, INK, null); ell(c, 8, -1, 2, 2.4, INK, null); ell(c, 14, 8, 4, 3.4, '#ffb3c1', INK, 1.6); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const q = ((t * 1.6 + i * .33) % 1), x0 = cx + 24 * u + q * 90 * u, y0 = cy + (8 + i * 9) * u; if (t > .3) { c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 12 * u, y0 - 6 * u, x0 + 24 * u, y0); c.stroke(); } }
      c.globalAlpha = 1; caption(c, 'THE WIND!', A.x, capY(A.y - 118 * u), seg(t, .4, 2.1), u, '#7FC8F8', 28);
    } },
    { dur: 2, sfx: [[.1, 'trombone']], pose: 'slump', draw(c, k) { // the ball gives up
      const { t, u, A0 } = k, s = backOut(seg(t, 0, .3)), wv = Math.sin(t * 8) * 2 * u;
      drawBallBig(c, A0.x, A0.y - 4 * u, 9 * u * s, null, t, 'tired');
      limb(c, A0.x + 9 * u, A0.y, A0.x + 9 * u, A0.y - 30 * u, '#8a6f3c', 2 * u); poly(c, [[A0.x + 9 * u, A0.y - 30 * u], [A0.x + 27 * u + wv, A0.y - 26 * u], [A0.x + 9 * u, A0.y - 20 * u]], '#fff', INK, 1.8);
      for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i * .33) % 1; ell(c, A0.x - 8 * u - i * 3 * u, A0.y - 10 * u - q * 18 * u, 1.8 * u, 2.6 * u, '#bfe6ff', INK, 1); }
      bubble(c, A0.x, A0.y - 52 * u, 'I tried. Not hard, but I tried.', seg(t, .3, .55), u, A0.x, A0.y - 16 * u, 90);
    } },
  ],
  miss_long: [
    { dur: 2.4, sfx: [[0, 'thud'], [.4, 'pop'], [.7, 'boing']], pose: 'shrug', draw(c, k) { // lands in somebody's picnic
      const { t, u, A } = k, s = backOut(seg(t, .05, .45));
      c.save(); c.translate(A.x, A.y + 6 * u); c.scale(s, s * .5); c.rotate(.35);
      for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { c.fillStyle = (i + j) & 1 ? '#fff' : '#e0453a'; c.fillRect(i * 17 * u - 8.5 * u, j * 17 * u - 8.5 * u, 17 * u, 17 * u); }
      c.strokeStyle = INK; c.lineWidth = 2.2; c.strokeRect(-42.5 * u, -42.5 * u, 85 * u, 85 * u); c.restore();
      if (t > .35) { const q = backOut(seg(t, .35, .65)); rrect(c, A.x - 34 * u, A.y - 12 * u * q, 20 * u, 14 * u * q, 3, '#a9743a', INK, 2); }
      if (t > .3) { const o = { u: u * .55, t, pose: 'shock', look: 'f', id: 'pk1', shirt: '#e6577d' }; drawGolfer(c, A.x - 54 * u, A.y - 4 * u, o); drawGolfer(c, A.x + 54 * u, A.y - 2 * u, { ...o, look: 'm', id: 'pk2', shirt: '#58a6d8', flip: true }); }
      bubble(c, A.x + 50 * u, A.y - 56 * u, 'OI! BOLLOCKS!', seg(t, .6, .85), u, A.x + 52 * u, A.y - 34 * u, 60);
      caption(c, 'LUNCH!', A.x, capY(A.y - 110 * u), seg(t, .5, 2.4), u, '#FF4F8B');
    } },
    { dur: 2.2, sfx: [[.1, 'boing'], [.8, 'moo']], pose: 'shock', draw(c, k) { // bounces off a cow
      const { t, u, A } = k, q = Math.max(0, t - .25), hb = q > 0 ? Math.sin(q * 20) * 4 * Math.exp(-q * 3.5) : 0;
      cowSprite(c, A.x - 44 * u, A.y + 8 * u, u * 1.1, false, hb * u);
      if (t > .25 && t < .7) sparkStar(c, A.x - 12 * u, A.y - 36 * u, 11 * u * (1 - seg(t, .25, .7)), t * 8);
      caption(c, 'BOINK!', A.x, capY(A.y - 90 * u), seg(t, .25, 1.4), u, '#FFD23F');
      bubble(c, A.x - 40 * u, capY(A.y - 76 * u), 'Moo. Piss off.', seg(t, .9, 1.15), u, A.x - 28 * u, A.y - 46 * u, 60);
    } },
  ],
  bunker: [
    { dur: 2.3, sfx: [[0, 'sand'], [.2, 'pop'], [.38, 'pop'], [.56, 'pop']], pose: k => k.t < 1 ? 'shock' : 'slump', draw(c, k) { // beach day
      const { t, u, A } = k;
      puffs(c, A.x, A.y, seg(t, 0, .7), u, 9, '#e8d3a2', 9, 22);
      if (t > .15) { const s = backOut(seg(t, .15, .5)), x = A.x - 34 * u, y = A.y + 4 * u; c.save(); c.translate(x, y); c.scale(s, s);
        limb(c, 0, 0, 3 * u, -46 * u, '#8a6f3c', 2.4 * u);
        c.save(); c.beginPath(); c.ellipse(3 * u, -44 * u, 30 * u, 15 * u, 0, Math.PI, TAU); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff' : '#e0453a'; c.fillRect((-27 + i * 10) * u, -62 * u, 10 * u, 20 * u); } c.restore();
        c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.ellipse(3 * u, -44 * u, 30 * u, 15 * u, 0, Math.PI, TAU); c.closePath(); c.stroke(); c.restore(); }
      if (t > .3) { const s = backOut(seg(t, .3, .6)), x = A.x + 40 * u, y = A.y + 6 * u; c.save(); c.translate(x, y); c.scale(s, s);
        limb(c, -12 * u, 0, -6 * u, -16 * u, '#8a6f3c', 2.4 * u); limb(c, 12 * u, 0, 6 * u, -14 * u, '#8a6f3c', 2.4 * u);
        poly(c, [[-14 * u, -28 * u], [-8 * u, -16 * u], [10 * u, -14 * u], [4 * u, -30 * u]], '#58a6d8', INK, 2); poly(c, [[-14 * u, -28 * u], [-18 * u, -40 * u], [-10 * u, -42 * u], [-4 * u, -29 * u]], '#fff', INK, 2); c.restore(); }
      if (t > .5) { const s = backOut(seg(t, .5, .8)); c.save(); c.translate(A.x + 8 * u, A.y + 16 * u); c.scale(s, s); poly(c, [[-8 * u, -12 * u], [8 * u, -12 * u], [6 * u, 0], [-6 * u, 0]], '#ff8a1f', INK, 2); ell(c, 0, -12 * u, 8 * u, 2.4 * u, '#e8731a', INK, 1.6); limb(c, 12 * u, 0, 20 * u, -10 * u, '#c8243b', 2.4 * u); c.restore(); }
      caption(c, 'BEACH DAY', A.x, capY(A.y - 106 * u), seg(t, .5, 2.3), u, '#FFD23F');
    } },
    { dur: 2.3, sfx: [[0, 'sand'], [.15, 'pop']], pose: 'shock', draw(c, k) { // a crab passes judgement
      const { t, u, A } = k, enter = smooth(seg(t, .1, .85)), leave = smooth(seg(t, 1.5, 2.2)), x = A.x + (t < 1.2 ? lerp(170 * u, 30 * u, enter) : lerp(30 * u, -180 * u, leave)), moving = (t > .1 && t < .85) || t > 1.5;
      puffs(c, A.x, A.y, seg(t, 0, .6), u, 8, '#e8d3a2', 8, 20);
      crabSprite(c, x, A.y + 8 * u, u * 1.15, moving ? t : 0, .5 + .5 * Math.sin(t * 8) * (t > .85 && t < 1.5 ? 1 : 0));
      bubble(c, x, A.y - 44 * u, 'Tourist. Wanker.', seg(t, .95, 1.2) * (1 - seg(t, 1.45, 1.6)), u, x, A.y - 26 * u, 90);
    } },
    { dur: 2.9, sfx: [[1.15, 'rake'], [1.55, 'rake'], [1.95, 'rake']], pose: 'shock', draw(c, k) { // Old Tom has just raked that
      const { t, u, A } = k, walk = smooth(seg(t, 0, 1)), tx = A.x - 190 * u + 150 * u * walk, ty = A.y + 10 * u, raking = t > 1.1 && t < 2.3;
      const o = drawGolfer(c, tx, ty, { u: u * 1.05, t: t * (walk < 1 ? 1 : .4), pose: walk < 1 ? 'walk' : 'idle', look: 'm', id: 'tom', shirt: '#9fb39a', noClub: true });
      const hd = raking ? { x: A.x + Math.sin((t - 1.1) * 7) * 18 * u, y: A.y + 12 * u } : { x: o.rh.x + 22 * u, y: o.rh.y + 26 * u };
      if (raking) for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(120,92,50,.65)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(A.x - 22 * u, A.y + (8 + i * 4) * u); c.lineTo(A.x - 22 * u + 44 * u * seg(t, 1.1, 2.2), A.y + (8 + i * 4) * u); c.stroke(); }
      limb(c, o.rh.x, o.rh.y, hd.x, hd.y, '#8a6f3c', 2.2 * u); limb(c, hd.x - 10 * u, hd.y, hd.x + 10 * u, hd.y, '#6b7280', 2.6 * u);
      for (let i = -2; i <= 2; i++) limb(c, hd.x + i * 4.5 * u, hd.y, hd.x + i * 4.5 * u, hd.y + 5 * u, '#6b7280', 1.4 * u);
      bubble(c, o.head.x + 10 * u, o.head.y - 24 * u, 'I raked that this morning, you vandal.', seg(t, 1.2, 1.45) * (1 - seg(t, 2.6, 2.85)), u, o.head.x, o.head.y - 12 * u, 130);
    } },
  ],
  short: [
    { dur: 2.8, sfx: [[.1, 'cricket'], [2.1, 'pop']], pose: 'slump', draw(c, k) { // a snail beats it to the cup
      const { t, u, A, H } = k, dx = H.x - A.x, dy = H.y - A.y, d = Math.hypot(dx, dy) || 1, ux = d < 8 ? 1 : dx / d, uy = d < 8 ? 0 : dy / d, q = smooth(seg(t, .1, 2.1)), run = 60 * u + d;
      const x = A.x - ux * 60 * u + ux * run * q, y = A.y - uy * 60 * u + uy * run * q + 6 * u;
      snailSprite(c, x, y, u * 1.2, t, ux < 0);
      caption(c, 'NEVER UP, NEVER IN!', A.x, capY(A.y - 96 * u), seg(t, .3, 1.6), u, '#FFD23F');
      bubble(c, H.x, capY(H.y - 74 * u), 'Beat you to it, tosser.', seg(t, 2.1, 2.35), u, H.x, H.y - 30 * u, 100);
    } },
    { dur: 2.2, sfx: [[.1, 'pop'], [.55, 'raspberry']], pose: 'slump', draw(c, k) { // the hole sticks its tongue out
      const { t, u, A, H } = k, s = backOut(seg(t, .05, .35)), look = { x: clamp((A.x - H.x) / 60, -1, 1), y: clamp((A.y - H.y) / 60, -1, 1) };
      c.save(); c.translate(H.x, H.y - 11 * u); c.scale(s, s); eyesAt(c, 0, 0, look, u, 5.2, true); c.restore();
      if (t > .5) { const w = Math.sin(t * 16) * 2 * u; ell(c, H.x + 2 * u + w, H.y + 7 * u, 4.4 * u, 6 * u, '#ff6b81', INK, 1.8); }
      bubble(c, H.x, capY(H.y - 74 * u), 'Not even close, you muppet.', seg(t, .6, .85), u, H.x, H.y - 30 * u, 100);
    } },
    { dur: 2.3, sfx: [[.15, 'slide'], [1.2, 'thud']], pose: 'slump', draw(c, k) { // the ball runs out of puff
      const { t, u, A0 } = k, tip = smooth(seg(t, 1.05, 1.35)) * 1.57, r = 9 * u * backOut(seg(t, 0, .3));
      c.save(); c.translate(A0.x, A0.y - 4 * u); c.rotate(tip); drawBallBig(c, 0, 0, r, null, t, t > 1.15 ? 'dead' : 'tired'); if (tip > 1) { limb(c, -4 * u, r, -7 * u, r + 9 * u, INK, 1.8 * u); limb(c, 4 * u, r, 7 * u, r + 9 * u, INK, 1.8 * u); } c.restore();
      if (t < 1.1) for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i * .33) % 1; ell(c, A0.x + 10 * u + q * 6 * u, A0.y - 12 * u - q * 22 * u, 1.8 * u, 2.6 * u, '#bfe6ff', INK, 1); }
      bubble(c, A0.x, capY(A0.y - 58 * u), 'Can’t. Go. On. Bollocks.', seg(t, .35, .6) * (1 - seg(t, 1.9, 2.2)), u, A0.x, A0.y - 18 * u, 100);
    } },
    { dur: 2.3, sfx: [[.1, 'cricket'], [.9, 'cricket']], pose: 'shrug', draw(c, k) { // tumbleweed
      const { t, u, A } = k, q = seg(t, 0, 2.1), x = lerp(G.cw + 30, -30, q), y = A.y + 16 * u - Math.abs(Math.sin(q * 20)) * 5 * u, r = 12 * u, rot = -q * 26;
      c.save(); c.translate(x, y); c.rotate(rot); ell(c, 0, 0, r, r, '#d9bf86', INK, 1.8); c.strokeStyle = '#8f7240'; c.lineWidth = 1.4; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(0, 0, r * (.3 + i * .1), i, i + 3.6); c.stroke(); } c.restore();
      caption(c, 'AWKWARD.', A.x, capY(A.y - 84 * u), seg(t, .3, 1.8), u, '#FFD23F');
    } },
  ],
  past: [
    { dur: 2, sfx: [[0, 'screech']], pose: 'shock', draw(c, k) { // brake marks
      const { t, u, A0, H0 } = k, dx = A0.x - H0.x, dy = A0.y - H0.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * 2.2 * u, ny = dx / d * 2.2 * u, e = seg(t, 0, .35);
      c.strokeStyle = 'rgba(15,15,20,.8)'; c.lineWidth = 2.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(H0.x + nx * s, H0.y + ny * s); c.lineTo(H0.x + dx * e + nx * s, H0.y + dy * e + ny * s); c.stroke(); }
      puffs(c, A0.x, A0.y, seg(t, .15, 1.2), u, 9, '#e9e9ee', 10, 24);
      const s = backOut(seg(t, .3, .55)); drawBallBig(c, A0.x, A0.y - 4 * u, 9 * u * s, null, t, 'oh');
      bubble(c, A0.x, capY(A0.y - 56 * u), 'WHOA!', seg(t, .35, .6) * (1 - seg(t, 1.6, 1.85)), u, A0.x, A0.y - 18 * u, 70);
      caption(c, k.g.lip ? 'LIPPED OUT!' : 'WAY PAST!', A0.x, capY(A0.y - 108 * u), seg(t, .4, 2), u, '#FF4F8B');
    } },
    { dur: 2.2, sfx: [[.1, 'pop'], [.3, 'whoosh'], [1.05, 'sparkle']], pose: 'shock', draw(c, k) { // the hole watches it go by
      const { t, u, A, H, F } = k, s = backOut(seg(t, .05, .3)), a0 = Math.atan2(F.y - H.y, F.x - H.x), a1 = Math.atan2(A.y - H.y, A.x - H.x);
      const sw = smooth(seg(t, .3, .9)), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), ang = a0 + da * sw, relief = seg(t, 1, 1.2);
      c.save(); c.translate(H.x, H.y - 11 * u); c.scale(s, s);
      if (relief > 0) { c.strokeStyle = INK; c.lineWidth = 2.2; for (const dx of [-5.7, 5.7]) { c.beginPath(); c.moveTo((dx - 4) * u, 0); c.quadraticCurveTo(dx * u, 3 * u, (dx + 4) * u, 0); c.stroke(); } }
      else eyesAt(c, 0, 0, { x: Math.cos(ang), y: Math.sin(ang) }, u, 5.2, true);
      c.restore();
      if (t > .9 && t < 1.8) ell(c, H.x + 10 * u, H.y - 20 * u + (t - .9) * 22 * u, 2 * u, 3 * u, '#bfe6ff', INK, 1);
      bubble(c, H.x, capY(H.y - 76 * u), 'Phew! Close one, you jammy bastard.', seg(t, 1.05, 1.3), u, H.x, H.y - 30 * u, 80);
    } },
    { dur: 2.4, sfx: [[.1, 'ding'], [1.2, 'ding']], pose: 'shrug', draw(c, k) { // sat-nav
      const { t, u, A } = k, s = backOut(seg(t, .05, .4)), x = A.x, y = capY(A.y - 70 * u);
      c.save(); c.translate(x, y); c.scale(s, s);
      limb(c, 0, 20 * u, 0, 40 * u, '#444', 3 * u); rrect(c, -44 * u, -26 * u, 88 * u, 48 * u, 7 * u, '#2a2d34', INK, 2.4); rrect(c, -38 * u, -20 * u, 76 * u, 36 * u, 4 * u, '#1c4a6e', INK, 1.5);
      txt(c, t < 1.1 ? 'Recalculating…' : 'Make a U-turn.', 0, -4 * u, 11.5 * u, '#c9ecff', 700);
      c.strokeStyle = '#7CFC9B'; c.lineWidth = 2.4 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8 * u, 12 * u); c.lineTo(-8 * u, 6 * u); c.arc(0, 6 * u, 8 * u, Math.PI, 0); c.lineTo(8 * u, 12 * u); c.stroke(); c.restore();
      caption(c, 'U-TURN!', A.x, capY(A.y - 128 * u), seg(t, .5, 2.2), u, '#7FC8F8', 28);
    } },
  ],
  longdrive: [
    { dur: 2.5, sfx: [[.3, 'shutter'], [.75, 'ding']], pose: 'smug', draw(c, k) { // speed camera
      const { t, u, A, g } = k, x = A.x + 54 * u, y = A.y + 8 * u, f = t >= .3 ? (1 - seg(t, .3, .6)) * .85 : 0;
      limb(c, x, y, x, y - 36 * u, '#8a929c', 4 * u); rrect(c, x - 15 * u, y - 56 * u, 30 * u, 20 * u, 3, '#f2b705', INK, 2.2); ell(c, x - 3 * u, y - 46 * u, 6 * u, 6 * u, '#222', INK, 1.6); ell(c, x - 4 * u, y - 47 * u, 2 * u, 2 * u, '#7fc8f8', null);
      if (f > 0) { c.fillStyle = `rgba(255,255,255,${f})`; c.fillRect(0, 0, G.cw, G.ch); }
      if (t > .7) { const q = backOut(seg(t, .7, 1.1)), tx = A.x - 20 * u, ty = lerp(A.y - 150 * u, A.y - 64 * u, q); c.save(); c.translate(tx, capY(ty)); c.rotate(-.08); rrect(c, -62 * u, -30 * u, 124 * u, 60 * u, 4, '#fff7d6', INK, 2.2);
        txt(c, 'SPEED CAMERA', 0, -17 * u, 10.5 * u, '#c8243b', 900); txt(c, `${g.yd} yd in one go`, 0, -2 * u, 11 * u); txt(c, '£60 + 3 points', 0, 14 * u, 12.5 * u, '#c8243b', 900); c.restore(); }
    } },
    { dur: 2.8, sfx: [[.25, 'whoosh']], pose: 'smug', draw(c, k) { // banner plane
      const { t, u, A, g } = k, q = seg(t, 0, 2.5), x = lerp(-170 * u, G.cw + 170 * u, q), y = capY(A.y - 112 * u) + Math.sin(t * 5) * 3 * u;
      limb(c, x - 34 * u, y, x - 56 * u, y + 2 * u, '#444', 1.2 * u); rrect(c, x - 190 * u, y - 10 * u, 134 * u, 24 * u, 3, '#fff7d6', INK, 2.2); txt(c, 'BIG HITTER', x - 123 * u, y + 2 * u, 14 * u, '#c8243b', 900);
      planeSprite(c, x, y, u * 1.1, t);
      caption(c, `${g.yd} YD`, A.x, capY(A.y - 52 * u), seg(t, .3, 2.8), u, '#7FC8F8', 28);
    } },
    { dur: 2.4, sfx: [[0, 'thud'], [.15, 'whoosh']], pose: 'smug', draw(c, k) { // the ground notices
      const { t, u, A, g } = k, ds = [[1, -.4], [-1, -.2], [.4, .9]];
      rings(c, A.x, A.y, seg(t, 0, .9), u * 1.7, 3);
      c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, r1 = 7 * u, r2 = (7 + 22 * seg(t, 0, .3)) * u; c.beginPath(); c.moveTo(A.x + Math.cos(a) * r1, A.y + Math.sin(a) * r1 * .5); c.lineTo(A.x + Math.cos(a) * r2, A.y + Math.sin(a) * r2 * .5); c.stroke(); }
      if (t > .1) ds.forEach(([dx, dy], i) => { const q = t - .1; rabbitSprite(c, A.x + dx * q * 100 * u, A.y + 6 * u + dy * q * 24 * u, u * 1.1, t + i, dx < 0); });
      caption(c, 'NASA NOTIFIED', A.x, capY(A.y - 96 * u), seg(t, .35, 2.4), u, '#FFD23F', 28);
      txt(c, `${g.yd} yd`, A.x, A.y + 26 * u, 14 * u, '#fff', 800);
    } },
  ],
};
// A long putt drops. The rivals each celebrate in character; everyone else gets one of two generic ones.
function bigPutt(c, k, text = 'DRAINED!', col = '#FFD23F') {
  const { t, u, H, g } = k; confetti(c, H.x, H.y, seg(t, 0, 1.5), u, 28); rings(c, H.x, H.y, seg(t, 0, .8), u, 2, '255,210,63');
  caption(c, text, H.x, capY(H.y - 100 * u), seg(t, .2, k.dur), u, col); txt(c, `${g.ft} ft`, H.x, H.y + 22 * u, 15 * u, '#fff', 900);
}
const LONGPUTT = {
  _: [
    { dur: 2.4, sfx: [[0, 'ding'], [.1, 'cheer']], pose: 'cheer', draw(c, k) { bigPutt(c, k); for (let i = 0; i < 6; i++) { const a = k.t * 3 + i / 6 * TAU; sparkStar(c, k.F.x + Math.cos(a) * 34 * k.u, k.F.y - 30 * k.u + Math.sin(a) * 14 * k.u, 6 * k.u, a * 2); } } },
    { dur: 2.7, sfx: [[0, 'ding'], [.25, 'pop'], [.45, 'pop'], [.65, 'pop'], [.9, 'cheer']], pose: 'cheer', draw(c, k) { // sheep judges
      bigPutt(c, k, 'DRAINED!'); const { t, u, H } = k;
      [[-56, .25], [0, .45], [56, .65]].forEach(([dx, at], i) => { const s = backOut(seg(t, at, at + .25)); if (s > 0) sheepSprite(c, H.x + dx * u, capY(H.y + 52 * u), u * s * 1.05, '10', t + i); });
      bubble(c, H.x, capY(H.y - 112 * u), 'Baa-rilliant. Absolute baa-stard.', seg(t, 1, 1.25) * (1 - seg(t, 2.3, 2.6)), u, H.x, H.y - 66 * u, 100);
    } },
  ],
  chad: { dur: 2.9, sfx: [[0, 'ding'], [.5, 'rocket']], pose: 'cheer', draw(c, k) { // to the moon
    bigPutt(c, k, 'TO THE MOON!'); const { t, u, F, H } = k, px = clamp(F.x, 60 * u, G.cw - 60 * u), py = capY(F.y - 118 * u), s = backOut(seg(t, .3, .7));
    c.save(); c.translate(px, py); c.scale(s, s); rrect(c, -50 * u, -30 * u, 100 * u, 60 * u, 6, '#0d1f16', INK, 2.4); c.strokeStyle = '#3fe08a'; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(-40 * u, 18 * u); c.lineTo(-18 * u, 8 * u); c.lineTo(-6 * u, 14 * u); c.lineTo(14 * u, -6 * u); c.lineTo(40 * u, -22 * u); c.stroke(); txt(c, 'STONKS', 0, 22 * u, 10 * u, '#3fe08a', 900); c.restore();
    const q = seg(t, .6, 2.6); if (q > 0 && q < 1) rocketSprite(c, H.x + Math.sin(q * 14) * 3 * u, H.y - 20 * u - q * q * 220 * u, u * .9, t);
  } },
  bunny: { dur: 2.8, sfx: [[0, 'sparkle'], [.55, 'shutter'], [1.25, 'shutter']], pose: 'smug', draw(c, k) { // selfie
    bigPutt(c, k, 'SLAY!', '#FF4F8B'); const { t, u, gr } = k, ph = { x: gr.rh.x + 8 * u, y: gr.rh.y - 12 * u };
    rrect(c, ph.x - 6 * u, ph.y - 11 * u, 12 * u, 22 * u, 2.5, '#222', INK, 1.8); rrect(c, ph.x - 4.4 * u, ph.y - 8.5 * u, 8.8 * u, 15 * u, 1.5, '#7fc8f8', null);
    for (const at of [.55, 1.25]) { const f = 1 - seg(t, at, at + .25); if (t >= at && f > 0) { c.fillStyle = `rgba(255,255,255,${f * .8})`; c.beginPath(); c.arc(ph.x, ph.y, 30 * u * (1.3 - f), 0, TAU); c.fill(); } }
    for (let i = 0; i < 5; i++) { const q = (t * .7 + i * .21) % 1; c.globalAlpha = 1 - q; heart(c, gr.head.x + Math.sin(i * 2 + q * 5) * 24 * u, gr.head.y - 14 * u - q * 70 * u, 7 * u); } c.globalAlpha = 1;
    bubble(c, gr.head.x, capY(gr.head.y - 56 * u), 'Smash that like button!', seg(t, .8, 1.05) * (1 - seg(t, 2.5, 2.8)), u, gr.head.x, gr.head.y - 18 * u, 120);
  } },
  rev: { dur: 2.8, sfx: [[0, 'sparkle'], [.2, 'cheer']], pose: 'cheer', draw(c, k) { // divine intervention
    bigPutt(c, k, 'AMEN!'); const { t, u, F, gr } = k, a = Math.min(1, seg(t, 0, .4)) * (1 - seg(t, 2.4, 2.8)) * .42, g = c.createLinearGradient(0, TOP_PAD, 0, F.y);
    g.addColorStop(0, `rgba(255,236,150,${a})`); g.addColorStop(1, `rgba(255,236,150,${a * .15})`); c.fillStyle = g; c.beginPath(); c.moveTo(F.x - 14 * u, TOP_PAD); c.lineTo(F.x + 14 * u, TOP_PAD); c.lineTo(F.x + 46 * u, F.y + 4 * u); c.lineTo(F.x - 46 * u, F.y + 4 * u); c.closePath(); c.fill();
    c.strokeStyle = '#f2b705'; c.lineWidth = 3.4 * u; c.beginPath(); c.ellipse(gr.head.x, gr.head.y - 18 * u + Math.sin(t * 4) * 2 * u, 11 * u, 3.6 * u, 0, 0, TAU); c.stroke();
    bubble(c, gr.head.x, capY(gr.head.y - 64 * u), 'Hallelujah. Oh, bloody hell.', seg(t, .7, .95) * (1 - seg(t, 2.4, 2.7)), u, gr.head.x, gr.head.y - 26 * u, 100);
  } },
  kev: { dur: 2.6, sfx: [[0, 'airhorn'], [.15, 'cheer']], pose: 'dance', draw(c, k) { // the drop
    bigPutt(c, k, 'BWAAAP!', '#3fe0c5'); const { t, u, F } = k, cols = ['#FF4F8B', '#FFD23F', '#7FC8F8', '#3fe0c5'];
    for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.57, r = 48 * u; c.globalAlpha = .38 + .25 * Math.sin(t * 9 + i); ell(c, F.x + Math.cos(a) * r, F.y - 6 * u + Math.sin(a) * r * .28, 15 * u, 8 * u, cols[i], null); } c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const q = (t * .8 + i * .25) % 1; c.globalAlpha = 1 - q; txt(c, i & 1 ? '♫' : '♪', F.x + (i - 1.5) * 20 * u + Math.sin(q * 6 + i) * 8 * u, F.y - 66 * u - q * 56 * u, 20 * u, cols[i], 900); } c.globalAlpha = 1;
  } },
  gary: { dur: 3, sfx: [[0, 'pop'], [1.1, 'pop']], pose: 'smug', draw(c, k) { // a quick word with the scorecard
    bigPutt(c, k, 'GIMME!'); const { t, u, F, gr } = k, x = F.x + 40 * u, y = capY(F.y - 66 * u), s = backOut(seg(t, .2, .5));
    c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -22 * u, -17 * u, 44 * u, 34 * u, 3, '#fff7d6', INK, 2); txt(c, 'HOLE', 0, -9 * u, 8 * u, INK, 800);
    txt(c, '5', -7 * u, 6 * u, 18 * u, '#555', 900); if (t > 1.1) { c.strokeStyle = '#c8243b'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-14 * u, 6 * u); c.lineTo(0, 6 * u); c.stroke(); txt(c, '3', 10 * u, 6 * u, 18 * u, '#1d6b3a', 900); } c.restore();
    bubble(c, gr.head.x - 8 * u, capY(gr.head.y - 58 * u), 'Obviously a gimme. Next.', seg(t, .5, .75) * (1 - seg(t, 2.6, 2.9)), u, gr.head.x, gr.head.y - 20 * u, 110);
  } },
  tom: { dur: 2.9, sfx: [[0, 'ding']], pose: 'idle', draw(c, k) { // a single tear
    bigPutt(c, k, '...DRAINED.', '#9fb39a'); const { t, u, gr } = k, cx = gr.head.x, cy = gr.head.y - 34 * u, s = backOut(seg(t, .3, .6));
    c.save(); c.translate(cx, cy); c.scale(s, s); for (const [x, y, r] of [[-9, 2, 7], [0, -3, 9], [10, 2, 7]]) ell(c, x * u, y * u, r * u, r * u, '#8d96a3', INK, 1.8); c.restore();
    for (let i = 0; i < 3; i++) { const q = (t * 1.5 + i * .33) % 1; if (s > .9) { c.strokeStyle = '#bfe6ff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx + (i - 1) * 8 * u, cy + 10 * u + q * 20 * u); c.lineTo(cx + (i - 1) * 8 * u, cy + 15 * u + q * 20 * u); c.stroke(); } }
    const q = (t * .6) % 1; if (t > .5) ell(c, gr.head.x + 4 * u, gr.head.y + 2 * u + q * 26 * u, 1.8 * u, 2.8 * u, '#bfe6ff', INK, 1);
    bubble(c, gr.head.x, capY(gr.head.y - 82 * u), 'Don’t tell anyone. Or I’ll kill you.', seg(t, .8, 1.05) * (1 - seg(t, 2.5, 2.8)), u, gr.head.x, gr.head.y - 42 * u, 110);
  } },
  peggy: { dur: 2.7, sfx: [[0, 'sparkle'], [.3, 'ding']], pose: 'curtsy', draw(c, k) { // a curtsy
    bigPutt(c, k, 'SPLENDID!', '#b48cf2'); const { t, u, gr } = k;
    for (let i = 0; i < 4; i++) sparkStar(c, gr.head.x + Math.cos(t * 2 + i * 1.57) * 26 * u, gr.head.y - 4 * u + Math.sin(t * 2 + i * 1.57) * 12 * u, 5 * u, t * 3 + i, '#fff7d6');
    bubble(c, gr.head.x, capY(gr.head.y - 56 * u), 'How… adequate. Bastard.', seg(t, .7, .95) * (1 - seg(t, 2.3, 2.6)), u, gr.head.x, gr.head.y - 20 * u, 100);
  } },
  margot: { dur: 2.7, sfx: [[0, 'ding'], [.95, 'thud']], pose: 'smug', noClub: true, draw(c, k) { // drops the putter
    bigPutt(c, k, 'AS INTENDED.', '#7FC8F8'); const { t, u, F, gr } = k, a = gr.rh, e = gr.club;
    if (t < .8) { limb(c, a.x, a.y, e.x, e.y, '#c9ccd2', 2 * u); ell(c, e.x, e.y, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); }
    else { const q = t - .8, y = Math.min(F.y - 2 * u, a.y + 260 * u * q * q), b = q > .17 ? Math.abs(Math.sin((q - .17) * 7)) * 5 * u * Math.exp(-(q - .17) * 3) : 0; c.save(); c.translate(a.x + 6 * u, y - b); c.rotate(q * 1.6 > 1.5 ? 1.5 : q * 1.6 + .2); limb(c, 0, 0, 0, 28 * u, '#c9ccd2', 2 * u); ell(c, 0, 30 * u, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); c.restore(); }
    bubble(c, gr.head.x, capY(gr.head.y - 56 * u), 'As intended. Obviously. Dickhead.', seg(t, 1.1, 1.35) * (1 - seg(t, 2.3, 2.6)), u, gr.head.x, gr.head.y - 20 * u, 100);
  } },
};

// ---------- playing one ----------
const GAG_BASE = { water: 1, miss: .5, bunker: .55, short: .7, past: .7, longdrive: 1, longputt: 1 };
const gagKey = g => g.id === 'miss' ? 'miss_' + g.side : g.id === 'ob' && g.glitter ? 'ob_glitter' : g.id;
function gagRoll(g, npc, mode) {
  if (g.id === 'ace') return true; // a hole in one always gets its moment (unless animations are off)
  const big = g.id === 'longdrive' || g.id === 'longputt' || g.id === 'ob'; let ch = (GAG_BASE[g.id] || .5) * (npc ? .75 : 1) * clamp(Math.sqrt(chaosK()), .6, 1.5);
  if (mode === 'less') ch *= big ? .85 : .45;
  if (G.lastGag === g.id) ch *= .4;
  if (!big && G.gagCool > 0) ch *= .5;
  const ok = Math.random() < ch; G.gagCool = ok ? 2 : Math.max(0, (G.gagCool || 0) - 1); if (ok) G.lastGag = g.id;
  return ok;
}
// Deal variants without repeating one until the whole set has been seen.
function gagVariant(g, pl) {
  const key = gagKey(g); let list = GAGS[key];
  if (g.id === 'longputt') { const own = LONGPUTT[pl.id]; list = own ? [own] : LONGPUTT._; }
  if (list.length === 1) return list[0];
  const bag = G.gagBag = G.gagBag || {}; let left = (bag[key] || []).filter(i => i < list.length);
  if (!left.length) left = list.map((_, i) => i);
  const i = pick(left); bag[key] = left.filter(x => x !== i); return list[i];
}
// A snide subtitle in the top lane. Used by the gags and by the chase, hazard and feud scenes.
function quipBar(c, text, t, t0, u) {
  const p = seg(t, t0, t0 + .3); if (p <= 0) return; text = tidy(text);
  c.save(); c.globalAlpha = p; c.font = `800 ${15 * Math.min(1.1, u)}px "Bricolage Grotesque", system-ui, sans-serif`;
  const lines = wrapText(c, text, G.cw - 64), lh = 19 * Math.min(1.1, u), bw = Math.max(...lines.map(l => c.measureText(l).width)) + 28, bh = lines.length * lh + 14, x = (G.cw - bw) / 2, y = LANE_Y + 2 - (1 - p) * 8;
  c.beginPath(); c.roundRect(x, y, bw, bh, 14); c.fillStyle = 'rgba(12,20,15,.9)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#FFD23F'; c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => c.fillText(l, G.cw / 2, y + 7 + lh * (i + .5))); c.restore();
}
function endGag(done) { const g = G.gag; if (g && (!done || g === done)) { G.gag = null; g.done(); resumeLane(); } }
// Resolves when the gag has finished (straight away if it doesn't play). opts.npc is true for a rival's shot.
function playGag(g, res, pl, opts = {}) {
  if (!g || !G.R) return Promise.resolve();
  const mode = G.hooks.fx ? G.hooks.fx() : 'full';
  if (mode === 'off' || (opts.npc && G.skip) || G.gag) return Promise.resolve();
  if (!opts.force && !gagRoll(g, opts.npc, mode)) return Promise.resolve();
  const v = opts.variant || gagVariant(g, pl), h = G.R.h, quip = gagQuip(gagKey(g), pl, opts.npc), dur = Math.max(v.dur, quip ? 3 : 0);
  holdLane();
  return new Promise(done => {
    const gag = G.gag = { g, v, pl, quip, dur, t0: performance.now(), si: 0, done, W: { A: g.id === 'water' && res.splash ? res.splash : g.id === 'ob' ? res.land : res.end, L: res.splash || res.land || res.end, F: res.from, H: h.pin } };
    setTimeout(() => { if (G.gag === gag) endGag(gag); }, dur * 1000 + 1500); // in case the draw loop is asleep
  });
}
function drawGag(c, now, P) {
  const g = G.gag, v = g.v, t = (now - g.t0) / 1000;
  if (t >= g.dur) { endGag(g); return; }
  const u = clamp(G.cw / 420, .8, 1.25), A0 = P(g.W.A), A = clampPt(A0), L = clampPt(P(g.W.L)), H0 = P(g.W.H), H = clampPt(H0), F0 = P(g.W.F), away = 84 * u;
  let dx = F0.x - A.x, dy = F0.y - A.y, d = Math.hypot(dx, dy), F = F0;
  if (d < away) { if (d < 1) { dx = -1; dy = .3; d = Math.hypot(dx, dy); } F = { x: A.x + dx / d * away, y: A.y + dy / d * away }; }
  F = clampPt(F); F.y = Math.max(F.y, STAGE_TOP + 78 * u);
  while (g.si < v.sfx.length && t >= v.sfx[g.si][0]) SFX.play(v.sfx[g.si++][1]);
  const k = { t, p: t / g.dur, dur: g.dur, A, A0, L, H, H0, F, u, g: g.g, pl: g.pl }, pl = g.pl || {};
  k.gr = drawGolfer(c, F.x, F.y, { u: u * 1.05, t, pose: typeof v.pose === 'function' ? v.pose(k) : v.pose || 'idle', look: pl.gender || 'n', id: pl.id, gid: pl.gid, shirt: pl.shirt || pl.color, flip: A.x < F.x, noClub: v.noClub, alpha: seg(t, 0, .18) * (1 - seg(t, g.dur - .3, g.dur)) });
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]); v.draw(c, k); c.restore(); c.globalAlpha = 1;
  if (g.quip) quipBar(c, g.quip, t, Math.min(.8, v.dur * .35), u);
}
