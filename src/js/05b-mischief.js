// ---------- 05b-mischief: chaos level, gamesmanship, rival feuds, Gary's card and side bets ----------
// The rules and the words only. Nothing here touches the screen, so test/sim.mjs can check it. The animations and menus are in 08d and 08e.

// The Chaos setting scales how often anything silly happens: gags, hazards, spats, cheating and bets.
const CHAOS = {
  gentle: { name: 'Gentle', k: .35, note: 'A quiet round with the odd bit of nonsense.' },
  normal: { name: 'Normal', k: 1, note: 'The usual disgrace.' },
  mayhem: { name: 'Mayhem', k: 2.2, note: 'Geese, grudges and gambling. Bring a spare ball and some dignity.' },
};
const chaosOf = id => (CHAOS[id] || CHAOS.normal).k;

// ---------- gamesmanship ----------
const BRIBE = 2;
const MOVES = [
  { id: 'roast', name: 'Roast them', note: 'Free. Tilts them. Cool heads can take it as motivation.' },
  { id: 'praise', name: 'Backhanded compliment', note: 'Free. Best on cool heads. Never starts a chase.' },
  { id: 'concede', name: '“I’ll give you that”', note: 'Free. Makes them careless, unless they’re savvy.' },
  { id: 'cough', name: 'Cough on the backswing', note: 'Free. Only while they’re lining up. Might get you glared at.', swing: true },
  { id: 'bribe', name: 'Slip them a bribe', note: 'Costs cash. Works on anyone with no morals. Which is most of them.' },
];
// Applies a move to a rival and says what happened. kind: tilt, fired, sees, careless, flinch, glare, refused, bribed, crossed.
function gameMove(pl, id, rng = Math.random) {
  const lim = pl.talkLimit || 3, out = { kind: '', chase: false, cost: 0 };
  const bump = n => { pl.grudge = (pl.grudge || 0) + n; out.chase = pl.grudge >= lim; };
  if (id === 'roast') { const r = trashTalk(pl, rng); out.kind = r.fired ? 'fired' : 'tilt'; out.chase = r.chase; }
  else if (id === 'praise') { pl.grudge = Math.min((pl.grudge || 0) + .5, lim - .5); pl.tiltNow = Math.min(1, (pl.tiltNow || 0) + .15 + .3 * (1 - pl.tilt)); out.kind = 'praised'; }
  else if (id === 'concede') { if (rng() < pl.savvy * .7) { out.kind = 'sees'; bump(1); } else { pl.edge = -.8; out.kind = 'careless'; } }
  else if (id === 'cough') { pl.tiltNow = Math.min(1, (pl.tiltNow || 0) + .1); if (rng() < .7) { pl.edge = -1.2; out.kind = 'flinch'; } else { out.kind = 'glare'; bump(1); } }
  else if (id === 'bribe') {
    if (pl.id === 'peggy' || pl.id === 'rev') { out.kind = 'refused'; bump(1); }
    else if (rng() < .2) { out.kind = 'crossed'; out.cost = BRIBE; pl.edge = 1; }
    else { out.kind = 'bribed'; out.cost = BRIBE; pl.edge = -1.5; }
  }
  return out;
}
// What you say. {n} is their name.
const SAY = {
  praise: ['Lovely swing, {n}. Did you learn it from a cat video?', 'You’re so consistent, {n}. Consistently shit, but consistent.', 'I admire your confidence, {n}. It’s the only thing you’ve got working, you magnificent bellend.', 'Great hair, {n}. Keep your head down so we can all enjoy it. Down. Further. There.', 'No one hits it quite like you, {n}. Thank fuck.'],
  concede: ['I’ll give you that one, {n}. Nobody expects miracles from you.', 'Go on, {n}, pick it up. You’ve earned it. Somehow. God knows how.', 'That’s good enough, {n}. For you. Obviously.'],
  cough: ['*cough* Sorry. Allergies. To you.', '*COUGH* Don’t mind me, I’m dying.', '*hrrm-hrrm* Carry on, {n}. Take your time. Fuck it up.', '*sneeze* Pardon. Mid-swing, was it? Whoops.'],
  bribe: ['Psst, {n}. Here’s a little something. Go and fold your swing into the lake.', 'Here’s a little something, {n}. Don’t spend it all on lessons. You’d need more.', '{n}, you look thirsty. Here’s a few quid. Fuck off and buy a drink. Preferably slowly.'],
};
const REPLY = {
  praised: ['Thank you? I think?', 'Was that a compliment? It felt like a stabbing.', '…Thanks. I’m suspicious. You’re a twat.', 'Oh. How nice. Why is that worse?', 'Cheers, I think. Fuck off.'],
  sees: ['Oh, nice try, you shifty sod.', 'I wasn’t born yesterday, thanks.', 'Is that supposed to work? Is that your plan?', 'Adorable. Pathetic. Mostly pathetic.'],
  careless: ['Oh, how kind. I’ll take it, cheers, sucker!', 'Ha! You’re too good to me, you soft prick.', 'Right, well. No pressure then. Pressure off. Beers on.'],
  flinch: ['Oi! Do you fucking mind?!', 'Was that a cough or a cry for help?', '*flinches* Honestly! You absolute cretin!', 'Seriously? NOW? You wazzock!'],
  glare: ['Cough again. I dare you. I’ll hand-deliver your teeth.', 'Really? A cough? Really? You tit.', 'I saw that. I see everything. I’ll remember.'],
  bribed: ['Cash? Oh. Oh no. How terribly… accidental.', 'My hand slipped. Whoops. Another one.', 'I take no responsibility for what happens next. Or what happened to my ethics.'],
  crossed: ['Cheers, sucker.', 'Lovely. Thanks for the donation, you mug.', 'You thought that would work? Adorable. Idiot.'],
  refused: { peggy: 'Bribery? In MY clubhouse? How dare you, you grubby little creature.', rev: 'Mammon! Get thee behind me! Keep your filthy money. Unless it’s for the roof fund.' },
};

// ---------- feuds ----------
// Pairs who can’t stand each other. Their heat is kept in the career save, so grudges outlive the round.
const FEUDS = [['margot', 'bunny'], ['peggy', 'chad'], ['tom', 'kev'], ['rev', 'gary']];
const feudKey = (a, b) => [a, b].sort().join('+');
const feudPairsIn = R => { const ids = R.players.map(p => p.id); return FEUDS.filter(([a, b]) => ids.includes(a) && ids.includes(b)); };
const feudPartner = (id, R) => { const f = feudPairsIn(R).find(p => p.includes(id)); return f ? f.find(x => x !== id) : null; };
const spatChance = (heat, k) => clamp(.1 * k * (1 + heat * .25), 0, .7);
// Maybe a pair squares up this hole. Returns the pair or null.
function rollSpat(R, feuds, k, rng = Math.random) {
  for (const pair of shuffle(feudPairsIn(R), rng)) if (rng() < spatChance(feuds[feudKey(...pair)] || 0, k)) return pair;
  return null;
}
// Settles it: the cooler head wins, the hothead loses their temper, and the feud gets hotter.
function applySpat(R, pair, feuds, rng = Math.random) {
  const [a, b] = pair.map(id => R.players.find(p => p.id === id)), key = feudKey(...pair);
  feuds[key] = Math.min(12, (feuds[key] || 0) + 1);
  const [w, l] = (1 - a.tilt) + rng() * .6 >= (1 - b.tilt) + rng() * .6 ? [a, b] : [b, a];
  l.tiltNow = Math.min(1, (l.tiltNow || 0) + .5); w.edge = 1; w.tiltNow = Math.min(1, (w.tiltNow || 0) + .15);
  return { winner: w, loser: l, heat: feuds[key] };
}
// Full-blown arguments, played out as a scene. Each is [who, what] in turn.
const FEUD_TALK = {
  'bunny+margot': [
    [['margot', 'Is that a golf club or a tripod, Bunny?'], ['bunny', 'At least I have followers, Margot. You have a restraining order.'], ['margot', 'They’re called witnesses, darling. Of your swing.'], ['bunny', 'Say that again. I’m live, you frigid cow.']],
    [['bunny', 'Margot, babes, 1997 called. It wants its swing back.'], ['margot', 'I qualified for the Open. What did you win, a giveaway?'], ['bunny', 'Four million views for a bunker shot.'], ['margot', 'Same bunker. One of those views was me, laughing.']],
    [['margot', 'Bunny, your swing is like your personality. Filtered and fake.'], ['bunny', 'And yours is like your marriage. Over.'], ['margot', 'Careful.'], ['bunny', 'Or what? You’ll sue? With what, your pension?']],
  ],
  'chad+peggy': [
    [['peggy', 'Do take the sunglasses off, Chad. It’s overcast. Like your prospects.'], ['chad', 'Peggy, babe, I’m a brand.'], ['peggy', 'You’re a shirt with opinions.'], ['chad', 'Okay, boomer. Of the greens committee.']],
    [['chad', 'Nine club championships? Sounds like a low-volume market.'], ['peggy', 'And how is your portfolio, dear?'], ['chad', 'Diversified.'], ['peggy', 'Into what? Sand? And a divorce?']],
    [['peggy', 'Chad, dear, is that a driver or are you just pleased to see me?'], ['chad', 'Both, babe.'], ['peggy', 'Then you’ve been misinformed about the size of both.'], ['chad', 'Rude.']],
  ],
  'kev+tom': [
    [['tom', 'Turn it down, Kev. The birds are leaving.'], ['kev', 'That’s the bass, Tom. It’s called a vibe.'], ['tom', 'It’s called trespassing.'], ['kev', 'Cheers, mate. Love you too, you miserable old git.']],
    [['kev', 'Tom, mate, smile. It’s free.'], ['tom', 'So is the rake. Go and stand in the bunker.'], ['kev', 'Nah, you’re all heart.'], ['tom', 'No. Just no. Piss off.']],
    [['tom', 'I’ve seen cleaner bunkers in a landfill, Kev.'], ['kev', 'Cheers. Tom, did you just make a joke?'], ['tom', 'No.'], ['kev', 'You did. You’re dead inside, mate, but you did.']],
  ],
  'gary+rev': [
    [['rev', 'The Lord sees what you wrote on that card, Gary.'], ['gary', 'He can’t count either, Reverend.'], ['rev', 'Thou shalt not covet thy neighbour’s four.'], ['gary', 'Thou shalt not tell the committee. Or I’ll tell them what’s in the collection plate.']],
    [['gary', 'Rev, was that a prayer or a slice?'], ['rev', 'It was a plea. For you.'], ['gary', 'Save it for the collection plate.'], ['rev', 'I’ll be counting that too. Honestly, Gary. Unlike you.']],
    [['rev', 'Gary, the Lord shall smite the cheat.'], ['gary', 'Then He’s got a long list, Rev, and you’re on it.'], ['rev', 'Pardon?'], ['gary', 'Candles. Eight quid each. Hardly a bargain, you thieving bastard.']],
  ],
};
// What one half of a feud says when the other has a bad shot.
const FEUD_JAB = {
  margot: ['Content, Bunny. Pure content. For the bin.', 'Is the ring light the only thing straight, Bunny?', 'Bunny, darling, that was criminal. And that’s from me.'],
  bunny: ['Margot, babes, the tour called. You’re cancelled.', 'Delete that one, Margot. Please. For all our sakes.', 'Margot, even your swing’s got daddy issues.'],
  peggy: ['How very… brave, Chad. And thick.', 'One does hope that was a practice swing, dear.', 'Chad, dear. That was shit.'],
  chad: ['Peggy, short squeeze much?', 'Not financial advice, Peggy, but quit.', 'Peggy, babe, you’ve the touch of a dead badger.'],
  tom: ['Told you. Bunkers.', 'Aye. That’ll be the music, Kev.', 'Kev, you’ve the coordination of a drunk heron.'],
  kev: ['Tom, mate, drop your shoulders!', 'Adding that to the playlist: Sad Tom, Greatest Hits.', 'Tom, mate, you’re dead inside and your swing proves it.'],
  rev: ['I shall pray for your short game, Gary. And your soul. In that order.', 'The Lord saw that one. He sighed. Then swore.', 'Gary, that was divine retribution. Hurts, doesn’t it?'],
  gary: ['That’s a penalty, Rev. I’m counting it.', 'Nice one, Rev. Four. Maybe five. Maybe fuck off.', 'Rev, you’ve a better chance of a miracle than a par.'],
};
const SPAT_ENDS = ['NOBODY WON. EVERYBODY’S A TWAT.', 'PETTY LEVEL: 9', 'THE COMMITTEE WILL HEAR OF THIS.', 'IT’S GETTING PERSONAL.', 'WHO STARTED IT? SHUT UP.', 'AWKWARD FOR EVERYONE.', 'GET A ROOM, THE PAIR OF YOU.'];
const SPAT_WINS = ['Sit down, you’re embarrassing yourself.', 'Not my fault you can’t take it.', 'And stay down, you knob.', 'I could do this all day. It’s easy.', 'That’s what you get.'];

// ---------- hazards ----------
const HAZARDS = ['goose', 'buggy', 'sprinklers', 'gust', 'dog', 'speaker'];
// o: { k, onGreen, lie, hasKev, wet }. Usually nothing happens.
function pickHazard(o, rng = Math.random) {
  if (rng() >= .07 * o.k) return null;
  const ok = ['goose', 'buggy', 'gust'];
  if (o.onGreen && !o.wet) ok.push('sprinklers');
  if (o.lie !== 'tee' && o.lie !== 'sand') ok.push('dog');
  if (o.hasKev) ok.push('speaker', 'speaker');
  return pick(ok, rng);
}
// The dog carries your ball off and drops it somewhere on the same surface. Null means it got bored and dropped it where it was.
function dogDrop(h, ball, rng = Math.random) {
  const green = ball.lie === 'green', reach = green ? 3 : 9, tpin = Math.atan2(h.pin.y - ball.pos.y, h.pin.x - ball.pos.x);
  for (let i = 0; i < 8; i++) {
    const a = tpin + (rng() < .5 ? 0 : Math.PI) + (rng() - .5) * 1.4, d = 2 + rng() * reach, p = { x: ball.pos.x + Math.cos(a) * d, y: ball.pos.y + Math.sin(a) * d };
    if (surfaceAt(h, p) === ball.lie && dist(p, h.pin) > (green ? 1.2 : 12)) return p;
  }
  return null;
}
const HAZARD_QUIPS = {
  goose: ['The goose has right of way. It also has opinions. And no sense of occasion.', 'Welcome to the course. Population: one goose, in charge, absolutely livid.', 'A goose has decided your swing is an act of war.', 'It’s a goose. It doesn’t care. It will rip your face off.'],
  buggy: ['Nobody is driving that. Typical. This course is a shitshow.', 'A golf buggy has taken against you personally.', 'That buggy has a death wish. Yours.'],
  sprinklers: ['The greens are slow now. You’re welcome.', 'Someone left the sprinklers on. Probably Tom. Probably on purpose.', 'Free shower. Don’t get used to it. You smell.'],
  gust: ['The wind changed. It does that. Rudely.', 'Nature’s trying to help. Nature’s a prick.', 'The wind just blew a raspberry at your plan.'],
  dog: ['A dog has stolen your ball. At least someone wanted it.', 'Good boy. Terrible for your score, but a good boy.', 'That dog has more game than you. And now it’s got your ball.'],
  speaker: ['Kev’s speaker is on again. Concentrate. Through the bass. And the shite.', 'Kev has dropped the beat. And your focus. And your cool.', 'Somebody’s blasting a banger in a bunker. Guess who.'],
};

// ---------- Gary and his card ----------
// Before a hole is scored Gary might be shaving a stroke. You can call him out, but be right.
function garyCheck(R, k, rng = Math.random) {
  const gi = R.players.findIndex(p => p.id === 'gary');
  if (gi < 0 || R.fmt === 'foursomes' || R.fmt === 'pairs') return null;
  const b = R.balls[gi]; if (!b || b.strokes < 3 || rng() >= .3 * k) return null;
  const cheats = rng() < .55; return { gi, real: b.strokes, cheats, tell: cheats ? rng() < .7 : rng() < .2 };
}
// The accusation is yours to make. Returns what happened: caught, wrong, slid (he got away with it) or clean.
function garySettle(R, ch, accuse) {
  const b = R.balls[ch.gi];
  if (accuse && ch.cheats) { b.strokes = ch.real + 1; return 'caught'; }
  if (accuse) { R.balls[0].strokes += 1; return 'wrong'; }
  if (ch.cheats) { b.strokes = ch.real - 1; return 'slid'; }
  return 'clean';
}
const GARY_TELL = ['He’s chewing the pencil and not looking at anybody.', 'His ears have gone pink.', 'He wrote that very quickly. And licked his lips.', 'He’s humming. Gary doesn’t hum. Gary’s lying.', 'He’s sweating like a pig in a pork pie factory.'];
const GARY_CALM = ['He’s writing it down like a man with nothing to hide.', 'He looks bored. Like always.', 'He’s counting on his fingers. Slowly. Like a toddler.', 'He’s picking his nose and scoring. Multitasking.'];

// ---------- side bets ----------
const BET_STAKES = [1, 2, 5, 10], BET_WORD = { 1: 'A quid', 2: 'Two quid', 5: 'A fiver', 10: 'A tenner' };
// o: { k, cat, cash, rivals }. A rival thinks you’ll fluff it.
function betOffer(o, rng = Math.random) {
  const kind = o.cat === 'drive' ? 'fairway' : o.cat === 'approach' ? 'green' : null;
  if (!kind || !o.rivals.length || rng() >= .16 * o.k) return null;
  const pool = BET_STAKES.filter(s => s <= o.cash && s <= (o.k > 1.5 ? 10 : 5)); if (!pool.length) return null;
  return { pl: pick(o.rivals, rng), kind, stake: pick(pool, rng) };
}
const betRivalWins = (kind, res) => kind === 'fairway' ? res.lie !== 'fairway' : res.lie !== 'green';
const BET_TEXT = { fairway: 'says you’ll slice this into the next parish.', green: 'says you’ll miss this green like a drunk misses a toilet.' };
const BET_JIBE = {
  win: ['Pleasure doing business, mug.', 'Easiest money I’ve made all week.', 'Cheers. I’ll put it towards your lessons. Wait, I won’t.', 'Thank you. Keep ’em coming, you absolute gift.'],
  lose: ['Beginner’s luck. It’ll wear off.', 'Fine. Take it. I hope it chokes you.', 'You got lucky. Don’t get used to it.', 'That never happens. NEVER. Fuck.'],
  decline: ['Thought so. Coward.', 'Wise. I’d say no too, in your position. In your trousers.', 'Fair enough. I’d be shitting it as well.', 'Spineless. Delightful.'],
};
