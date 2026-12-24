// All game content lives in data/*.json; code reads it from here.
export const D = {};
// The published copy loads with ?v=<version> on every file (tools/stamp.mjs), so a
// browser never mixes a cached old file with new ones; fetches carry the same stamp.
export const STAMP = new URL(import.meta.url).search;
export const FILES = ['tuning', 'classes', 'monsters', 'dungeons', 'items', 'gear', 'quests', 'talents', 'sprites', 'town', 'bounties', 'elites', 'buildings', 'fishing', 'cooking', 'museum', 'pixels', 'farm', 'mayor', 'ridge', 'pets', 'boons', 'board', 'settlers', 'gold', 'arena', 'delve', 'practical'];

export async function loadData() {
  await Promise.all(FILES.map(async n => {
    const r = await fetch(`data/${n}.json${STAMP}`);
    if (!r.ok) throw new Error(`Couldn't load data/${n}.json`);
    D[n] = await r.json();
  }));
  (await import('./scale.js')).stretchDungeons();
}

// "a Mace", "an Escape Scroll".
export const An = name => an(name).replace(/^a/, 'A');
export const an = name => `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
