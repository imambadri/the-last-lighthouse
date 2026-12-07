// The Last Lighthouse — every line Bram and Mara say. Bram is the keeper who
// remembers what you did: his greeting changes with the flags, so talking to him
// after each step of the puzzle gives a new line. Mara's lines narrate the puzzle
// itself. Keep lines short: the dialogue box shows two lines at most.

/** Bram's greeting, picked from what he remembers of Mara's progress. */
export function bramGreeting(flags) {
  if (flags.lampLit) return 'There she burns! The ship turns away. You did it, Mara.';
  if (flags.lampOiled && flags.hasFlint) return 'Strike the flint on the lamp, girl. The ship has no time.';
  if (flags.lampOiled) return 'Now the flint — in my toolbox, by my chair. Strike it true.';
  if (flags.hasOil) return 'Oil in the lamp, then. The tank is bone dry — mind you pour it slow.';
  if (flags.metBram) return "The oil can. Shelf, on the left. Don't dawdle — the storm won't.";
  return "Oil first, girl. The can's on the shelf. The lamp won't light itself.";
}

/** What Mara says when she looks at the great lamp. */
export function lampExamine(flags) {
  if (flags.lampLit) return 'The beam sweeps the storm. Beautiful. The ship will see it for miles.';
  if (flags.lampOiled) return 'The tank glugs full of oil. Now it needs a spark.';
  return "The great lamp is dark. Its tank is dry as bone — and a ship is coming.";
}

/** What happens when Mara tries the flint on the lamp. */
export function flintOnLamp(flags) {
  if (flags.lampLit) return 'The lamp already burns bright. No need to strike it again.';
  if (!flags.lampOiled) return "The flint sparks — but the dry wick won't catch. It needs oil first.";
  return 'The wick catches! The flame leaps up the glass!';
}

/** What happens when Mara tries the oil on the lamp. */
export function oilOnLamp(flags) {
  if (flags.lampLit) return 'The lamp burns already. The tank is full and the flame is high.';
  if (flags.lampOiled) return 'The tank is already full. It needs a spark now, not more oil.';
  return 'Oil glugs into the tank, slow and golden. Now for a spark.';
}

/** Mara's line when she picks something up. */
export function takeLine(itemId) {
  if (itemId === 'oil') return 'Oil can — heavy, and it sloshes. One down.';
  if (itemId === 'flint') return 'Flint, cold and sharp. Now for a spark.';
  return 'Taken.';
}

/** Mara's line when she looks at a hotspot that has nothing left to give. */
export function emptyLine(hotspotId) {
  if (hotspotId === 'oilcan') return 'The shelf holds jars and dust. The oil can is already in my pocket.';
  if (hotspotId === 'toolbox') return "Bram's toolbox: wrenches, rags, and the smell of old grease.";
  if (hotspotId === 'bram') return 'Bram watches the storm through the glass, his hands folded.';
  return 'Nothing more here.';
}

/** Mara's line when an item is used on the wrong thing. */
export function wrongUseLine(itemId, hotspotId) {
  if (hotspotId === 'bram') return "Bram just chuckles. 'Save that for the lamp, girl.'";
  if (itemId === 'oil') return 'Oil belongs in the lamp, not here.';
  return 'That sparks nothing here. The lamp is what needs it.';
}

/** The first hint, shown under the title when the game opens. */
export const OPENING_LINE =
  "The lamp is dark. A ship is coming for the rocks — and midnight is near.";
