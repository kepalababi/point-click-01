// shots.js — the screenshot scenes behind ?shot=1|2|3|4. Each one plays the
// real rules forward from a fresh world, by the same functions a player
// uses (walk, click, use), so the frame is what a short game really looks
// like — and the same shot always gives the same frame. Dialogue is shown
// fully typed, not mid-typewriter, so it reads in a still image.

import { SHOTS } from './config.js';
import { actOn, useItemOn, walkTo } from './world.js';
import { say } from './dialogue.js';

/** Apply shot `n` to a fresh world + dialogue. Returns false when there is no such shot. */
export function applyShot(n, world, dialogue) {
  const shot = SHOTS[n];
  if (!shot) return false;
  for (const step of shot.steps) {
    if (step[0] === 'walk') {
      walkTo(world, step[1]);
      world.mara.x = step[1];
      world.mara.targetX = null;
      world.mara.walking = false;
    } else if (step[0] === 'click') {
      const result = actOn(world, step[1]);
      if (result.sound && result.sound !== 'none') { /* shots are silent */ }
    } else if (step[0] === 'use') {
      useItemOn(world, step[1], step[2]);
    }
  }
  say(dialogue, shot.lines);
  // Show the first line whole: a screenshot must not catch it half-typed.
  clearInterval(dialogue.timer);
  dialogue.text = dialogue.full;
  dialogue.typing = false;
  return true;
}
