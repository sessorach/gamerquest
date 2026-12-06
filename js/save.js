const KEY = 'gamerquest-save-v1';

export function newSave() {
  return {
    gold: 30,
    potions: { health: 2, mana: 1, escape: 0 },
    xp: { adventurer: 0, fighter: 0 },
    totalXp: 0,
    // Temporary for the first playable: Fighter is unlocked from the start
    // instead of after the first dungeon.
    unlocked: ['fighter'],
    active: ['fighter'],
    clears: {},
  };
}

// localStorage can be missing or throw (sandboxed frames), so fall back quietly.
export function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return { ...newSave(), ...s };
  } catch (e) { /* no storage */ }
  return newSave();
}

export function writeSave(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* no storage */ }
}
