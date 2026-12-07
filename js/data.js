// All game content lives in data/*.json; code reads it from here.
export const D = {};
export const FILES = ['tuning', 'classes', 'monsters', 'dungeons', 'items', 'gear', 'quests', 'talents', 'sprites', 'town', 'bounties'];

export async function loadData() {
  await Promise.all(FILES.map(async n => {
    const r = await fetch(`data/${n}.json`);
    if (!r.ok) throw new Error(`Couldn't load data/${n}.json`);
    D[n] = await r.json();
  }));
}
