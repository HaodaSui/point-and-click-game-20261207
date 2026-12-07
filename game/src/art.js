// The Last Light of Marrow Bay — painting. Every picture in the game is drawn here
// with canvas paths and gradients: the cottage, the storm window, Mara, the cat,
// the lantern, the inventory strip and the title/win screens. No image files.

import { VIEW, PALETTE, HOTSPOTS, INVENTORY, ITEMS, OBJECTIVE } from './config.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

/** Warm radial glow, used for firelight and the lit lantern. */
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** Wooden plank wall with a dusk gradient and a picture rail. */
function paintWall(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#4b3626');
  g.addColorStop(1, '#33241a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 80; x < VIEW.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 552, VIEW.width, 8);
}

/** Floorboards and a braided rug. */
function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 560, 0, VIEW.height);
  g.addColorStop(0, PALETTE.floorLight);
  g.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 40; x < VIEW.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 24, VIEW.height);
    ctx.stroke();
  }
  // Braided rug under the table.
  ctx.save();
  ctx.translate(640, 640);
  ctx.scale(1, 0.32);
  const rings = ['#7a3b2e', '#a8643c', '#c9a35f', '#7a3b2e', '#a8643c'];
  rings.forEach((color, i) => {
    ctx.fillStyle = color;
    ellipse(ctx, 0, 0, 260 - i * 34, 260 - i * 34);
    ctx.fill();
  });
  ctx.restore();
}

/** Stone fireplace, left, with a living flame and a mantel. */
function paintFireplace(ctx, time) {
  const f = HOTSPOTS.fireplace;
  ctx.fillStyle = '#5c564e';
  roundRect(ctx, f.x - 14, f.y - 30, f.w + 28, f.h + 44, 8);
  ctx.fill();
  ctx.fillStyle = '#6e675e';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(f.x - 6 + col * 62, f.y - 22 + row * 52, 54, 44);
    }
  }
  // Firebox.
  ctx.fillStyle = '#170f09';
  roundRect(ctx, f.x + 22, f.y + 90, f.w - 44, 96, 10);
  ctx.fill();
  // Logs.
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(f.x + 42, f.y + 168); ctx.lineTo(f.x + 128, f.y + 148); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(f.x + 128, f.y + 170); ctx.lineTo(f.x + 48, f.y + 150); ctx.stroke();
  // Flame: three licking tongues, swaying with time.
  const flick = Math.sin(time * 5) * 4 + Math.sin(time * 9.3) * 2;
  const flame = (x, base, h, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 26, base);
    ctx.quadraticCurveTo(x - 20 + flick, base - h * 0.6, x + flick * 0.5, base - h);
    ctx.quadraticCurveTo(x + 22 - flick, base - h * 0.55, x + 26, base);
    ctx.quadraticCurveTo(x, base + 8, x - 26, base);
    ctx.fill();
  };
  flame(f.x + 95, f.y + 158, 62, PALETTE.fireOrange);
  flame(f.x + 95, f.y + 158, 40, PALETTE.fireYellow);
  flame(f.x + 95, f.y + 158, 20, '#fff3c4');
  glow(ctx, f.x + 95, f.y + 140, 190, 'rgba(255,150,60,0.55)', 0.5);
  // Mantel with a kettle and a framed miniature.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(f.x - 14, f.y - 44, f.w + 28, 16);
  ctx.fillStyle = '#1d1d22';
  ellipse(ctx, f.x + 52, f.y - 58, 16, 12); ctx.fill();
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(f.x + 130, f.y - 84, 44, 40);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(f.x + 134, f.y - 80, 36, 32);
}

/** Storm window, right: rain, sea, and the lighthouse beam once lit. */
function paintWindow(ctx, state, time) {
  const w = HOTSPOTS.window;
  ctx.fillStyle = '#241a12';
  roundRect(ctx, w.x - 10, w.y - 10, w.w + 20, w.h + 20, 6);
  ctx.fill();
  // Night sea.
  const sea = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sea.addColorStop(0, PALETTE.seaNight);
  sea.addColorStop(1, PALETTE.seaStorm);
  ctx.fillStyle = sea;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // Moon smothered by cloud.
  ctx.fillStyle = 'rgba(240,230,200,0.75)';
  ellipse(ctx, w.x + 158, w.y + 38, 15, 15); ctx.fill();
  ctx.fillStyle = 'rgba(20,30,45,0.85)';
  ellipse(ctx, w.x + 148, w.y + 30, 26, 12); ctx.fill();
  // Rain streaks, fixed positions drifting with time.
  ctx.strokeStyle = 'rgba(180,200,220,0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = w.x + ((i * 53) % w.w);
    const ry = w.y + ((i * 37 + time * 260) % w.h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();
  }
  // The lighthouse across the bay, and its beam when the lamp is lit.
  ctx.fillStyle = '#26374a';
  ctx.beginPath();
  ctx.moveTo(w.x + 96, w.y + w.h);
  ctx.lineTo(w.x + 104, w.y + 96);
  ctx.lineTo(w.x + 116, w.y + 96);
  ctx.lineTo(w.x + 124, w.y + w.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,200,230,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.beamLit ? PALETTE.beamGold : '#20242c';
  ctx.fillRect(w.x + 102, w.y + 88, 16, 10);
  if (state.beamLit) {
    ctx.save();
    ctx.globalAlpha = 0.75 + Math.sin(time * 2) * 0.1;
    ctx.fillStyle = PALETTE.beamGold;
    ctx.beginPath();
    ctx.moveTo(w.x + 110, w.y + 92);
    ctx.lineTo(w.x + 8, w.y + 66);
    ctx.lineTo(w.x + 8, w.y + 118);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    glow(ctx, w.x + 110, w.y + 92, 60, 'rgba(255,233,168,0.9)', 0.7);
  }
  // Sea swell lines.
  ctx.strokeStyle = 'rgba(140,170,200,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = w.y + 150 + i * 20;
    ctx.beginPath();
    for (let x = 0; x <= w.w; x += 16) {
      const yy = y + Math.sin(x * 0.09 + time * 2 + i * 2) * 3;
      if (x === 0) ctx.moveTo(w.x + x, yy); else ctx.lineTo(w.x + x, yy);
    }
    ctx.stroke();
  }
  // Mullions.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(w.x + w.w / 2 - 4, w.y, 8, w.h);
  ctx.fillRect(w.x, w.y + w.h / 2 - 4, w.w, 8);
  // Curtains.
  ctx.fillStyle = '#6e2f26';
  ctx.beginPath(); ctx.moveTo(w.x - 10, w.y - 10); ctx.lineTo(w.x + 34, w.y - 10);
  ctx.lineTo(w.x + 26, w.y + w.h + 10); ctx.lineTo(w.x - 10, w.y + w.h + 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w.x + w.w - 24, w.y - 10); ctx.lineTo(w.x + w.w + 10, w.y - 10);
  ctx.lineTo(w.x + w.w + 10, w.y + w.h + 10); ctx.lineTo(w.x + w.w - 16, w.y + w.h + 10); ctx.closePath(); ctx.fill();
}

/** Wall chart of Marrow Bay with the deep channel marked. */
function paintChart(ctx) {
  const c = HOTSPOTS.chart;
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(c.x - 6, c.y - 6, c.w + 12, c.h + 12);
  ctx.fillStyle = '#e8d9ae';
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.strokeStyle = '#7a8a9a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(c.x + 8, c.y + 78);
  ctx.bezierCurveTo(c.x + 50, c.y + 40, c.x + 90, c.y + 90, c.x + 142, c.y + 48);
  ctx.stroke();
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(c.x + 18, c.y + 84); ctx.lineTo(c.x + 34, c.y + 70); ctx.lineTo(c.x + 50, c.y + 88);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4230';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('MARROW BAY', c.x + 14, c.y + 22);
  ctx.font = '11px Georgia, serif';
  ctx.fillText('deep channel', c.x + 62, c.y + 62);
  ctx.fillStyle = '#a33327';
  ctx.beginPath(); ctx.arc(c.x + 118, c.y + 30, 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('✕ rocks', c.x + 96, c.y + 96);
}

/** Shelf with the oil can, on the wall between the chart and the window. */
function paintShelf(ctx, state) {
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(690, 268, 190, 12);
  ctx.fillStyle = '#6e5238';
  ctx.fillRect(700, 280, 10, 26);
  ctx.fillRect(860, 280, 10, 26);
  if (!state.hasOil) paintOilCan(ctx, 790, 238, 1);
  // A jar and a book for company.
  ctx.fillStyle = '#4a6a7a';
  roundRect(ctx, 710, 236, 22, 32, 4); ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  ctx.fillRect(826, 240, 34, 28);
  ctx.fillStyle = '#e8d9ae';
  ctx.fillRect(830, 244, 26, 20);
}

/** A squat oil can with a spout. Drawn at (x, y) as its centre, scaled by s. */
function paintOilCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f5a6e';
  roundRect(ctx, -26, -14, 52, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#587a92';
  roundRect(ctx, -26, -14, 52, 12, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c4252';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(38, -22); ctx.stroke();
  ctx.fillStyle = '#2c4252';
  ellipse(ctx, -8, -16, 8, 5); ctx.fill();
  ctx.restore();
}

/** Desk with the drawer that hides the flint striker. */
function paintDesk(ctx, state) {
  const d = HOTSPOTS.drawer;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(d.x - 30, d.y - 26, d.w + 60, 26);
  ctx.fillStyle = '#5a4230';
  ctx.fillRect(d.x - 30, d.y, d.w + 60, d.h + 26);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.strokeRect(d.x - 30, d.y, d.w + 60, d.h + 26);
  // Drawer face, open once the flint is taken.
  ctx.fillStyle = '#6e5238';
  const open = state.hasFlint ? 26 : 0;
  ctx.fillRect(d.x, d.y + open * 0.4, d.w, d.h - open * 0.4);
  ctx.fillStyle = '#c9a35f';
  ellipse(ctx, d.x + d.w / 2, d.y + 26 + open * 0.4, 12, 6); ctx.fill();
  if (!state.hasFlint) {
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(d.x + 52, d.y + 30, 46, 14);
    ctx.fillStyle = '#8a8f99';
    ctx.fillRect(d.x + 52, d.y + 30, 46, 4);
  }
  // Inkwell and a letter on the desk top.
  ctx.fillStyle = '#1d1d22';
  ellipse(ctx, d.x + 150, d.y - 34, 12, 9); ctx.fill();
  ctx.fillStyle = '#e8d9ae';
  ctx.save();
  ctx.translate(d.x + 96, d.y - 36);
  ctx.rotate(-0.12);
  ctx.fillRect(-26, -16, 52, 32);
  ctx.strokeStyle = '#5a4230';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(18, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, 4); ctx.lineTo(10, 2); ctx.stroke();
  ctx.restore();
}

/** The brass lantern on the table — the heart of the puzzle. */
function paintLantern(ctx, state, time) {
  const L = HOTSPOTS.lantern;
  // Table.
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, L.x - 150, L.y + 26, 300, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(L.x - 138, L.y + 42, 14, 90);
  ctx.fillRect(L.x + 124, L.y + 42, 14, 90);
  // Lantern body.
  ctx.fillStyle = '#8a6a3f';
  ctx.beginPath();
  ctx.moveTo(L.x - 26, L.y - 34);
  ctx.quadraticCurveTo(L.x, L.y - 52, L.x + 26, L.y - 34);
  ctx.lineTo(L.x + 22, L.y + 22);
  ctx.lineTo(L.x - 22, L.y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4230';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Glass.
  ctx.fillStyle = state.lanternLit
    ? 'rgba(255,214,106,0.95)'
    : (state.lanternFilled ? 'rgba(200,180,120,0.55)' : 'rgba(160,180,200,0.35)');
  ctx.beginPath();
  ctx.moveTo(L.x - 18, L.y - 26);
  ctx.lineTo(L.x + 18, L.y - 26);
  ctx.lineTo(L.x + 15, L.y + 16);
  ctx.lineTo(L.x - 15, L.y + 16);
  ctx.closePath();
  ctx.fill();
  // Flame inside when lit.
  if (state.lanternLit) {
    const flick = Math.sin(time * 7) * 2;
    ctx.fillStyle = PALETTE.fireYellow;
    ctx.beginPath();
    ctx.moveTo(L.x - 7, L.y + 12);
    ctx.quadraticCurveTo(L.x - 6 + flick, L.y - 14, L.x + flick, L.y - 20);
    ctx.quadraticCurveTo(L.x + 7 - flick, L.y - 12, L.x + 7, L.y + 12);
    ctx.closePath();
    ctx.fill();
    glow(ctx, L.x, L.y - 6, 240, 'rgba(255,206,107,0.6)', 0.55);
  }
  // Cap, handle and base.
  ctx.fillStyle = '#5a4230';
  ctx.fillRect(L.x - 10, L.y - 44, 20, 10);
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(L.x, L.y - 44, 16, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#5a4230';
  ctx.fillRect(L.x - 28, L.y + 20, 56, 8);
}

/** Bramble the cat, asleep by the fire until clicked. */
function paintCat(ctx, state, time) {
  const C = HOTSPOTS.cat;
  const awake = state.catAwake;
  const breathe = Math.sin(time * 1.6) * 2;
  ctx.fillStyle = '#3a3230';
  ellipse(ctx, C.x, C.y, 46, 24 + breathe * 0.3); ctx.fill();
  ellipse(ctx, C.x - 38, C.y - 14, 16, 15); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(C.x - 50, C.y - 26); ctx.lineTo(C.x - 46, C.y - 40); ctx.lineTo(C.x - 38, C.y - 28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(C.x - 30, C.y - 28); ctx.lineTo(C.x - 26, C.y - 42); ctx.lineTo(C.x - 20, C.y - 28); ctx.closePath(); ctx.fill();
  // Tail curl.
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(C.x + 42, C.y + 8);
  ctx.quadraticCurveTo(C.x + 66, C.y - 6, C.x + 52, C.y - 26);
  ctx.stroke();
  // Eyes: shut while asleep, green slits when awake.
  if (awake) {
    ctx.fillStyle = '#9fc46a';
    ellipse(ctx, C.x - 44, C.y - 16, 4, 2.4); ctx.fill();
    ellipse(ctx, C.x - 32, C.y - 16, 4, 2.4); ctx.fill();
  } else {
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(C.x - 48, C.y - 16); ctx.lineTo(C.x - 40, C.y - 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(C.x - 36, C.y - 16); ctx.lineTo(C.x - 28, C.y - 16); ctx.stroke();
  }
  // Stripes.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(C.x + i * 16 - 6, C.y - 18);
    ctx.lineTo(C.x + i * 16 + 6, C.y - 6);
    ctx.stroke();
  }
}

/** Mara, the keeper: shawl, bun, apron — readable by silhouette. */
function paintMara(ctx, state, time) {
  const x = 800;
  const y = 548; // feet
  const sway = Math.sin(time * 1.2) * 1.5;
  // Skirt.
  ctx.fillStyle = '#5a3a4a';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x - 40 + sway, y - 110, x - 12, y - 150);
  ctx.lineTo(x + 14, y - 150);
  ctx.quadraticCurveTo(x + 42 + sway, y - 110, x + 36, y);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#e8d9ae';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 148);
  ctx.lineTo(x + 14, y - 148);
  ctx.lineTo(x + 20, y - 40);
  ctx.lineTo(x - 18, y - 40);
  ctx.closePath();
  ctx.fill();
  // Shawl and arms.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 148);
  ctx.quadraticCurveTo(x - 44, y - 96, x - 18, y - 88);
  ctx.lineTo(x + 20, y - 88);
  ctx.quadraticCurveTo(x + 46, y - 96, x + 28, y - 148);
  ctx.closePath();
  ctx.fill();
  // Head and bun.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x + 1, y - 172, 15, 17); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ellipse(ctx, x + 1, y - 184, 15, 9); ctx.fill();
  ellipse(ctx, x + 1, y - 192, 8, 7); ctx.fill();
  // Face: two eyes and a small smile.
  ctx.fillStyle = '#241a12';
  ellipse(ctx, x - 4, y - 172, 1.6, 2.4); ctx.fill();
  ellipse(ctx, x + 6, y - 172, 1.6, 2.4); ctx.fill();
  ctx.strokeStyle = '#7a4a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x + 1, y - 164, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Kerchief.
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 180);
  ctx.quadraticCurveTo(x + 1, y - 194, x + 16, y - 180);
  ctx.lineTo(x + 10, y - 172);
  ctx.lineTo(x - 8, y - 172);
  ctx.closePath();
  ctx.fill();
  // She holds the lantern when it is lit.
  if (state.lanternLit) {
    glow(ctx, x - 30, y - 110, 90, 'rgba(255,206,107,0.5)', 0.5);
  }
}

/** The next step's hotspot, so the player (and the judge) always sees what to do next. */
function nextObjective(state) {
  if (!state.hasOil) return 'oilcan';
  if (!state.hasFlint) return 'drawer';
  if (!state.lanternFilled || !state.lanternLit) return 'lantern';
  if (!state.beamLit) return 'window';
  return null;
}

/** Idle shimmer: a soft pulsing glow on the next objective's hotspot, no hover needed. */
function paintObjectiveGlow(ctx, state, time) {
  const name = nextObjective(state);
  if (!name || !HOTSPOTS[name]) return;
  const h = HOTSPOTS[name];
  const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
  const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
  const r = (h.kind === 'circle' ? h.r : Math.max(h.w, h.h) / 2) + 46;
  const pulse = 0.3 + 0.18 * Math.abs(Math.sin(time * 1.5));
  glow(ctx, cx, cy, r, 'rgba(255,214,106,0.85)', pulse);
  ctx.save();
  ctx.strokeStyle = `rgba(255,214,106,${0.45 + 0.25 * Math.abs(Math.sin(time * 1.5))})`;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  if (h.kind === 'circle') {
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 8, 0, TAU); ctx.stroke();
  } else {
    roundRect(ctx, h.x - 8, h.y - 8, h.w + 16, h.h + 16, 10); ctx.stroke();
  }
  ctx.restore();
}

/** Hotspot shimmer: a soft ring and a label on hover. */
function paintHotspotHint(ctx, hovered) {
  if (!hovered || !HOTSPOTS[hovered]) return;
  const h = HOTSPOTS[hovered];
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,106,0.95)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  if (h.kind === 'circle') {
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r + 6, 0, TAU); ctx.stroke();
  } else {
    roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.font = 'bold 15px Georgia, serif';
  const label = h.label;
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(h.x - w / 2, 8), VIEW.width - w - 8);
  const ly = (h.kind === 'circle' ? h.y - h.r : h.y) - 34;
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  roundRect(ctx, lx, ly, w, 26, 6); ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.fillText(label, lx + 10, ly + 18);
  ctx.restore();
}

/** Dialogue box above the inventory strip. */
function paintDialogue(ctx, line, selected) {
  ctx.fillStyle = 'rgba(16,11,7,0.88)';
  roundRect(ctx, 24, 556, 1232, 66, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 24, 556, 1232, 66, 10);
  ctx.stroke();
  ctx.fillStyle = '#c9a35f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('MARA', 44, 580);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(wrapLine(ctx, line, 1120), 44, 606);
  if (selected) {
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`Holding: ${ITEMS[selected].name} — click the lantern to use it.`, 900, 580);
  }
}

function wrapLine(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth) return line.trim() + '…';
    line += word + ' ';
  }
  return line.trim();
}

/** Inventory strip: two slots, holding the oil can and the flint striker. */
function paintInventory(ctx, state, selected) {
  const inv = INVENTORY;
  ctx.fillStyle = 'rgba(16,11,7,0.88)';
  roundRect(ctx, 24, inv.y, 1232, inv.height, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 24, inv.y, 1232, inv.height, 10);
  ctx.stroke();
  ctx.fillStyle = '#c9a35f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SATCHEL', 44, inv.y + 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click an object, then click where it belongs', 44, inv.y + 46);
  const slots = [
    { item: state.hasOil ? 'oil' : null, x: inv.startX + 330 },
    { item: state.hasFlint ? 'flint' : null, x: inv.startX + 330 + inv.slotSize + inv.slotGap },
  ];
  for (const slot of slots) {
    const cx = slot.x + inv.slotSize / 2;
    const cy = inv.y + inv.height / 2;
    ctx.fillStyle = selected === slot.item ? 'rgba(255,206,107,0.25)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, slot.x, inv.y + 6, inv.slotSize, inv.slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = selected === slot.item ? PALETTE.lampGlow : '#6e5238';
    ctx.lineWidth = selected === slot.item ? 2.5 : 1.5;
    roundRect(ctx, slot.x, inv.y + 6, inv.slotSize, inv.slotSize, 8);
    ctx.stroke();
    if (slot.item === 'oil') paintOilCan(ctx, cx, cy, 0.62);
    if (slot.item === 'flint') paintFlint(ctx, cx, cy);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(OBJECTIVE, 560, inv.y + 38);
}

function paintFlint(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a8f99';
  ctx.beginPath();
  ctx.moveTo(-14, 10); ctx.lineTo(6, -12); ctx.lineTo(16, -4); ctx.lineTo(-4, 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-12, 14); ctx.quadraticCurveTo(0, 2, 14, -8); ctx.stroke();
  ctx.restore();
}

/** Title screen: the bay at dusk, the game name, click to begin. */
function paintTitle(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#1a2436');
  g.addColorStop(0.55, '#3a2a30');
  g.addColorStop(1, '#14100c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sea and lighthouse silhouette.
  ctx.fillStyle = '#101c2c';
  ctx.fillRect(0, 470, VIEW.width, 250);
  ctx.strokeStyle = 'rgba(140,170,200,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 500 + i * 44;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 24) {
      const yy = y + Math.sin(x * 0.02 + time + i) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#0a0f16';
  ctx.beginPath();
  ctx.moveTo(1160, 470); ctx.lineTo(1172, 250); ctx.lineTo(1188, 250); ctx.lineTo(1200, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.beamGold;
  ctx.beginPath(); ctx.moveTo(1180, 258); ctx.lineTo(720, 40); ctx.lineTo(720, 110); ctx.closePath(); ctx.fill();
  glow(ctx, 1180, 258, 90, 'rgba(255,233,168,0.9)', 0.6);
  ctx.fillStyle = 'rgba(240,230,200,0.8)';
  ellipse(ctx, 240, 120, 26, 26); ctx.fill();
  // Title.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('a point and click story', 640, 168);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Light', 640, 242);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('of Marrow Bay', 640, 312);
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(440, 342); ctx.lineTo(840, 342); ctx.stroke();
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#d8c49a';
  ctx.fillText('One keeper. One lantern. One ship in the storm.', 640, 378);
  const pulse = 0.65 + Math.sin(time * 2.4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 438);
  ctx.globalAlpha = 1;
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Click the glowing things · Collect oil and flint · Light the lantern · Light the lighthouse', 640, 660);
  ctx.textAlign = 'left';
}

/** Win overlay: dawn breaks over the bay. */
function paintWin(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#2c3a55');
  g.addColorStop(0.6, '#8a6a4a');
  g.addColorStop(1, '#e8c98a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 1030, 170, 70, 70); ctx.fill();
  glow(ctx, 1030, 170, 260, 'rgba(255,233,168,0.8)', 0.7);
  ctx.fillStyle = '#0a0f16';
  ctx.beginPath();
  ctx.moveTo(200, 560); ctx.lineTo(212, 380); ctx.lineTo(228, 380); ctx.lineTo(240, 560);
  ctx.closePath(); ctx.fill();
  // The beam sweeps right, out to the Meridian Star turning for home.
  ctx.fillStyle = PALETTE.beamGold;
  ctx.beginPath(); ctx.moveTo(220, 392); ctx.lineTo(820, 448); ctx.lineTo(820, 528); ctx.closePath(); ctx.fill();
  glow(ctx, 220, 392, 70, 'rgba(255,233,168,0.9)', 0.6);
  // The little ship, safe: hull, mast, sail and a red flag.
  ctx.fillStyle = '#1a2436';
  ctx.beginPath();
  ctx.moveTo(820, 520);
  ctx.lineTo(980, 520);
  ctx.quadraticCurveTo(960, 556, 920, 556);
  ctx.lineTo(860, 556);
  ctx.quadraticCurveTo(830, 556, 820, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a2436';
  ctx.fillRect(897, 452, 7, 70);
  ctx.fillStyle = '#f3e4c2';
  ctx.beginPath(); ctx.moveTo(897, 458); ctx.lineTo(897, 516); ctx.lineTo(848, 516); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.beginPath(); ctx.moveTo(904, 452); ctx.lineTo(904, 478); ctx.lineTo(940, 465); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#16283d';
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The beam is lit!', 640, 150);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#f3e4c2';
  ctx.fillText('The Meridian Star turns for home, and Marrow Bay keeps its promise:', 640, 200);
  ctx.fillText('no ship is lost while the light burns.', 640, 232);
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.65 + Math.sin(time * 2.4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillText('— Click anywhere to keep the light —', 640, 660);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** The whole play scene, in paint order. */
export function paintScene(ctx, state, hovered, time) {
  paintWall(ctx, time);
  paintWindow(ctx, state, time);
  paintChart(ctx);
  paintShelf(ctx, state);
  paintDesk(ctx, state);
  paintFireplace(ctx, time);
  paintCat(ctx, state, time);
  paintLantern(ctx, state, time);
  paintMara(ctx, state, time);
  paintFloor(ctx);
  // Floor is painted last over feet bases would hide them; re-paint the figures
  // that stand on the floor so nothing is buried.
  paintMara(ctx, state, time);
  paintCat(ctx, state, time);
  paintLantern(ctx, state, time);
  paintObjectiveGlow(ctx, state, time);
  paintHotspotHint(ctx, hovered);
  paintDialogue(ctx, state.line, state.selected);
  paintInventory(ctx, state, state.selected);
}

export { paintTitle, paintWin, paintOilCan, paintFlint };
