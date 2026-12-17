// ---------- 05-agents: the eight rivals, their shot policy, game plans and insults ----------
// Every rival is an agent that runs entirely in the page, with no model calls:
//   1. a persona (skills, appetite for risk, how badly they tilt, how well they read wind)
//   2. a shot policy that samples outcomes for candidate targets and picks the one that suits their nerve
//   3. a game plan re-made every hole from the state of the match and their mood (attack, steady, safe; Wolf leanings)
//   4. a deep bag of stock insults, dealt without repeats until the bag runs dry
// gender (m or f) only changes how a character is drawn in the gags. Leave it off for a neutral look.
const NPCS = [
  { id: 'chad', gender: 'm', name: 'Chad Bunkerman', short: 'Chad', color: '#ff7a45', bio: 'Crypto evangelist with a monster drive and a 40-putt habit. Calls everyone champ.', voice: 'loud, overconfident, finance-bro slang, never admits fault', skills: { drive: 8, approach: 5, chip: 3, sand: 4, putt: 3 }, aggr: .9, tilt: .8, savvy: .4,
    lines: {} },
  { id: 'peggy', gender: 'f', name: 'Dame Peggy Thwaite', short: 'Peggy', color: '#b48cf2', bio: 'Club champion nine times, most recently last week. Hits it 150 yards, dead straight, forever.', voice: 'genteel, withering, backhanded compliments', skills: { drive: 3, approach: 6, chip: 8, sand: 6, putt: 9 }, aggr: .2, tilt: .15, savvy: .9,
    lines: {} },
  { id: 'gary', gender: 'm', name: 'Gary \u201cGimme\u201d Lunt', short: 'Gary', color: '#ffd23f', bio: 'Has never holed a putt under four feet because he has never attempted one. Keeps his own scorecard. In pencil.', voice: 'shifty, cheerful, always negotiating the rules', skills: { drive: 5, approach: 5, chip: 5, sand: 5, putt: 5 }, aggr: .5, tilt: .4, savvy: .6,
    lines: {} },
  { id: 'margot', gender: 'f', name: 'Margot Steele', short: 'Margot', color: '#7fc8f8', bio: 'Ex-tour pro. Lost her card, kept the contempt. Hits irons like she is signing a warrant.', voice: 'ice-cold, clipped, clinical', skills: { drive: 7, approach: 9, chip: 6, sand: 7, putt: 6 }, aggr: .6, tilt: .3, savvy: .95,
    lines: {} },
  { id: 'tom', gender: 'm', name: 'Old Tom Morose', short: 'Old Tom', color: '#9fb39a', bio: 'Greenkeeper here for forty years. Knows every blade of grass and resents most of them. Best bunker player alive, by necessity.', voice: 'gloomy, fatalistic, bone dry', skills: { drive: 5, approach: 6, chip: 7, sand: 9, putt: 6 }, aggr: .35, tilt: .2, savvy: 1,
    lines: {} },
  { id: 'bunny', gender: 'f', name: 'Bunny Valentina', short: 'Bunny', color: '#ff4f8b', bio: 'Golf influencer with 2.1 million followers. Films every shot twice. Streaky as a cheap window, but the putter runs hot.', voice: 'bubbly, performative, narrates to her followers', skills: { drive: 6, approach: 4, chip: 5, sand: 3, putt: 8 }, aggr: .7, tilt: .6, savvy: .3,
    lines: {} },
  { id: 'rev', gender: 'm', name: 'Reverend Niblick', short: 'The Rev', color: '#e8e2d0', bio: 'Vicar of St Andrew-in-the-Rough. Steady as a pew. Forgives everything except slow play.', voice: 'sanctimonious, gentle, swears only in biblical euphemism', skills: { drive: 4, approach: 7, chip: 7, sand: 5, putt: 7 }, aggr: .3, tilt: .25, savvy: .8,
    lines: {} },
  { id: 'kev', gender: 'm', name: 'DJ Sandtrap', short: 'Kev', color: '#3fe0c5', bio: 'Real name Kev. Brings a speaker, a cooler and no plan. Gets up and down from everywhere. Vibes first, score second.', voice: 'laid-back, chaotic, party energy', skills: { drive: 7, approach: 5, chip: 4, sand: 8, putt: 4 }, aggr: .8, tilt: .1, savvy: .5,
    lines: {} },
];

const GOLFERS = [
  { id: 'barry', gender: 'm', name: 'Barry Mulligan', color: '#ff4f8b', tag: 'Big off the tee. Bigger off the fairway.', skills: { drive: 5, approach: 2, chip: 2, sand: 2, putt: 3 } },
  { id: 'fliss', gender: 'f', name: 'Fliss Divot', color: '#7fc8f8', tag: 'Irons like lasers. Putts like she\u2019s posting a letter.', skills: { drive: 3, approach: 5, chip: 3, sand: 2, putt: 1 } },
  { id: 'mo', gender: 'f', name: 'Mo Chippendale', color: '#ffd23f', tag: 'Gets up and down from the car park.', skills: { drive: 2, approach: 3, chip: 5, sand: 3, putt: 2 } },
  { id: 'sandy', gender: 'f', name: 'Sandy Trapp', color: '#f2c488', tag: 'Lives in bunkers. Pays rent.', skills: { drive: 3, approach: 2, chip: 3, sand: 5, putt: 2 } },
  { id: 'pip', gender: 'm', name: 'Pip Yips', color: '#b48cf2', tag: 'Putts like a dream. The rest is a nightmare.', skills: { drive: 2, approach: 2, chip: 3, sand: 2, putt: 5 } },
  { id: 'alex', gender: 'm', name: 'Alex Average', color: '#3fe0c5', tag: 'Aggressively fine at everything.', skills: { drive: 3, approach: 3, chip: 3, sand: 3, putt: 3 } },
];

// The house commentator. Speaks only about the human, and never kindly.
const SASS = {
  fairway: ['Fairway. Don’t let it go to your head. It’s the only thing that’s gone right.', 'Short grass. Who are you and what have you done with you?', 'Down the middle. Suspicious. Check for cheating.', 'Fairway. Frame it. Then never speak of it again.', 'Fairway. Somebody’s been practising. Or sacrificing goats.'],
  rough: ['Rough. It’s called that for a reason, dickhead.', 'In the cabbage. Bring a strimmer and a priest.', 'The long stuff. Again. Are you doing this on purpose?', 'Rough. Technically still golf. Technically.', 'Straight into the rough, like a drunk into a kebab shop.'],
  sand: ['Beach day. Where’s the cocktail?', 'Bunker. Should have packed a bucket and spade. Or a brain.', 'Sand. It was right there and you still walked into it, you tit.', 'In the trap. The trap is delighted. It’s been lonely.', 'You’ve found the sand. Congratulations. Now get out of it, cockwomble.'],
  water: ['Splash. That ball had a family. You murderer.', 'Wet. Add one stroke, subtract some dignity.', 'The fish thank you for the free ball. Greedy bastards.', 'Water. You brought your good balls and fed them to a pond.', 'Glug. There goes another tenner’s worth of Titleist.'],
  ob: ['Out of bounds. Somewhere, a car alarm.', 'That’s gone. Reload, and maybe aim this time, you drooling idiot.', 'OB. The neighbours send their regards. And a solicitor’s letter.', 'Out of bounds. Even the ball wanted to leave you.'],
  trees: ['Timber. You’re in jail, you dozy sod.', 'Trees are ninety percent air. You found the other ten.', 'In the woods. Say hi to the squirrels. And the doggers.'],
  close: ['Stiff. Who’s been practising? Who’s been doping?', 'That’s a tap-in. Even for you.', 'Dart. Take a bow, quietly. You’ll jinx it.', 'Stiff. Try not to cock it up from here.'],
  green: ['On the dance floor. Can’t hear the music yet, though.', 'Green. Two putts from here, three if we’re honest.', 'Putting surface. Low bar, cleared. Barely.', 'On the green. Now do something with it, you pillock.'],
  holed: ['Drained it. Smug bastard.', 'Bottom of the cup. Act like you’ve been there. You haven’t.', 'In. The crowd, such as it is, goes mild.', 'Holed. Don’t look so shocked, it ruins the effect.'],
  bomb: ['From downtown. Absolutely filthy.', 'That’s obscene. Do it again. You can’t.', 'Holed from another postcode. Ridiculous. Fluke.', 'That’s not a putt, it’s a miracle. Lucky bastard.'],
  chipin: ['Chip-in! Pure luck. Glorious, glorious, undeserved luck.', 'Holed it from off the green. Nobody will believe you. Nobody should.', 'Chip-in. You jammy, jammy sod.'],
  short: ['Never up, never in. Never even close.', 'Short. The hole is further away than that. It always is.', 'Does your putter work, or is it decoration?', 'Short. Hit it like you mean it, you feeble sod.'],
  long: ['Whoa. Brakes exist. You may have heard of them.', 'That one had places to be. Not the hole.', 'Past the hole and still rolling, emotionally.', 'Way too hard. Subtlety was never your thing.'],
  wide: ['Read that like a foreign menu.', 'Break? What break? There was a break. You missed it.', 'Close. Horseshoes close. Fuck-all use.', 'Wide. Aim for the hole next time. The round thing.'],
  tapin: ['Tap-in. Even you can’t miss that.', 'Knocked in. Gary would have given you it anyway.', 'Tap-in. Don’t get cocky, you absolute melt.'],
  duff: ['Chunked it. The planet moved further than the ball.', 'Fat. Replace your divot. And your swing. And yourself.', 'That went nowhere, with conviction.', 'You hit the earth. The ball’s fine. It wasn’t involved.', 'Duffed. Lovely. Another one for the highlight reel of shame.'],
  pickup: ['That’s the limit. Pick it up. We’ve all seen enough. Too much, frankly.'],
  ace: ['Hole in one! Drinks are on you. That’s the rule. Cheap bastard.'],
};
const SCORE_NAME = d => d <= -3 ? 'Albatross' : d === -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double bogey' : d === 3 ? 'Triple bogey' : 'A big number';
const SCORE_SASS = d => d <= -2 ? 'Eagle. Fucking hell. Check the card, then check it again.' : d === -1 ? 'Birdie. Buy yourself something nice. Like a lesson.' : d === 0 ? 'Par. Boring. Lovely, boring par.' : d === 1 ? 'Bogey. The people’s score. The shit people’s score.' : d === 2 ? 'Double. We don’t need to talk about it. We’re going to, though.' : 'A number so big it needs planning permission and a priest.';

// ---------- local policy ----------
const TRIALS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, -.7], [.7, -.7], [-.7, .7], [0, 1.8], [0, -1.8]];
function shotCost(h, r) {
  if (r.holed) return -25;
  const rem = dist(r.end, h.pin), lp = { green: -8, fairway: 0, tee: 0, rough: 9, sand: 26, trees: 30 }[r.lie] || 0;
  return (r.lie === 'green' ? rem * .6 : rem) + lp + (r.event === 'water' ? 55 : r.event === 'ob' ? 75 : 0);
}
function npcPlan(pl, h, ball, wind) {
  const cat = shotCat(h, ball);
  if (cat === 'putt') { const b = bestPuttAim(h, ball.pos); return { cat, ang: b.ang, d: b.d }; }
  const from = ball.pos, max = maxDist(pl, cat, ball.lie), dPin = dist(from, h.pin), sg = sigma(pl, cat, ball.lie);
  const toward = (p, d) => { const L = dist(from, p) || 1; return { x: from.x + (p.x - from.x) / L * d, y: from.y + (p.y - from.y) / L * d }; };
  const cands = [];
  if (dPin <= max) { cands.push({ ...h.pin }, { ...h.greenC }); } else cands.push(toward(h.pin, max * .97));
  const i0 = nearestIdx(h.path, from).i;
  for (let i = i0 + 2; i < h.path.length; i += 3) { const p = h.path[i], d = dist(from, p); if (d <= max * .98 && d > Math.min(60, max * .4) && dist(p, h.pin) < dPin - 15) cands.push({ ...p }); }
  const aggr = clamp(pl.aggr + (pl.plan === 'attack' ? .25 : pl.plan === 'safe' ? -.25 : 0) + (pl.tiltNow || 0) * .2, 0, 1.2);
  const wk = (cat === 'chip' || cat === 'sand') ? .002 : .0045;
  let best = null;
  for (const c of cands) {
    const carry = dist(from, c) * (1 - ROLL[cat]);
    let aim = { x: c.x - wind.x * carry * wk * pl.savvy, y: c.y - wind.y * carry * wk * pl.savvy };
    if (dist(from, aim) > max) aim = toward(aim, max);
    let sum = 0, sq = 0;
    for (const [g1, g2] of TRIALS) { const v = shotCost(h, resolveShot(h, from, ball.lie, aim, { power: 1 + g1 * sg.d, ang: g2 * sg.a }, cat, wind)); sum += v; sq += v * v; }
    const mean = sum / TRIALS.length, sd = Math.sqrt(Math.max(0, sq / TRIALS.length - mean * mean));
    const score = mean + (.8 - aggr) * sd;
    if (!best || score < best.score) best = { score, target: aim };
  }
  return { cat, target: best.target };
}
function npcExec(pl, cat, lie, rng) {
  const sg = sigma(pl, cat, lie), m = 1 + (pl.tiltNow || 0) * .25 - (pl.heat || 0) * .08 - (pl.edge || 0) * .18;
  let power = 1 + gauss(rng) * sg.d * m; const ang = gauss(rng) * sg.a * m;
  if (cat !== 'putt' && rng() < .012 * (11 - pl.skills[cat]) / 5) power *= .55;
  return { power, ang };
}
function moodAfterHole(pl, diff) {
  if (diff >= 2) { pl.tiltNow = Math.min(1, (pl.tiltNow || 0) + pl.tilt * .5); pl.heat = 0; }
  else if (diff <= -1) { pl.tiltNow = Math.max(0, (pl.tiltNow || 0) - .3); pl.heat = Math.min(1, (pl.heat || 0) + .5); }
  else { pl.tiltNow = (pl.tiltNow || 0) * .6; pl.heat = (pl.heat || 0) * .5; }
}
// Wolf call: returns the index of the chosen partner, or -1 to go alone.
function npcWolfChoice(wolf, wolfIdx, players, balls, h) {
  const q = (b, p) => -dist(b.pos, h.pin) - ({ fairway: 0, tee: 0, green: -20, rough: 12, sand: 30, trees: 40 }[b.lie] || 0) - b.strokes * 40 + SKILLS.reduce((s, k) => s + p.skills[k], 0) - (p.human && (wolf.grudge || 0) >= 2 ? 80 : 0);
  let bi = -1, bq = -1e9;
  players.forEach((p, i) => { if (i !== wolfIdx) { const v = q(balls[i], p); if (v > bq) { bq = v; bi = i; } } });
  const mine = q(balls[wolfIdx], wolf), lean = wolf.wolfLean === 'lone' ? 25 : wolf.wolfLean === 'partner' ? -25 : 0;
  return (mine + (wolf.aggr - .6) * 50 + lean > bq + 12) ? -1 : bi;
}

// ---------- stock insults ----------
// needle: the human hit a bad one. grudge: the human hit a good one. brag / sulk: their own good and bad shots.
// tee: said on the tee. win / lose: parting shot after finishing ahead of, or behind, the human.
const MORE_LINES = {
  chad: {
    needle: ['That’s not a golf shot, champ, that’s a scam.', 'Absolute dogshit. I’d short your swing if I could.', 'My nan had a better follow-through, and she’s been dead since 2011.', 'You’re diversifying into the trees. Bold. Brain-dead, but bold.', 'Tough break, champ. Want me to invoice you for the lesson?', 'A blind squirrel finds a nut. You can’t even find a fairway.', 'That shot just got delisted. Wanker.', 'Bro. Bro. That was criminally shit.'],
    grudge: ['Okay, okay. Somebody’s been on the protein. Annoying.', 'Fluke, champ. Markets correct. So will you.', 'Don’t get cocky. That’s my job.', 'That was fucking decent. Don’t let it go to your head.', 'Lucky bounce. I’d call you a genius but I’m not a liar.', 'I’d be proud of you if I wasn’t so pissed off.'],
    brag: ['Absolute rocket. Somebody call air traffic control.', 'Boom. Generational wealth, off the tee.', 'Hits like a hedge fund. Massive and slightly illegal.', 'Clip that for my investors. Then delete the bit with the bunker.', 'Nuked it. Nobody’s surprised, least of all me.', 'Scale that, champ. You can’t. I can.', 'I’d say sorry. I’m not.'],
    sulk: ['That was a strategic loss. Shut up.', 'This club’s defective. I’m suing the arse off them.', 'Not my fault. Supply chain issue.', 'The wind moved. Everyone saw the wind move, you bellend.', 'Fuck this course. Fuck this club. Not you, champ. Maybe you.', 'That’s a pivot. Do not call it a shank.', 'Whoever raked that bunker should be fired out of a cannon.'],
    tee: ['Stand back, champ. This one’s going to the moon.', 'Loser buys the round. Loser being you.', 'Feeling bullish. And a bit hungover.', 'Driver. Always driver. Fuck irons.', 'Watch and learn. Mostly watch. You’ll never learn.', 'Hundred quid says I out-drive you. I won’t collect. I’ll just remind you.'],
    win: ['Scoreboard, champ. Read it and weep into your spreadsheet.', 'Winners win. I don’t make the rules, I just dominate you.', 'Good effort. I’ll send you my mindset course. Twelve quid, you poor bastard.', 'Thanks for the donation, champ. Pleasure being rich.'],
    lose: ['Doesn’t count. I was on a call.', 'I let you win. Networking.', 'Small sample size, champ. Run it back or fuck off.', 'Rigged. I’m calling my lawyer. And my dad. Who’s also my lawyer.'],
  },
  peggy: {
    needle: ['Never mind, dear. Some people take up bowls.', 'I believe that ball is in a different parish, you useless cow.', 'How adventurous. And how very, very shit.', 'Bold, aiming there. Bold, and thick as mince.', 'Were you aiming, dear? I couldn’t tell. Neither could the ball.', 'I had a swing like that once. Then I had it put down.', 'You do find the most interesting parts of the course. Mostly the arse of it.'],
    grudge: ['Well done, dear. Even a stopped clock, and so on.', 'Goodness. Do that again and I shall have to start trying. Bugger.', 'How nice. Was that on purpose, or did you simply trip?', 'Splendid. Do try to look less surprised. It’s unbecoming.', 'One good shot does not a golfer make. Still. Bravo.', 'Lovely. Who taught you that, and why did they stop?'],
    brag: ['Fairways and greens, dear. It isn’t complicated. Unlike you.', 'Dead straight. I do find it restful. Watching you suffer is a bonus.', 'I shan’t apologise for competence. Or for you.', 'That’s how it was done in my day. And today, evidently.', 'One does one’s best. One’s best is better than your best, but still.', 'Do keep up, dear. Or fuck off to the clubhouse.'],
    sulk: ['I blame the new groundskeeper. The little shit.', 'That hasn’t happened since 1987. I won’t discuss 1987.', 'Most irregular. Write that down as a practice shot.', 'The ball is clearly faulty. I shall write to the manufacturer, and then to their mothers.', 'Oh, bugger.', 'The wind’s fault entirely. The bastard.'],
    tee: ['Shall we? Some of us have bridge at four.', 'Do hit away, dear. I’ll catch you up on the green.', 'Lovely hole, this. I birdied it before you were born.', 'Mind the water, dear. It minds you, mostly because it’s hungry.', 'No rush. Well. A little rush. I’m not getting any younger, and neither is your swing.'],
    win: ['Thank you for the game, dear. Most restful. Do close the door on your way out.', 'Never mind. You hit it ever so far, in several directions, none of them right.', 'Same time next week? I do enjoy an easy afternoon.'],
    lose: ['Well played, dear. I shall be having words with my putter. Mostly shouting.', 'Enjoy it. I have a long memory and a Thursday tee time.', 'How lovely for you. Do enjoy it. I’m told bitterness is bad for the digestion, so I shall have a gin.'],
  },
  gary: {
    needle: ['I didn’t see that. Neither did you. Agreed?', 'Drop one by my ball and I won’t tell. Hand on heart. Other hand in your pocket.', 'Unlucky. Call it a practice one? I always do. Every one.', 'Winter rules, mate. Winter. In July.', 'I’ll put you down for a five. Ish. Possibly a nine.', 'Rough luck. I’ve got a foot wedge you can borrow. Or a fist.', 'That’s a lost ball. Unless it isn’t. Twenty quid says it isn’t.'],
    grudge: ['Nice. Suspiciously nice. Checking your ball for magnets.', 'Good shot. I wasn’t looking. Good shot, though. Bastard.', 'Alright, no need to show off, you smug twat.', 'You’ve been having lessons. That’s basically cheating.', 'Lovely strike. Shame about the scorecard I’m keeping.'],
    brag: ['That’s a gimme from there, obviously. And a four.', 'Textbook. Don’t check which textbook.', 'Count it. Quickly, before anyone looks.', 'All skill. No witnesses, but all skill.', 'Inside the leather. Inside any leather, frankly.'],
    sulk: ['Didn’t count. Someone coughed. Probably you, you dirty bastard.', 'I’m taking a mulligan. Club rules. My club.', 'That was my provisional, actually.', 'Ground under repair, that. Obviously.', 'I wasn’t ready. That was a rehearsal. Fuck off.', 'Putting that down as a three. Don’t look at me like that.'],
    tee: ['Usual stakes? I’ll keep score. In pencil. Obviously.', 'First tee mulligans are in the rules. Somewhere. Probably.', 'Gimmes inside six feet today, yeah? Six yards, if I’m feeling generous.', 'I’ll go off the forward tees. Bad knee. Slightly bad conscience.', 'Nobody’s counting practice swings, are they? Nobody ever does.'],
    win: ['By my card, I win. By any other card, don’t look at any other card.', 'A fair result, fairly recorded, by me. Pay up, you muppet.', 'Unlucky. You owe me a tenner. We said a tenner.'],
    lose: ['I make it a tie, actually. Let me recount. Forever.', 'There’ll be a stewards’ enquiry. And a bribe.', 'You win on the day. I win on appeal.', 'Rigged. Someone nobbled my pencil.'],
  },
  margot: {
    needle: ['Amateur. And not even the good kind.', 'I see the problem. It’s all of it. Starting with your grip and ending with your character.', 'That is not a shot. That is a cry for help from someone with no friends.', 'Tempo. You have none. Brain, either.', 'Fascinating. Like watching a car crash, only slower and with less dignity.', 'I’ve seen that shot before. On a blooper reel. It was funnier then.', 'You’ll find it. Eventually. In the bin where it belongs.'],
    grudge: ['Fine. Once. Don’t get used to it.', 'Statistically, that had to happen eventually. Even a monkey writes a sentence.', 'Not terrible. That’s the nicest thing I’ve said all year.', 'I’ll allow it. Don’t make me regret it.', 'Do it under pressure and I’ll be impressed. You won’t.'],
    brag: ['Flag. Hunted. Next.', 'Routine. I could do that drunk, and often have.', 'I could do that with a rental set and a hangover.', 'That’s the standard. Meet it or piss off.', 'Pin high. Obviously. Take notes, you sack of potatoes.'],
    sulk: ['Recalibrating. Don’t speak.', 'That was the wind. I don’t miss. Shut up.', 'Delete that. Delete it from your brain or I’ll do it for you.', 'A rare data point. Ignore it. Nobody say a word.', 'We do not speak of that one. We will never speak of that one.', 'Fuck. That wasn’t me. That was the grass.'],
    tee: ['Try to keep up. Or stay behind. Frankly I’d prefer it.', 'I’ve played this hole in my sleep. I shot a three. Asleep.', 'Hit it. Find it. Hit it again. Simple. Not for you, obviously.', 'Quiet on the tee. That means you.', 'This won’t take long. I’m not waiting while you look for your ball.'],
    win: ['As expected. Thank you for the practice round.', 'You lost to the better player. No shame in it. Some. Quite a lot, actually.', 'Don’t cry. It’s unattractive. And boring.'],
    lose: ['Enjoy it. It won’t happen twice. I’ll personally see to that.', 'I’ll be on the range until dark. You should be afraid.', 'Noted. Filed. Remembered. Next time I end you.'],
  },
  tom: {
    needle: ['Aye, that’ll need a search party. And a priest.', 'The pond thanks you for your donation. The pond’s a bastard.', 'It only gets worse from here. I’ve seen it. I’ve mowed it.', 'I’ll be fixing that divot till Thursday. Cheers for that.', 'The course always wins. You, never.', 'I’ve seen worse. Not today. But I have.'],
    grudge: ['Aye. Fine shot. Shame about what comes next.', 'The grass was kind to you there. It won’t be again, the sly bastard.', 'Don’t smile. It tempts fate and it tempts me to hit you.', 'I’ll admit it. Quietly. Into the shed.', 'Enjoy it. Joy’s fleeting. So’s everything.'],
    brag: ['Out of trouble again. Story of my life, said no one ever.', 'Forty years I’ve known that slope. She’s never once been nice to me.', 'Not bad for a man with no hope and a dodgy hip.', 'The course owed me that one. Cheeky cow.', 'I raked it, I escaped it. Self-sufficiency, you lazy sods.'],
    sulk: ['Typical. Absolutely typical.', 'I mowed that myself. Betrayed by my own bloody work.', 'The moles are laughing at me. I can hear them.', 'This is what I get for hoping. Fuck hope.', 'I should have stayed in the shed. I always should have stayed in the shed.'],
    tee: ['It’ll rain by the turn. It always does. It’s pissing down on my soul already.', 'Mind my fairways. I’ll know. I always know.', 'Somebody’s going in that bunker. I just raked it, so that’s a shame for you.', 'Another hole. Another disappointment.', 'After you. I’m in no hurry to suffer.'],
    win: ['I won. It brings me no joy. Nothing does.', 'The course and I had an understanding today. You weren’t invited.', 'Well. That’s that. Back to the shed. Don’t follow me.'],
    lose: ['Beaten on my own course. Fitting. I’ll be in the shed. Crying.', 'I expected nothing and I’m still let down.', 'Well played. Replace your divots on the way out, you vandal.'],
  },
  bunny: {
    needle: ['Chat is going wild. Not in a good way. Chat’s calling you a bellend.', 'That’s a carousel post: swipe for disaster.', 'It’s giving shit. Absolute shit.', 'We love a learning moment, guys. We also love a dumpster fire.', 'Hashtag pray for them. Hashtag no, actually, don’t.', 'Babes, even my ring light is more stable than that swing.', 'I’m not even filming and I’m cringing.'],
    grudge: ['Ugh, that was actually content. Hate that.', 'Okay, main character energy. Briefly. Don’t.', 'Not you stealing my thumbnail. Bitch. Respectfully.', 'Fine, I’ll tag you. Fuck.', 'Obsessed. Slightly annoyed. Mostly obsessed.'],
    brag: ['And that’s the thumbnail, guys. Smash that button.', 'Sponsors, you know where to find me. Cash or crypto.', 'Putter’s hot. Somebody check the smoke alarm.', 'That’s going viral. I can feel it in my follower count.', 'Slay. Literally slay. Like, murdered it.', 'Link in bio for how I did that. Link in bio for how you didn’t.'],
    sulk: ['We’re cutting that from the vlog. We’re cutting you out too.', 'The lighting threw me off. I’m suing the lighting.', 'That one’s for the bloopers. Members only. Fifty quid a month.', 'No. Delete. We reshoot. Fuck my life.', 'The algorithm made me do it.', 'My followers did not see that. Say they did not see that.'],
    tee: ['Hi guys, welcome back to the channel. Today: this absolute loser.', 'Wait, let me get my good side. Both are good.', 'Everyone say hi to my opponent. They’re about to be humiliated.', 'Quick one for the story, then I’ll hit. Don’t you dare move.', 'Outfit’s a ten. Swing’s a maybe. Brain’s a no.'],
    win: ['And that’s a wrap, guys. Winner winner, you loser.', 'Thanks for being in my video. You were great as the loser.', 'GG. Posting this immediately. Your face is the thumbnail.'],
    lose: ['We’re not uploading this one. Ever. Delete your copy too.', 'It’s fine. Losing is very relatable. Fuck you.', 'Okay but my outfit won.', 'Cancelled. Both of us. Immediately.'],
  },
  rev: {
    needle: ['Lost, like a sheep. A very wayward, very stupid sheep.', 'The Lord giveth, and the pond taketh away. Tough shit.', 'I shall pray for your swing. It needs more than prayer. It needs an exorcism.', 'I’ve heard confessions less painful than that. And I’ve heard some filthy ones.', 'Wide is the path that leads to the rough. And you took it. Arse.', 'Forgiveness is divine. That shot was not. That shot was Satan’s fart.'],
    grudge: ['Hallelujah. Don’t make a habit of it, you smug sinner.', 'A miracle. I know one when I see one, and that was a fluke.', 'The meek may inherit the earth, but you got the green. Cheeky bastard.', 'Verily, that was struck. Verily, I’m a little jealous.', 'I see you’ve been saying your prayers. Or sacrificing goats.'],
    brag: ['My cup runneth over. So does this one, with my ball.', 'Ask, and it shall be given. Receive, and shut your face.', 'A righteous strike. Thy kingdom come, thy ball goes.', 'I walk through the valley of the bunkers and fear no evil. Evil fears me.', 'Somebody up there likes me. Possibly because I tell him every Sunday.'],
    sulk: ['Oh, sugar and sandals. Fuck. Sorry. FORGIVE ME.', 'Forgive me, Father, for I have shanked. Repeatedly.', 'Well, that was a test of faith. I failed. Bollocks.', 'Heavens to Betsy. Heavens to fucking Betsy.', 'Flipping Nora. Sod it. Sod it all.', 'That one’s going in Sunday’s sermon. Under “Sin.”'],
    tee: ['Let us play. Let us not dawdle. I have a funeral at four.', 'May your ball fly straight. Mine will. Yours won’t.', 'Peace be with you. And a slice also.', 'Thou shalt not covet thy neighbour’s drive. Thou shalt bloody well try, though.', 'A brisk pace, please. Evensong is at six and I’m not missing it for you.'],
    win: ['The Lord works in mysterious ways. I work in fairways.', 'Go in peace. And perhaps take a lesson. Or ten.', 'Blessed is the winner. Which is me. Humbly. Piss off.'],
    lose: ['Pride goeth before a fall. Do watch your step. And your back.', 'I forgive you. Eventually. Possibly at the Last Judgement.', 'A humbling. I shall reflect on it, at length, from the pulpit. Using your name.', 'Smite thee. Metaphorically. For now.'],
  },
  kev: {
    needle: ['Skipped like a scratched CD. Mate, that was horrific.', 'That’s a remix nobody asked for. Take it off, you muppet.', 'Lost that one in the mix. In the arse end of nowhere.', 'Bit pitchy. Bit shit.', 'Wrong genre, mate. That was jazz. Fucking jazz.', 'Rough’s a vibe. You’ll love it in there. Bring a snack.'],
    grudge: ['Tune! Absolute tune. You’re annoying me now.', 'That slaps. Fuck. Annoyingly.', 'Rewind! Selecta! No wait, don’t, I’m jealous.', 'Fair play. Drinks are still on you, you jammy sod.', 'Alright, who let you get good?'],
    brag: ['Crowd goes wild. I am the crowd. I am also drunk.', 'Out of the sand like it’s the main stage. Boom.', 'That’s the drop. That’s the actual drop.', 'Hands in the air for that one. Not you. You stay down.', 'Beach to green, baby. Greatest hits. Absolute bangers.'],
    sulk: ['Feedback on the mic. My bad. Sorry, everyone.', 'Buffering. Piss off, I’m buffering.', 'That was the support act. Main act’s coming. Probably.', 'Skip. Next song. Fuck that song.', 'Needs more bass. Needs more beer. Needs a new arse.'],
    tee: ['Speaker on. Vibes on. Let’s fucking go.', 'Anyone want a cold one before we tee off? Or three?', 'This hole’s a banger. Stand back, wankers.', 'No plan. Never had one. FORE!', 'I’ll hit when the beat drops. Beat’s a bit late, mate.'],
    win: ['Winner stays on the decks. Good game, mate. Get the next round in.', 'Vibes beat talent. Science. You’ve got neither.', 'I wasn’t even keeping score. Did I win? Mint.'],
    lose: ['You won the golf. I won the afternoon. Fuck all else matters.', 'Good set, mate. Encore next week? Lose again?', 'Lost? Didn’t notice. Great tunes though.', 'Rigged. Somebody put a cheap bass on my score.'],
  },
};
for (const n of NPCS) for (const [k, v] of Object.entries(MORE_LINES[n.id])) n.lines[k] = (n.lines[k] || []).concat(v);

// ---------- trash talk lines ----------
// roast: what you say to them. rattled: they take it badly. fired: they take it as motivation. fury: the last thing they shout before the chase.
const TALK_LINES = {
  chad: {
    roast: ['Nice shirt. Does it come in a size that doesn’t scream “divorced”?', 'Your swing’s as overvalued as your portfolio, champ. And as hollow.', 'Is that a driver or a coping mechanism?', 'All that distance and you still can’t find the fairway. Very on-brand, you absolute knob.', 'Even your putter wants a refund, Chad.', 'Your crypto’s dead, your hairline’s dead, and so was that shot.', 'You’re a shirt with a pulse.', 'Four hundred followers, Chad. Half bots. The other half your mum.'],
    rattled: ['Excuse me? Do you know who my followers are?', 'That’s… actually a bit rude, champ.', 'I’m not tilted. You’re tilted. Wanker.', 'Bro. Bro. Not the portfolio.', 'I’ll have you know I’m extremely well-adjusted. Fuck you.'],
    fired: ['Keep talking. I’m trading on your tears.', 'Free motivation. Appreciate it, champ.', 'Fuel. Pure fuel. You’re a Duracell, you absolute helmet.', 'That’s the stuff. Hate me harder.', 'Say it again. I’m making a podcast.'],
    fury: ['RIGHT. Come here, champ!', 'You want volatility? I’ll show you volatility, you cock!', 'I’M GOING TO BREAK YOU LIKE THE MARKET!', 'DELISTED! YOU’RE DELISTED, YOU PRICK!'] },
  peggy: {
    roast: ['Lovely cardigan, Peggy. Did it come with a personality? No. No, it didn’t.', 'A hundred and fifty yards? My nan drives further. In a Fiat. Dead.', 'Nine club championships and not one personality.', 'Do you practise that smile or does it just curdle by itself?', 'Bridge at four, Peggy? Don’t be late for your nap. Or your funeral.', 'You swing like a gate in a breeze. A very old, very rusty gate.', 'Dame Peggy? Dame Fanny Adams, more like.', 'Nobody’s scared of a hat, Peggy.'],
    rattled: ['How very ill-bred.', 'I beg your pardon, you foul little creature.', 'I shall be mentioning this to the committee. And your mother.', 'Well. Aren’t we vulgar.', 'I’ve crushed better than you under my sensible shoes.'],
    fired: ['Oh, how sweet. Do carry on, dear.', 'Thank you, dear. I do so enjoy a challenge. And a corpse.', 'Nine championships. Not one lost temper. Do keep up.', 'Is that all? I was expecting something wounding.', 'You’re adorable. Like a puppy that’s shat on the rug.'],
    fury: ['Come back here, you insolent little shit!', 'I have been patient. I AM NO LONGER PATIENT!', 'I’LL HAVE YOUR GUTS FOR GARTERS!', 'Fetch me my good seven-iron!'] },
  gary: {
    roast: ['Gary, even your pencil’s embarrassed. And it’s seen what you do with it.', 'Count your own score, Gary. Slowly. We’ll wait, you thieving sod.', 'Is that your ball or are you just hoping?', 'You’ve never holed a four-footer you actually hit.', 'Gimme this, Gary. Gimme that. Gimme a fucking break.', 'You cheat at golf. You probably cheat at solitaire.', 'Gary, your handicap has a handicap.', 'The only thing you’ve ever holed is a bar tab.'],
    rattled: ['That’s… not in the rules.', 'Oi! I keep a very honest card!', 'Right, that’s going on the scorecard. In pen. In BLOOD.', 'Slander. That’s slander. I’ll see you in court.', 'I’m telling the committee. I am the committee.'],
    fired: ['Ha! Wasting your breath, mate. I wasn’t listening anyway.', 'Say it again, I need a distraction.', 'Nothing gets to me. I’m adding a stroke to yours.', 'You’re so sweet when you’re desperate.', 'Water off a duck’s arse, mate.'],
    fury: ['Give me that club! GIMME IT!', 'I’ll give YOU a gimme! Right in the knackers!', 'I’M GOING TO SHOVE THAT PENCIL SOMEWHERE SUNNY!', 'COME HERE, YOU WEASEL!'] },
  margot: {
    roast: ['Ex-tour pro, Margot? Ex-everything, by the look of it.', 'Lost your card, kept the attitude. Brave. Sad. Mostly sad.', 'Signing a warrant? More like signing autographs for nobody.', 'Smile, Margot. It’s free. Unlike your therapy.', 'Tempo, Margot. You’ve none. Soul, neither.', 'You hit irons like you’re doing time. Given your putting, you should be.', 'Cold as a witch’s tit and half as useful.', 'You’re a tour pro the way I’m a ballet dancer: only in my head, and badly.'],
    rattled: ['Careful.', 'That was unwise.', 'Say that again. I dare you.', 'You’re going to regret that. Slowly.', 'Hm. Brave. Brave and doomed.'],
    fired: ['Thank you. I needed a target.', 'Noted. And used.', 'Keep going. I’m warming up.', 'Is that supposed to hurt? Adorable.', 'I’ve had worse from a rules official.'],
    fury: ['You’ve made a serious error.', 'Run.', 'I WILL FINISH YOU.', 'You absolute child.'] },
  tom: {
    roast: ['Forty years and the greens still look like that, Tom? Shite.', 'You mow it, you moan about it. Efficient.', 'Cheer up, Tom. Nobody died. Yet. Soon, probably, you miserable git.', 'Best bunker player alive? You’ve had the practice. You’re always in the shit.', 'Is it the golf or the shed you’re hiding from?', 'You look like someone who got buried and forgot to lie down.', 'The moles hate you. Even the dead ones.', 'You’re so miserable the rain’s embarrassed.'],
    rattled: ['Aye. Kick a man when he’s down.', 'I’ve buried better than you.', 'I did not need this today. Or ever. Or on any day.', 'That’s it. I’m telling the moles.', 'Charming. Absolutely charming. Bastard.'],
    fired: ['Forty years of abuse. That’s nothing.', 'I’ve had worse from the geese.', 'Go on. It rolls off me. Like rain.', 'You’ll be dead before I’m offended.', 'Heh. A new low. I’ve a shed full of them.'],
    fury: ['That’s it. Behind the greenkeeper’s shed. Now!', 'I’LL RAKE YOU!', 'FORTY YEARS OF SPITE, YOU LITTLE SHIT!', 'I’M GOING TO BURY YOU IN A BUNKER!'] },
  bunny: {
    roast: ['Nobody’s watching, Bunny. Put the phone away.', 'Two million followers and none of them can fix your swing.', 'That’s a lot of filters for a very ordinary arse of a drive.', 'Film it twice if you like. It’s still a bogey.', 'Your ring light has a better short game. And a better personality.', 'Half your followers are bots. The other half are blokes who want your feet.', 'You’re not a golf influencer. You’re a golf irritant.', 'The only hot thing about your putter is the take, babes.'],
    rattled: ['Hello? Not the face!', 'That is SO not it, babes.', 'I’m literally going to cry. On camera.', 'Block! Report! Delete!', 'That’s defamation. My lawyer’s my mum.'],
    fired: ['This is great content, thank you!', 'Keep going, the algorithm loves a villain.', 'Ooh, drama. Engagement is up!', 'Say it louder, I’m monetising this.', 'Bitch, I’m going viral off you.'],
    fury: ['I’m blocking you! With a seven iron!', 'Delete that, or I swear!', 'I’LL RUIN YOUR FACE FOR THE ’GRAM!', 'GET IN THE FRAME, YOU PRICK!'] },
  rev: {
    roast: ['Pray all you like, Vicar. The ball isn’t listening.', 'Doesn’t the Good Book say something about slow play?', 'Forgive me, Father, for I have seen your swing.', 'Even the choir’s embarrassed. And they’re all dead.', 'Turn the other cheek, Rev. Both of them are sliced.', 'You preach on Sunday and shank on Monday, you hypocrite.', 'You’re one bad round from losing your faith, Rev. And your pension.', 'Your God hates you, Rev. Also your swing.'],
    rattled: ['Oh, sugar and sandals.', 'I forgive you. Eventually. Not yet.', 'Give me strength. Preferably the physical kind. For hitting you.', 'Lord, grant me patience. And a large stick.', 'You’ll burn for that. In a nice way. Slowly.'],
    fired: ['Blessed are the persecuted. I’m having a lovely time.', 'A cross to bear. And a drive to hit.', 'I shall offer it up. And then hit it.', 'Thank you. Mockery is good for the soul. And the short game.', 'Persecution. Delicious.'],
    fury: ['Repent, you wretch!', 'Forgive me, Lord, for what I am about to do!', 'THE WRATH OF GOD AND A THREE-WOOD!', 'I’LL SEND YOU TO MEET HIM!'] },
  kev: {
    roast: ['Turn the music down, Kev. Better yet, turn it off. Better yet, turn yourself off.', 'Vibes first, score second? Looks like score never showed up.', 'Is the cooler the only thing in your bag that’s working?', 'Your plan is to have no plan, Kev. It’s working. It’s working fucking badly.', 'Nice speaker. Shame it plays better than you putt.', 'You’re not DJ Sandtrap, you’re Kev with a Bluetooth problem.', 'Your playlist is shit and so is your short game.', 'The beat’s dropped, Kev, and so has your handicap. Down the toilet.'],
    rattled: ['Bad vibes, mate. Bad vibes.', 'Alright, alright, the speaker’s off.', 'You’ve killed the mood, mate. Absolute cock.', 'Oi. That’s my brand you’re kicking.', 'Harsh, mate. Harsh. Where’s my cooler?'],
    fired: ['Ha! Hype man. Cheers!', 'More bass, mate. More bass!', 'That was a drop. I felt that.', 'Keep it coming. I’m basically a speaker now.', 'Feedback! Love it! Wanker!'],
    fury: ['Oi! That’s my cooler you’re standing near!', 'Right, mate. Encore. Come HERE!', 'I’M GOING TO FEED YOU YOUR OWN SPEAKER!', 'DROP THE BEAT ON YOUR FACE!'] },
};
for (const n of NPCS) for (const [k, v] of Object.entries(TALK_LINES[n.id])) n.lines[k] = v;

// Deal a line the rival hasn't used yet; reshuffle that pile once it is empty.
function cannedLine(npc, kind, rng = Math.random) {
  const used = npc._used = npc._used || {}, pool = npc.lines[kind];
  let left = pool.filter(l => !(used[kind] || []).includes(l));
  if (!left.length) { used[kind] = []; left = pool; }
  const l = pick(left, rng); (used[kind] = used[kind] || []).push(l);
  return l;
}
// The rival's plan for the next hole. lead = how far ahead they are (holes or points), left = holes still to play.
function planHole(pl, lead, left, points) {
  const big = points ? left * 1.5 : left * .6;
  if (lead < 0 && -lead >= big) { pl.plan = 'attack'; pl.wolfLean = 'lone'; }
  else if (lead > 0 && lead >= big) { pl.plan = 'safe'; pl.wolfLean = 'partner'; }
  else if ((pl.tiltNow || 0) > .5) { pl.plan = 'attack'; pl.wolfLean = 'lone'; }
  else { pl.plan = 'steady'; pl.wolfLean = null; }
  return pl.plan;
}

// ---------- trash talk ----------
// Every dig adds to a rival's grudge and tilts them, or, if they're cool and savvy, sometimes steels them instead.
// Too many and they come after you with a club. A grudge fades a little every hole, and rivals who tilt easily snap sooner.
const TEMPER = ['Calm', 'Riled', 'Fuming', 'Seeing red'];
function temperOf(pl) { const r = (pl.grudge || 0) / (pl.talkLimit || 3); return r < .25 ? 0 : r < .6 ? 1 : r < .85 ? 2 : 3; }
function trashTalk(pl, rng = Math.random) {
  pl.grudge = (pl.grudge || 0) + 1;
  const fired = rng() < clamp((1 - pl.tilt) * pl.savvy * .5, 0, .45);
  if (fired) { pl.edge = 1; pl.tiltNow = Math.max(0, (pl.tiltNow || 0) - .25); }
  else pl.tiltNow = Math.min(1, (pl.tiltNow || 0) + .25 + .45 * pl.tilt);
  return { fired, chase: pl.grudge >= (pl.talkLimit || 3) };
}
// How the chase ends: usually you're caught (and Rattled for this hole and the next); one time in five they trip over instead.
function chaseOutcome(rng = Math.random) { const trip = rng() < .2; return { caught: !trip, scene: trip ? 'trip' : rng() < .5 ? 'across' : 'circle' }; }
function applyChase(pl, me, out) {
  if (out.caught) { me.shaken = 2; pl.grudge = 0; pl.tiltNow = Math.max(0, (pl.tiltNow || 0) - .5); }   // got it out of their system
  else { pl.grudge = Math.max(0, (pl.talkLimit || 3) - 1); pl.tiltNow = 1; }                            // humiliated, and still after you
}

// A rattled golfer's swing is shakier and the meter runs faster.
const RATTLE = 1.4, RATTLE_SPEED = 1.2;
// Spooked (by the goose) widens it a little more, for one shot.
function rattleSg(me, sg) { const f = (me.shaken > 0 ? RATTLE : 1) * (me.spooked ? 1.25 : 1); return f === 1 ? sg : { a: sg.a * f, d: sg.d * f }; }

// Claude is used only by the Course Forger (screenshot survey and described holes), never by the rivals.
const AI = {
  sample: null, denied: false,
  async init() { try { if (typeof window !== 'undefined' && window.claude && window.claude.use) this.sample = await window.claude.use('sample'); } catch (e) { this.sample = null; } },
};
