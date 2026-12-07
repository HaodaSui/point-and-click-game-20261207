// The Last Light of Marrow Bay — entry point. Owns the canvas, the render loop,
// mouse input and the fixed screenshot states (?shot=start|play|puzzle|end).

import { VIEW, SHOTS, LINES } from './config.js';
import { paintScene, paintTitle, paintWin } from './art.js';
import { freshState, applyShot, hotspotAt, inventoryAt, clickHotspot, clickInventory } from './world.js';
import { playSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shot = shotName && SHOTS[shotName] ? SHOTS[shotName] : null;

// A shot freezes the scene clock so a screenshot is the same on every run;
// live play runs on the wall clock.
const frozenTime = shot ? shot.time : null;

// In a fixed screenshot the page is exactly the canvas: hide the page hint so
// no strip of page background shows under the game.
if (shot) {
  const hint = document.getElementById('hint');
  if (hint) hint.style.display = 'none';
}
const startedAt = performance.now();

const state = applyShot(freshState(), shot);
let hovered = null;

// Debug handle for play-testing: window.__marrowState mirrors the live state.
window.__marrowState = state;

function now() {
  return frozenTime !== null ? frozenTime : (performance.now() - startedAt) / 1000;
}

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const time = now();
  if (state.screen === 'title') paintTitle(ctx, time);
  else if (state.screen === 'win') paintWin(ctx, time);
  else paintScene(ctx, state, hovered, time);
  canvas.style.cursor = hovered ? 'pointer' : 'default';
  if (frozenTime === null) requestAnimationFrame(draw);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('mousemove', (event) => {
  if (state.screen !== 'play') {
    hovered = null;
    return;
  }
  const point = canvasPoint(event);
  hovered = hotspotAt(point.x, point.y)
    || (inventoryAt(state, point.x, point.y) ? 'inventory' : null);
  if (frozenTime === null) draw();
});

canvas.addEventListener('click', (event) => {
  if (state.screen === 'title') {
    state.screen = 'play';
    state.line = LINES.intro;
    playSound('success');
    draw();
    return;
  }
  if (state.screen === 'win') {
    Object.assign(state, freshState(), { screen: 'play' });
    draw();
    return;
  }
  const point = canvasPoint(event);
  const item = inventoryAt(state, point.x, point.y);
  if (item) {
    playSound(clickInventory(state, item));
    draw();
    return;
  }
  const hotspot = hotspotAt(point.x, point.y);
  if (hotspot) {
    const sound = clickHotspot(state, hotspot);
    if (sound) playSound(sound);
    draw();
  }
});

// Keyboard: Tab cycles the hotspots, Enter clicks the focused one.
const focusOrder = ['lantern', 'oilcan', 'drawer', 'chart', 'window', 'cat'];
let focusIndex = -1;
window.addEventListener('keydown', (event) => {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    state.screen = 'play';
    state.line = LINES.intro;
    draw();
    return;
  }
  if (state.screen !== 'play') return;
  if (event.key === 'Tab') {
    event.preventDefault();
    focusIndex = (focusIndex + 1) % focusOrder.length;
    hovered = focusOrder[focusIndex];
    draw();
  } else if (event.key === 'Enter' && hovered && hovered !== 'inventory') {
    const sound = clickHotspot(state, hovered);
    if (sound) playSound(sound);
    draw();
  }
});

draw();
