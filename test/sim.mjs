// Headless smoke test: plays full rounds in every format with the human on autopilot.
import fs from 'node:fs'; import vm from 'node:vm';
const files = ['01-util', '02-course', '02b-real-courses', '02c-back-nines', '04-engine', '05-agents', '05b-mischief', '05c-gear', '06-round'];
const src = files.map(f => fs.readFileSync(new URL(`../src/js/${f}.js`, import.meta.url), 'utf8')).join('\n') +
  '\n;globalThis.G={mildify,BUILTIN,getCourse,NPCS,GOLFERS,FORMATS,newRound,startHole,nextBall,hitterOf,needsWolfCall,setWolf,npcWolfChoice,npcShot,finishHole,standings,surfaceAt,MATCH_FORMATS,statusText,potShare,gagFor,CHAOS,chaosOf,MOVES,gameMove,SAY,REPLY,FEUDS,feudKey,feudPairsIn,feudPartner,spatChance,rollSpat,applySpat,FEUD_TALK,FEUD_JAB,HAZARDS,pickHazard,dogDrop,garyCheck,garySettle,betOffer,betRivalWins,BET_WORD,BET_TEXT,BET_JIBE,HAZARD_QUIPS,trashTalk,temperOf,chaseOutcome,applyChase,rattleSg,cannedLine,TEMPER,resolveShot,maxDist,sigma,aceChance,clubName,GEAR,GLITTER,GEAR_IDS,freshGear,gearOf,activeGear,buyGear,buyGlitter,toggleGear,glitterTick,POWDER_YD,GLITTER_LONG,GLITTER_OB,ACE_AIM,ACE_R,ACE_P,ACE_NPC,SODDEN_BACK,mulberry32,gauss};';
vm.runInThisContext(src);
const G = globalThis.G; let fail = 0;
const MATCH = f => G.MATCH_FORMATS.includes(f);
const assert = (c, m) => { if (!c) { fail++; console.error('FAIL', m); } };
const mkNpc = n => ({ ...n, skills: { ...n.skills } });
for (const course of G.BUILTIN) {
  const C = G.getCourse(course.id);
  const lies = {}, gags = {}; let par = 0, shots = 0;
  for (const h of C.holes) {
    par += h.par;
    assert(G.surfaceAt(h, h.tee) === 'tee', `${h.name}: tee is on the tee box`);
    assert(G.surfaceAt(h, h.pin) === 'green', `${h.name}: pin is on the green`);
    assert(h.w > 100 && h.h > 100, 'sane bounds');
  }
  console.log(`\n${C.name}  par ${par}  ${C.holes.map(h => h.yards).join('/')} yd  trees ${C.holes.map(h => h.trees.length).join('/')}`);
  const per = {};
  for (const fmt of Object.keys(G.FORMATS)) {
    let wins = 0, N = 12;
    for (let k = 0; k < N; k++) {
      const me = { id: 'me', name: 'You', short: 'You', human: true, skills: { drive: 4, approach: 4, chip: 4, sand: 4, putt: 4 }, aggr: .5, tilt: .3, savvy: .6 };
      const others = G.NPCS.map(mkNpc).sort(() => Math.random() - .5), n = fmt === 'strokeplay' ? 2 + k % 3 : G.FORMATS[fmt].n;
      const R = G.newRound({ format: fmt, holes: C.holes, total: 9, theme: C.theme, players: [me, ...others.slice(0, n - 1)], field: fmt === 'stableford' ? others.slice(n - 1) : [], seed: 1000 * k + fmt.length });
      while (!R.over) {
        G.startHole(R); let guard = 0;
        for (;;) {
          if (G.needsWolfCall(R)) G.setWolf(R, G.npcWolfChoice(R.players[R.wolf.idx], R.wolf.idx, R.players, R.balls, R.h));
          const b = G.nextBall(R); if (!b) break;
          const res = G.npcShot(R, b, R.players[G.hitterOf(R, b)]);
          lies[res.lie] = (lies[res.lie] || 0) + 1;
          const gag = G.gagFor(res); shots++; if (gag) gags[gag.id] = (gags[gag.id] || 0) + 1;
          assert(!gag || ['water', 'miss', 'bunker', 'short', 'past', 'longdrive', 'longputt', 'ob', 'ace'].includes(gag.id), 'known gag id');
          assert(!gag || gag.id !== 'longputt' || gag.ft >= 24, 'long putts are long');
          assert(!gag || gag.id !== 'miss' || res.lie !== 'green', 'a miss is off the green');
          assert(++guard < 200, 'hole terminates');
          assert(Number.isFinite(b.pos.x) && Number.isFinite(b.pos.y), 'finite ball position');
        }
        const out = G.finishHole(R);
        R.players.forEach((p, i) => { (per[p.id] = per[p.id] || []).push(out.strokes[i] - out.par); });
        if (fmt === 'nines') assert(out.delta.reduce((a, b) => a + b, 0) === 9, 'nines sums to 9');
        if (fmt === 'strokeplay') { assert(out.strokes.length === n, 'strokeplay field size'); assert(typeof G.statusText(R) === 'string', 'strokeplay status'); }
        R.hi++;
      }
      const st = G.standings(R); if (st.won && !st.tied) wins++;
      const share = G.potShare(R, 5), pot = 5 * R.players.length;
      assert(share >= 0 && share <= pot, 'pot share in range');
      assert((share > 0) === (MATCH(fmt) ? R.up >= 0 : true) || !MATCH(fmt), 'match pot follows the result');
      assert(G.potShare(R, 0) === 0, 'no stake, no payout');
      if (fmt === 'strokeplay') assert(st.low && st.rows.every((r, j) => !j || st.rows[j - 1].score <= r.score), 'strokeplay sorts fewest strokes first');
    }
    console.log(`  ${fmt.padEnd(11)} autopilot human wins ${wins}/${N}`);
  }
  console.log('  avg vs par per hole:', Object.entries(per).map(([k, v]) => `${k} ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)}`).join('  '));
  console.log('  where shots finish:', JSON.stringify(lies));
  console.log('  gags earned:', JSON.stringify(gags), `of ${shots} shots`);
}
// trash talk: every rival has the lines, hotheads snap sooner than cool heads, and a chase always costs you or them
{
  for (const n of G.NPCS) for (const k of ['roast', 'rattled', 'fired', 'fury']) assert(n.lines[k] && n.lines[k].length >= 2, `${n.id} has ${k} lines`);
  for (const g of G.GOLFERS) assert(g.gender === 'm' || g.gender === 'f', `${g.id} has a gender`);
  const talksToChase = id => { let tot = 0, N = 400; for (let i = 0; i < N; i++) { const p = { ...G.NPCS.find(n => n.id === id), grudge: 0, edge: 0, tiltNow: 0, talkLimit: Math.round(2 + (1 - G.NPCS.find(n => n.id === id).tilt) * 2.5 + Math.random() * 1.5) }; let c = 0; while (!G.trashTalk(p).chase && c < 20) c++; tot += c + 1; } return tot / N; };
  const chad = talksToChase('chad'), peggy = talksToChase('peggy');
  console.log(`\ntrash talk: Chad snaps after ${chad.toFixed(1)} digs, Peggy after ${peggy.toFixed(1)}`);
  assert(chad < peggy, 'a hothead snaps before a cool head');
  assert(chad >= 2 && peggy <= 8, 'chases come after a few digs, not one or twenty');
  const p = { ...G.NPCS[0], grudge: 0, edge: 0, tiltNow: 0, talkLimit: 3 }, r0 = () => 0;
  const t = G.trashTalk(p, () => .99); assert(!t.fired && p.tiltNow > .25 && p.grudge === 1, 'a dig tilts a rival');
  assert(G.trashTalk({ ...p, tilt: 0, savvy: 1, grudge: 0, tiltNow: .5, edge: 0 }, r0).fired, 'a cool rival can be fired up instead');
  assert(G.temperOf({ grudge: 0, talkLimit: 3 }) === 0 && G.temperOf({ grudge: 3, talkLimit: 3 }) === 3, 'temper runs calm to seeing red');
  let caught = 0; for (let i = 0; i < 1000; i++) { const o = G.chaseOutcome(); assert(['across', 'circle', 'trip'].includes(o.scene) && o.caught === (o.scene !== 'trip'), 'chase scenes line up with outcomes'); caught += o.caught; }
  assert(caught > 700 && caught < 900, `most chases catch you (${caught}/1000)`);
  const me = { shaken: 0 }, att = { grudge: 3, tiltNow: .8 };
  G.applyChase(att, me, { caught: true }); assert(me.shaken === 2 && att.grudge === 0 && att.tiltNow < .8, 'a caught chase rattles you and cools them');
  const tr = { grudge: 3, tiltNow: .2, talkLimit: 3 }; G.applyChase(tr, { shaken: 0 }, { caught: false }); assert(tr.grudge === 2 && tr.tiltNow === 1, 'a tripped rival is still furious');
  const sg = { a: .1, d: .1 }; assert(G.rattleSg({ shaken: 1 }, sg).a > sg.a && G.rattleSg({ shaken: 0 }, sg) === sg, 'rattled widens the swing');
}
// chaos: gamesmanship, feuds, hazards, Gary's card and side bets
{
  const npc = id => ({ ...G.NPCS.find(n => n.id === id), skills: { ...G.NPCS.find(n => n.id === id).skills }, grudge: 0, edge: 0, tiltNow: 0, talkLimit: 4 });
  assert(G.chaosOf('gentle') < G.chaosOf('normal') && G.chaosOf('normal') === 1 && G.chaosOf('mayhem') > 2 && G.chaosOf('nonsense') === 1, 'chaos levels scale and default to normal');
  for (const [key, ex] of Object.entries(G.FEUD_TALK)) { assert(ex.length >= 2, `${key} has a couple of rows`); for (const e of ex) { assert(e.length === 4 && e.every(([id, s]) => key.split('+').includes(id) && s.length > 2), `${key} row is four lines from the pair`); } }
  for (const [a, b] of G.FEUDS) { assert(G.FEUD_TALK[G.feudKey(a, b)], `feud ${a}/${b} has dialogue`); assert(G.FEUD_JAB[a].length >= 2 && G.FEUD_JAB[b].length >= 2, `${a} and ${b} have jabs`); }
  // moves
  const rng = v => () => v;
  const pg = npc('peggy'); assert(G.gameMove(pg, 'bribe', rng(.5)).kind === 'refused' && G.gameMove(npc('rev'), 'bribe', rng(.5)).cost === 0, 'Peggy and the Rev refuse bribes and keep your money');
  const bb = G.gameMove(npc('chad'), 'bribe', rng(.5)); assert(bb.kind === 'bribed' && bb.cost > 0, 'a bribe costs you');
  const cs = npc('chad'); G.gameMove(cs, 'bribe', rng(.5)); assert(cs.edge < 0, 'a bribe makes them worse');
  assert(G.gameMove(npc('chad'), 'bribe', rng(0)).kind === 'crossed', 'sometimes they take the money and play well');
  const pr = npc('margot'); for (let i = 0; i < 20; i++) { const r = G.gameMove(pr, 'praise'); assert(!r.chase && pr.grudge < pr.talkLimit, 'compliments never start a chase'); }
  assert(G.gameMove(npc('margot'), 'concede', rng(0)).kind === 'sees' && G.gameMove(npc('kev'), 'concede', rng(.99)).kind === 'careless', 'savvy rivals see through “I’ll give you that”');
  const cq = npc('kev'); G.gameMove(cq, 'cough', rng(.1)); assert(cq.edge < 0, 'a cough puts them off'); assert(G.gameMove(npc('kev'), 'cough', rng(.9)).kind === 'glare', 'or earns a glare');
  for (const m of G.MOVES) assert(m.id === 'roast' ? true : !!G.SAY[m.id], `${m.id} has things to say`);
  for (const k of ['praised', 'sees', 'careless', 'flinch', 'glare', 'bribed', 'crossed']) assert(G.REPLY[k].length >= 2, `replies for ${k}`);
  // feuds
  const group = ['margot', 'bunny', 'tom'].map(npc), R0 = { players: [{ id: 'me', human: true }, ...group] }, none = { players: [{ id: 'me' }, npc('chad'), npc('tom')] };
  assert(G.feudPairsIn(R0).length === 1 && G.feudPairsIn(none).length === 0, 'a feud needs both of the pair in the group');
  assert(G.feudPartner('bunny', R0) === 'margot' && G.feudPartner('tom', R0) === null, 'finds your sworn enemy');
  assert(G.spatChance(0, 1) < G.spatChance(8, 1) && G.spatChance(12, 2.2) <= .7 && G.spatChance(0, .35) < G.spatChance(0, 2.2), 'hotter feuds and higher chaos mean more spats');
  assert(G.rollSpat(R0, {}, 1, () => 0) && !G.rollSpat(R0, {}, 1, () => .99) && !G.rollSpat(none, {}, 1, () => 0), 'spats roll only for pairs who are present');
  const feuds = {}, sp = G.applySpat(R0, ['margot', 'bunny'], feuds, Math.random); assert(feuds['bunny+margot'] === 1 && sp.loser.tiltNow >= .5 && sp.winner.edge === 1, 'a spat heats the feud and tilts the loser');
  for (let i = 0; i < 20; i++) G.applySpat(R0, ['margot', 'bunny'], feuds); assert(feuds['bunny+margot'] === 12, 'feud heat caps at 12');
  // hazards
  let hz = 0, N = 20000, seen = {}; for (let i = 0; i < N; i++) { const h = G.pickHazard({ k: 1, onGreen: false, lie: 'tee', hasKev: false, wet: false }); if (h) { hz++; seen[h] = 1; } }
  assert(hz / N > .045 && hz / N < .095, `about one shot in fourteen brings a hazard (${(hz / N * 100).toFixed(1)}%)`);
  assert(!seen.dog && !seen.speaker && !seen.sprinklers, 'no dog on the tee, no speaker without Kev, no sprinklers off the green');
  const withKev = {}; for (let i = 0; i < 20000; i++) { const h = G.pickHazard({ k: 2, onGreen: true, lie: 'green', hasKev: true, wet: false }); if (h) withKev[h] = 1; } assert(withKev.speaker && withKev.sprinklers && withKev.dog && Object.keys(withKev).length === 6, 'every hazard can happen in the right place');
  assert(!G.pickHazard({ k: 0 }, () => 0), 'no chaos, no hazards');
  { const C = G.getCourse('sodden'), h = C.holes[0], b = { pos: { ...h.path[Math.floor(h.path.length / 2)] }, lie: G.surfaceAt(h, h.path[Math.floor(h.path.length / 2)]) };
    for (let i = 0; i < 200; i++) { const p = G.dogDrop(h, b); if (p) assert(G.surfaceAt(h, p) === b.lie, 'the dog drops your ball on the same surface'); } }
  // Gary and his card
  const mkR = () => { const me = { id: 'me', name: 'You', short: 'You', human: true, skills: { drive: 4, approach: 4, chip: 4, sand: 4, putt: 4 }, aggr: .5, tilt: .3, savvy: .6 }, R = G.newRound({ format: 'strokeplay', holes: G.getCourse('sodden').holes, total: 3, theme: 'lush', players: [me, G.NPCS.map(mkNpc).find(n => n.id === 'gary'), mkNpc(G.NPCS[0])], seed: 5 }); G.startHole(R); return R; };
  { const R = mkR(); R.balls.forEach(b => b.strokes = 5); let cheats = 0, offers = 0; for (let i = 0; i < 4000; i++) { const c = G.garyCheck(R, 1); if (c) { offers++; cheats += c.cheats; } }
    assert(offers > 900 && offers < 1500 && cheats / offers > .45 && cheats / offers < .65, `Gary offers a card about 30% of holes, cheating just over half the time (${offers}, ${cheats})`);
    R.balls[1].strokes = 2; assert(!G.garyCheck(R, 1, () => 0), 'no cheating on a two'); R.balls[1].strokes = 5;
    const ch = { gi: 1, real: 5, cheats: true }, set = s => { const r = mkR(); r.balls.forEach(b => b.strokes = 5); return [r, G.garySettle(r, ch, s)]; };
    let [r1, o1] = set(true); assert(o1 === 'caught' && r1.balls[1].strokes === 6, 'catching him adds a penalty stroke');
    let [r2, o2] = set(false); assert(o2 === 'slid' && r2.balls[1].strokes === 4, 'letting it slide lets him shave one');
    const honest = { gi: 1, real: 5, cheats: false }; const r3 = mkR(); r3.balls.forEach(b => b.strokes = 5); assert(G.garySettle(r3, honest, true) === 'wrong' && r3.balls[0].strokes === 6 && r3.balls[1].strokes === 5, 'a wrong accusation costs you a stroke');
    const r4 = mkR(); r4.balls.forEach(b => b.strokes = 5); assert(G.garySettle(r4, honest, false) === 'clean' && r4.balls[1].strokes === 5, 'an honest card is left alone');
    const fs = G.newRound({ format: 'foursomes', holes: G.getCourse('sodden').holes, total: 3, theme: 'lush', players: [mkR().players[0], G.NPCS.map(mkNpc).find(n => n.id === 'gary'), mkNpc(G.NPCS[0]), mkNpc(G.NPCS[1])], seed: 5 }); G.startHole(fs); fs.balls.forEach(b => b.strokes = 5); assert(!G.garyCheck(fs, 1, () => 0), 'no card cheating where balls are shared'); }
  // side bets
  const rivals = [npc('chad')];
  assert(G.betOffer({ k: 1, cat: 'putt', cash: 20, rivals }, () => 0) === null && G.betOffer({ k: 1, cat: 'chip', cash: 20, rivals }, () => 0) === null, 'bets are only offered on drives and approaches');
  assert(G.betOffer({ k: 1, cat: 'drive', cash: 20, rivals }, () => 0).kind === 'fairway' && G.betOffer({ k: 1, cat: 'approach', cash: 20, rivals }, () => 0).kind === 'green', 'drive bets are on the fairway, approach bets on the green');
  assert(G.betOffer({ k: 1, cat: 'drive', cash: 0, rivals }, () => 0) === null && G.betOffer({ k: 1, cat: 'drive', cash: 20, rivals: [] }, () => 0) === null, 'no bets without money or a rival');
  { let max = 0, hi = 0, n = 0; for (let i = 0; i < 4000; i++) { const o = G.betOffer({ k: 1, cat: 'drive', cash: 3, rivals }); if (o) { n++; max = Math.max(max, o.stake); } const o2 = G.betOffer({ k: 2.2, cat: 'drive', cash: 50, rivals }); if (o2) hi = Math.max(hi, o2.stake); }
    assert(max <= 2 && hi === 10 && n > 400 && n < 900, `stakes stay within your wallet and tenners only come with Mayhem (${max}, ${hi}, ${n})`); }
  assert(G.betRivalWins('fairway', { lie: 'rough' }) && !G.betRivalWins('fairway', { lie: 'fairway' }) && G.betRivalWins('green', { lie: 'sand' }) && !G.betRivalWins('green', { lie: 'green' }), 'you win a bet by hitting the fairway or green');
}
// ---------- eighteen holes, specialist gear, glitter, out of bounds and aces ----------
for (const b of G.BUILTIN) {
  const C = G.getCourse(b.id); assert(C.holes.length === 18, `${b.id} plays eighteen holes (${C.holes.length})`);
  for (const h of C.holes) { assert(G.surfaceAt(h, h.pin) === 'green', `${b.id} ${h.name}: pin is on the green`); assert(h.yards > 90 && h.yards < 620, `${b.id} ${h.name}: sensible length (${h.yards})`); }
}
assert(G.SODDEN_BACK.length === 9 && G.getCourse('sodden').holes[9].name === 'The Halfway Hut', 'Sodden gets its nine hand-named holes');
assert(G.getCourse('windy').holes[9].name !== G.getCourse('windy').holes[0].name && G.getCourse('mirage').holes.slice(9).every(h => h.name), 'invented back nines are named');
{ const one = G.getCourse('sodden').holes, two = G.getCourse('sodden').holes; assert(one === two, 'courses are cached'); }
{
  const sk = { drive: 3, approach: 3, chip: 3, sand: 3, putt: 3 }, base = { skills: sk }, wind = { x: 0, y: 0 };
  assert(G.maxDist(base, 'drive', 'tee') < 260, 'a level 3 driver does not reach 300');
  assert(G.maxDist({ ...base, gear: { driver: true } }, 'drive', 'tee') === G.POWDER_YD && G.POWDER_YD === 300, 'the gunpowder driver goes 300 yards');
  assert(G.maxDist({ ...base, gear: { driver: true } }, 'approach', 'fairway') === G.maxDist(base, 'approach', 'fairway'), 'the gunpowder driver only works off the tee');
  assert(Math.abs(G.maxDist({ ...base, glitter: true }, 'drive', 'tee') / G.maxDist(base, 'drive', 'tee') - G.GLITTER_LONG) < 1e-9, 'glitter adds a fifth to a drive');
  assert(G.maxDist({ ...base, glitter: true }, 'putt', 'green') === G.maxDist(base, 'putt', 'green') && G.maxDist({ ...base, glitter: true }, 'chip', 'rough') === G.maxDist(base, 'chip', 'rough'), 'glitter does nothing for putts and chips');
  const s0 = G.sigma(base, 'approach', 'fairway'), s1 = G.sigma({ ...base, gear: { irons: true } }, 'approach', 'fairway');
  assert(Math.abs(s1.a / s0.a - .5) < 1e-9 && s1.d < s0.d, 'sniper irons halve the angle error');
  assert(G.sigma({ ...base, gear: { irons: true } }, 'drive', 'tee').a === G.sigma(base, 'drive', 'tee').a && G.sigma({ ...base, gear: { irons: true } }, 'putt', 'green').a === G.sigma(base, 'putt', 'green').a, 'irons do not help with drives or putts');
  assert(G.sigma({ ...base, gear: { putter: true } }, 'putt', 'green').a < G.sigma(base, 'putt', 'green').a, 'the laser putter tightens putts');
  assert(G.clubName('drive', 280, 300, { driver: true }) === 'Gunpowder driver' && G.clubName('drive', 230, 300, { driver: true }) === '3-wood' && G.clubName('approach', 150, 190, { irons: true }) === 'Sniper 7-iron' && G.clubName('putt', 3, 60, { putter: true }) === 'Laser putter' && G.clubName('putt', 3, 60) === 'Putter', 'gear gets its own club names');
  // glitter swerve: always ends out of bounds, one penalty, back to the same spot
  const h = G.getCourse('sodden').holes[0], from = { ...h.tee };
  for (const side of [-1, 1]) for (const cat of ['drive', 'approach']) {
    const r = G.resolveShot(h, from, 'tee', { x: h.tee.x + 5, y: h.tee.y + 180 }, { power: 1, ang: 0, swerve: side }, cat, wind);
    assert(r.event === 'ob' && r.penalty === 1 && r.swerve === side && r.glitter && G.surfaceAt(h, r.land) === 'ob' && r.end.x === from.x && r.end.y === from.y && r.lie === 'tee' && r.aimLand, `a glitter swerve (${side}) ends out of bounds with a penalty`);
    assert(G.gagFor(r) && G.gagFor(r).id === 'ob' && G.gagFor(r).glitter, 'a glitter swerve gets the glitter OB gag');
  }
  const plain = G.resolveShot(h, from, 'tee', { x: from.x, y: from.y + 100 }, { power: 1, ang: 3, swerve: 0 }, 'drive', wind); assert(!plain.swerve, 'no swerve flag when there is none');
  const tiny = G.resolveShot(h, from, 'fairway', { x: from.x, y: from.y + 20 }, { power: 1, ang: 0, swerve: 1 }, 'chip', wind); assert(tiny.event !== 'ob', 'a short chip does not swerve out of bounds');
  { const r = G.resolveShot(h, from, 'tee', { x: h.tee.x - 400, y: h.tee.y }, { power: 1, ang: 0 }, 'drive', wind); assert(r.event === 'ob' && !r.swerve && G.gagFor(r).id === 'ob' && !G.gagFor(r).glitter, 'an ordinary OB gets the ordinary OB gag'); }
  // hole in one
  const p3 = G.getCourse('sodden').holes[1], pin = p3.pin, tee = { ...p3.tee }, D = Math.hypot(pin.x - tee.x, pin.y - tee.y);
  assert(G.aceChance(p3, pin, pin) === G.ACE_P, 'a perfect shot has the full ace chance');
  assert(G.aceChance(p3, { x: pin.x + 30, y: pin.y }, pin) === 0 && G.aceChance(p3, pin, { x: pin.x + G.ACE_R, y: pin.y }) === 0, 'no chance if you did not aim at the pin or you missed by a mile');
  assert(G.aceChance(p3, pin, { x: pin.x + 3, y: pin.y }) > G.aceChance(p3, pin, { x: pin.x + 9, y: pin.y }), 'closer is better');
  let aces = 0, noBoost = 0, N = 6000; const rng = G.mulberry32(99);
  for (let i = 0; i < N; i++) {
    const ang = G.gauss(rng) * .012, pw = 1 + G.gauss(rng) * .02, a = G.resolveShot(p3, tee, 'tee', pin, { power: pw, ang, aceK: 1, rng }, 'approach', wind), b = G.resolveShot(p3, tee, 'tee', pin, { power: pw, ang, rng }, 'approach', wind);
    if (a.holed && a.ace) aces++; if (b.holed) noBoost++;
  }
  assert(aces / N > .06 && aces / N < .45, `a well-aimed tee shot at a par three drops roughly one time in eight (${(aces / N * 100).toFixed(1)}%)`);
  assert(aces > noBoost * 6, `the boost really is significant (${aces} v ${noBoost})`);
  { const r = G.resolveShot(p3, tee, 'tee', pin, { power: 1, ang: 0, aceK: 1, rng: () => 0 }, 'approach', wind); assert(r.holed && r.ace && r.end.x === pin.x && r.lie === 'green' && G.gagFor({ ...r, before: D }).id === 'ace', 'an ace holes out and earns the ace gag'); }
  { const r = G.resolveShot(p3, tee, 'tee', { x: pin.x + 30, y: pin.y }, { power: 1, ang: 0, aceK: 1, rng: () => 0 }, 'approach', wind); assert(!r.holed, 'aiming 30 yards from the pin gets no help'); }
  { const r = G.resolveShot(p3, tee, 'fairway', pin, { power: 1, ang: 0, aceK: 1, rng: () => 0 }, 'approach', wind); assert(!r.holed || !r.ace, 'no ace boost off the fairway'); }
  assert(G.ACE_NPC < 1, 'rivals get less of the boost than you');
}
// the Pro shop
{
  const sv = { cash: 100 }; assert(!G.gearOf(sv).own.driver && G.gearOf(sv).glitter === 0 && !G.activeGear(sv).driver, 'a new save has no gear (and old saves gain a record)');
  assert(G.buyGear(sv, 'driver').ok && sv.cash === 100 - G.GEAR.driver.price && G.activeGear(sv).driver, 'buying a club takes the money and puts it in the bag');
  assert(!G.buyGear(sv, 'driver').ok && sv.cash === 100 - G.GEAR.driver.price, 'you cannot buy a club twice');
  G.toggleGear(sv, 'driver'); assert(!G.activeGear(sv).driver && G.gearOf(sv).own.driver, 'you can leave a club at home');
  const poor = { cash: 5 }; assert(!G.buyGear(poor, 'irons').ok && poor.cash === 5 && !G.buyGlitter(poor).ok && poor.cash === 5, 'no credit at the Pro shop');
  assert(G.buyGlitter(sv).ok && G.gearOf(sv).glitter === G.GLITTER.sleeve, 'a sleeve of glitter balls');
  let used = 0; for (let i = 0; i < 10; i++) if (G.glitterTick(sv)) used++; assert(used === G.GLITTER.sleeve && G.gearOf(sv).glitter === 0 && !G.glitterTick(sv), 'one glitter ball per hole, then none');
  G.buyGlitter(sv); G.toggleGear(sv, 'glitter'); assert(!G.glitterTick(sv) && G.gearOf(sv).glitter === G.GLITTER.sleeve, 'glitter balls stay in the bag when switched off');
  assert(Object.keys(G.activeGear({ cash: 0, gear: { own: { irons: true, putter: true }, off: { putter: true } } })).join() === 'driver,irons,putter' && G.activeGear({ cash: 0, gear: { own: { irons: true, putter: true }, off: { putter: true } } }).putter === false, 'switched-off clubs are not active');
}
// rivals do not have gear, but a full round with an equipped human still plays out
{
  const me = { id: 'me', name: 'You', short: 'You', human: true, skills: { drive: 4, approach: 4, chip: 4, sand: 4, putt: 4 }, aggr: .5, tilt: .3, savvy: .6, gear: { driver: true, irons: true, putter: true }, glitter: true };
  const R = G.newRound({ format: 'strokeplay', holes: G.getCourse('windy').holes, total: 18, theme: 'links', players: [me, mkNpc(G.NPCS[0])], seed: 7 }); let holes = 0, aceSeen = 0, obSeen = 0;
  while (!R.over) {
    G.startHole(R); let guard = 0;
    for (;;) { const b = G.nextBall(R); if (!b) break; const res = G.npcShot(R, b, R.players[G.hitterOf(R, b)]); const gg = G.gagFor(res); if (gg && gg.id === 'ace') aceSeen++; if (gg && gg.id === 'ob') obSeen++; assert(++guard < 200, 'gear round: hole terminates'); }
    G.finishHole(R); R.hi++; holes++;
  }
  assert(holes === 18, `an eighteen-hole round plays eighteen holes (${holes})`);
}
// language: Mild must leave no swearing in any string in the game, and keep the case and the sense
{
  assert(G.mildify('Fuck off, you absolute twat.') === 'Clear off, you absolute numpty.', 'mild swaps phrases and words');
  assert(G.mildify('FUCK OFF') === 'CLEAR OFF' && G.mildify('Fucking hell') === 'Flipping hell', 'mild keeps the case');
  assert(G.mildify('Sodden Hollow, Titleist and a hell of a cocky shot') === 'Sodden Hollow, Titleist and a hell of a cocky shot', 'mild leaves innocent words alone');
  const BAD = /\b(fuck\w*|shit\w*|arse\w*|wank\w*|bollock\w*|bellend|twat|prick|tosser|cock|cockwomble|knob\w*|bitch|piss\w*|bastard\w*|bugger|knacker\w*|wazzock|dickhead|tit)\b/i;
  let n = 0, rude = 0; const bad = [];
  for (const f of fs.readdirSync(new URL('../src/js/', import.meta.url))) {
    if (!f.endsWith('.js') || f.startsWith('03c') || f.startsWith('01-')) continue;
    const text = fs.readFileSync(new URL(`../src/js/${f}`, import.meta.url), 'utf8');
    for (const m of text.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) {
      const t = m[1] ?? m[2] ?? m[3] ?? ''; n++; if (BAD.test(t)) rude++;
      const out = G.mildify(t); if (BAD.test(out)) bad.push(`${f}: ${out.slice(0, 70)}`);
    }
  }
  assert(!bad.length, `mild leaves swearing in: ${bad.slice(0, 5).join(' | ')}`);
  assert(rude > 100, 'the rude lines exist to be filtered');
  console.log(`\nlanguage: ${rude} rude strings of ${n} all come out clean in Mild`);
}

console.log(fail ? `\n${fail} FAILURES` : '\nall checks passed'); process.exit(fail ? 1 : 0);
