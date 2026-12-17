// ---------- 08e-mischief: the gamesmanship menu, Gary's scorecard and side bets ----------
// The rules and the words are in 05b-mischief.js. This is the menus and the glue to the round.
const cashNow = () => G.hooks.cash ? G.hooks.cash() : 0;

// ---------- the Trash talk button ----------
// On your turn it asks who to wind up. While a rival is lining up it targets them. Then you pick your move.
function updateTalk() {
  const b = $('talk'); if (!b || !G.R) return;
  const can = G.R.players.some(p => !p.human) && !G.chase && !G.talking && ((G.turn && G.turn.mode === 'aim') || (G.talkWin && !G.skip));
  b.classList.toggle('hidden', !can);
  b.textContent = G.talkWin ? `Heckle ${G.talkWin.short}` : 'Trash talk';
}
async function chooseMove(pl, swinging) {
  const rows = MOVES.map(m => {
    const dis = (m.swing && !swinging) || (m.id === 'bribe' && cashNow() < BRIBE);
    return `<button class="btn" data-val="${m.id}" ${dis ? 'disabled' : ''}>${esc(m.id === 'bribe' ? `Slip them ${money(BRIBE)}` : m.name)} <span class="note">${esc(m.id === 'cough' && !swinging ? 'Only while they’re lining up a shot.' : m.id === 'bribe' && cashNow() < BRIBE ? `You need ${money(BRIBE)}.` : m.note)}</span></button>`;
  }).join('');
  return modal(`<p class="kicker">${esc(pl.name)} is ${TEMPER[temperOf(pl)].toLowerCase()}</p><h3>Go on. Say it.</h3>${rows}<button class="btn" data-val="">Bottle it</button>`);
}
async function onTalk() {
  if (G.chase || G.talking) return;
  const T = G.turn, win = G.talkWin; if (!win && !(T && T.mode === 'aim')) return;
  const run = G.run;
  const p = G.talking = (async () => {
    let pl = win;
    if (!pl) {
      const rows = G.R.players.map((q, i) => q.human ? '' : `<button class="btn" data-val="${i}">${esc(q.name)} <span class="note">${TEMPER[temperOf(q)]}</span></button>`).join('');
      const v = +(await modal(`<p class="kicker">Gamesmanship</p><h3>Who’s getting it?</h3><p>Wind them up and they play like shit. Push them too far and they come at you with a club.</p>${rows}<button class="btn" data-val="-1">Bottle it</button>`));
      if (!(v > 0) || G.turn !== T || T.mode !== 'aim') return; pl = G.R.players[v];
    }
    const mv = await chooseMove(pl, !!win); if (!mv) return;
    await doMove(pl, mv, run);
  })().catch(e => { if (e !== ABORT) throw e; }).then(() => { if (G.talking === p) G.talking = null; updateTalk(); });
  updateTalk();
}
const MOVE_TOAST = {
  tilt: (s, t) => `${s} is ${t}. Their next shot is going to be a disaster.`, fired: s => `${s} loves it. You’ve just fired them up, you idiot.`, praised: (s, t) => `${s} can’t tell if that was an insult. It was. They’re ${t}.`,
  sees: s => `${s} saw straight through that. Now they think you’re a tit.`, careless: s => `${s} has dropped their guard. Their next shot will be pure slop.`, flinch: s => `${s} flinched. Their shot will wobble like a drunk’s legs.`,
  glare: s => `${s} glares at you. That did not help, you plum.`, refused: s => `${s} refuses, and takes offence. Idiot.`, bribed: (s, t, c) => `${money(c)} well spent. ${s} will be “unlucky” on this one.`, crossed: s => `${s} took the cash and is now playing out of their skin. You muppet.`,
};
async function doMove(pl, id, run) {
  const R = G.R, me = R.players[0], r = gameMove(pl, id);
  if (r.cost && G.hooks.pay) G.hooks.pay(-r.cost);
  chirp(me, id === 'roast' ? cannedLine(pl, 'roast') : pick(SAY[id]).replace(/\{n\}/g, pl.short));
  chirp(pl, id === 'roast' ? cannedLine(pl, r.kind === 'fired' ? 'fired' : 'rattled') : r.kind === 'refused' ? REPLY.refused[pl.id] : pick(REPLY[r.kind]));
  SFX.play(r.kind === 'fired' || r.kind === 'crossed' ? 'sparkle' : r.kind === 'bribed' ? 'kerching' : 'raspberry');
  toast(MOVE_TOAST[r.kind](esc(pl.short), TEMPER[temperOf(pl)].toLowerCase(), r.cost), 2800);
  if (!r.chase) { await sleep(500); return; }
  const out = chaseOutcome(); applyChase(pl, me, out);
  await sleep(1500); if (G.run !== run) throw ABORT;
  await playChase(pl, out); if (G.run !== run) throw ABORT;
  const T = G.turn;
  if (out.caught) {
    toast(`${esc(pl.short)} caught you and battered you. You’re Rattled for this hole and the next, and you deserved it.`, 3200);
    if (T && !T.rat) { T.speed *= RATTLE_SPEED; T.rat = true; }
    if (T) updateInfo();
  } else toast(`${esc(pl.short)} tripped over a rake. Serves them right. They’re still furious, though.`, 3000);
}

// ---------- Gary and his pencil ----------
async function garyCard(run) {
  const R = G.R, ch = garyCheck(R, chaosK()); G.garyNote = '';
  if (!ch) return;
  const gary = R.players[ch.gi], shown = ch.cheats ? ch.real - 1 : ch.real;
  const v = await modal(`<p class="kicker">The scorecard</p><h3>${esc(gary.short)} is marking his card</h3><p>He says he took <b>${shown}</b>. ${esc(pick(ch.tell ? GARY_TELL : GARY_CALM))}</p><p class="note">Call him out and you’d better be right. Get it wrong and it’s a stroke off you, you daft sod.</p><button class="btn" data-val="slide">Let it slide</button><button class="btn pink" data-val="call">Call him out</button>`);
  if (G.run !== run) throw ABORT;
  const res = garySettle(R, ch, v === 'call');
  if (res === 'caught') { chirp(gary, 'Alright, alright, you got me! Fine, it was ' + (ch.real + 1) + '. Fuck.'); toast(`Caught him. ${esc(gary.short)} takes a penalty stroke for lying through his teeth.`, 3600); SFX.play('ding'); }
  else if (res === 'wrong') { chirp(gary, 'How DARE you! I’m wounded. Also, you’re a stroke worse. Prick.'); toast(`Wrong. He was honest for once, and you’ve cost yourself a stroke. Well done, genius.`, 3600); SFX.play('trombone'); }
  else if (res === 'slid') G.garyNote = `Gary’s card was suspiciously kind to him. He really took ${ch.real}. You let him get away with it, you spineless sod.`;
}

// ---------- side bets ----------
// A rival offers you a punt before a tee shot or approach. It settles when you've hit.
async function maybeBet(ball, run) {
  const R = G.R; if (R.betHole === R.hi) return;
  const o = betOffer({ k: chaosK(), cat: shotCat(R.h, ball), cash: Math.floor(cashNow()), rivals: R.players.filter(p => !p.human) }); if (!o) return;
  R.betHole = R.hi;
  const v = await modal(`<p class="kicker">Side bet</p><h3>${esc(o.pl.name)} fancies a flutter</h3><p>“${BET_WORD[o.stake]} ${BET_TEXT[o.kind]}”</p><p class="note">Prove them wrong and you pocket ${money(o.stake)}. Fluff it and it’s theirs. You have ${money(cashNow())}.</p><button class="btn pink" data-val="yes">You’re on</button><button class="btn" data-val="no">Piss off</button>`);
  if (G.run !== run) throw ABORT;
  if (v === 'yes') { G.bet = o; chirp(o.pl, pick(['Easiest money I’ll make today.', 'Shake on it. I’ll be gentle. I won’t.', 'Lovely. Cash only, you donkey.'])); }
  else chirp(o.pl, pick(BET_JIBE.decline));
}
// Settles any bet after your shot. Returns the line to add to the toast.
function settleBet(res) {
  const b = G.bet; if (!b) return ''; G.bet = null;
  const rw = betRivalWins(b.kind, res); if (G.hooks.pay) G.hooks.pay(rw ? -b.stake : b.stake);
  chirp(b.pl, pick(rw ? BET_JIBE.win : BET_JIBE.lose)); SFX.play(rw ? 'trombone' : 'kerching');
  return `<br><small>Side bet: ${rw ? `${esc(b.pl.short)} takes your ${money(b.stake)}.` : `you take ${money(b.stake)} off ${esc(b.pl.short)}.`}</small>`;
}
