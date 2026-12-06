const KEY = 'gamerquest-save-v1';

export function newSave() {
  return {
    gold: 30,
    potions: { health: 2, mana: 1, escape: 0 },
    xp: { adventurer: 0, fighter: 0 },
    totalXp: 0,
    // Temporary for testing: every class is unlocked from the start, instead
    // of through quests and shrines.
    unlocked: ['fighter', 'pyromancer', 'priest'],
    active: ['fighter'],
    bar: null, // ability ids in bar order; null means "first eight"
    equip: {}, // slot -> item; no weapon means the starting Rusty Sword
    stash: [], // gear brought home, not equipped
    clears: {},
  };
}

// localStorage can be missing or throw (sandboxed frames), so fall back quietly.
export function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) {
      const n = newSave();
      return { ...n, ...s, unlocked: [...new Set([...n.unlocked, ...(s.unlocked || [])])] };
    }
  } catch (e) { /* no storage */ }
  return newSave();
}

export function writeSave(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* no storage */ }
}
