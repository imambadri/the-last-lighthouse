// The Last Lighthouse — the world and its flags. One plain object holds everything
// the game can change: where Mara stands, what she carries, what Bram remembers,
// and whether the lamp burns. Nothing here reads the clock or rolls dice, so a
// staged screenshot always shows the same scene.

import { HOTSPOTS } from './config.js';

export function createGameState() {
  return {
    time: 0, // seconds since the game started; shots set it by hand
    mara: { x: 330, y: 610, targetX: 330, targetY: 610, facing: 1, walking: false, bob: 0 },
    inventory: [], // item ids in the order taken: 'oil', then 'flint'
    selectedItem: null, // the inventory item picked up for use, or null
    flags: {
      metBram: false,
      hasOil: false,
      hasFlint: false,
      lampOiled: false,
      lampLit: false,
      won: false,
    },
    dialogue: null, // { speaker: 'Bram' | 'Mara', text: string } or null
    pendingAction: null, // { hotspotId, itemId } waiting for Mara to arrive
    hoveredHotspot: null,
    focusedHotspot: null, // keyboard focus, cycled with Tab
    toast: null, // short one-line feedback, { text, until }
    beamAngle: -0.5, // radians; the lamp beam sweeps once the lamp is lit
    shipTurn: 0, // 0 = sailing for the rocks, 1 = turned away (the ending)
  };
}

/** The stand point Mara walks to before using a hotspot. */
export function standPoint(hotspotId) {
  return HOTSPOTS[hotspotId].stand;
}

/** True while the ending screen is up. */
export function isWon(state) {
  return state.flags.won;
}

/** Reset the world for a fresh playthrough (the "Play again" button). */
export function resetGameState(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
