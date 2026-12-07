// main.js — boots the game and runs it: the loop, the walk-to-then-act
// queue, and the HUD (dialogue bar, inventory strip, objective line).
// Clicking a hotspot walks Mara there first and acts when she arrives;
// clicking with an item selected uses that item instead.

import { GROUND_Y, HOTSPOTS, ITEMS, VIEW, WALK_SPEED } from './config.js';
import { actOn, hasItem, introLines, newWorld, stepWalk, useItemOn, walkTo } from './world.js';
import { newDialogue, say, poke, dialogueBusy } from './dialogue.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { playSound, startStorm } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const dialogueEl = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const inventoryEl = document.getElementById('inventory');
const objectiveEl = document.getElementById('objective');
const hintEl = document.getElementById('hint');

const world = newWorld();
const dialogue = newDialogue();
let hoveredId = null;
// What Mara will do when she finishes walking: {kind:'act', spot} or {kind:'use', item, spot}.
let pending = null;
let audioStarted = false;
let startTime = performance.now();

function objectiveText() {
  if (world.lit) return 'The light is back — the ships can see the shore.';
  if (world.wick) return 'Light the lamp with the tinderbox.';
  if (world.chest) return 'Fit the spare wick to the lamp.';
  if (world.talked) return 'Open the sea chest with the brass key.';
  return 'Find out what the lamp needs — talk to Old Bram.';
}

function renderInventory() {
  const html = world.inventory.map((id) => {
    const item = ITEMS[id];
    const selected = world.selectedItem === id ? ' selected' : '';
    return `<button class="slot${selected}" data-item="${id}" title="${item.blurb}">`
      + `<span class="glyph">${item.glyph}</span><span class="name">${item.name}</span></button>`;
  }).join('');
  inventoryEl.innerHTML = html;
}

function showLines(lines, sound) {
  if (sound && sound !== 'none') playSound(sound);
  if (lines.length > 0) say(dialogue, lines);
}

function doAct(spot) {
  const result = actOn(world, spot.id);
  showLines(result.lines, result.sound);
  renderInventory();
}

function doUse(itemId, spot) {
  const result = useItemOn(world, itemId, spot.id);
  world.selectedItem = null;
  showLines(result.lines, result.sound);
  renderInventory();
}

const input = createInput(canvas, inventoryEl, {
  hover(spot) { hoveredId = spot ? spot.id : null; },
  ground(x) {
    pending = null;
    world.selectedItem = null;
    renderInventory();
    walkTo(world, x);
    playSound('step');
  },
  hotspot(spot) {
    if (world.selectedItem) {
      pending = { kind: 'use', item: world.selectedItem, spot };
    } else {
      pending = { kind: 'act', spot };
    }
    walkTo(world, spot.standX);
    playSound('click');
  },
  selectItem(id) {
    world.selectedItem = world.selectedItem === id ? null : id;
    if (id && hasItem(world, id)) playSound('click');
    renderInventory();
  },
  pokeDialogue() { return poke(dialogue); },
});

canvas.addEventListener('pointerdown', () => {
  if (!audioStarted) { audioStarted = true; startStorm(); }
}, { once: true });

function syncHud() {
  speakerEl.textContent = dialogue.speaker ? `${dialogue.speaker}:` : '';
  lineEl.textContent = dialogue.text;
  dialogueEl.classList.toggle('typing', dialogue.typing);
  objectiveEl.textContent = objectiveText();
  hintEl.textContent = world.selectedItem
    ? `Using ${ITEMS[world.selectedItem].name} — click a hotspot, or Esc to put it away.`
    : 'Click to walk • Click a glowing ring to use it • 1/2/3 jump to a hotspot';
}

function frame(now) {
  const dt = Math.min(0.05, (now - startTime) / 1000);
  startTime = now;
  const time = now / 1000;
  const walking = stepWalk(world, dt, WALK_SPEED);
  if (!walking && pending) {
    const job = pending;
    pending = null;
    if (job.kind === 'act') doAct(job.spot);
    else doUse(job.item, job.spot);
  }
  render(ctx, world, time, hoveredId);
  syncHud();
  requestAnimationFrame(frame);
}

// Keyboard shortcuts: 1/2/3 walk Mara to a hotspot and use it.
document.addEventListener('keydown', (event) => {
  if (dialogueBusy(dialogue)) return;
  const spots = [HOTSPOTS.bram, HOTSPOTS.chest, HOTSPOTS.lamp];
  const index = ['1', '2', '3'].indexOf(event.key);
  if (index >= 0) {
    const spot = spots[index];
    pending = { kind: 'act', spot };
    walkTo(world, spot.standX);
  }
});

// ?shot=1..4 jumps straight to a scripted frame for screenshots.
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4 && applyShot(shot, world, dialogue)) {
  world.mara.x = shot === 1 ? 180 : world.mara.x;
} else {
  say(dialogue, introLines());
}

renderInventory();
syncHud();
requestAnimationFrame(frame);

// For the screenshot driver and for tests: the game is ready after the
// first painted frame, and its state is readable from outside.
window.__game = { world, dialogue, ready: false };
requestAnimationFrame(() => { window.__game.ready = true; });
