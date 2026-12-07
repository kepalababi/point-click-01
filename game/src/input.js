// input.js — mouse and keyboard, and nothing else. It turns raw pointer
// events into game intentions: which hotspot is under the cursor, where Mara
// should walk, and what a click means. The game loop in main.js owns the
// walking and the acting; this module only reports.

import { hotspotAt } from './world.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/**
 * Wire the canvas and the inventory strip. `hooks` is what the game does:
 * hover(spot|null), ground(x), hotspot(spot), selectItem(id), pokeDialogue().
 * Returns a small handle the game uses to read the hovered hotspot.
 */
export function createInput(canvas, inventoryEl, hooks) {
  const state = { hovered: null };

  function updateHover(point) {
    const spot = hotspotAt(point.x, point.y);
    if ((spot?.id ?? null) !== (state.hovered?.id ?? null)) {
      state.hovered = spot;
      hooks.hover(spot);
    }
    canvas.style.cursor = spot ? 'pointer' : 'default';
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(canvasPoint(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => {
    state.hovered = null;
    hooks.hover(null);
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(canvas, event);
    if (hooks.pokeDialogue()) return;
    const spot = hotspotAt(point.x, point.y);
    if (spot) { hooks.hotspot(spot); return; }
    hooks.ground(point.x);
  });

  inventoryEl.addEventListener('click', (event) => {
    const slot = event.target.closest('[data-item]');
    if (!slot) return;
    hooks.selectItem(slot.dataset.item);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      if (hooks.pokeDialogue()) event.preventDefault();
    }
    if (event.key === 'Escape') hooks.selectItem(null);
  });

  return state;
}
