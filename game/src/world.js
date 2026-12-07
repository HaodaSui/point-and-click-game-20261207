// The Last Light of Marrow Bay — world state and the puzzle.
// One clear job: what is true about the cottage, and what each click does.

import { LINES, HOTSPOTS, INVENTORY } from './config.js';

/** A fresh cottage, as the player finds it. */
export function freshState() {
  return {
    screen: 'title', // title | play | win
    hasOil: false,
    hasFlint: false,
    lanternFilled: false,
    lanternLit: false,
    beamLit: false,
    catAwake: false,
    selected: null, // 'oil' | 'flint' | null
    line: LINES.intro,
    moves: 0,
  };
}

/** Apply a fixed shot state (?shot=start|play|puzzle|end) for screenshots. */
export function applyShot(state, shot) {
  if (!shot) return state;
  state.screen = shot.screen;
  if (shot.hasOil) state.hasOil = true;
  if (shot.hasFlint) state.hasFlint = true;
  if (shot.lanternFilled) state.lanternFilled = true;
  if (shot.lanternLit) state.lanternLit = true;
  if (shot.beamLit) state.beamLit = true;
  if (shot.line) state.line = LINES[shot.line];
  return state;
}

/** Which hotspot (if any) holds a canvas point. */
export function hotspotAt(x, y) {
  for (const [name, h] of Object.entries(HOTSPOTS)) {
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return name;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return name;
    }
  }
  return null;
}

/** Which inventory slot (if any) holds a canvas point; 'oil' | 'flint' | null. */
export function inventoryAt(state, x, y) {
  const inv = INVENTORY;
  if (y < inv.y + 6 || y > inv.y + 6 + inv.slotSize) return null;
  const slots = [
    { item: state.hasOil ? 'oil' : null, x: inv.startX + 330 },
    { item: state.hasFlint ? 'flint' : null, x: inv.startX + 330 + inv.slotSize + inv.slotGap },
  ];
  for (const slot of slots) {
    if (slot.item && x >= slot.x && x <= slot.x + inv.slotSize) return slot.item;
  }
  return null;
}

function useOilOnLantern(state) {
  if (state.lanternFilled) {
    state.line = LINES.lanternFilled;
    return 'click';
  }
  state.lanternFilled = true;
  state.selected = null;
  state.line = LINES.lanternFilled;
  return 'pickup';
}

function useFlintOnLantern(state) {
  if (!state.lanternFilled) {
    state.line = LINES.needOilFirst;
    return 'click';
  }
  if (state.lanternLit) {
    state.line = LINES.lanternLit;
    return 'click';
  }
  state.lanternLit = true;
  state.selected = null;
  state.line = LINES.lanternLit;
  return 'success';
}

function useItemOn(state, item, target) {
  if (target !== 'lantern') {
    state.line = item === 'oil' ? LINES.useOilWrong : LINES.useFlintWrong;
    state.selected = null;
    return 'click';
  }
  return item === 'oil' ? useOilOnLantern(state) : useFlintOnLantern(state);
}

/**
 * Handle a click on a hotspot. Returns a sound name for audio.js:
 * 'click' | 'pickup' | 'success' | 'win' | 'purr' | null.
 */
export function clickHotspot(state, name) {
  state.moves += 1;
  // A selected inventory item is used on the hotspot first.
  if (state.selected) {
    const sound = useItemOn(state, state.selected, name);
    return sound;
  }
  switch (name) {
    case 'oilcan': {
      if (state.hasOil) {
        state.line = LINES.oilAlready;
        return 'click';
      }
      state.hasOil = true;
      state.line = LINES.oilTaken;
      return 'pickup';
    }
    case 'drawer': {
      if (state.hasFlint) {
        state.line = LINES.drawerEmpty;
        return 'click';
      }
      state.hasFlint = true;
      state.line = LINES.flintTaken;
      return 'pickup';
    }
    case 'lantern': {
      if (state.lanternLit) {
        state.line = LINES.beamReady;
        return 'click';
      }
      if (!state.lanternFilled) {
        if (state.hasOil) return useOilOnLantern(state);
        state.line = LINES.lanternDry;
        return 'click';
      }
      if (state.hasFlint) return useFlintOnLantern(state);
      state.line = LINES.lanternFilled;
      return 'click';
    }
    case 'chart': {
      state.line = LINES.chart;
      return 'click';
    }
    case 'window': {
      if (state.beamLit) {
        state.line = LINES.windowLit;
        return 'click';
      }
      if (state.lanternLit) {
        state.beamLit = true;
        state.screen = 'win';
        state.line = LINES.win;
        return 'win';
      }
      state.line = LINES.windowDark;
      return 'click';
    }
    case 'cat': {
      state.catAwake = true;
      state.line = LINES.cat;
      return 'purr';
    }
    case 'fireplace': {
      state.line = LINES.fireplace;
      return 'click';
    }
    default:
      return null;
  }
}

/** Click an inventory slot: select the item, or put it back down. */
export function clickInventory(state, item) {
  state.selected = state.selected === item ? null : item;
  return 'click';
}
