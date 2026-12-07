// render.js — paints the whole scene on the canvas: dusk sky, moon, sea,
// cliff, lighthouse, cottage, chest, Bram and Mara. Everything is drawn
// from code (no image files), and the only randomness is a seeded hash of
// the frame time, so the same state at the same time always looks the same.

import { GROUND_Y, HOTSPOTS, VIEW } from './config.js';

// A tiny deterministic hash: the same (seed, n) always gives the same value.
function hash(seed, n) {
  let h = (seed ^ (n * 2654435761)) >>> 0;
  h = (h ^ (h >>> 13)) * 1274126177 >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function sky(ctx, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  if (lit) {
    g.addColorStop(0, '#1c2340');
    g.addColorStop(0.55, '#4a3a5e');
    g.addColorStop(1, '#c98a4b');
  } else {
    g.addColorStop(0, '#0b1026');
    g.addColorStop(0.55, '#232a4a');
    g.addColorStop(1, '#6b4a3a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars, fixed by seed.
  ctx.fillStyle = '#e8ecff';
  for (let i = 0; i < 90; i += 1) {
    const x = hash(7, i) * VIEW.width;
    const y = hash(13, i) * 300;
    const r = 0.6 + hash(29, i) * 1.4;
    ctx.globalAlpha = 0.35 + hash(41, i) * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a halo.
  const mx = 1090;
  const my = 110;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 90);
  halo.addColorStop(0, 'rgba(240, 235, 200, 0.5)');
  halo.addColorStop(1, 'rgba(240, 235, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = '#f2ecd2';
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 190, 150, 0.6)';
  ctx.beginPath();
  ctx.arc(mx - 10, my - 6, 7, 0, Math.PI * 2);
  ctx.arc(mx + 12, my + 10, 5, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, time, lit) {
  ctx.fillStyle = lit ? '#1d2f4d' : '#101a30';
  ctx.fillRect(0, 470, VIEW.width, 110);
  // Wave lines, drifting with time.
  ctx.strokeStyle = 'rgba(180, 200, 235, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 490 + row * 20;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin((x + time * (30 + row * 12)) / 90 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Moon path on the water.
  ctx.fillStyle = 'rgba(240, 235, 200, 0.18)';
  for (let i = 0; i < 12; i += 1) {
    const w = 60 + hash(3, i) * 90;
    ctx.fillRect(1090 - w / 2, 478 + i * 8, w, 3);
  }
}

function cliff(ctx) {
  ctx.fillStyle = '#1a1f2e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(0, 520);
  ctx.lineTo(180, 500);
  ctx.lineTo(420, 540);
  ctx.lineTo(640, 512);
  ctx.lineTo(880, 545);
  ctx.lineTo(1080, 520);
  ctx.lineTo(1280, 548);
  ctx.lineTo(1280, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  // Stones and grass tufts on the ground.
  ctx.fillStyle = '#232a3d';
  for (let i = 0; i < 24; i += 1) {
    const x = hash(23, i) * VIEW.width;
    const y = 580 + hash(31, i) * 120;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + hash(37, i) * 14, 4 + hash(43, i) * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts on the cliff edge.
  ctx.strokeStyle = '#2c3a2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = hash(11, i) * VIEW.width;
    const y = 545 + hash(17, i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 8);
    ctx.moveTo(x + 3, y);
    ctx.lineTo(x + 6, y - 7);
    ctx.stroke();
  }
}

function lighthouse(ctx, world, time) {
  const x = 1010;
  // Tower: pale stone with dark bands.
  ctx.fillStyle = '#cfc4ae';
  ctx.beginPath();
  ctx.moveTo(x - 34, GROUND_Y);
  ctx.lineTo(x - 22, 330);
  ctx.lineTo(x + 22, 330);
  ctx.lineTo(x + 34, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8e3b34';
  ctx.fillRect(x - 30, 470, 60, 26);
  ctx.fillRect(x - 26, 390, 52, 24);
  // Gallery railing.
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 34, 330);
  ctx.lineTo(x + 34, 330);
  ctx.moveTo(x - 30, 318);
  ctx.lineTo(x + 30, 318);
  for (let i = -3; i <= 3; i += 1) {
    ctx.moveTo(x + i * 9, 330);
    ctx.lineTo(x + i * 9, 318);
  }
  ctx.stroke();
  // Lamp room: dark when unlit, blazing when lit.
  const lit = world.lit;
  ctx.fillStyle = lit ? '#ffd97a' : '#20242f';
  ctx.fillRect(x - 24, 286, 48, 34);
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 24, 286, 48, 34);
  ctx.beginPath();
  ctx.moveTo(x - 28, 286);
  ctx.lineTo(x, 268);
  ctx.lineTo(x + 28, 286);
  ctx.closePath();
  ctx.fillStyle = '#3a3f52';
  ctx.fill();
  if (lit) {
    // The beam sweeps slowly across the sea.
    const angle = Math.sin(time * 0.5) * 0.9;
    const bx = x + Math.cos(angle) * 340;
    const by = 300 + Math.abs(Math.sin(angle)) * 130;
    const beam = ctx.createLinearGradient(x, 300, bx, by);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, 292);
    ctx.lineTo(bx, by - 26);
    ctx.lineTo(bx, by + 26);
    ctx.lineTo(x, 312);
    ctx.closePath();
    ctx.fill();
    // Glow around the lamp room.
    const glow = ctx.createRadialGradient(x, 300, 8, x, 300, 120);
    glow.addColorStop(0, 'rgba(255, 215, 120, 0.7)');
    glow.addColorStop(1, 'rgba(255, 215, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, 180, 240, 240);
  }
  // Door at the tower base.
  ctx.fillStyle = '#4a3226';
  ctx.fillRect(x - 12, GROUND_Y - 42, 24, 42);
}

function cottage(ctx, world) {
  const x = 190;
  const y = GROUND_Y;
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x, y - 110, 150, 110);
  // Roof.
  ctx.fillStyle = '#3a2c22';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 108);
  ctx.lineTo(x + 75, y - 168);
  ctx.lineTo(x + 164, y - 108);
  ctx.closePath();
  ctx.fill();
  // Warm window.
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(x + 22, y - 82, 34, 30);
  ctx.fillStyle = '#ffca6a';
  ctx.globalAlpha = 0.25;
  ctx.fillRect(x + 8, y - 96, 62, 58);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#2a2a33';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 22, y - 82, 34, 30);
  ctx.beginPath();
  ctx.moveTo(x + 39, y - 82);
  ctx.lineTo(x + 39, y - 52);
  ctx.moveTo(x + 22, y - 67);
  ctx.lineTo(x + 56, y - 67);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(x + 96, y - 72, 34, 72);
  // Chimney with a wisp of smoke.
  ctx.fillStyle = '#4a3a30';
  ctx.fillRect(x + 118, y - 158, 18, 46);
  ctx.fillStyle = 'rgba(200, 200, 210, 0.35)';
  ctx.beginPath();
  ctx.arc(x + 127, y - 172, 8, 0, Math.PI * 2);
  ctx.arc(x + 133, y - 188, 11, 0, Math.PI * 2);
  ctx.fill();
}

function chest(ctx, world, time) {
  const x = 610;
  const y = GROUND_Y;
  const open = world.chest;
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x - 42, y - 34, 84, 34);
  ctx.beginPath();
  ctx.arc(x, y - 34, 42, Math.PI, 0);
  ctx.fillStyle = '#7d5a30';
  ctx.fill();
  if (open) {
    // Lid swung back.
    ctx.fillStyle = '#5a3d20';
    ctx.beginPath();
    ctx.moveTo(x - 42, y - 34);
    ctx.lineTo(x - 78, y - 66);
    ctx.lineTo(x - 36, y - 76);
    ctx.lineTo(x, y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 120, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bands and lock.
  ctx.strokeStyle = '#2f2a24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 76);
  ctx.lineTo(x - 22, y);
  ctx.moveTo(x + 22, y - 76);
  ctx.lineTo(x + 22, y);
  ctx.stroke();
  if (!open) {
    ctx.fillStyle = '#d8b45a';
    ctx.beginPath();
    ctx.arc(x, y - 30, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f2a24';
    ctx.beginPath();
    ctx.arc(x, y - 30, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBram(ctx, world, time) {
  const x = 330;
  const y = GROUND_Y;
  const bob = Math.sin(time * 1.4) * 1.5;
  // Cloak.
  ctx.fillStyle = '#3d4a63';
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x - 13, y - 62 + bob);
  ctx.lineTo(x + 13, y - 62 + bob);
  ctx.lineTo(x + 20, y);
  ctx.closePath();
  ctx.fill();
  // Head and beard.
  ctx.fillStyle = '#d8b48f';
  ctx.beginPath();
  ctx.arc(x, y - 72 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 66 + bob);
  ctx.lineTo(x + 11, y - 66 + bob);
  ctx.lineTo(x, y - 42 + bob);
  ctx.closePath();
  ctx.fill();
  // Hood.
  ctx.fillStyle = '#2c3850';
  ctx.beginPath();
  ctx.arc(x, y - 76 + bob, 14, Math.PI, 0);
  ctx.fill();
  // Staff with a small lantern.
  ctx.strokeStyle = '#5a4028';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 24, y);
  ctx.lineTo(x + 24, y - 78 + bob);
  ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(x + 24, y - 84 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(x + 24, y - 84 + bob, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawMara(ctx, world, time) {
  const x = world.mara.x;
  const y = GROUND_Y;
  const walking = world.mara.walking;
  const bob = walking ? Math.abs(Math.sin(time * 9)) * 4 : Math.sin(time * 1.8) * 1.5;
  const lean = walking ? world.mara.facing * 4 : 0;
  // Red cloak — she reads by silhouette against the dark cliff.
  ctx.fillStyle = '#a83a32';
  ctx.beginPath();
  ctx.moveTo(x - 15, y);
  ctx.lineTo(x - 10 + lean, y - 48 + bob);
  ctx.lineTo(x + 10 + lean, y - 48 + bob);
  ctx.lineTo(x + 15, y);
  ctx.closePath();
  ctx.fill();
  // Head and hood.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x + lean, y - 56 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8e2f28';
  ctx.beginPath();
  ctx.arc(x + lean, y - 59 + bob, 11, Math.PI, 0);
  ctx.fill();
  // Her little lantern swings as she walks.
  const swing = walking ? Math.sin(time * 9) * 6 : Math.sin(time * 1.8) * 2;
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 40 + bob);
  ctx.lineTo(x + 20 + swing, y - 26 + bob);
  ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.arc(x + 20 + swing, y - 22 + bob, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 200, 100, 0.22)';
  ctx.beginPath();
  ctx.arc(x + 20 + swing, y - 22 + bob, 16, 0, Math.PI * 2);
  ctx.fill();
}

function hotspotRing(ctx, spot, hovered, time) {
  const pulse = 0.5 + Math.sin(time * 2.2) * 0.2;
  ctx.strokeStyle = hovered ? `rgba(255, 220, 130, ${0.95})` : `rgba(255, 220, 130, ${pulse})`;
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  // A small sparkle above the hotspot so it reads as usable.
  const sx = spot.x;
  const sy = spot.y - spot.r * 0.62 + Math.sin(time * 2.2) * 3;
  ctx.fillStyle = hovered ? '#ffe9a8' : `rgba(255, 233, 168, ${0.65 + pulse * 0.3})`;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 8);
  ctx.lineTo(sx + 2.5, sy - 2.5);
  ctx.lineTo(sx + 8, sy);
  ctx.lineTo(sx + 2.5, sy + 2.5);
  ctx.lineTo(sx, sy + 8);
  ctx.lineTo(sx - 2.5, sy + 2.5);
  ctx.lineTo(sx - 8, sy);
  ctx.lineTo(sx - 2.5, sy - 2.5);
  ctx.closePath();
  ctx.fill();
  if (hovered) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, spot.x, spot.y - spot.r * 0.62 - 16);
  }
}

function rain(ctx, time) {
  ctx.strokeStyle = 'rgba(170, 190, 230, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 70; i += 1) {
    const speed = 520 + hash(5, i) * 260;
    const x0 = (hash(2, i) * (VIEW.width + 200) + time * 60) % (VIEW.width + 200) - 100;
    const y0 = (hash(3, i) * VIEW.height + time * speed) % VIEW.height;
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 - 8, y0 + 18);
  }
  ctx.stroke();
}

export function render(ctx, world, time, hoveredId) {
  sky(ctx, world.lit);
  sea(ctx, time, world.lit);
  cliff(ctx);
  cottage(ctx, world);
  chest(ctx, world, time);
  lighthouse(ctx, world, time);
  drawBram(ctx, world, time);
  drawMara(ctx, world, time);
  for (const spot of Object.values(HOTSPOTS)) {
    hotspotRing(ctx, spot, hoveredId === spot.id, time);
  }
  rain(ctx, time);
  // A vignette so the scene has one clear focal point: the lamp.
  const vg = ctx.createRadialGradient(1010, 300, 200, 640, 360, 900);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (world.won) {
    ctx.fillStyle = 'rgba(10, 14, 30, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The light is back.', VIEW.width / 2, 300);
    ctx.font = '21px Georgia, serif';
    ctx.fillStyle = '#e8ecff';
    ctx.fillText('The ships can see the shore again — and Mara kept the light.', VIEW.width / 2, 340);
  }
}
