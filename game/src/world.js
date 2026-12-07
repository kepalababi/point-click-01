// world.js — the game's state and rules, with no DOM in it: the browser and
// the logic test both import this file. The world knows Mara's position, her
// inventory, what Bram has told her, and which milestones are done. Every
// change goes through here so the render and dialogue modules only read.

import { HOTSPOTS, ITEMS, BRAM_LINES, INTRO_LINES, NARRATION, WALK } from './config.js';

export const MILESTONES = ['talked', 'chest', 'wick', 'lit'];

export function newWorld() {
  return {
    mara: { x: 180, y: 0, targetX: null, facing: 1, walking: false },
    inventory: [ITEMS.key.id, ITEMS.tinderbox.id],
    talked: false,
    chest: false,
    wick: false,
    lit: false,
    won: false,
    selectedItem: null,
    // What Bram remembers: which of his speeches Mara has already heard.
    bramHeard: { first: false, afterChest: false, afterWick: false, lit: false },
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function addItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

export function removeItem(world, id) {
  world.inventory = world.inventory.filter((item) => item !== id);
}

export function milestones(world) {
  return MILESTONES.filter((m) => world[m]);
}

/** Bram's next speech, chosen by what Mara has done — he never repeats a line. */
export function bramSpeech(world) {
  if (world.lit && !world.bramHeard.lit) { world.bramHeard.lit = true; return BRAM_LINES.lit; }
  if (world.wick && !world.bramHeard.afterWick) { world.bramHeard.afterWick = true; return BRAM_LINES.afterWick; }
  if (world.chest && !world.bramHeard.afterChest) { world.bramHeard.afterChest = true; return BRAM_LINES.afterChest; }
  if (!world.bramHeard.first) { world.bramHeard.first = true; return BRAM_LINES.first; }
  if (world.lit) return BRAM_LINES.lit;
  if (world.wick) return BRAM_LINES.afterWick;
  if (world.chest) return BRAM_LINES.afterChest;
  return BRAM_LINES.reminder;
}

/**
 * What happens when Mara reaches a hotspot and acts on it.
 * Returns { lines, sound } — the dialogue to show and the sound to play.
 * Nothing here touches the DOM; the caller renders the lines.
 */
export function actOn(world, hotspotId) {
  if (hotspotId === 'bram') {
    world.talked = true;
    return { lines: bramSpeech(world), sound: 'talk' };
  }
  if (hotspotId === 'chest') {
    if (world.chest) return { lines: [['Mara', NARRATION.nothingHere]], sound: 'none' };
    if (!hasItem(world, 'key')) return { lines: [['Mara', NARRATION.chestLocked]], sound: 'locked' };
    world.chest = true;
    addItem(world, 'wick');
    return { lines: [['Mara', NARRATION.chestOpen]], sound: 'open' };
  }
  if (hotspotId === 'lamp') {
    if (world.lit) return { lines: [['Mara', NARRATION.alreadyLit]], sound: 'none' };
    if (!world.talked) return { lines: [['Mara', NARRATION.needTalk]], sound: 'none' };
    if (world.wick) return { lines: [['Mara', 'The wick is fitted. It only needs a spark from the tinderbox.']], sound: 'none' };
    if (!hasItem(world, 'wick')) return { lines: [['Mara', NARRATION.needWick]], sound: 'none' };
    world.wick = true;
    removeItem(world, 'wick');
    return { lines: [['Mara', NARRATION.wickFitted]], sound: 'fit' };
  }
  return { lines: [], sound: 'none' };
}

/**
 * Use an inventory item on a hotspot. Using the wrong thing answers with a
 * line instead of failing silently, so the player always learns something.
 */
export function useItemOn(world, itemId, hotspotId) {
  if (!hasItem(world, itemId)) return { lines: [], sound: 'none' };
  if (hotspotId === 'chest' && itemId === 'key') return actOn(world, 'chest');
  if (hotspotId === 'lamp' && itemId === 'wick' && !world.wick) {
    if (!world.talked) return { lines: [['Mara', NARRATION.needTalk]], sound: 'none' };
    world.wick = true;
    removeItem(world, 'wick');
    return { lines: [['Mara', NARRATION.wickFitted]], sound: 'fit' };
  }
  if (hotspotId === 'lamp' && itemId === 'tinderbox') {
    if (world.lit) return { lines: [['Mara', NARRATION.alreadyLit]], sound: 'none' };
    if (!world.wick) return { lines: [['Mara', NARRATION.needWick]], sound: 'none' };
    world.lit = true;
    world.won = true;
    return { lines: [['Mara', NARRATION.lampLit]], sound: 'light' };
  }
  if (hotspotId === 'lamp' && itemId === 'key') {
    return { lines: [['Mara', 'The key does not belong to the lamp. It belongs to the chest.']], sound: 'none' };
  }
  return { lines: [['Mara', 'That does nothing here.']], sound: 'none' };
}

/** Step Mara toward her target. Returns true while she is still walking. */
export function stepWalk(world, dt, speed) {
  const mara = world.mara;
  if (mara.targetX === null) { mara.walking = false; return false; }
  const dx = mara.targetX - mara.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    mara.x = mara.targetX;
    mara.targetX = null;
    mara.walking = false;
    return false;
  }
  mara.facing = dx > 0 ? 1 : -1;
  mara.x += Math.sign(dx) * step;
  mara.walking = true;
  return true;
}

export function walkTo(world, x) {
  world.mara.targetX = Math.max(WALK.minX, Math.min(WALK.maxX, x));
}

export function hotspotAt(x, y) {
  for (const spot of Object.values(HOTSPOTS)) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function introLines() {
  return INTRO_LINES;
}
