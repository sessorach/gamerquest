// The Priest's two big milestones after the trim: Martyr pays once a turn, however many things hit you,
// and Judgment does half of what you healed to the nearest enemy.
const R = new URL('../../', import.meta.url).pathname; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { D } = await import(R + 'js/data.js'), { character } = await import(R + 'tools/walls.mjs'); // it loads the data too
const g = await import(R + 'js/game.js'), { G } = g, T = await import(R + 'js/talents.js');
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? 'ok' : 'FAIL', m); };
const at = id => T.tiersOf('priest').flat().find(t => t.id === id);
ok(at('martyr').per.wardOnHurt === 2 && /^Once a turn/.test(at('martyr').desc), 'Martyr says once a turn'); ok(at('judgment').per.judgment === 0.5 && /takes half that much/.test(at('judgment').desc), 'Judgment says half');

// You in an open patch, with this many goblins that always hit for about 10.
const arena = n => { const { s } = character('shield', 'spire', 78, 1); G.save = s; G.stats = g.computeStats(s); g.startRun('spire'); const r = G.run, W = r.map.w; r.items = []; r.traps = []; r.hazards = [];
  for (let y = 2; y < 16; y++) for (let x = 2; x < 22; x++) r.map.t[y * W + x] = 1; r.p = { x: 10, y: 8 }; r.hp = G.stats.maxHp = 5000; G.stats.dodge = 0; G.stats.armor = 0; r.ward = 0;
  r.monsters = [[1, 0], [-1, 0], [0, 1], [0, -1]].slice(0, n).map(([x, y], i) => ({ id: 'goblin', def: { ...g.foeFor('goblin', 40), erratic: 0, damage: [10, 10], acc: 1 }, x: 10 + x, y: 8 + y, hp: 1e6, awake: true, uid: 100 + i })); r.vis?.fill?.(1); return r; };
{ const r = arena(4); G.stats.wardOnHurt = 6; G.stats.crowdCut = 0; G.stats.tal = { ...G.stats.tal, guardPct: 0, retaliate: 0, judgment: 0 }; let turns = 0, hits = 0;
  for (let i = 0; i < 40; i++) { const t0 = r.turn, hp0 = r.hp; r.ward = 0; g.wait(); turns += r.turn - t0; hits += hp0 - r.hp; r.hp = 5000; }
  // Four hits of 10 a turn. Paying once gives 6 back; paying every time a hit lands on no Guard would give 12.
  const lost = hits / turns; ok(lost > 40 - 7 && lost <= 40 - 5, `four hits of 10 cost ${lost.toFixed(1)} a turn with 6 Guard back once`); }
{ const r = arena(1); G.stats.wardOnHurt = 6; G.stats.crowdCut = 0; G.stats.tal = { ...G.stats.tal, guardPct: 0, retaliate: 0, judgment: 0 }; let got = 0; for (let i = 0; i < 20; i++) { r.ward = 0; g.wait(); if (r.ward === 6) got++; } ok(got === 20, `one enemy still sets it off every turn (${got} of 20)`); }
{ const r = arena(1); G.stats.tal = { ...G.stats.tal, judgment: 0.5, retaliate: 0 }; const mend = G.stats.abilities.find(a => a.id === 'mend'); r.mana = 99; r.cds = {}; r.hp = 1000; const m = r.monsters[0], h0 = m.hp; m.stun = 9; g.useAbility(mend); const healed = r.hp - 1000, did = h0 - m.hp;
  ok(healed > 10 && Math.abs(did - healed / 2) <= 1, `Mend heals ${healed} and Judgment does ${did}`); }
process.exit(bad ? 1 : 0);
