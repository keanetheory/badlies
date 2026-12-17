// ---------- 02c-back-nines: every built-in course plays eighteen. Nine-hole courses get an invented back nine. ----------
// Runs after 02b (the imported real courses) so BUILTIN is complete. Real courses keep their traced holes; the extra holes
// are made up, sized to match the course (a short course gets short new holes), and the tag says so.
const SODDEN_BACK = [
  { par: 4, name: 'The Halfway Hut', blurb: 'A sausage roll at the turn. Try not to hit the hut.', seed: 1010, len: 385, dogleg: 18, hw: 20, bunkers: 2, fbunkers: 1 },
  { par: 3, name: 'Mulligan Alley', blurb: 'Short, pretty, and every member claims a mulligan.', seed: 1111, len: 156, bunkers: 2, water: 'left' },
  { par: 5, name: 'The Never-Ending Story', blurb: 'Sixty-eight chapters, and the green is in the last one.', seed: 1212, len: 548, dogleg: -35, dogleg2: 40, fbunkers: 2, bunkers: 2 },
  { par: 4, name: 'Drizzle Drive', blurb: 'It is always raining here. Even in the clubhouse.', seed: 1313, len: 402, dogleg: -40, water: 'front', bunkers: 2, fbunkers: 1 },
  { par: 4, name: 'Committee Meeting', blurb: 'Narrow, bureaucratic, and nothing gets through.', seed: 1414, len: 366, dogleg: 25, hw: 15, bunkers: 3, fbunkers: 1 },
  { par: 3, name: 'The Tombstone', blurb: 'The green looks like a gravestone. So will your card.', seed: 1515, len: 178, greenR: 11, bunkers: 3, water: 'right' },
  { par: 5, name: 'Crossed Wires', blurb: 'A creek, a pylon and a lot of bad decisions.', seed: 1616, len: 520, dogleg: 50, dogleg2: -35, water: 'cross', bunkers: 2, fbunkers: 2 },
  { par: 4, name: 'Wet Paint', blurb: 'The fairway is freshly cut. The rough is freshly angry.', seed: 1717, len: 428, dogleg: -20, hw: 17, bunkers: 2, fbunkers: 2, water: 'left' },
  { par: 4, name: 'Closing Time', blurb: 'The bar is open. The clubhouse door is locked. Make it count.', seed: 1818, len: 440, dogleg: 40, water: 'front', bunkers: 3, fbunkers: 1 },
];
const BACK_NAMES = {
  links: ['Salty Dog', 'Bunker Hill', 'The Cold Shoulder', 'Wind Chime', 'Sheep Shuffle', 'Dune Buggy', 'Lost Ball Lane', 'The Long Goodbye', 'Dram Ender'],
  desert: ['Oasis, Maybe', 'Rattlesnake Rise', 'Heatstroke', 'Dust Devil', 'The Cactus Patch', 'Mesa Verde-ish', 'Vulture Culture', 'Sandstorm Warning', 'Final Mirage'],
  lush: ['The Turn', 'Birdie Bait', 'Hedge Fund', 'Roots of All Evil', 'The Water Feature', 'Cart Path Only', 'The Bogey Man', 'Divot Valley', 'The Long Way Home'],
};
const BACK_PARS = [4, 3, 5, 4, 4, 3, 5, 4, 4];
const COURSE_HOLES = 18;

// The extra holes for a course that has fewer than eighteen.
function backSpecs(b) {
  const have = b.specs.length, need = COURSE_HOLES - have; if (need <= 0) return [];
  if (b.id === 'sodden' && need === SODDEN_BACK.length) return SODDEN_BACK.map(s => ({ ...s }));
  const th = BACK_NAMES[b.theme] ? b.theme : 'lush', rng = mulberry32((hashStr(b.id) ^ 0xb4c7) >>> 0), base = hashStr(b.id) >>> 0;
  const by = { 3: [], 4: [], 5: [] }; for (const s of b.specs) if (s.len && by[s.par]) by[s.par].push(s.len);
  const avg = par => by[par].length ? by[par].reduce((a, v) => a + v, 0) / by[par].length : { 3: 150, 4: 380, 5: 510 }[par];
  const ref = b.specs.find(s => s.hw || s.greenR || s.trees != null) || {}, waters = ['none', 'none', 'left', 'right', 'front', 'cross', 'none'], out = [];
  for (let i = 0; i < need; i++) {
    const par = BACK_PARS[i % BACK_PARS.length], links = th === 'links';
    const s = {
      par, name: BACK_NAMES[th][i % BACK_NAMES[th].length], seed: base + 7000 + i * 131, len: Math.round(avg(par) * lerp(.88, 1.12, rng())),
      dogleg: par === 3 ? lerp(-8, 8, rng()) : lerp(-65, 65, rng()), dogleg2: lerp(-45, 45, rng()),
      water: links ? (rng() < .2 ? 'cross' : 'none') : (rng() < (th === 'desert' ? .3 : .45) ? pick(waters, rng) : 'none'),
      bunkers: links ? 2 + Math.floor(rng() * 3) : 1 + Math.floor(rng() * 3), fbunkers: par > 3 ? Math.floor(rng() * (links ? 4 : 3)) : 0,
    };
    if (ref.hw) s.hw = ref.hw; if (ref.greenR) s.greenR = ref.greenR; s.trees = ref.trees != null ? ref.trees : THEMES[th].trees;
    out.push(s);
  }
  return out;
}
for (const b of BUILTIN) {
  if (!b.specs || b.specs.length >= COURSE_HOLES) continue;
  const real = b.specs.length, extra = backSpecs(b); b.specs = b.specs.concat(extra);
  if (!extra.length) continue;
  if (b.club) b.tag = b.tag.replace(/^\d+ holes/, `${real} real holes`) + ` The other ${extra.length} are invented so it plays eighteen.`;
  else b.tag += ` Eighteen holes, the back nine made up on the spot.`;
}
