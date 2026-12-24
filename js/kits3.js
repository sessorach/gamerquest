// The last five of the Guild Hall's classes: the Paymaster, the Beekeeper, the Bard, the Beastmaster and the Clockmaker.
// js/game.js calls these where a turn, a hit or a new floor needs them, and their abilities are in KIT3, which works like KIT in js/kits2.js. No DOM here.
// What they keep: on the run, coins, spent and hazard (Paymaster), honey, jelly, kicked and stings (Beekeeper), song, lastSong, finale and played (Bard),
// beastDown, heel, alpha and tamed (Beastmaster), clock, overwind, midnight, hist and ownTurns (Clockmaker); on a monster, swarmed and slowed;
// on the save, beast: the kind of monster you last tamed.
import { D } from './data.js';
import { G, DIRS, log, emit, shot, ring, lunge, cheb, walkable, monAt, allyAt, allyHurt, heal, daze, root, wake, hurt, kill, updateFov, the, The, newAlly, avgWeapon } from './game.js';
import { force } from './kits2.js';
import { rnd } from './rng.js';

const tal = () => G.stats.tal, st = () => G.stats;
const inView = m => G.run.vis[m.y * G.run.map.w + m.x];
const seen = () => G.run.monsters.filter(m => inView(m) && m.hp > 0);
const near = d => seen().filter(m => cheb(m, G.run.p) <= d);
const big = m => m.def.boss || m.def.elite;
const share = n => Math.max(1, Math.round(st().maxHp * n));
const taken = (x, y) => !walkable(x, y) || !!monAt(x, y) || !!allyAt(x, y) || (x === G.run.p.x && y === G.run.p.y);
const beside = (t, r = 1) => { const l = []; for (let d = 1; d <= r; d++) for (let y = t.y - d; y <= t.y + d; y++) for (let x = t.x - d; x <= t.x + d; x++) if (cheb({ x, y }, t) === d && !taken(x, y)) l.push({ x, y }); return l; };
const soften = (m, mult, who) => { if (!m.weak || m.weak.mult >= mult) m.weak = { mult, turns: Math.max(1, m.weak?.mult === mult ? m.weak.turns : 1), who }; };
const tooBig = m => big(m) || m.act || m.role || (G.run.arena && !G.run.arena.lesson);
// Would this one come home with you? Not a boss or an elite, and nobody in a boss act.
export const tameable = m => !big(m) && !m.act && !m.role && !m.lead && !(G.run.arena && !G.run.arena.short && !G.run.arena.lesson);
// It'll listen once it's under half Health, or if one hit of yours would be the end of it anyway.
export const listening = m => tameable(m) && (m.hp < m.def.hp / 2 || m.hp <= Math.max(avgWeapon(st()), st().spellAll));
// By hand with Tame ready, your beast gives you two turns at anything that'd listen, so there's something left to bring home. It doesn't
// bother on Auto, or for more of what it already is.
export function holdsOff(al, m) {
  const r = G.run, a = al.from === 'beast' && r.autoTurn !== r.turn - 1 && !(r.cds.tame > 0) && G.save.bar?.includes('tame') && st().abilities.find(a => a.id === 'tame' && !a.locked);
  if (!a || m.id === G.save.beast || !listening(m)) return false;
  if (m.heard == null && (cheb(m, r.p) <= a.range || cheb(m, al) <= 1)) { m.heard = r.turn; if (!r.toldTame) { r.toldTame = true; log(`Your ${al.name} hangs back, in case you'd like to tame ${the(m)}.`); } }
  return m.heard == null || r.turn - m.heard < 2;
}

// ---- the Paymaster ----

export const price = a => !a.coins ? 0 : Math.ceil(a.coins * (G.stats?.tal?.halfPay ? 0.5 : 1));
export function earn(n) { const r = G.run; if (st().purse && n > 0) r.coins = Math.min(st().purse, (r.coins || 0) + n); }
export function pay(n) { const r = G.run; r.coins = Math.max(0, (r.coins || 0) - n); r.spent = (r.spent || 0) + n; }
// A hit of yours landed, and maybe finished it.
export const hitPays = crit => { if (st().purse) earn(st().coinHit + (crit ? tal().critCoin || 0 : 0)); };
export function killed() { if (st().purse) earn(st().coinKill); }
// Auto keeps enough back for the cheapest of the others that's ready, or it'd throw the lot away.
// And with The Whole Company ready, that's what it's saving for: three for thirty beats one for twelve.
const forCompany = a => { const c = a.coins && a.id !== 'company' && st().abilities.find(b => b.id === 'company' && !b.locked && (G.save.bar || []).includes(b.id)); return !!c && !(G.run.cds.company > 0) && (G.run.coins || 0) < price(a) + price(c); };
export const saving = a => { if (forCompany(a)) return true; const l = a.id === 'smallchange' ? st().abilities.filter(b => b.coins && b.id !== a.id && !b.locked && (G.save.bar || []).includes(b.id) && !(G.run.cds[b.id] > 0)).map(price) : []; return l.length > 0 && (G.run.coins || 0) < price(a) + Math.min(...l); };
// Small Change with Loose Change: whoever's next to them as well.
export const splashed = (a, t) => a.id === 'smallchange' && tal().scatter ? G.run.monsters.filter(m => m !== t && cheb(m, t) <= 1) : [];

// ---- the Beekeeper ----

const smoke = () => (G.run.zones || []).find(z => z.kind === 'smoke' && cheb(z, G.run.p) <= z.radius);
// Can this shot find you? Not through your own smoke, unless it's in there with you.
export function lostInSmoke(m) { const z = smoke(); if (!z || cheb(z, m) <= z.radius) return false; emit(null, 'missed', '#c8c8c0'); log(`${The(m)} can't see you for the smoke.`, 'good'); return true; }
const beeRange = () => st().beeRange;
function sting(m, k = 1) {
  const r = G.run, n = share(st().bees * k * (r.jelly ? 2 : 1)); r.stings = (r.stings || 0) + 1;
  if (tal().stingSoft) soften(m, 1 - tal().stingSoft, 'Bees');
  hurt(m, n, '#f0c040', 'Bees'); if (!r.over) heal(tal().defendQueen && r.hp < st().maxHp / 2 ? n * 2 : n, false, 'Bees', true);
}
function bees() {
  const r = G.run; if (!st().bees || r.over) return;
  const l = near(beeRange()).filter(m => m.awake).sort((a, b) => cheb(a, r.p) - cheb(b, r.p));
  for (const m of r.kicked ? l : l.slice(0, tal().hivemind ? 2 : 1)) if (r.monsters.includes(m) && !r.over) { r.beat++; r.fx.push({ beam: '#f0c040', from: { ...r.p }, to: { x: m.x, y: m.y }, t0: 0, beat: r.beat }); sting(m); }
}
function swarms() {
  const r = G.run, a = st().abilities.find(a => a.id === 'swarm'); if (!a) return;
  for (const m of [...r.monsters]) if (m.swarmed > 0 && !r.over) {
    const left = --m.swarmed, spot = { x: m.x, y: m.y }; r.stings = (r.stings || 0) + 1;
    hurt(m, Math.max(1, Math.round(force() * a.swarmPct / 100)), '#f0c040', 'swarm'); if (!r.over) heal(share(0.01), false, 'swarm', true);
    if (!r.monsters.includes(m) && left > 0) { const o = r.monsters.filter(o => !(o.swarmed > 0) && inView(o) && cheb(o, spot) <= 4).sort((p, q) => cheb(p, spot) - cheb(q, spot))[0]; if (o) { o.swarmed = left; wake(o); emit(o, 'swarm', '#f0c040'); } }
  }
}

// ---- the Bard ----

export const SONGS = { marching: 'Marching Song', lullaby: 'Lullaby', drinkingsong: 'Drinking Song', worksong: 'Work Song' };
export const playing = id => { const r = G.run; return !!st().songs && (r.song === id || !!r.finale || (!!r.lastSong && r.lastSong[0] === id && (tal().doubleBill || r.lastSong[1] > 0))); };
const FLOURISH = {
  marching: () => { G.run.sureCrit = true; },
  lullaby: () => { for (const m of near(2)) daze(m, 1, 'nodding off'); },
  drinkingsong: () => { const a = st().abilities.find(a => a.id === 'drinkingsong'); heal(share((a?.drinkPct || 8) / 100), true, 'drinkingsong'); },
  worksong: () => { for (const k in G.run.cds) if (!SONGS[k] && k !== 'finale') G.run.cds[k] = Math.max(0, G.run.cds[k] - 2); },
};
function strikeUp(id) {
  const r = G.run; if (r.song !== id && SONGS[id]) { r.lastSong = [r.song, tal().earworm || 0]; r.song = id; }
  r.played = (r.played || 0) + 1; ring(r.p, 1, '#e08ad0'); emit(null, SONGS[id] ? SONGS[id].toLowerCase() : 'grand finale', '#e08ad0');
  for (const k of SONGS[id] ? [id] : Object.keys(SONGS)) FLOURISH[k]();
  if (tal().songHeal) heal(share(tal().songHeal), true, 'Crowd-pleaser');
  return true;
}
// Which one the moment calls for, out of the ones you could start.
function called(ids) {
  const r = G.run, can = id => ids.includes(id), n = near(4).length;
  if (r.hp < st().maxHp * 0.6 && can('drinkingsong')) return 'drinkingsong';
  if (n >= 3 && can('lullaby')) return 'lullaby';
  if (can('worksong') && Object.entries(r.cds).filter(([k, v]) => v > 1 && !SONGS[k]).length >= 2) return 'worksong';
  return can('marching') ? 'marching' : null;
}
const songAuto = a => { const r = G.run; if (!seen().length || r.finale) return null; const mine = st().abilities.filter(b => b.song && !b.locked && (G.save.bar || []).includes(b.id)).map(b => b.id), id = called([...new Set([...mine, a.id])]); return id === a.id && (r.song !== id || id === 'drinkingsong' && r.hp < st().maxHp * 0.5 || r.mana > st().maxMana * 0.5) ? {} : null; };

// ---- the Beastmaster ----

const QUICK = new Set(['rat', 'sewerrat', 'bat', 'emberbat', 'wolf', 'hound', 'frostwolf', 'spider', 'crow', 'harpy', 'stag']);
// What a kind of monster's like as a beast: the tougher it is the less it hits, so they all come out about even.
export function beastOf(id) {
  const m = D.monsters[id] || D.monsters.wolf, hp = Math.min(1.5, Math.max(0.75, (m.hp + 5) / 14)), range = m.range ? 4 : 0;
  return { id: D.monsters[id] ? id : 'wolf', name: (D.monsters[id] || m).name, hp: range ? hp * 0.85 : hp, dmg: (range ? 0.8 : 1) / Math.sqrt(hp), range, quick: QUICK.has(id) };
}
export const beasts = () => (G.run.allies || []).filter(al => al.from === 'beast');
const beastLive = () => beasts()[0];
function callBeast(where = G.run.p, hpPart = 1) {
  const r = G.run, b = beastOf(G.save.beast || 'rat'), want = tal().twoBeasts ? 2 : 1; r.beastDown = 0;
  for (const t of beside(where, 2)) { if (beasts().length >= want) break;
    const hp = share(st().beast * b.hp); newAlly({ id: b.id, name: b.name, from: 'beast', x: t.x, y: t.y, hp: Math.max(1, Math.round(hp * hpPart)), max: hp, dmg: [1, 1], armor: st().armor * 0.5, turns: null, slow: false, quick: b.quick, range: b.range, bite: b.dmg }); }
}
// What a beast's bite is worth right now: about half one of yours, and better with more of a beast.
export const biteOf = al => { const r = G.run, d = force() * st().beast * (al.bite || 1) * (r.alpha ? 2 : 1) * (tal().feral && al.hp < al.max / 2 ? 1 + tal().feral : 1); return Math.max(1, Math.round(d * (0.85 + 0.3 * rnd()))); };
function beastTurn() {
  const r = G.run; if (!st().beast) return;
  for (const al of beasts()) { al.sweep = !!r.alpha; al.pull = r.heel ? 3 : 0; }
  if (beasts().length) return;
  if (!(r.beastDown > 0)) r.beastDown = 12 - (tal().beastBack || 0); else if (--r.beastDown <= 0) { callBeast(); if (beasts().length) { emit(beastLive(), 'back', '#b0864a'); log(`Your ${beastLive().name} limps back.`, 'good'); } }
}
// A summon's done some damage, or taken some.
export function allyDid(al, d) { if (al.from === 'beast' && tal().beastHeal) heal(Math.max(1, Math.round(d * tal().beastHeal)), false, 'Fetch', true); }
export const allyTakes = (al, d) => al.from === 'beast' && G.run.heel ? Math.max(1, Math.round(d / 2)) : d;
export function allyFell(al) { if (tal().severance && st().purse) earn(tal().severance); if (al.from === 'beast') G.run.beastDown = 0; }
export const packed = m => tal().packPct && beasts().some(al => cheb(al, m) <= 1) ? tal().packPct : 0;
// Loyal: a fifth of a hit on you goes to your beast.
export function shared(m, dmg) { const al = tal().loyal && beasts().find(al => cheb(al, G.run.p) <= 1), n = al ? Math.round(dmg * tal().loyal) : 0; if (n > 0) allyHurt(m, al, n); return dmg - n; }

// ---- the Clockmaker ----

const slowed = m => m.slowed > 0 || m.stun > 0;
// In the monsters' turn: Slowed ones only get every other go.
export function drags(m) { if (!(m.slowed > 0)) return false; m.slowed--; if (tal().slowSoft) soften(m, 1 - tal().slowSoft); return !!(m.lag = !m.lag); }
// Is this turn yours? Called once a turn, before the monsters go.
export function mine() {
  const r = G.run; if (r.arena?.hoods) return false;
  if (r.midnight > 0) { r.midnight--; return tock(); }
  if (!(st().clock > 0) || !seen().some(m => m.awake)) return false;
  if (tal().headStart && !(r.once ||= {}).start) { r.once.start = 1; r.head = tal().headStart; }
  if (r.head > 0) { r.head--; return tock(); }
  r.clock = (r.clock || 0) + 1; if (r.clock < st().clock) return false;
  r.clock = 0; return tock();
}
function tock() { const r = G.run; r.ownTurns = (r.ownTurns || 0) + 1; if (r.did) r.did.free = (r.did.free || 0) + 1; r.beat++; emit(null, 'your turn again', '#8ac0b8', 'big'); if (tal().clockCd) for (const k in r.cds) if (r.cds[k] > 0) r.cds[k]--; return true; }
// Did that ability take a turn? Overwind, and Perpetual Motion.
export function unhurried(a) {
  const r = G.run; if (a.song || a.id === 'overwind' || a.perfect) return true;
  if (r.overwind > 0) { r.overwind--; return true; }
  if (tal().perpetual) { r.motion = (r.motion || 0) + 1; if (r.motion >= tal().perpetual) { r.motion = 0; emit(null, 'tick', '#8ac0b8'); return true; } }
  return false;
}
const back = a => { const h = G.run.hist || []; return h[Math.max(0, h.length - a.back)]; };

// ---- shared ----

// What these add to a hit of yours, as a share of it, and to a summon's.
export const harder = m => (G.run.hazard ? hazardPct() : 0) + marchPct() + packed(m) + (tal().dazedPct && m.stun > 0 ? tal().dazedPct : 0) + (tal().slowPct && slowed(m) ? tal().slowPct : 0);
// The ones out of that worth a mention on the end card.
export const behind = m => [['marching', marchPct()], ['hazardpay', G.run.hazard ? hazardPct() : 0]].filter(([, k]) => k > 0);
export const allyHarder = () => 1 + (G.run.hazard ? hazardPct() : 0) + marchPct();
const hazardPct = () => (st().abilities.find(a => a.id === 'hazardpay')?.hazardPct || 0) / 100;
const marchPct = () => playing('marching') ? D.classes.bard.abilities.find(a => a.march).march + (tal().louder || 0) : 0;

const TIMERS = ['hazard', 'jelly', 'kicked', 'finale', 'heel', 'alpha'];
// After what you did and before they do anything.
export function myTurn() {
  const r = G.run; if (r.over) return; swarms(); bees(); beastTurn(); if (r.over) return;
  if (r.honey) { heal(share(r.honey.pct / 100), true, 'honey'); if (--r.honey.turns <= 0) r.honey = null; }
  for (const z of r.zones || []) if (z.kind === 'smoke') for (const m of r.monsters) if (cheb(m, z) <= z.radius) soften(m, 0.7, 'smoker');
  if (st().songs && seen().some(m => m.awake)) {
    if (playing('lullaby')) for (const m of near(4)) soften(m, tal().softSongs ? 0.7 : 0.8, 'lullaby');
    if (playing('drinkingsong')) heal(share(tal().softSongs ? 0.015 : 0.01), false, 'drinkingsong', true);
    if (playing('worksong') && r.turn % 2) for (const k in r.cds) if (r.cds[k] > 0 && !SONGS[k]) r.cds[k]--;
  }
}
// After they've had their go.
export function turnDone() {
  const r = G.run; if (r.over) return;
  for (const k of TIMERS) if (r[k] && --r[k].turns <= 0) r[k] = null;
  if (r.lastSong && r.lastSong[1] > 0) r.lastSong[1]--;
  if (st().clock) { (r.hist ||= []).push({ hp: r.hp, mana: r.mana, x: r.p.x, y: r.p.y }); if (r.hist.length > 8) r.hist.shift(); }
}
export function newFloor() {
  const r = G.run; r.hist = []; r.head = 0; if (st().songs) r.song ||= 'marching';
  if (st().purse) { r.coins ??= 0; earn(r.arena ? st().purse : 10); }
  if (st().beast && !beastLive()) callBeast();
}
// How a boss went down, for the trials.
export function bossDown(m) { const r = G.run; r.bossPurse = r.coins || 0; r.bossSwarm = m.swarmed > 0; r.bossSong = playing('lullaby') ? 'lullaby' : r.song; r.bossBeast = beasts().length > 0; r.bossSlowed = slowed(m); }

const timer = (k, n, say, line, color) => { G.run[k] = { turns: n + 1 }; emit(null, say, color); log(line, 'good'); return true; };
const fight = () => seen().some(big) || seen().length >= 4;
const cantAim = () => { log('No clear shot at that.'); return false; };
export const KIT3 = {
  // the Paymaster
  bribe: { use: (a, o) => { const r = G.run, m = o.aim; if (!m) return cantAim(); if (tooBig(m)) { log(`${The(m)} can't be bought.`); return false; }
    const spot = { x: m.x, y: m.y }, def = m.def, id = m.id; shot('coin', r.p, m); kill(m); if (r.over) return true;
    const hp = Math.max(1, Math.round(def.hp * 0.8)); newAlly({ id, name: def.name, from: 'bribe', ...spot, hp, max: hp, dmg: def.damage.map(d => Math.max(1, Math.round(d * 1.2))), armor: def.armor || 0, turns: a.bribe, range: def.range ? 4 : 0 }); emit(spot, 'bought', '#e0b84a'); log(`${The(m)} looks at the money, and then at everyone else.`, 'good'); return true; },
    auto: (a, o) => { const t = o.targets(a).filter(m => !tooBig(m)).sort((p, q) => q.hp - p.hp)[0]; return t && (near(4).length >= 2 || seen().some(big)) && t.hp >= t.def.hp * 0.6 && { dir: t }; } },
  hazardpay: { use: a => timer('hazard', a.hazard, 'hazard pay', "Everyone's trying a bit harder.", '#e0b84a'), auto: () => fight() && {} },
  // the Beekeeper
  smoker: { use: a => { const r = G.run; r.zones = [...(r.zones || []).filter(z => z.kind !== 'smoke'), { kind: 'smoke', x: r.p.x, y: r.p.y, radius: a.radius, turns: a.smoke + 1 }]; ring(r.p, a.radius, '#c8c8c0'); if (tal().drowsy) for (const m of near(a.radius)) daze(m, 1, 'drowsy'); log('Smoke. Lots of it.', 'good'); return true; },
    auto: a => !smoke() && (near(a.radius).length >= 2 || near(a.radius).some(big) || seen().some(m => m.def.range && m.awake)) && {} },
  honey: { use: a => { G.run.honey = { pct: a.honeyPct, turns: a.honey }; emit(null, 'honey', '#f0c040'); log("That's the good stuff.", 'good'); return true; }, auto: a => !G.run.honey && st().maxHp - G.run.hp >= st().maxHp * a.honeyPct * a.honey / 100 * 0.8 && {} },
  swarm: { use: (a, o) => { const r = G.run, m = o.aim; if (!m) return cantAim(); const l = [m]; if (tal().hivemind) { const n = seen().filter(x => x !== m && !(x.swarmed > 0) && cheb(x, m) <= 4).sort((p, q) => cheb(p, m) - cheb(q, m))[0]; if (n) l.push(n); }
    for (const t of l) { shot('bees', r.p, t); t.swarmed = a.swarm; wake(t); } log('Off they go.', 'good'); return true; }, auto: (a, o) => { const t = o.targets(a).filter(m => !(m.swarmed > 0)).sort((p, q) => big(q) - big(p) || q.hp - p.hp)[0]; return t && { dir: t }; } },
  royaljelly: { use: a => { heal(share(a.jellyPct / 100), true, a.id); return timer('jelly', a.jelly, 'royal jelly', "The bees aren't meant to share that with you.", '#f0c040'); }, auto: a => G.run.hp < st().maxHp * (1 - a.jellyPct / 100) && (G.run.hp < st().maxHp * 0.6 || near(3).length > 1) && {} },
  kickhive: { use: a => timer('kicked', a.kicked, 'they are cross', "They're cross, but not with you.", '#f0c040'), auto: () => near(beeRange()).length >= 3 && {} },
  // the Bard
  ...Object.fromEntries(Object.keys(SONGS).map(id => [id, { use: () => strikeUp(id), auto: songAuto }])),
  finale: { use: a => { G.run.finale = { turns: a.finale + 1 }; log('All of it, all at once.', 'good'); return strikeUp('finale'); }, auto: () => fight() && {} },
  // the Beastmaster
  sicem: { use: (a, o) => { const r = G.run, m = o.aim, al = beastLive(); if (!al) { log("Your beast's not back yet."); return false; } if (!m) return cantAim();
    for (const b of beasts()) { if (!r.monsters.includes(m) || r.over) break; const t = cheb(b, m) <= 1 ? b : beside(m, 1).sort((p, q) => cheb(p, b) - cheb(q, b))[0]; if (t && t !== b) { const from = [b.x, b.y]; [b.x, b.y] = [t.x, t.y]; r.fx.push({ slide: [from, [t.x, t.y]], who: b, ms: 120, t0: 0, beat: r.beat }); }
      r.beat++; lunge(b, m); m.taunt = b.uid; const d = Math.round(force() * a.sicPct / 100 * (r.alpha ? 2 : 1) * allyHarder() * (1 + packed(m)) / (b === al ? 1 : 2)); hurt(m, Math.max(1, d), '#d8a860', a.id); allyDid(b, d); }
    return true; }, auto: (a, o) => { const t = beastLive() && o.targets(a).sort((p, q) => (q.def.range ? 1 : 0) - (p.def.range ? 1 : 0) || cheb(p, G.run.p) - cheb(q, G.run.p))[0]; return t && { dir: t }; } },
  tame: { use: (a, o) => { const r = G.run, m = o.aim; if (!m) return cantAim(); if (!tameable(m)) { log(big(m) || m.lead ? `${The(m)} isn't the taming kind. Bosses and elites won't have it.` : `Nobody at the Showground's going home with you.`); return false; } if (!listening(m)) { log(`${The(m)} isn't ready to listen yet. Get it under half Health first.`); return false; }
    const spot = { x: m.x, y: m.y }, id = m.id; m.tamed = true; kill(m); if (r.over) return true; r.tamed = (r.tamed || 0) + 1; r.allies = (r.allies || []).filter(al => al.from !== 'beast'); G.save.beast = id; callBeast(spot); const al = beastLive(); if (al) emit(al, 'tamed', '#b0864a'); log(`You've got a ${beastOf(id).name} now.`, 'good'); return true; },
    auto: () => null }, // (who comes home with you is up to you)
  treat: { use: a => { if (!beastLive()) { callBeast(); log(`Your ${beastLive()?.name || 'beast'} smells biscuits.`, 'good'); } for (const al of beasts()) { al.hp = al.max; emit(al, 'good boy', '#b0864a'); } heal(share(a.treatPct / 100), true, a.id); return true; }, auto: a => (!beastLive() && seen().length > 0 || beasts().some(al => al.hp < al.max * 0.4) || G.run.hp < st().maxHp * 0.6) && {} },
  heel: { use: a => { const r = G.run; if (!beastLive()) { log("Your beast's not back yet."); return false; } for (const al of beasts()) { const t = cheb(al, r.p) <= 1 ? null : beside(r.p, 1)[0]; if (t) [al.x, al.y] = [t.x, t.y]; al.pull = 3; for (const m of r.monsters) if (m.awake && cheb(m, al) <= 3) m.taunt = al.uid; } return timer('heel', a.heel, 'heel', 'It comes when you call.', '#b0864a'); },
    auto: () => beastLive() && beastLive().hp > beastLive().max * 0.4 && (near(2).length >= 2 || near(2).some(big)) && {} },
  alpha: { use: a => { if (!beastLive()) { log("Your beast's not back yet."); return false; } timer('alpha', a.alpha, 'alpha', "That's a lot of beast.", '#b0864a'); beastTurn(); return true; }, auto: () => beastLive() && fight() && {} },
  // the Clockmaker
  stopclock: { use: (a, o) => { const m = o.aim; if (!m) return cantAim(); shot('spring', G.run.p, m); daze(m, m.def.boss ? 1 : a.stopFor, 'stopped'); log(`${The(m)} stops.`, 'good'); return true; }, auto: (a, o) => { const t = o.targets(a).filter(m => !(m.stun > 0) && !m.def.boss).sort((p, q) => big(q) - big(p) || q.hp - p.hp)[0]; return t && (near(4).length >= 2 || big(t)) && { dir: t }; } },
  overwind: { use: a => { G.run.overwind = a.wound; emit(null, 'wound up', '#8ac0b8'); log('Everything goes a bit slow. Not you.', 'good'); return true; }, auto: () => { const r = G.run; return !(r.overwind > 0) && (near(2).length >= 2 || seen().some(big)) && st().abilities.filter(b => (G.save.bar || []).includes(b.id) && b.id !== 'overwind' && !b.locked && !(r.cds[b.id] > 0) && b.mana > 0 && r.mana >= b.mana + 4).length >= 2 && {}; } },
  rewind: { use: a => { const r = G.run, h = back(a); if (!h) { log("There's nothing to go back to yet."); return false; } if (!taken(h.x, h.y)) [r.p.x, r.p.y] = [h.x, h.y]; const n = h.hp - r.hp; if (n > 0) heal(n, true, a.id); r.owing = Math.max(0, h.mana - (r.mana - a.mana)); updateFov(); ring(r.p, 1, '#8ac0b8'); emit(null, 'rewind', '#8ac0b8'); log("You've been here before.", 'good'); return true; },
    auto: a => { const h = back(a); return h && h.hp - G.run.hp >= st().maxHp * 0.25 && {}; } },
  midnight: { use: a => { G.run.midnight = a.midnight + 1; emit(null, 'midnight', '#8ac0b8'); log("It strikes twelve. Nothing's moving but you.", 'good'); return true; }, auto: () => fight() && {} },
};
// Rewind's mana, once the ability's been paid for.
export function repaid() { const r = G.run, n = r.owing; r.owing = 0; if (n > 0) r.mana = Math.min(st().maxMana, r.mana + n); }
export { slowed };
