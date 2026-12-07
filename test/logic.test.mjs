// logic.test.mjs — the puzzle rules, run in Node against the same world.js
// the browser plays. Run: node --test test/logic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  actOn, useItemOn, newWorld, hasItem, milestones, walkTo, stepWalk,
} from '../game/src/world.js';
import { WALK_SPEED } from '../game/src/config.js';

test('Mara starts with the brass key and the tinderbox', () => {
  const w = newWorld();
  assert.ok(hasItem(w, 'key'));
  assert.ok(hasItem(w, 'tinderbox'));
  assert.equal(w.inventory.length, 2);
});

test('the lamp refuses work before Bram is consulted', () => {
  const w = newWorld();
  const r = actOn(w, 'lamp');
  assert.equal(w.wick, false);
  assert.match(r.lines[0][1], /Bram/);
});

test('Bram remembers: his first speech is never repeated', () => {
  const w = newWorld();
  const first = actOn(w, 'bram');
  const second = actOn(w, 'bram');
  assert.notEqual(first.lines[0][1], second.lines[0][1]);
  assert.equal(w.talked, true);
});

test('the full chain opens the chest, fits the wick and lights the lamp', () => {
  const w = newWorld();
  actOn(w, 'bram');
  const chest = useItemOn(w, 'key', 'chest');
  assert.equal(w.chest, true);
  assert.ok(hasItem(w, 'wick'));
  assert.match(chest.lines[0][1], /spare wick/);
  const wick = useItemOn(w, 'wick', 'lamp');
  assert.equal(w.wick, true);
  assert.ok(!hasItem(w, 'wick'));
  assert.match(wick.lines[0][1], /waiting for a spark/);
  const light = useItemOn(w, 'tinderbox', 'lamp');
  assert.equal(w.lit, true);
  assert.equal(w.won, true);
  assert.deepEqual(milestones(w), ['talked', 'chest', 'wick', 'lit']);
});

test('the tinderbox cannot light a wickless lamp', () => {
  const w = newWorld();
  actOn(w, 'bram');
  const r = useItemOn(w, 'tinderbox', 'lamp');
  assert.equal(w.lit, false);
  assert.match(r.lines[0][1], /wick/);
});

test('the wrong item on a hotspot answers instead of failing silently', () => {
  const w = newWorld();
  const r = useItemOn(w, 'key', 'lamp');
  assert.match(r.lines[0][1], /chest/);
});

test('walking moves Mara and stops at her target', () => {
  const w = newWorld();
  walkTo(w, 600);
  let steps = 0;
  while (stepWalk(w, 0.05, WALK_SPEED) && steps < 500) steps += 1;
  assert.equal(w.mara.x, 600);
  assert.equal(w.mara.walking, false);
});

test('walking clamps to the path', () => {
  const w = newWorld();
  walkTo(w, 5000);
  assert.ok(w.mara.targetX <= 1190);
  walkTo(w, -5000);
  assert.ok(w.mara.targetX >= 90);
});
