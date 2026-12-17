// ---------- 08b3-ob-ace: gags for a ball that goes out of bounds, and for a hole in one ----------
// Same shape as every other gag (see 08b-gags.js). For 'ob' the ball's resting place k.A and splash point k.L are both where it left
// the course. 'ob_glitter' is the spin-glitter version. 'ace' always plays (unless animations are off): k.A and k.H are the hole.
Object.assign(GAG_BASE, { ob: 1, ace: 1 });
// The subtitle has its own lane above the stage now, so captions need no special treatment.
const capZ = capY;
Object.assign(QUIPS, {
  ob: {
    you: ['Out of bounds. Even the ball wanted to leave you.', 'That is not where the course is, you absolute donkey.', 'You found the one place with no fairway. Impressive.', 'Stroke and distance. Mostly distance. Mostly shame.', 'The ball has left the chat. And your life.', 'Technically that was a very long putt for double bogey.'],
    npc: ['{n} is out of bounds. Gravity was not consulted.', '{n} has hit it into the next postcode.', 'Stroke and distance for {n}. Mostly distance.', '{n} aimed at the course and missed it entirely. Wanker.'] },
  ob_glitter: {
    you: ['It was a beautiful shot, right up until the part where it left.', 'Spin glitter: the expensive way to lose a ball.', 'Sparkly. Fast. Gone. Like your last relationship.', 'The glitter has a mind of its own, and it’s a prick.', 'Very festive. Zero strokes saved. Shit.'],
    npc: ['{n} has glittered a ball into the next county.', '{n} glittered it out of bounds. Sparkling work, you tit.'] },
  ace: {
    you: ['A hole in one. Statistically a fluke, emotionally a miracle.', 'You will mention this at every dinner for the rest of your life.', 'Did you plan that? Don’t answer. Somebody will believe you.', 'Hole in one. Please try not to be an unbearable arse about it.', 'One shot. One hole. One very smug golfer.'],
    npc: ['{n} has holed it in one. {n} will not shut up about it.', 'A hole in one for {n}. The rest of us are fine. Honestly. Fucking fine.', '{n} got an ace, and everybody else got a long walk.', 'Lucky, {n}. You are buying the drinks.'] },
});

const stakeOB = (c, x, y, u) => { rrect(c, x - 2.4 * u, y - 30 * u, 4.8 * u, 30 * u, 1.5, '#f4f4ec', INK, 1.8); rrect(c, x - 2.4 * u, y - 30 * u, 4.8 * u, 7 * u, 1.2, '#e0453a', INK, 1.4); };
function gnomeSprite(c, x, y, u, t, ball) {
  c.save(); c.translate(x, y); c.scale(u, u);
  ell(c, -5, 0, 4, 2.6, '#5b3b1b', INK, 1.4); ell(c, 5, 0, 4, 2.6, '#5b3b1b', INK, 1.4); ell(c, 0, -11, 10, 11, '#3b82c4', INK, 2.2);
  poly(c, [[-8, -21], [8, -21], [0, -2]], '#f4f4ec', INK, 1.8); ell(c, 0, -26, 7.5, 7.5, '#f2c9a0', INK, 2); ell(c, 0, -24, 2.4, 2, '#ee9b8b', INK, 1);
  poly(c, [[-9, -29], [9, -29], [2, -54]], '#e0453a', INK, 2); ell(c, -3, -27, 1.2, 1.2, INK, null); ell(c, 3, -27, 1.2, 1.2, INK, null);
  limb(c, 8, -15, 15, -29 + Math.sin(t * 6) * 2, '#3b82c4', 3.4); if (ball) ell(c, 16, -33 + Math.sin(t * 6) * 2, 3.8, 3.8, '#fff', INK, 1.4);
  c.restore();
}
function busSprite(c, x, y, u) {
  c.save(); c.translate(x, y); c.scale(u, u); rrect(c, -46, -52, 92, 46, 6, '#d8353a', INK, 2.4);
  for (let i = 0; i < 4; i++) { rrect(c, -40 + i * 21, -47, 16, 11, 2, '#bfe6ff', INK, 1.4); rrect(c, -40 + i * 21, -28, 16, 11, 2, '#bfe6ff', INK, 1.4); }
  ell(c, -28, -5, 8, 8, '#2b2b30', INK, 2); ell(c, 28, -5, 8, 8, '#2b2b30', INK, 2); ell(c, -28, -5, 3, 3, '#aab', null); ell(c, 28, -5, 3, 3, '#aab', null);
  c.restore();
}
function gullSprite(c, x, y, u, t, ball, flip) {
  c.save(); c.translate(x, y); c.scale(u * (flip ? -1 : 1), u); const fl = Math.sin(t * 20) * 9;
  poly(c, [[-4, -2], [-16, -14 - fl], [8, -4]], '#e9edf2', INK, 1.8); ell(c, 0, 0, 14, 6.5, '#f4f4ec', INK, 2); poly(c, [[-4, 2], [-14, 12 + fl * .5], [8, 4]], '#dfe5ec', INK, 1.8);
  ell(c, 13, -3, 5, 4.4, '#f4f4ec', INK, 2); poly(c, [[17, -4], [27, -2], [17, -1]], '#ff9d1f', INK, 1.5); ell(c, 14, -4, 1.2, 1.2, INK, null);
  if (ball) ell(c, 25, 2, 3.8, 3.8, '#fff', INK, 1.4);
  c.restore();
}
function unicornSprite(c, x, y, u, t, flip) {
  c.save(); c.translate(x, y); c.scale(u * (flip ? -1 : 1), u); const cols = ['#FF4F8B', '#FFD23F', '#3FE0C5', '#7FC8F8', '#B48CF2'];
  for (const [lx, ph] of [[-14, 0], [-8, 1.6], [10, 3.1], [16, 4.5]]) limb(c, lx, -14, lx + Math.sin(t * 16 + ph) * 7, 0, '#f4f4ec', 4);
  for (let i = 0; i < 5; i++) { c.strokeStyle = cols[i]; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, -24); c.quadraticCurveTo(-34, -22 + i * 3 + Math.sin(t * 9 + i) * 2, -38, -12 + i * 4); c.stroke(); }
  ell(c, 0, -22, 22, 10.5, '#fff', INK, 2.2); ell(c, 20, -34, 7.5, 6.2, '#fff', INK, 2); poly(c, [[18, -38], [27, -62], [23, -37]], '#f2b705', INK, 1.8);
  for (let i = 0; i < 4; i++) { c.strokeStyle = cols[i]; c.lineWidth = 2.6; c.beginPath(); c.moveTo(13, -38 + i); c.quadraticCurveTo(6, -34 + i * 3, 7, -26 + i * 3); c.stroke(); }
  ell(c, 21, -35, 1.4, 1.4, INK, null);
  c.restore();
}
function trophySprite(c, x, y, u, t) {
  c.save(); c.translate(x, y); c.scale(u, u);
  rrect(c, -13, -6, 26, 7, 2, '#8a6f3c', INK, 2); rrect(c, -3, -18, 6, 13, 1, '#f2b705', INK, 1.8);
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15, -35, 6, 8, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#f2b705'; c.lineWidth = 2.6; c.stroke(); }
  poly(c, [[-14, -44], [14, -44], [9, -20], [-9, -20]], '#ffd23f', INK, 2.2); poly(c, [[-9, -43], [-4, -43], [-2, -22], [-6, -22]], '#fff8', null);
  txt(c, '1', 0, -32, 13, '#8a6f3c', 900); sparkStar(c, 11 + Math.sin(t * 6) * 2, -49, 5, t * 3); c.restore();
}
function pintSprite(c, x, y, u) { c.save(); c.translate(x, y); c.scale(u, u); rrect(c, -5.5, -17, 11, 17, 2, '#f2b705', INK, 1.8); ell(c, 0, -18, 6.5, 3.4, '#fff', INK, 1.6); c.restore(); }
const GLIT_PAL = ['#FF4F8B', '#FFD23F', '#3FE0C5', '#B48CF2', '#7FC8F8'];

GAGS.ob = [
  { dur: 2.6, sfx: [[0, 'thud'], [.35, 'pop'], [1.3, 'raspberry']], pose: 'shock', draw(c, k) { // a garden gnome keeps it
    const { t, u, L } = k, s = backOut(seg(t, .15, .55)); stakeOB(c, L.x - 42 * u, L.y + 8 * u, u); stakeOB(c, L.x + 42 * u, L.y + 8 * u, u);
    puffs(c, L.x, L.y, seg(t, 0, .6), u, 7, '#cfe0b8', 8, 18); if (s > 0) gnomeSprite(c, L.x, L.y + 10 * u, u * 1.15 * s, t, t > .4);
    bubble(c, L.x, capY(L.y - 76 * u), 'Lovely. Finders keepers, tosser.', seg(t, 1, 1.25) * (1 - seg(t, 2.3, 2.55)), u, L.x + 14 * u, L.y - 40 * u, 110);
    caption(c, 'OUT OF BOUNDS', L.x, capZ(L.y - 118 * u), seg(t, .2, 2.6), u, '#FF4F8B', 26);
  } },
  { dur: 2.9, sfx: [[0, 'thud'], [.55, 'honk'], [1.5, 'honk']], pose: 'shock', draw(c, k) { // it hitches a lift on a bus
    const { t, u, L } = k, y = capY(L.y + 30 * u), x = lerp(-70 * u, G.cw + 90 * u, smooth(seg(t, 0, 2.7)));
    busSprite(c, x, y, u * 1.05); if (t > .45) { const b = Math.abs(Math.sin(t * 11)) * 4 * u; ell(c, x - 8 * u, y - 59 * u - b, 5 * u, 5 * u, '#fff', INK, 1.6); if (t < .75) sparkStar(c, x - 8 * u, y - 62 * u, 9 * u * (1 - seg(t, .45, .75)), t * 9); }
    bubble(c, x, capY(y - 78 * u), 'Next stop: anywhere but here. Bye, loser.', seg(t, 1, 1.25) * (1 - seg(t, 2.5, 2.8)), u, x - 8 * u, y - 62 * u, 130);
    caption(c, 'HITCHHIKER', L.x, capZ(L.y - 96 * u), seg(t, .3, 2.9), u, '#FFD23F');
  } },
  { dur: 2.7, sfx: [[0, 'thud'], [.6, 'whistle'], [.85, 'whistle']], pose: 'slump', draw(c, k) { // the marshal waves the red flag
    const { t, u, L } = k, dir = L.x < G.cw / 2 ? 1 : -1, mx = L.x + dir * 66 * u, my = capY(L.y + 16 * u), s = backOut(seg(t, .1, .5));
    stakeOB(c, L.x, L.y + 8 * u, u * 1.2);
    if (s > 0) { const o = drawGolfer(c, mx, my, { u: u * .95 * s, t, pose: 'rage', look: 'm', id: 'marshal', shirt: '#e8c32a', noClub: true, flip: dir > 0 }); const fx = o.rh.x, fy = o.rh.y;
      limb(c, fx, fy, fx, fy - 46 * u, '#8a6f3c', 2.4 * u); poly(c, [[fx, fy - 46 * u], [fx + dir * -28 * u, fy - 40 * u + Math.sin(t * 14) * 4 * u], [fx, fy - 32 * u]], '#e0453a', INK, 2); }
    bubble(c, mx, capY(my - 84 * u), 'Stroke and distance. Off you pop. Prat.', seg(t, .9, 1.15) * (1 - seg(t, 2.4, 2.7)), u, mx, my - 56 * u, 130);
    caption(c, 'OUT OF BOUNDS', L.x, capZ(L.y - 84 * u), seg(t, .2, 2.7), u, '#FF4F8B', 26);
  } },
  { dur: 2.6, sfx: [[0, 'thud'], [.6, 'quack'], [1.2, 'whoosh']], pose: 'shrug', draw(c, k) { // a seagull makes off with it
    const { t, u, L } = k, dir = L.x < G.cw / 2 ? 1 : -1, arrive = smooth(seg(t, .1, .75)), leave = smooth(seg(t, .85, 2.3)), carry = t > .75;
    const x = carry ? L.x + (-dir) * 0 + dir * 260 * u * leave : L.x - dir * lerp(170, 0, arrive) * u, y = (carry ? L.y - 14 * u - 190 * u * leave : lerp(L.y - 140 * u, L.y - 14 * u, arrive));
    stakeOB(c, L.x, L.y + 8 * u, u); if (!carry) ell(c, L.x, L.y, 4.6 * u, 4.6 * u, '#fff', INK, 1.6);
    gullSprite(c, x, y, u * 1.3, t, carry, dir < 0);
    bubble(c, L.x, capY(L.y - 90 * u), 'Mine now, you muppet.', seg(t, .8, 1.05) * (1 - seg(t, 2.1, 2.4)), u, x, y - 10 * u, 90);
    caption(c, 'BIRDIE!', L.x, capZ(L.y - 130 * u), seg(t, .9, 2.6), u, '#7FC8F8');
  } },
  { dur: 2.5, sfx: [[0, 'thud'], [.5, 'pop'], [1.2, 'sadwhoosh']], pose: 'slump', draw(c, k) { // the ball legs it
    const { t, u, L } = k, dir = L.x < G.cw / 2 ? -1 : 1, run = smooth(seg(t, .6, 2.3)), x = L.x + dir * 300 * u * run, y = L.y - 6 * u, w = Math.sin(t * 24) * 6 * u;
    stakeOB(c, L.x, L.y + 8 * u, u); const r = 9 * u * backOut(seg(t, .1, .45));
    if (t > .6) { limb(c, x - 3 * u, y + r - 2 * u, x - 3 * u + w, y + r + 10 * u, '#f4f4ec', 2.2 * u); limb(c, x + 3 * u, y + r - 2 * u, x + 3 * u - w, y + r + 10 * u, '#f4f4ec', 2.2 * u); }
    drawBallBig(c, x, y, r, null, t, 'oh');
    bubble(c, x, capY(y - 36 * u), 'Free at last! Fuck you all!', seg(t, .7, .95) * (1 - seg(t, 2.1, 2.4)), u, x, y - 12 * u, 90);
    caption(c, 'RUNAWAY BALL', L.x, capZ(L.y - 100 * u), seg(t, .3, 2.5), u, '#FFD23F', 28);
  } },
];
GAGS.ob_glitter = [
  { dur: 2.7, sfx: [[0, 'sparkle'], [.4, 'whoosh'], [1.3, 'trombone']], pose: 'shock', draw(c, k) { // glitter bomb
    const { t, u, L } = k, q = seg(t, .1, 2.2), r = mulberry32(21); stakeOB(c, L.x, L.y + 8 * u, u);
    for (let i = 0; i < 34; i++) { const a = r() * TAU, v = (30 + r() * 120) * u, px = L.x + Math.cos(a) * v * q, py = L.y + Math.sin(a) * v * q * .7 + 90 * u * q * q * r(); c.globalAlpha = 1 - q * q; sparkStar(c, px, py, (2 + r() * 4) * u, a + q * 6, GLIT_PAL[i % 5]); } c.globalAlpha = 1;
    ell(c, L.x, L.y, 5 * u * (1 - seg(t, 0, .35)), 5 * u * (1 - seg(t, 0, .35)), '#fff', INK, 1.6);
    bubble(c, k.F.x, capY(k.F.y - 62 * u), 'It was going SO well. Fuck.', seg(t, .9, 1.15) * (1 - seg(t, 2.4, 2.65)), u, k.F.x, k.F.y - 30 * u, 110);
    caption(c, 'GLITTER HAPPENS', L.x, capZ(L.y - 100 * u), seg(t, .2, 2.7), u, '#B48CF2', 26);
  } },
  { dur: 2.8, sfx: [[0, 'sparkle'], [.6, 'boing'], [1.4, 'whoosh']], pose: 'shrug', draw(c, k) { // a unicorn trots off with it
    const { t, u, L } = k, dir = L.x < G.cw / 2 ? 1 : -1, x = lerp(L.x - dir * 190 * u, L.x + dir * 260 * u, smooth(seg(t, .1, 2.5))), y = capY(L.y + 14 * u);
    stakeOB(c, L.x, L.y + 8 * u, u); unicornSprite(c, x, y, u * 1.2, t, dir < 0);
    if (t > .8) ell(c, x + dir * 31 * u * 1.2, y - 64 * u, 4 * u, 4 * u, '#fff', INK, 1.5);
    for (let i = 0; i < 6; i++) { const q = (t * 1.2 + i * .17) % 1; c.globalAlpha = 1 - q; sparkStar(c, x - dir * (20 + q * 60) * u, y - (24 + Math.sin(i * 2.3) * 14) * u, (2 + 3 * (1 - q)) * u, q * 8 + i, GLIT_PAL[i % 5]); } c.globalAlpha = 1;
    bubble(c, x, capY(y - 100 * u), 'Sparkle is not a flight plan, you glittery twat.', seg(t, .9, 1.15) * (1 - seg(t, 2.4, 2.7)), u, x, y - 66 * u, 120);
    caption(c, 'OUT OF BOUNDS', L.x, capZ(L.y - 100 * u), seg(t, .2, 2.8), u, '#FF4F8B', 26);
  } },
];

// ---------- the ace ----------
// The pin is often right at the top of the screen. Scenes with props sit a bit lower, so there is room above for the caption and bubble.
const aceAnchor = k => ({ x: k.H.x, y: Math.max(k.H.y, STAGE_TOP + 150 * k.u) });
function aceBase(c, k, text) {
  const { t, u, H } = k; rings(c, H.x, H.y, seg(t, 0, .7), u, 3, '255,210,63'); confetti(c, H.x, H.y, seg(t, .15, 2.6), u, 36);
  caption(c, text, H.x, capZ(H.y - 150 * u), seg(t, .2, k.dur), u, '#FFD23F', 34);
}
GAGS.ace = [
  { dur: 3.6, sfx: [[0, 'ding'], [.15, 'cheer'], [.5, 'firework'], [1.2, 'firework'], [1.9, 'airhorn']], pose: 'cheer', draw(c, k) { // fireworks
    aceBase(c, k, 'HOLE IN ONE!'); const { t, u, H } = k;
    [[0, -96, .3], [-64, -124, .75], [66, -116, 1.15], [-22, -150, 1.6]].forEach(([dx, dy, at], n) => {
      const q = seg(t, at, at + 1.1); if (q <= 0 || q >= 1) return; const cx = H.x + dx * u, cy = Math.max(STAGE_TOP + 20, H.y + dy * u);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, rr = q * 44 * u; c.globalAlpha = 1 - q; ell(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr + q * q * 18 * u, 2.8 * u, 2.8 * u, GLIT_PAL[(i + n) % 5], null); } c.globalAlpha = 1;
    });
    bubble(c, k.F.x, capY(k.F.y - 62 * u), 'DID YOU SEE THAT?! DID YOU, YOU BASTARDS?!', seg(t, .8, 1.05) * (1 - seg(t, 3.2, 3.5)), u, k.F.x, k.F.y - 30 * u, 120);
  } },
  { dur: 3.5, sfx: [[0, 'ding'], [.3, 'pop'], [.55, 'pop'], [.8, 'pop'], [1, 'cheer'], [1.6, 'sparkle']], pose: 'cheer', draw(c, k) { // sheep judges and a trophy
    aceBase(c, k, 'ACE!'); const { t, u } = k, H = aceAnchor(k), rise = smooth(seg(t, .3, 1.1));
    trophySprite(c, H.x, H.y - 4 * u - 36 * u * rise, u * 1.15 * Math.max(.01, rise), t);
    [[-62, .5], [-22, .7], [22, .9], [62, 1.1]].forEach(([dx, at], i) => { const s = backOut(seg(t, at, at + .25)); if (s > 0) sheepSprite(c, H.x + dx * u, H.y + 62 * u, u * s, '10', t + i); });
    bubble(c, H.x, H.y - 118 * u, 'Baa-rilliant. Tens across the board. Jammy git.', seg(t, 1.3, 1.55) * (1 - seg(t, 3, 3.3)), u, H.x, H.y - 70 * u, 130);
  } },
  { dur: 3.6, sfx: [[0, 'ding'], [.2, 'cheer'], [1.2, 'kerching'], [1.8, 'airhorn']], pose: 'cheer', draw(c, k) { // the bar sends the bill
    aceBase(c, k, 'YOU’RE BUYING'); const { t, u } = k, H = aceAnchor(k), dir = H.x < G.cw / 2 ? 1 : -1, bx = lerp(H.x + dir * 260 * u, H.x + dir * 70 * u, smooth(seg(t, .3, 1.1))), by = H.y + 36 * u;
    const o = drawGolfer(c, bx, by, { u: u * .95, t, pose: 'smug', look: 'm', id: 'barman', shirt: '#f4f4ec', noClub: true, flip: dir > 0 }), tx = o.rh.x - dir * 14 * u, ty = o.rh.y - 4 * u;
    rrect(c, tx - 34 * u, ty, 68 * u, 5 * u, 2, '#8a929c', INK, 1.8); for (let i = 0; i < 4; i++) pintSprite(c, tx - 24 * u + i * 16 * u, ty, u);
    bubble(c, bx, by - 90 * u, 'That’s a round. For everyone. In the car park too. Cheers, big spender.', seg(t, 1.2, 1.45) * (1 - seg(t, 3.1, 3.4)), u, bx, by - 56 * u, 140);
  } },
];
