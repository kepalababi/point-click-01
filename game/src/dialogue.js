// dialogue.js — the typewriter dialogue bar. Lines arrive as [speaker, text]
// pairs; the bar types them out, and a click (or any key) finishes the
// current line at once, then advances. The queue empties itself and the bar
// keeps the last line on screen, so a screenshot always shows a dialogue line.

export function newDialogue() {
  return { queue: [], speaker: '', text: '', full: '', typing: false, timer: null, onDone: null };
}

export function say(dialogue, lines, onDone) {
  dialogue.queue = [...lines];
  dialogue.onDone = onDone ?? null;
  advance(dialogue);
}

function advance(dialogue) {
  const next = dialogue.queue.shift();
  if (!next) {
    dialogue.speaker = '';
    dialogue.typing = false;
    if (dialogue.onDone) { const done = dialogue.onDone; dialogue.onDone = null; done(); }
    return;
  }
  dialogue.speaker = next[0];
  dialogue.full = next[1];
  dialogue.text = '';
  dialogue.typing = true;
  let i = 0;
  clearInterval(dialogue.timer);
  dialogue.timer = setInterval(() => {
    i += 1;
    dialogue.text = dialogue.full.slice(0, i);
    if (i >= dialogue.full.length) {
      clearInterval(dialogue.timer);
      dialogue.typing = false;
    }
  }, 18);
}

/** Finish the line being typed, or move to the next line. Returns true if it did anything. */
export function poke(dialogue) {
  if (dialogue.typing) {
    clearInterval(dialogue.timer);
    dialogue.text = dialogue.full;
    dialogue.typing = false;
    return true;
  }
  if (dialogue.queue.length > 0) { advance(dialogue); return true; }
  return false;
}

export function dialogueBusy(dialogue) {
  return dialogue.typing || dialogue.queue.length > 0;
}
