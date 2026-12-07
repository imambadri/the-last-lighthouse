// The Last Lighthouse — walking, taking, using, and talking. This is the puzzle
// itself: every click in the game funnels through here, so the scripted
// screenshots in shots.js play the real rules by calling these same functions.
//
// The chain: talk to Bram (he tells you about the oil) -> take the oil can from
// the shelf -> pour it into the lamp -> take the flint from the toolbox -> strike
// the lamp -> the beam sweeps, the ship turns, the game is won.

import { FLOOR_TOP, HOTSPOTS, VIEW_HEIGHT, WALK_SPEED } from './config.js';
import { standPoint } from './state.js';
import {
  bramGreeting,
  emptyLine,
  flintOnLamp,
  lampExamine,
  oilOnLamp,
  takeLine,
  wrongUseLine,
} from './dialogue.js';

export const EVENT_NONE = 0;
export const EVENT_PICKUP = 1;
export const EVENT_USE = 2;
export const EVENT_TALK = 4;
export const EVENT_WIN = 8;

/** Say something in the dialogue box (speaker Mara or Bram). */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** A short one-line toast above the inventory strip. */
export function toast(state, text) {
  state.toast = { text, until: state.time + 2.5 };
}

/** Walk Mara toward a point on the floor (clamped to the walkable floor). */
export function walkTo(state, x, y) {
  const mara = state.mara;
  mara.targetX = Math.max(60, Math.min(1220, x));
  mara.targetY = Math.max(FLOOR_TOP + 30, Math.min(VIEW_HEIGHT - 90, y));
  mara.walking = true;
}

/** Put Mara somewhere at once (used by the staged screenshots). */
export function teleport(state, x, y) {
  state.mara.x = x;
  state.mara.y = y;
  state.mara.targetX = x;
  state.mara.targetY = y;
  state.mara.walking = false;
}

/** Advance the world by dt seconds: walking, the beam sweep, the ship's turn. */
export function stepWorld(state, dt) {
  state.time += dt;
  const mara = state.mara;
  if (mara.walking) {
    const dx = mara.targetX - mara.x;
    const dy = mara.targetY - mara.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (dist <= step) {
      mara.x = mara.targetX;
      mara.y = mara.targetY;
      mara.walking = false;
      arrive(state);
    } else {
      mara.x += (dx / dist) * step;
      mara.y += (dy / dist) * step;
      mara.facing = dx === 0 ? mara.facing : Math.sign(dx);
      mara.bob += dt * 10;
    }
  }
  if (state.flags.lampLit) {
    state.beamAngle += dt * 0.35;
    if (state.beamAngle > 0.9) state.beamAngle = -0.9;
  }
  if (state.flags.won && state.shipTurn < 1) {
    state.shipTurn = Math.min(1, state.shipTurn + dt * 0.25);
  }
  if (state.toast && state.time > state.toast.until) state.toast = null;
}

/** Mara reached the stand point: do the action she was walking for. */
function arrive(state) {
  const pending = state.pendingAction;
  if (!pending) return;
  state.pendingAction = null;
  activateHotspot(state, pending.hotspotId, pending.itemId);
}

/** The hotspot whose rectangle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    const r = HOTSPOTS[id].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
  }
  return null;
}

/**
 * A click on a hotspot. Mara walks to its stand point first; the action itself
 * runs on arrival (or at once when she is already close). `itemId` is the
 * inventory item picked up for use, or null.
 */
export function clickHotspot(state, hotspotId, itemId) {
  const stand = standPoint(hotspotId);
  const dist = Math.hypot(state.mara.x - stand.x, state.mara.y - stand.y);
  state.selectedItem = null;
  if (dist > 24) {
    state.pendingAction = { hotspotId, itemId };
    walkTo(state, stand.x, stand.y);
    return EVENT_NONE;
  }
  return activateHotspot(state, hotspotId, itemId);
}

/** A click on the bare floor: just walk there. */
export function clickFloor(state, x, y) {
  state.pendingAction = null;
  state.selectedItem = null;
  walkTo(state, x, y);
  return EVENT_NONE;
}

/** Pick up (or put down) an inventory item for use. */
export function clickInventory(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return EVENT_NONE;
}

/** Close the dialogue box. */
export function closeDialogue(state) {
  state.dialogue = null;
}

/** The action itself: what using / looking at / talking to a hotspot does. */
export function activateHotspot(state, hotspotId, itemId) {
  const flags = state.flags;

  // Using an inventory item on a hotspot.
  if (itemId === 'oil' && hotspotId === 'lamp') {
    say(state, 'Mara', oilOnLamp(flags));
    if (!flags.lampOiled && !flags.lampLit) {
      flags.lampOiled = true;
      return EVENT_USE;
    }
    return EVENT_NONE;
  }
  if (itemId === 'flint' && hotspotId === 'lamp') {
    say(state, 'Mara', flintOnLamp(flags));
    if (flags.lampOiled && !flags.lampLit) {
      flags.lampLit = true;
      flags.won = true;
      return EVENT_WIN;
    }
    return EVENT_NONE;
  }
  if (itemId) {
    say(state, 'Mara', wrongUseLine(itemId, hotspotId));
    return EVENT_NONE;
  }

  // No item picked up: the hotspot's own action.
  if (hotspotId === 'oilcan') {
    if (flags.hasOil) {
      say(state, 'Mara', emptyLine('oilcan'));
      return EVENT_NONE;
    }
    flags.hasOil = true;
    state.inventory.push('oil');
    say(state, 'Mara', takeLine('oil'));
    return EVENT_PICKUP;
  }
  if (hotspotId === 'toolbox') {
    if (flags.hasFlint) {
      say(state, 'Mara', emptyLine('toolbox'));
      return EVENT_NONE;
    }
    flags.hasFlint = true;
    state.inventory.push('flint');
    say(state, 'Mara', takeLine('flint'));
    return EVENT_PICKUP;
  }
  if (hotspotId === 'bram') {
    flags.metBram = true;
    say(state, 'Bram', bramGreeting(flags));
    return EVENT_TALK;
  }
  if (hotspotId === 'lamp') {
    say(state, 'Mara', lampExamine(flags));
    return EVENT_NONE;
  }
  return EVENT_NONE;
}
