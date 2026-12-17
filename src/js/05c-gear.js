// ---------- 05c-gear: the Pro shop. Pure rules (prices, buying, switching things on), no DOM. ----------
// The numbers that make the gear do anything live in 04-engine.js (POWDER_YD, IRONS_TIGHT, LASER_TIGHT, GLITTER_*).
const GEAR = {
  driver: { id: 'driver', name: 'Gunpowder Driver', price: 35, short: 'Goes 300 yards', blurb: 'The face is coated in black powder. Every tee shot goes off like a cannon and flies 300 yards, whatever your Driving level. Smells like a bonfire.', warn: 'Strictly speaking, a firework. Strictly speaking, a crime.' },
  irons: { id: 'irons', name: 'Sniper Irons', price: 30, short: 'Seriously accurate', blurb: 'Forged by a man who really hated slicing. Approach shots and chips fly about twice as straight and land where you meant them to.', warn: 'Do not ask where the scope came from.' },
  putter: { id: 'putter', name: 'Laser Putter', price: 30, short: 'Laser targeting', blurb: 'A red laser sets your aim on the best line and draws the whole putt, with a tighter stroke on top. You still have to get the power right.', warn: 'Not for use near cats, eyes or your own balls.' },
};
const GLITTER = { id: 'glitter', name: 'Spin-Glitter Balls', price: 8, sleeve: 6, short: 'Huge distance, random OB', blurb: 'Covered in spin glitter. Full shots go a fifth further. About one in five also swerves wildly out of bounds, and nobody knows why. One ball is used up each hole.', warn: 'Sparkles. Leaves a trail. Leaves the course. Leaves you skint.' };
const GEAR_IDS = ['driver', 'irons', 'putter'];
const freshGear = () => ({ own: {}, off: {}, glitter: 0, glitterOn: true });
// Make sure a save has a gear record (older saves don't).
function gearOf(sv) { const g = sv.gear = sv.gear || freshGear(); g.own = g.own || {}; g.off = g.off || {}; g.glitter = g.glitter || 0; if (g.glitterOn == null) g.glitterOn = true; return g; }
// Which clubs are in the bag and switched on. This becomes player.gear.
function activeGear(sv) { const g = gearOf(sv); return Object.fromEntries(GEAR_IDS.map(id => [id, !!(g.own[id] && !g.off[id])])); }
function buyGear(sv, id) {
  const g = gearOf(sv), it = GEAR[id]; if (!it) return { ok: false, msg: 'No such club.' };
  if (g.own[id]) return { ok: false, msg: `You already own the ${it.name}.` };
  if (sv.cash < it.price) return { ok: false, msg: `You need ${money(it.price - sv.cash)} more for the ${it.name}.` };
  sv.cash = round2(sv.cash - it.price); g.own[id] = true; g.off[id] = false;
  return { ok: true, msg: `Bought the ${it.name} for ${money(it.price)}.` };
}
function buyGlitter(sv) {
  const g = gearOf(sv); if (sv.cash < GLITTER.price) return { ok: false, msg: `A sleeve of glitter balls is ${money(GLITTER.price)}. You have ${money(sv.cash)}.` };
  sv.cash = round2(sv.cash - GLITTER.price); g.glitter += GLITTER.sleeve; g.glitterOn = true;
  return { ok: true, msg: `Bought a sleeve of ${GLITTER.sleeve} glitter balls for ${money(GLITTER.price)}. You have ${g.glitter}.` };
}
function toggleGear(sv, id) { const g = gearOf(sv); if (id === 'glitter') { g.glitterOn = !g.glitterOn; return g.glitterOn; } if (!g.own[id]) return false; g.off[id] = !g.off[id]; return !g.off[id]; }
// Called at the start of each hole. Uses up a glitter ball if they're switched on. Returns whether this hole is played with one.
function glitterTick(sv) { const g = gearOf(sv); if (g.glitterOn && g.glitter > 0) { g.glitter--; return true; } return false; }
