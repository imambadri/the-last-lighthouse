// The Last Lighthouse — sizes, palette, and the hotspots of the lantern room.
// Every number here is in the game's own 1280x720 canvas; the renderer scales it
// to the window. Hotspots are the things a player can click: each has a rectangle
// on the painted scene, a stand point Mara walks to, and a short label.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const FLOOR_TOP = 520; // the floor starts here; Mara walks below it
export const WALK_SPEED = 150; // pixels per second
export const INVENTORY_Y = 648; // the inventory strip's top edge
export const DIALOGUE_Y = 556; // the dialogue box's top edge (it covers Mara's legs only)

export const PALETTE = {
  nightTop: '#141c38',
  nightMid: '#2c2a55',
  horizon: '#c96a3b',
  seaDeep: '#0e2438',
  seaLight: '#274b63',
  stone: '#4a4238',
  stoneDark: '#38322b',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  woodLight: '#8a6238',
  brass: '#c9a227',
  brassLight: '#e8c85a',
  brassDark: '#8a6d1d',
  parchment: '#f2e3c0',
  parchmentDark: '#d9c193',
  ink: '#2b2118',
  cloak: '#b8322e',
  cloakDark: '#7e1f1c',
  beam: '#ffe9a3',
  glow: '#ffd76a',
};

export const HOTSPOTS = {
  lamp: {
    id: 'lamp',
    label: 'The Great Lamp',
    rect: { x: 560, y: 150, w: 170, h: 360 },
    stand: { x: 640, y: 500 },
  },
  oilcan: {
    id: 'oilcan',
    label: 'Oil Can',
    rect: { x: 96, y: 238, w: 120, h: 110 },
    stand: { x: 210, y: 500 },
  },
  toolbox: {
    id: 'toolbox',
    label: "Bram's Toolbox",
    rect: { x: 968, y: 516, w: 120, h: 84 },
    stand: { x: 1010, y: 590 },
  },
  bram: {
    id: 'bram',
    label: 'Bram, the Keeper',
    rect: { x: 1060, y: 300, w: 130, h: 220 },
    stand: { x: 1010, y: 560 },
  },
};

export const HOTSPOT_ORDER = ['lamp', 'oilcan', 'toolbox', 'bram'];

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', key: '1' },
  flint: { id: 'flint', name: 'Flint', key: '2' },
};
