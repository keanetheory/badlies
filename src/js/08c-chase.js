// ---------- 08c-chase: a rival loses it and chases you across the screen with a club ----------
// chaseOutcome() (05-agents.js) picks the scene. The effects are applied before it plays, so tapping to skip loses nothing.
// Scenes are drawn in screen pixels over the course, like the gags. k carries t (seconds in), u (size), W, gy (the ground line) and g (the chase).
function dust(c, x, y, u, t, dir = 1) {
  for (let i = 0; i < 4; i++) { const q = (t * 3 + i * .25) % 1; c.globalAlpha = (1 - q) * .55; ell(c, x - dir * (8 + q * 40) * u, y - 3 * u - q * 6 * u, (3 + q * 5) * u, (2 + q * 4) * u, '#e6d8b0', null); }
  c.globalAlpha = 1;
}
function chaseSprite(c, pl, x, y, u, t, pose, extra = {}) {
  return drawGolfer(c, x, y, { u, t, pose, look: pl.gender || 'n', id: pl.id, gid: pl.gid, shirt: pl.shirt || pl.color, ...extra });
}
function dazed(c, head, u, t) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; sparkStar(c, head.x + Math.cos(a) * 16 * u, head.y - 14 * u + Math.sin(a) * 5 * u, 5 * u, t * 4); } }
function whackCaptions(c, k, x, y, t0) {
  const { t, u, W, gy } = k;
  caption(c, 'WHACK!', x, capY(y - 130 * u), seg(t, t0, t0 + 1), u, '#FFD23F');
  caption(c, 'RATTLED!', W / 2, capY(gy - 175 * u), seg(t, t0 + .8, t0 + 1.9), u, '#FF4F8B', 36);
}
const CHASES = {
  across: { dur: 4.5, sfx: [[0, 'whoosh'], [.5, 'whoosh'], [1.1, 'whoosh'], [2.45, 'crack'], [2.55, 'bonk'], [3.2, 'sparkle']], draw(c, k) {
    const { t, u, W, gy, g } = k, run = seg(t, 0, 2.4), hxE = W * .62, hx = lerp(-30 * u, hxE, smooth(run)), cxp = hx - lerp(150 * u, 40 * u, run), q = seg(t, 2.55, 3.4);
    let cg;
    if (t < 2.4) { dust(c, cxp, gy, u, t); cg = chaseSprite(c, g.npc, cxp, gy, u, t, 'chase'); }
    else cg = chaseSprite(c, g.npc, cxp, gy, u, t, t < 2.65 ? 'swing' : 'huff', { k: seg(t, 2.4, 2.62) });
    let hg;
    if (t < 2.55) { dust(c, hx, gy, u, t + .3); hg = chaseSprite(c, g.me, hx, gy, u, t, 'flee'); }
    else hg = chaseSprite(c, g.me, hxE + 55 * u * q, gy - 110 * u * 4 * q * (1 - q) + 10 * u * q, u, t, q < 1 ? 'flee' : 'limp', { rot: smooth(q) * (1.5 + TAU) });
    if (t > 2.55 && t < 2.9) { const f = seg(t, 2.55, 2.9); sparkStar(c, hxE + 8 * u, gy - 42 * u, 28 * u * (1 - f), t * 3, '#fff'); rings(c, hxE + 8 * u, gy - 30 * u, f, u * 1.5, 2); }
    if (q >= 1) dazed(c, hg.head, u, t);
    if (t > 2.8) puffs(c, cg.head.x, cg.head.y - 10 * u, (t * 1.1) % 1, u, 5, '#fff', 6, 30);
    bubble(c, cxp, gy - 100 * u, g.line, seg(t, .35, .55) * (1 - seg(t, 2.1, 2.4)), u * .95, cxp, gy - 72 * u, 150);
    whackCaptions(c, k, hxE, gy, 2.5);
  } },
  circle: { dur: 4.7, sfx: [[0, 'whoosh'], [.7, 'whoosh'], [1.4, 'whoosh'], [2.1, 'whoosh'], [3, 'crack'], [3.1, 'bonk'], [3.8, 'sparkle']], draw(c, k) {
    const { t, u, W, gy, g } = k, cx = W / 2, rx = Math.min(95 * u, W * .32), ry = 30 * u, w0 = 3.3, tC = 3, ts = Math.min(t, tC), aH = -1.4 + w0 * ts, aC = aH - lerp(1.15, .25, seg(ts, 0, tC));
    const pos = a => ({ x: cx + rx * Math.cos(a), y: gy + ry * Math.sin(a) }), dirOf = a => -Math.sin(a) >= 0 ? 1 : -1, pH = pos(aH), pC = pos(aC), ds = dirOf(aH), q = seg(t, tC + .1, tC + .9), hit = t >= tC;
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.setLineDash([4, 8]); c.beginPath(); c.ellipse(cx, gy, rx, ry, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    let hp = pH, hrot = 0, hpose = 'flee';
    if (t >= tC + .1) { hp = { x: pH.x + ds * 55 * u * q, y: pH.y - 110 * u * 4 * q * (1 - q) + 14 * u * q }; hrot = ds * smooth(q) * (1.5 + TAU); hpose = q < 1 ? 'flee' : 'limp'; }
    const items = [
      { y: pC.y, who: 'c', fn: () => { if (!hit) dust(c, pC.x, pC.y, u, t, dirOf(aC)); return chaseSprite(c, g.npc, pC.x, pC.y, u, t, !hit ? 'chase' : t < tC + .25 ? 'swing' : 'huff', { flip: hit ? ds < 0 : dirOf(aC) < 0, k: seg(t, tC - .08, tC + .15) }); } },
      { y: hp.y, who: 'h', fn: () => chaseSprite(c, g.me, hp.x, hp.y, u, t, hpose, { flip: ds < 0, rot: hrot }) },
    ].sort((a, b) => a.y - b.y), gr = {};
    for (const it of items) gr[it.who] = it.fn();
    if (t > tC + .1 && t < tC + .45) { const f = seg(t, tC + .1, tC + .45); sparkStar(c, pH.x, pH.y - 42 * u, 28 * u * (1 - f), t * 3, '#fff'); rings(c, pH.x, pH.y - 30 * u, f, u * 1.5, 2); }
    if (q >= 1) dazed(c, gr.h.head, u, t);
    if (t > tC + .4) puffs(c, gr.c.head.x, gr.c.head.y - 10 * u, (t * 1.1) % 1, u, 5, '#fff', 6, 30);
    bubble(c, clamp(pC.x, 90 * u, W - 90 * u), gy - 112 * u, g.line, seg(t, .35, .55) * (1 - seg(t, 2.5, 2.8)), u * .95, pC.x, pC.y - 80 * u, 150);
    whackCaptions(c, k, pH.x, gy, tC);
  } },
  trip: { dur: 4.4, sfx: [[0, 'whoosh'], [.6, 'whoosh'], [1.7, 'slide'], [2.55, 'bonk'], [3, 'trombone']], draw(c, k) {
    const { t, u, W, gy, g } = k, tt = 1.7, bx = W * .5, xc0 = -120 * u, v = (bx - xc0) / tt, cxp = t < tt ? xc0 + v * t : bx, hx = xc0 + 130 * u + v * t, q = seg(t, tt, tt + .4), s = seg(t, tt + .1, tt + 1.1);
    const rx = bx + 30 * u * seg(t, tt, tt + .6);
    ell(c, rx, gy + 3 * u, 6 * u, 6 * u, '#fff', INK, 1.5);
    let cg;
    if (t < tt) { dust(c, cxp, gy, u, t); cg = chaseSprite(c, g.npc, cxp, gy, u, t, 'chase'); }
    else cg = chaseSprite(c, g.npc, bx + 38 * u * q, gy, u, t, q < 1 ? 'flee' : 'limp', { rot: 1.45 * q * q, noClub: true });
    if (t < tt + 1.4) { dust(c, hx, gy, u, t + .3); chaseSprite(c, g.me, hx, gy, u, t, t < tt + .2 ? 'flee' : 'fleesmug'); }
    if (t > tt + .1 && s < 1) { const x0 = bx, y0 = gy - 44 * u, tx = bx + 58 * u, ty = gy - 12 * u, cxx = lerp(x0, tx, s), cyy = lerp(y0, ty, s) - 150 * u * 4 * s * (1 - s); c.save(); c.translate(cxx, cyy); c.rotate(s * 14); limb(c, -15 * u, 0, 15 * u, 0, '#c9ccd2', 2 * u); ell(c, 16 * u, 0, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); c.restore(); }
    else if (s >= 1) { c.save(); c.translate(bx + 58 * u, gy - 8 * u); c.rotate(.4); limb(c, -15 * u, 0, 15 * u, 0, '#c9ccd2', 2 * u); ell(c, 16 * u, 0, 5 * u, 2.8 * u, '#4b5563', INK, 1.4); c.restore(); dazed(c, cg.head, u, t); }
    caption(c, 'TRIPPED!', bx, capY(gy - 130 * u), seg(t, tt + .1, tt + 1.3), u, '#7FC8F8');
    caption(c, 'FOR NOW…', W / 2, capY(gy - 175 * u), seg(t, 3, 4.2), u, '#FF4F8B', 30);
    bubble(c, clamp(cg.head.x, 60 * u, W - 60 * u), capY(cg.head.y - 40 * u), 'Ow. My arse.', seg(t, tt + 1.3, tt + 1.55) * (1 - seg(t, 3.9, 4.2)), u, cg.head.x, cg.head.y - 12 * u, 60);
    if (t < tt) bubble(c, cxp, gy - 100 * u, g.line, seg(t, .3, .5) * (1 - seg(t, 1.4, 1.65)), u * .95, cxp, gy - 72 * u, 150);
  } },
};
const CHASE_QUIPS = {
  across: ['Run, you coward. Run like a club’s chasing you. It is.', 'Cardio. Finally. Your arteries thank {n}.', '{n} had a point. Several, in fact, all on the end of a club.', 'You talk a good game. Can you run one?', 'Move your arse, it’s coming.'],
  circle: ['Round and round. Like a dog chasing its own arse.', 'The wheel of consequences. It turns. And it hits.', 'Lovely. A little aerobics, a little assault.', 'You’re running in circles. So is your handicap.'],
  trip: ['Gravity: 1. Rake: 1. {n}’s dignity: 0.', '{n} should have looked where they were going, the clumsy twat.', 'The rake was there the whole time, {n}. Dozy sod.', 'You got away. This time. Run, you lucky bastard.'],
};
function endChase() { const g = G.chase; if (g) { G.chase = null; g.done(); resumeLane(); } }
// Plays an overlay scene (a chase, a hazard or a feud) and resolves when it ends. ctx is merged into the scene's g.
function playScene(kind, ctx = {}) {
  const def = SCENES[kind] || CHASES[kind];
  holdLane();
  return new Promise(done => {
    const g = G.chase = { kind, me: G.R.players[0], t0: performance.now(), si: 0, done, ...ctx };
    setTimeout(() => { if (G.chase === g) endChase(); }, def.dur * 1000 + 1500);
  });
}
function playChase(npc, out) { return playScene(out.scene, { npc, line: cannedLine(npc, 'fury'), quip: pick(CHASE_QUIPS[out.scene]).replace(/\{n\}/g, npc.short) }); }
function drawChase(c, now) {
  const g = G.chase, def = SCENES[g.kind] || CHASES[g.kind], t = (now - g.t0) / 1000;
  if (t >= def.dur) { endChase(); return; }
  while (g.si < def.sfx.length && t >= def.sfx[g.si][0]) SFX.play(def.sfx[g.si++][1]);
  const u = clamp(G.cw / 420, .8, 1.25) * 1.3, fade = seg(t, 0, .2) * (1 - seg(t, def.dur - .3, def.dur));
  c.save(); c.fillStyle = `rgba(4,14,8,${.28 * fade})`; c.fillRect(0, 0, G.cw, G.ch); c.lineCap = c.lineJoin = 'round'; c.setLineDash([]);
  def.draw(c, { t, u, W: G.cw, gy: G.cyU + 46, g });
  c.restore(); c.globalAlpha = 1;
  if (g.quip) quipBar(c, g.quip, t, .5, clamp(G.cw / 420, .8, 1.25));
}
