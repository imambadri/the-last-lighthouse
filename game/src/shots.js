// The Last Lighthouse — the four staged screenshots. Each one plays the real
// rules forward from a fresh world, calling the same functions a player's clicks
// call (take, pour, strike, talk), then puts Mara where the frame needs her and
// freezes time so the glow pulse and the rain never flicker between runs.
//
//   1-cover.jpg — Mara at the lamp, oil and flint both in her pocket, Bram's
//                 hint on the screen: the complete game in one frame.
//   2-talk.jpg  — Mara beside Bram, hearing his first line, early in the night.
//   3-use.jpg   — the flint strikes: the wick catches and the beam wakes.
//   4-end.jpg   — the ending: the beam sweeps the storm, the ship turns away.

import { EVENT_NONE, EVENT_PICKUP, EVENT_TALK, EVENT_USE, EVENT_WIN, activateHotspot, say, teleport } from './world.js';
import { OPENING_LINE } from './dialogue.js';

/** The fixed time each staged frame is painted at (a still pulse, still rain). */
const SHOT_TIME = 1.35;

function fresh(state) {
  state.time = SHOT_TIME;
  state.dialogue = null;
  state.selectedItem = null;
  state.hoveredHotspot = null;
  state.focusedHotspot = null;
}

/** Take an item by playing the real take rule (walk skipped: already there). */
function take(state, itemHotspot) {
  teleport(state, 0, 0);
  return activateHotspot(state, itemHotspot, null);
}

/** Stage the cover: both items pocketed, the lamp oiled, Bram's hint showing. */
function stageCover(state) {
  fresh(state);
  take(state, 'oilcan');
  activateHotspot(state, 'lamp', 'oil');
  take(state, 'toolbox');
  teleport(state, 640, 500);
  state.mara.facing = -1;
  state.hoveredHotspot = 'lamp';
  activateHotspot(state, 'bram', null);
  state.time = SHOT_TIME;
  return { event: EVENT_TALK };
}

/** Stage the first talk: Mara beside Bram, hearing his opening line. */
function stageTalk(state) {
  fresh(state);
  teleport(state, 1010, 560);
  state.mara.facing = 1;
  activateHotspot(state, 'bram', null);
  state.time = SHOT_TIME;
  return { event: EVENT_TALK };
}

/** Stage the strike: the flint on the oiled lamp, the wick catching. */
function stageUse(state) {
  fresh(state);
  take(state, 'oilcan');
  activateHotspot(state, 'lamp', 'oil');
  take(state, 'toolbox');
  teleport(state, 640, 500);
  state.mara.facing = -1;
  const event = activateHotspot(state, 'lamp', 'flint');
  // Lit, but the ending panel stays down for this frame: the strike itself is
  // the moment, not the epilogue.
  state.flags.won = false;
  state.time = SHOT_TIME;
  state.beamAngle = -0.45;
  return { event };
}

/** Stage the ending: the lamp lit, the beam sweeping, the ship turning away. */
function stageEnd(state) {
  fresh(state);
  take(state, 'oilcan');
  activateHotspot(state, 'lamp', 'oil');
  take(state, 'toolbox');
  teleport(state, 700, 540);
  state.mara.facing = -1;
  activateHotspot(state, 'lamp', 'flint');
  state.shipTurn = 0.9;
  state.beamAngle = -0.2;
  state.time = SHOT_TIME;
  return { event: EVENT_WIN };
}

const STAGES = {
  cover: stageCover,
  talk: stageTalk,
  use: stageUse,
  end: stageEnd,
};

/**
 * Set `state` to the named scene (cover, talk, use, end; any other name is the
 * opening) and return the world event it ends on. The opening line shows when
 * no dialogue is open, so the first frame still carries a line of story.
 */
export function stageShot(name, state) {
  const stage = STAGES[name];
  if (!stage) {
    fresh(state);
    teleport(state, 330, 610);
    state.mara.facing = 1;
    say(state, 'Mara', OPENING_LINE);
    return { event: EVENT_NONE };
  }
  const result = stage(state);
  if (name === 'use') {
    // The strike's own line is the frame's dialogue.
    state.dialogue = { speaker: 'Mara', text: 'The wick catches! The flame leaps up the glass!' };
  }
  return result;
}

export { EVENT_NONE, EVENT_PICKUP, EVENT_TALK, EVENT_USE, EVENT_WIN };
