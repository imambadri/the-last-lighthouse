// The Last Lighthouse — mouse and keyboard. The cursor says what answers back:
// over a hotspot it turns into a pointer and the hotspot's name follows the mouse;
// over the floor it is a crosshair that says "walk here". Tab cycles the hotspots
// so the whole game plays from the keyboard too.

import { HOTSPOT_ORDER, HOTSPOTS, INVENTORY_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import {
  clickFloor,
  clickHotspot,
  clickInventory,
  closeDialogue,
  hotspotAt,
} from './world.js';

/** The inventory slot whose rectangle holds (x, y), or null. */
function inventorySlotAt(x, y) {
  if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 64) return null;
  for (let i = 0; i < 2; i += 1) {
    const slotX = 110 + i * 96;
    if (x >= slotX && x <= slotX + 72) return ['oil', 'flint'][i];
  }
  return null;
}

/** The Play again button's rectangle on the ending screen. */
function playAgainAt(x, y) {
  return x >= 520 && x <= 760 && y >= 414 && y <= 466;
}

/** Mouse position in the game's own 1280x720 coordinates. */
function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

/**
 * Wire the canvas up. `hooks` is { onEvent(event), onRestart() }: onEvent runs
 * the sound for a world event, onRestart resets the game from the ending.
 */
export function createInput(canvas, state, hooks) {
  function updateHover(event) {
    const pos = toGameCoords(canvas, event);
    state.mouse = pos;
    if (state.flags.won) {
      canvas.style.cursor = playAgainAt(pos.x, pos.y) ? 'pointer' : 'default';
      state.hoveredHotspot = null;
      return;
    }
    const hotspot = hotspotAt(pos.x, pos.y);
    state.hoveredHotspot = hotspot;
    if (hotspot) {
      canvas.style.cursor = 'pointer';
      return;
    }
    const slot = inventorySlotAt(pos.x, pos.y);
    if (slot && state.inventory.includes(slot)) {
      canvas.style.cursor = 'pointer';
      return;
    }
    canvas.style.cursor = pos.y < INVENTORY_Y ? 'crosshair' : 'default';
  }

  canvas.addEventListener('mousemove', updateHover);

  canvas.addEventListener('click', (event) => {
    const pos = toGameCoords(canvas, event);
    if (state.flags.won) {
      if (playAgainAt(pos.x, pos.y)) hooks.onRestart();
      return;
    }
    if (state.dialogue) {
      closeDialogue(state);
      return;
    }
    const slot = inventorySlotAt(pos.x, pos.y);
    if (slot && state.inventory.includes(slot)) {
      clickInventory(state, slot);
      hooks.onEvent(0);
      return;
    }
    const hotspot = hotspotAt(pos.x, pos.y);
    if (hotspot) {
      const result = clickHotspot(state, hotspot, state.selectedItem);
      hooks.onEvent(result);
      return;
    }
    if (pos.y < INVENTORY_Y) {
      clickFloor(state, pos.x, pos.y);
      hooks.onEvent(0);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDialogue(state);
      state.selectedItem = null;
      return;
    }
    if (state.dialogue) {
      if (event.key === 'Enter' || event.key === ' ') closeDialogue(state);
      return;
    }
    if (state.flags.won) {
      if (event.key === 'Enter') hooks.onRestart();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const current = state.focusedHotspot ? HOTSPOT_ORDER.indexOf(state.focusedHotspot) : -1;
      state.focusedHotspot = HOTSPOT_ORDER[(current + 1) % HOTSPOT_ORDER.length];
      return;
    }
    if (event.key === 'Enter' && state.focusedHotspot) {
      const result = clickHotspot(state, state.focusedHotspot, state.selectedItem);
      hooks.onEvent(result);
      return;
    }
    if (event.key === '1' && state.inventory.includes('oil')) clickInventory(state, 'oil');
    if (event.key === '2' && state.inventory.includes('flint')) clickInventory(state, 'flint');
  });

  return { updateHover };
}

/** The hotspot rects, for the staged screenshots to aim at. */
export function hotspotRect(id) {
  return HOTSPOTS[id].rect;
}

/** The centre of a hotspot's rectangle. */
export function hotspotCentre(id) {
  const r = HOTSPOTS[id].rect;
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export { VIEW_HEIGHT, VIEW_WIDTH };
