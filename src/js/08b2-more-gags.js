// ---------- 08b2-more-gags: extra variants for every gag, and a sarcastic line to go with each one ----------
// Each gag also gets a quip: a snide subtitle, written to you for your shots and about the rival for theirs. {n} is the rival's name.
const QUIPS = {
  water: {
    you: ['Water hazard. You hazard. Same thing.', 'Nothing says confidence like a swim.', 'The fish say thanks for the free ball, you tit.', 'Bold line. Straight to the bottom, like your career.', 'Technically that was a golf shot. It went somewhere. Wet.', 'That ball had a family, you absolute murderer.', 'You’ve fed another one to the pond. It’s getting fat on you.'],
    npc: ['{n} found the water. Hard to miss, to be fair.', '{n} would like a moment to mourn the ball. Or not. Wanker.', 'Glug. Well done, {n}.', '{n} has launched a pond-based swimming programme.', 'Bold of {n} to aim at the wet bit, the dopey sod.'] },
  miss_short: {
    you: ['Short. Like your list of excuses. And your attention span.', 'Did you hit the ball or just describe it?', 'That approach had commitment issues. So do you.', 'The green is over there. Where you weren’t.', 'A lovely shot. For a different hole. In a different life.', 'Brave. Hitting it exactly nowhere near.'],
    npc: ['{n} approached the green. In spirit.', 'Short, {n}. Not that anyone’s judging. We’re all judging.', '{n} hit it as far as {n} could be arsed.', '{n} is nowhere near it. Impressive consistency.'] },
  miss_long: {
    you: ['Long. Did the green do something to you?', 'Greens are a target, not a suggestion, you pillock.', 'Ambitious. Wrong, but ambitious.', 'Too much club. Too much everything. Too much you.', 'Over the green. Under the standard. Way under.'],
    npc: ['{n} has flown the green and several postcodes.', 'Too much, {n}. Even for {n}.', '{n} aimed at the pin and hit the next county.'] },
  bunker: {
    you: ['Welcome to the beach. Sunscreen’s in the bag. So are your balls. Both useless.', 'You found the sand. It’s been waiting for you, you thick bastard.', 'Bunkers: where good rounds go to be raked.', 'The sand says hello. It says it to you every week.', 'Lovely lie. It’s on holiday. Unlike your swing.'],
    npc: ['{n} has gone to the beach. No towel.', 'Sand again, {n}? You must really like it.', '{n} has discovered the seaside, the clumsy git.', 'Bunker for {n}. Shocked? Nobody’s shocked.'] },
  short: {
    you: ['Never up, never in. Always never up.', 'That putt took a nap halfway. Like you in a pub.', 'Did you want to roll it, or just look at the hole?', 'Roll it, don’t whisper at it, you feeble sod.', 'Inspiring effort. Shite result.'],
    npc: ['{n} is short. The hole remains undefeated.', '{n}’s putt ran out of ambition.', 'It stopped, {n}. We hope it’s okay. We hope you’re not.'] },
  past: {
    you: ['Way past. The hole didn’t want it anyway.', 'That wasn’t a putt. That was a goodbye.', 'The hole had its mouth open and you still missed. Typical.', 'Putting is also about the stopping part, you muppet.', 'Gone. Like your handicap’s hopes.'],
    npc: ['{n} has putted it to the next hole.', 'Brilliant power, {n}. Zero direction.', '{n} wasn’t after a tap-in anyway, the show-off.'] },
  longdrive: {
    you: ['Big hitter. Compensating for something?', 'Distance noted. Accuracy still pending. Probably forever.', 'Hit it hard, found a fairway. Statistically impossible.', 'Is that your first good shot? Savour it, you won’t get another.', 'That went a long way. Try not to look so surprised, you jammy sod.'],
    npc: ['{n} hit it miles. Don’t tell {n}. It’ll go to their stupid head.', 'Fine shot, {n}. Don’t get used to it.', '{n} found a fairway and, bizarrely, some distance.'] },
  longputt: {
    you: ['A long putt, and a fluke. Definitely a fluke.', 'Did you aim that? Don’t answer. We know you didn’t.', 'Take the credit. Nobody saw you panic.', 'Well, lucky. Enjoy it. You’ve earned fuck all.', 'That should not have gone in. It did anyway. Lucky bastard.'],
    npc: ['{n} drained a long one. Try to look surprised.', 'A lucky putt from {n}. We’re delighted. Mostly.', '{n} will never shut up about that. Not ever.'] },
};
// A quip that isn't the same as the last one for that gag.
function gagQuip(key, pl, npc) {
  const q = QUIPS[key]; if (!q) return null;
  const list = q[npc ? 'npc' : 'you'], last = (G.quipLast = G.quipLast || {}), c = list.filter(l => l !== last[key + npc]), l = pick(c.length ? c : list);
  last[key + npc] = l; return l.replace(/\{n\}/g, pl && pl.short || 'them');
}

// ---------- more water ----------
const ring = (c, x, y, u, rot) => { c.save(); c.translate(x, y); c.rotate(rot); ell(c, 0, 0, 13 * u, 13 * u, null, INK, 10 * u); ell(c, 0, 0, 13 * u, 13 * u, null, '#fff', 7 * u); c.strokeStyle = '#e0453a'; c.lineWidth = 7 * u; c.setLineDash([9 * u, 11 * u]); c.beginPath(); c.arc(0, 0, 13 * u, 0, TAU); c.stroke(); c.setLineDash([]); c.restore(); };
GAGS.water.push(
  { dur: 2.4, sfx: [[0, 'splash'], [.45, 'whoosh'], [.95, 'plop']], pose: 'slump', draw(c, k) { // the lifeguard is too late
    const { t, u, L } = k, q = seg(t, .4, .95), x = lerp(L.x - 140 * u, L.x, q), y = lerp(L.y - 80 * u, L.y, q) - 40 * u * Math.sin(q * Math.PI);
    rings(c, L.x, L.y, seg(t, 0, .9), u, 3); droplets(c, L.x, L.y, seg(t, 0, .8), u, 10);
    if (t > .35) ring(c, x, y, u, q * 9); if (t > .95) rings(c, L.x, L.y, seg(t, .95, 1.5), u, 2);
    bubble(c, L.x, capY(L.y - 70 * u), 'Sorry. The ball’s fucked.', seg(t, 1.2, 1.45), u, L.x, L.y - 20 * u, 120);
    caption(c, 'TOO LATE!', L.x, capY(L.y - 128 * u), seg(t, .5, 2.4), u, '#7FC8F8');
  } },
  { dur: 2.5, sfx: [[0, 'splash'], [.3, 'sparkle'], [1.6, 'pop']], pose: 'slump', draw(c, k) { // something circles
    const { t, u, L } = k, a = t * 3.2, s = t < 1.6 ? 1 : 1 - seg(t, 1.6, 1.9), fx = L.x + Math.cos(a) * 48 * u, fy = L.y + Math.sin(a) * 13 * u + 4 * u;
    rings(c, L.x, L.y, seg(t, 0, .9), u, 3); droplets(c, L.x, L.y, seg(t, 0, .7), u, 9);
    if (s > 0) { c.save(); c.translate(fx, fy); c.scale(u * s, u * s * (Math.cos(a) < 0 ? .9 : 1)); poly(c, [[-9, 0], [0, -24], [10, 0]], '#8a929c', INK, 2); c.restore(); rings(c, fx, fy + 2 * u, (t * 2) % 1, u * .5, 1); }
    if (t > 1.6) for (let i = 0; i < 4; i++) { const q = seg(t, 1.6, 2.4); ell(c, L.x + Math.sin(i * 2) * 8 * u, L.y - q * 40 * u - i * 5 * u, 2.4 * u, 2.4 * u, '#dff3ff', INK, 1); }
    bubble(c, L.x, capY(L.y - 72 * u), 'Tastes like Titleist. And shame.', seg(t, 1.7, 1.95), u, L.x, L.y - 20 * u, 110);
    caption(c, 'JAWS.', L.x, capY(L.y - 130 * u), seg(t, .4, 2.5), u, '#FF4F8B');
  } },
);
// ---------- more misses ----------
GAGS.miss_short.push(
  { dur: 2.4, sfx: [[.1, 'whoosh'], [1.3, 'ding']], pose: 'shrug', draw(c, k) { // somebody gets the tape measure out
    const { t, u, A, H0 } = k, p = seg(t, .1, 1.2), dx = H0.x - A.x, dy = H0.y - A.y, d = Math.hypot(dx, dy) || 1, len = Math.min(d, 220 * u) * p, ux = dx / d, uy = dy / d;
    c.strokeStyle = INK; c.lineWidth = 9 * u; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(A.x + ux * len, A.y + uy * len); c.stroke();
    c.strokeStyle = '#f2b705'; c.lineWidth = 6 * u; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(A.x + ux * len, A.y + uy * len); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 1.6; for (let s = 12 * u; s < len; s += 12 * u) { c.beginPath(); c.moveTo(A.x + ux * s - uy * 3 * u, A.y + uy * s + ux * 3 * u); c.lineTo(A.x + ux * s + uy * 3 * u, A.y + uy * s - ux * 3 * u); c.stroke(); }
    rrect(c, A.x + ux * len - 5 * u, A.y + uy * len - 7 * u, 10 * u, 14 * u, 2, '#c8243b', INK, 1.8);
    bubble(c, A.x, capY(A.y - 62 * u), 'Short by… fuck-loads.', seg(t, 1.2, 1.45), u, A.x, A.y - 14 * u, 110);
    caption(c, 'TOO FAR TO MEASURE', A.x, capY(A.y - 116 * u), seg(t, .5, 2.4), u, '#FFD23F', 24);
  } },
  { dur: 2.5, sfx: [[.1, 'thud'], [.3, 'pop'], [1.6, 'trombone']], pose: 'slump', draw(c, k) { // gone but not forgotten
    const { t, u, A } = k, s = backOut(seg(t, .1, .5)); puffs(c, A.x, A.y + 4 * u, seg(t, 0, .8), u, 8, '#e6d8b0', 9, 18);
    c.save(); c.translate(A.x, A.y + 10 * u); c.scale(s * u, s * u); c.beginPath(); c.moveTo(-17, 0); c.lineTo(-17, -36); c.arc(0, -36, 17, Math.PI, 0); c.lineTo(17, 0); c.closePath(); c.fillStyle = '#bfc5cc'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
    txt(c, 'R.I.P.', 0, -40, 11, '#4b5563', 900); txt(c, 'APPROACH', 0, -26, 6.4, '#4b5563', 800); for (const [x, col] of [[-22, '#ff4f8b'], [-14, '#ffd23f'], [20, '#ff4f8b']]) { limb(c, x, 0, x, -9, '#3a8a46', 1.6); ell(c, x, -11, 3.4, 3.4, col, INK, 1.2); } c.restore();
    bubble(c, A.x + 40 * u, capY(A.y - 78 * u), 'He had so much to give. Now he’s dead.', seg(t, 1.1, 1.35), u, A.x + 12 * u, A.y - 42 * u, 100);
  } },
);
GAGS.miss_long.push(
  { dur: 2.6, sfx: [[.1, 'whoosh'], [.7, 'ding'], [1.5, 'cheer']], pose: 'shock', draw(c, k) { // the drinks cart pings it
    const { t, u, A } = k, x = lerp(-110 * u, G.cw + 110 * u, seg(t, .1, 2.3)), y = A.y + 12 * u, wob = Math.sin(t * 22) * 1.4 * u;
    c.save(); c.translate(x, y + wob); c.scale(u, u); for (const wx of [-22, 20]) { ell(c, wx, 0, 8, 8, '#2a2d34', INK, 2); ell(c, wx, 0, 3, 3, '#8a929c', null); }
    rrect(c, -34, -26, 70, 22, 5, '#f4f4ec', INK, 2.4); rrect(c, -30, -22, 22, 14, 3, '#7fc8f8', INK, 1.5); limb(c, 12, -26, 12, -58, '#8a6f3c', 2.4);
    c.save(); c.beginPath(); c.ellipse(12, -56, 34, 14, 0, Math.PI, TAU); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = i & 1 ? '#fff' : '#e0453a'; c.fillRect(-22 + i * 11.4, -72, 11.4, 20); } c.restore(); c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.ellipse(12, -56, 34, 14, 0, Math.PI, TAU); c.closePath(); c.stroke(); c.restore();
    if (t > .6 && t < 1.1) sparkStar(c, x + 12 * u, y - 70 * u, 14 * u * (1 - seg(t, .6, 1.1)), t * 9);
    caption(c, 'PING!', A.x, capY(A.y - 100 * u), seg(t, .7, 1.7), u, '#FFD23F');
    bubble(c, x, y - 90 * u, 'Fore! Sausage roll, £4?', seg(t, 1.2, 1.45) * (1 - seg(t, 2.3, 2.5)), u, x, y - 56 * u, 110);
  } },
  { dur: 2.7, sfx: [[.2, 'pop'], [1.6, 'cricket']], pose: 'shrug', draw(c, k) { // the search party
    const { t, u, A } = k, sc = [[-62, 'walk', 'm', '#58a6d8'], [0, 'idle', 'f', '#e6577d'], [62, 'walk', 'm', '#9fb39a']];
    sc.forEach(([dx, pose, look, shirt], i) => { const s = backOut(seg(t, .1 + i * .15, .5 + i * .15)); if (s > 0) { drawGolfer(c, A.x + dx * u, A.y + 22 * u + Math.sin(t * 5 + i) * 1.5 * u, { u: u * .6 * s, t: t + i, pose, look, id: 'sr' + i, shirt, flip: dx > 0, noClub: true }); } });
    const mx = A.x + 8 * u, my = A.y + 6 * u; c.strokeStyle = INK; c.lineWidth = 3 * u; c.beginPath(); c.arc(mx, my, 11 * u, 0, TAU); c.stroke(); limb(c, mx + 8 * u, my + 8 * u, mx + 20 * u, my + 20 * u, '#8a6f3c', 3.4 * u);
    if (t > 1.5) { const s = backOut(seg(t, 1.5, 1.8)); c.save(); c.translate(A.x + 2 * u, A.y + 14 * u); c.scale(s, s); limb(c, 0, 0, 0, -9 * u, '#f4f4ec', 3 * u); ell(c, 0, -11 * u, 8 * u, 5 * u, '#e0453a', INK, 1.8); c.restore(); }
    bubble(c, A.x, capY(A.y - 62 * u), t < 1.5 ? 'Is this it?' : '…That’s a fucking mushroom.', seg(t, .6, .85), u, A.x, A.y - 14 * u, 110);
    caption(c, 'LOST BALL. FUCK.', A.x, capY(A.y - 118 * u), seg(t, .3, 2.7), u, '#FF4F8B');
  } },
);
GAGS.bunker.push(
  { dur: 2.6, sfx: [[0, 'sand'], [.4, 'pop'], [.8, 'pop'], [1.2, 'pop']], pose: 'shock', draw(c, k) { // architecture
    const { t, u, A } = k, s = backOut(seg(t, .1, .8)), f = backOut(seg(t, .9, 1.2)); puffs(c, A.x, A.y + 2 * u, seg(t, 0, .7), u, 9, '#e8d3a2', 9, 22);
    c.save(); c.translate(A.x + 38 * u, A.y + 10 * u); c.scale(u, u * s); rrect(c, -30, -22, 60, 22, 2, '#e3c98d', INK, 2.2);
    for (const tx of [-30, 18]) { rrect(c, tx - 4, -46, 20, 46, 2, '#e8d3a2', INK, 2.2); for (const bx of [0, 7, 14]) rrect(c, tx - 4 + bx - 1, -53, 7, 8, 1, '#e8d3a2', INK, 1.8); }
    rrect(c, -9, -17, 18, 17, 8, '#9a7a3c', INK, 1.8); c.restore();
    if (f > 0) { c.save(); c.translate(A.x + 51 * u, A.y - 48 * u * s); c.scale(f, f); limb(c, 0, 0, 0, -20 * u, '#8a6f3c', 2 * u); poly(c, [[0, -20 * u], [18 * u + Math.sin(t * 9) * 2 * u, -15 * u], [0, -10 * u]], '#e0453a', INK, 1.8); c.restore(); }
    bubble(c, A.x - 20 * u, capY(A.y - 84 * u), 'Brutalist. Shit, but brutalist.', seg(t, 1.2, 1.45), u, A.x + 10 * u, A.y - 30 * u, 100);
    caption(c, 'SANDCASTLE', A.x, capY(A.y - 130 * u), seg(t, .6, 2.6), u, '#FFD23F', 28);
  } },
  { dur: 2.7, sfx: [[0, 'sand'], [1.2, 'pop'], [1.5, 'raspberry']], pose: 'shock', draw(c, k) { // somebody was here first
    const { t, u, A } = k, s = backOut(seg(t, .1, .5)), up = seg(t, 1.2, 1.5); puffs(c, A.x, A.y, seg(t, 0, .7), u, 8, '#e8d3a2', 9, 20);
    c.save(); c.translate(A.x - 36 * u, A.y + 10 * u); c.scale(u * s, u * s); c.fillStyle = '#e0453a'; c.fillRect(-34, -4, 68, 18); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff'; c.fillRect(-34 + i * 13, -4, 6.5, 18); } c.strokeStyle = INK; c.lineWidth = 2.2; c.strokeRect(-34, -4, 68, 18);
    ell(c, 6, -6, 22, 9, '#f2c9a0', INK, 2.2); ell(c, -22, -12 - up * 6, 9, 9, '#f2c9a0', INK, 2.2); rrect(c, -29, -16 - up * 6, 14, 5, 2, '#222', INK, 1.4); if (t < 1.2) for (let i = 0; i < 3; i++) { const q = (t * .9 + i * .33) % 1; ctxZ(c, -12 + i * 6, -26 - q * 22, 1 - q, 8 + i * 2); } c.restore();
    bubble(c, A.x - 36 * u, capY(A.y - 74 * u), 'Do you MIND? I was here first, you inconsiderate prick.', seg(t, 1.45, 1.7), u, A.x - 40 * u, A.y - 20 * u, 120);
  } },
);
function ctxZ(c, x, y, a, s) { c.save(); c.globalAlpha = a; txt(c, 'z', x, y, s, '#fff', 900); c.restore(); }
// ---------- more putting disasters ----------
GAGS.short.push(
  { dur: 2.5, sfx: [[.2, 'cricket'], [1.8, 'pop']], pose: 'slump', draw(c, k) { // the hole nods off
    const { t, u, H } = k, s = backOut(seg(t, .05, .35)), wake = t > 1.8;
    c.save(); c.translate(H.x, H.y - 11 * u); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round';
    if (!wake) for (const dx of [-5.7, 5.7]) { c.beginPath(); c.moveTo((dx - 4) * u, 0); c.quadraticCurveTo(dx * u, 4 * u, (dx + 4) * u, 0); c.stroke(); } else eyesAt(c, 0, 0, { x: 0, y: 0 }, u, 5.2, true); c.restore();
    if (!wake) for (let i = 0; i < 3; i++) { const q = (t * .7 + i * .33) % 1; ctxZ(c, H.x + 14 * u + q * 14 * u, H.y - 22 * u - q * 38 * u, 1 - q, 14 + i * 4); }
    bubble(c, H.x, capY(H.y - 76 * u), wake ? 'Oh. You’re here.' : 'Wake me when it arrives, slowcoach.', seg(t, .5, .75), u, H.x, H.y - 30 * u, 110);
    caption(c, 'ZZZ.', H.x, capY(H.y - 126 * u), seg(t, .4, 2.5), u, '#7FC8F8');
  } },
  { dur: 2.5, sfx: [[.1, 'ding'], [1.9, 'screech']], pose: 'slump', draw(c, k) { // slow play
    const { t, u, A } = k, s = backOut(seg(t, .05, .4)), cx = A.x, cy = capY(A.y - 78 * u);
    c.save(); c.translate(cx, cy); c.scale(s * u, s * u); rrect(c, -4, -36, 8, 8, 2, '#8a929c', INK, 1.8); ell(c, 0, 0, 24, 24, '#fff', INK, 3); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; limb(c, Math.cos(a) * 19, Math.sin(a) * 19, Math.cos(a) * 22, Math.sin(a) * 22, INK, 1.4); }
    c.strokeStyle = '#c8243b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 9 - 1.57) * 18, Math.sin(t * 9 - 1.57) * 18); c.stroke(); ell(c, 0, 0, 3, 3, INK, null); c.restore();
    caption(c, 'MOVE YOUR ARSE', A.x, capY(cy + 52 * u), seg(t, .5, 2.5), u, '#FFD23F', 26);
    bubble(c, A.x, capY(A.y - 20 * u), 'We’re on the clock. Get a move on, arsehole.', seg(t, 1.2, 1.45), u, A.x, A.y - 8 * u, 100);
  } },
);
GAGS.past.push(
  { dur: 2.4, sfx: [[.1, 'thud'], [.35, 'ding']], pose: 'shock', draw(c, k) { // the hole shuts for the day
    const { t, u, H } = k, s = backOut(seg(t, .1, .5)), sw = Math.sin(t * 7) * .06 * (1 - seg(t, .5, 1.6));
    c.save(); c.translate(H.x + 34 * u, H.y + 8 * u); c.scale(s * u, s * u); limb(c, 0, 0, 0, -44, '#8a6f3c', 3); c.save(); c.translate(0, -34); c.rotate(sw);
    rrect(c, -34, -4, 68, 38, 4, '#fff7d6', INK, 2.4); txt(c, 'SORRY', 0, 6, 10, '#c8243b', 900); txt(c, 'WE’RE', 0, 17, 9, INK, 800); txt(c, 'CLOSED', 0, 28, 10, '#c8243b', 900); c.restore(); c.restore();
    bubble(c, H.x, capY(H.y - 70 * u), 'Come back tomorrow. Or never.', seg(t, .8, 1.05), u, H.x, H.y - 24 * u, 110);
  } },
  { dur: 2.5, sfx: [[.1, 'whoosh'], [1.9, 'boing']], pose: 'shrug', draw(c, k) { // off on holiday
    const { t, u, A0 } = k, walk = seg(t, .8, 2.4), x = A0.x + walk * 150 * u * (A0.x < G.cw / 2 ? 1 : -1), s = backOut(seg(t, 0, .3));
    drawBallBig(c, x, A0.y - 4 * u, 9 * u * s, null, t, walk > 0 ? 'smug' : 'oh');
    if (walk > 0) { const dir = A0.x < G.cw / 2 ? 1 : -1, st = Math.sin(t * 14) * 3 * u; limb(c, x - 3 * u, A0.y + 5 * u, x - 3 * u + st, A0.y + 13 * u, INK, 1.8 * u); limb(c, x + 3 * u, A0.y + 5 * u, x + 3 * u - st, A0.y + 13 * u, INK, 1.8 * u); rrect(c, x + dir * 14 * u - 6 * u, A0.y + 2 * u, 12 * u, 11 * u, 2, '#c8243b', INK, 1.6); }
    bubble(c, x, capY(A0.y - 56 * u), 'I’m off to Spain. Later, losers.', seg(t, .3, .55), u, x, A0.y - 16 * u, 100);
    caption(c, 'BYE, LOSER!', A0.x, capY(A0.y - 108 * u), seg(t, .6, 2.5), u, '#FF4F8B');
  } },
);
GAGS.longdrive.push(
  { dur: 2.6, sfx: [[.2, 'whoosh'], [1.1, 'sparkle']], pose: 'smug', draw(c, k) { // an astronaut waves
    const { t, u, A, g } = k, ax = clamp(A.x, 90 * u, G.cw - 90 * u), ay = STAGE_TOP + 44 * u + Math.sin(t * 2) * 6 * u, s = backOut(seg(t, .2, .6)); for (let i = 0; i < 6; i++) sparkStar(c, ax + Math.sin(i * 4) * 110 * u, ay + Math.cos(i * 3) * 38 * u, (2.5 + Math.sin(t * 5 + i)) * u, i, '#fff');
    c.save(); c.translate(ax, ay); c.scale(s * u, s * u); c.rotate(Math.sin(t * 1.5) * .12); rrect(c, -12, -4, 24, 28, 8, '#f4f4ec', INK, 2.2); ell(c, 0, -14, 14, 14, '#f4f4ec', INK, 2.2); ell(c, 2, -14, 9, 8, '#1c4a6e', INK, 1.6); ell(c, 4, -16, 2.4, 2, '#9fe0ff', null);
    limb(c, 12, 2, 24 + Math.sin(t * 8) * 4, -10 - Math.sin(t * 8) * 6, '#f4f4ec', 6); limb(c, -12, 2, -20, 12, '#f4f4ec', 6); limb(c, -5, 24, -8, 38, '#f4f4ec', 6); limb(c, 5, 24, 8, 38, '#f4f4ec', 6); c.restore();
    bubble(c, ax, capY(ay + 78 * u), 'Houston, it’s just a bloody golf ball.', seg(t, .8, 1.05), u, ax, ay + 40 * u, 120);
    caption(c, `${g.yd} YD`, A.x, capY(A.y - 56 * u), seg(t, .3, 2.6), u, '#7FC8F8', 28);
  } },
  { dur: 2.5, sfx: [[.1, 'whoosh'], [.7, 'ding']], pose: 'smug', draw(c, k) { // the ruler comes out
    const { t, u, A, F } = k, p = smooth(seg(t, .1, .9)), dx = A.x - F.x, dy = A.y - F.y, d = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    c.save(); c.translate(F.x, F.y + 10 * u); c.rotate(ang); const len = d * p; rrect(c, 0, -7 * u, Math.max(1, len), 14 * u, 2, '#f2b705', INK, 2); c.strokeStyle = INK; c.lineWidth = 1.5; for (let s = 10 * u, i = 0; s < len; s += 10 * u, i++) { c.beginPath(); c.moveTo(s, -7 * u); c.lineTo(s, (i % 5 === 4 ? 0 : -2) * u); c.stroke(); } c.restore();
    caption(c, 'COMPENSATING?', A.x, capY(A.y - 70 * u), seg(t, .7, 2.5), u, '#FF4F8B', 28);
    bubble(c, F.x, capY(F.y - 70 * u), `${k.g.yd} yd. We checked. Compensating much?`, seg(t, 1.1, 1.35), u, F.x, F.y - 30 * u, 100);
  } },
);
GAGS.miss_short.push();
LONGPUTT._.push(
  { dur: 2.7, sfx: [[0, 'ding'], [.3, 'pop'], [.5, 'pop'], [.7, 'pop'], [1.2, 'raspberry']], pose: 'cheer', draw(c, k) { // the judges are not sold
    bigPutt(c, k, 'DRAINED?'); const { t, u, H } = k;
    [[-56, .3, '6'], [0, .5, '2'], [56, .7, '10']].forEach(([dx, at, card], i) => { const s = backOut(seg(t, at, at + .25)); if (s > 0) sheepSprite(c, H.x + dx * u, capY(H.y + 52 * u), u * s * 1.05, card, t + i); });
    bubble(c, H.x, capY(H.y - 112 * u), 'Tough crowd. And a bit biased. And drunk.', seg(t, 1.1, 1.35) * (1 - seg(t, 2.3, 2.6)), u, H.x, H.y - 66 * u, 120);
  } },
  { dur: 2.7, sfx: [[0, 'ding'], [.5, 'thud'], [.6, 'cheer']], pose: 'cheer', draw(c, k) { // an official ruling
    bigPutt(c, k, 'DRAINED!'); const { t, u, H } = k, p = backOut(seg(t, .45, .7)), s = 1 + (1 - p) * 2.4;
    c.save(); c.translate(H.x, capY(H.y + 56 * u)); c.rotate(-.22); c.scale(s * u, s * u); c.globalAlpha = Math.min(1, p * 1.4); c.strokeStyle = '#c8243b'; c.lineWidth = 4; c.strokeRect(-62, -23, 124, 46); c.lineWidth = 1.6; c.strokeRect(-57, -18, 114, 36);
    txt(c, 'BEGINNER’S', 0, -7, 15, '#c8243b', 900); txt(c, 'LUCK', 0, 11, 16, '#c8243b', 900); c.restore();
  } },
);
