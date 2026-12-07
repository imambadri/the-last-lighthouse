// The Last Lighthouse — all the painted art. Everything on screen is drawn here
// with canvas paths on a 1280x720 stage: the storm outside the great window, the
// lantern room, the lamp, Bram in his chair, Mara in her red cloak, the glowing
// hotspots, the dialogue box, the inventory strip, and the ending. No image files,
// no fonts from the network — the palette and the shapes are the art voice.
//
// A shot's frame is deterministic: stars, rain and clouds come from a seeded
// generator, and the pulse of a hotspot is a function of state.time, which the
// staged screenshots set by hand.

import {
  DIALOGUE_Y,
  FLOOR_TOP,
  HOTSPOTS,
  INVENTORY_Y,
  ITEMS,
  PALETTE,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';

/** A tiny seeded generator, so stars and rain land in the same place every run. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = [];
{
  const rnd = seeded(20261207);
  for (let i = 0; i < 46; i += 1) {
    STARS.push({ x: 400 + rnd() * 480, y: 56 + rnd() * 130, r: 0.8 + rnd() * 1.6, tw: rnd() * 6 });
  }
}
const RAIN = [];
{
  const rnd = seeded(77);
  for (let i = 0; i < 40; i += 1) {
    RAIN.push({ x: 400 + rnd() * 480, y: 60 + rnd() * 330, len: 14 + rnd() * 16, speed: 260 + rnd() * 160 });
  }
}
const CLOUDS = [
  { x: 430, y: 90, w: 170, h: 34 },
  { x: 640, y: 66, w: 200, h: 40 },
  { x: 760, y: 130, w: 150, h: 30 },
];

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
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

/** Wrap text to lines that fit maxWidth; returns at most maxLines lines. */
function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) return lines;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line !== '') lines.push(line);
  return lines;
}

/** The storm sky, the sea and the ship, seen through the great window. */
function drawWindowView(ctx, state) {
  const sky = ctx.createLinearGradient(0, 50, 0, 400);
  sky.addColorStop(0, PALETTE.nightTop);
  sky.addColorStop(0.55, PALETTE.nightMid);
  sky.addColorStop(0.85, '#7a4636');
  sky.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(392, 52, 496, 348);

  // Stars, twinkling on a fixed phase so a shot never flickers.
  for (const s of STARS) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(state.time * 0.8 + s.tw));
    ctx.fillStyle = `rgba(255, 244, 200, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The moon, half-hidden by a cloud.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(820, 96, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.nightMid;
  ctx.beginPath();
  ctx.arc(830, 90, 22, 0, Math.PI * 2);
  ctx.fill();

  // Storm clouds drifting on the same fixed phase.
  ctx.fillStyle = 'rgba(16, 18, 40, 0.85)';
  for (const c of CLOUDS) {
    ellipse(ctx, c.x, c.y, c.w / 2, c.h / 2);
    ctx.fill();
    ellipse(ctx, c.x + 40, c.y + 12, c.w / 3, c.h / 2.4);
    ctx.fill();
  }

  // The sea.
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(392, 300, 496, 100);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const y = 312 + row * 22;
    ctx.beginPath();
    for (let x = 392; x <= 888; x += 16) {
      const wave = Math.sin((x + row * 60) / 34 + state.time * 0.9) * 4;
      if (x === 392) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Moonlight on the water.
  ctx.fillStyle = 'rgba(244, 234, 208, 0.16)';
  ctx.fillRect(780, 300, 90, 100);

  // The ship, sailing for the rocks — turning away once the lamp is lit.
  const turn = state.shipTurn;
  const shipX = 560 + turn * 90;
  const shipY = 330 - turn * 14;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(-turn * 0.22);
  ctx.fillStyle = '#0a0f1e';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 18);
  ctx.lineTo(-44, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-6, -52, 4, 52);
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(34, -16);
  ctx.lineTo(0, -16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(-28, -6, 3, 0, Math.PI * 2);
  ctx.arc(10, -6, 3, 0, Math.PI * 2);
  ctx.arc(30, -6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The rocks the ship is heading for.
  ctx.fillStyle = '#0a0f1e';
  ctx.beginPath();
  ctx.moveTo(392, 400);
  ctx.lineTo(430, 344);
  ctx.lineTo(470, 400);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(846, 400);
  ctx.lineTo(872, 356);
  ctx.lineTo(888, 400);
  ctx.closePath();
  ctx.fill();

  // Rain streaks outside the glass.
  ctx.strokeStyle = 'rgba(180, 200, 235, 0.35)';
  ctx.lineWidth = 1.5;
  for (const drop of RAIN) {
    const y = 60 + ((drop.y + state.time * drop.speed) % 330);
    ctx.beginPath();
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 5, y + drop.len);
    ctx.stroke();
  }
}

/** The stone wall, the floor, and the great arched window frame. */
function drawRoom(ctx) {
  ctx.fillStyle = PALETTE.stone;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_TOP);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 64; y < FLOOR_TOP; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  for (let y = 0; y < FLOOR_TOP; y += 64) {
    for (let x = ((y / 64) % 2 === 0 ? 90 : 30); x < VIEW_WIDTH; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }
  // The floor.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, FLOOR_TOP, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_TOP);
  ctx.fillStyle = PALETTE.wood;
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(0, FLOOR_TOP + 8 + i * 28, VIEW_WIDTH, 20);
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_TOP + 8 + i * 28);
    ctx.lineTo(VIEW_WIDTH, FLOOR_TOP + 8 + i * 28);
    ctx.stroke();
  }
  // A round rug in the middle of the floor.
  ctx.fillStyle = '#7a2f2b';
  ellipse(ctx, 640, 640, 210, 34);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ellipse(ctx, 640, 640, 180, 26);
  ctx.stroke();
  ellipse(ctx, 640, 640, 120, 16);
  ctx.stroke();
}

/** The great window's stone arch and mullions, over the painted view. */
function drawWindowFrame(ctx) {
  ctx.strokeStyle = PALETTE.stoneDark;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(392, 400);
  ctx.lineTo(392, 140);
  ctx.quadraticCurveTo(392, 44, 640, 44);
  ctx.quadraticCurveTo(888, 44, 888, 140);
  ctx.lineTo(888, 400);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.stoneDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(640, 52);
  ctx.lineTo(640, 400);
  ctx.moveTo(392, 240);
  ctx.lineTo(888, 240);
  ctx.stroke();
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(380, 400, 520, 18);
}

/** The shelf with its jars — and the oil can, until Mara takes it. */
function drawShelf(ctx, state) {
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(72, 344, 220, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(72, 358, 220, 6);
  // Jars.
  const jars = [
    { x: 232, c: '#5f7a4a' },
    { x: 262, c: '#7a5a3a' },
  ];
  for (const jar of jars) {
    ctx.fillStyle = jar.c;
    roundRect(ctx, jar.x, 300, 26, 44, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(jar.x + 5, 306, 5, 30);
  }
  if (!state.flags.hasOil) drawOilCan(ctx, 130, 292, 1);
  // A small candle burning on the shelf.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(292, 318, 10, 26);
  ctx.fillStyle = '#ffb347';
  ellipse(ctx, 297, 312, 4, 7);
  ctx.fill();
}

/** An oil can: a red can with a spout, a handle, and a brass cap. */
function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a33327';
  roundRect(ctx, 0, 14, 52, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#7e1f1c';
  ctx.fillRect(0, 14, 52, 8);
  ctx.strokeStyle = '#5e150f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(48, 22);
  ctx.lineTo(72, 6);
  ctx.stroke();
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(26, 12, 12, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(40, 12, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A flint: a grey knapped stone with a sharp edge. */
function drawFlint(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6f6f74';
  ctx.beginPath();
  ctx.moveTo(6, 30);
  ctx.lineTo(20, 4);
  ctx.lineTo(44, 8);
  ctx.lineTo(52, 28);
  ctx.lineTo(30, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9a9aa0';
  ctx.beginPath();
  ctx.moveTo(20, 4);
  ctx.lineTo(44, 8);
  ctx.lineTo(34, 20);
  ctx.lineTo(22, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The great lamp: brass, glass, and — once lit — a flame and a beam. */
function drawLamp(ctx, state) {
  const lit = state.flags.lampLit;
  // The stone pedestal.
  ctx.fillStyle = '#5a5148';
  ctx.fillRect(596, 478, 98, 42);
  ctx.fillStyle = '#6d6357';
  ctx.fillRect(588, 470, 114, 12);
  // The brass body.
  ctx.fillStyle = PALETTE.brassDark;
  roundRect(ctx, 604, 300, 82, 172, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 610, 306, 70, 160, 8);
  ctx.fill();
  // Glass panes, dark until the lamp burns.
  for (let i = 0; i < 3; i += 1) {
    const x = 618 + i * 24;
    ctx.fillStyle = lit ? '#ffe9a3' : '#1d2733';
    roundRect(ctx, x, 320, 18, 120, 4);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(x + 3, 326, 4, 108);
    }
  }
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(614 + i * 24, 316);
    ctx.lineTo(614 + i * 24, 444);
    ctx.stroke();
  }
  // The cap and the finial.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(596, 302);
  ctx.lineTo(694, 302);
  ctx.lineTo(678, 268);
  ctx.lineTo(612, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(645, 258, 8, 0, Math.PI * 2);
  ctx.fill();
  // The wick and the flame.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(641, 296, 8, 10);
  if (lit) {
    const flick = Math.sin(state.time * 9) * 2;
    ctx.fillStyle = 'rgba(255, 190, 80, 0.35)';
    ellipse(ctx, 645, 268, 34, 44);
    ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(645, 236 + flick);
    ctx.quadraticCurveTo(662, 262, 645, 278);
    ctx.quadraticCurveTo(628, 262, 645, 236 + flick);
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.moveTo(645, 248 + flick);
    ctx.quadraticCurveTo(655, 264, 645, 274);
    ctx.quadraticCurveTo(635, 264, 645, 248 + flick);
    ctx.fill();
  }
  // The beam: a cone of light out through the window once the lamp burns.
  if (lit) {
    const angle = state.beamAngle;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = PALETTE.beam;
    ctx.beginPath();
    ctx.moveTo(645, 280);
    const bx = 645 + Math.sin(angle) * 420;
    const by = 280 - Math.cos(angle) * 420;
    ctx.lineTo(bx - 60, by + 40);
    ctx.lineTo(bx + 60, by - 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = PALETTE.beam;
    ellipse(ctx, 645, 380, 260, 150);
    ctx.fill();
    ctx.restore();
  }
}

/** Bram's toolbox on the floor, by his chair. */
function drawToolbox(ctx, state) {
  ctx.fillStyle = '#8a2f26';
  roundRect(ctx, 972, 528, 112, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#6e231c';
  ctx.fillRect(972, 552, 112, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(1018, 540, 20, 12);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(1028, 528, 14, Math.PI, 0);
  ctx.stroke();
  if (state.flags.hasFlint) {
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(990, 520);
    ctx.lineTo(1010, 512);
    ctx.stroke();
  }
}

/** Bram in his armchair: blue coat, white beard, flat cap, folded hands. */
function drawBram(ctx, state) {
  // The armchair.
  ctx.fillStyle = '#5b3a24';
  roundRect(ctx, 1062, 330, 128, 190, 14);
  ctx.fill();
  ctx.fillStyle = '#6e4529';
  roundRect(ctx, 1050, 420, 22, 100, 10);
  ctx.fill();
  roundRect(ctx, 1180, 420, 22, 100, 10);
  ctx.fill();
  // Bram, seated.
  ctx.fillStyle = '#2e4a6b';
  roundRect(ctx, 1088, 380, 76, 100, 18);
  ctx.fill();
  // His white beard.
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(1112, 372);
  ctx.lineTo(1140, 372);
  ctx.lineTo(1136, 428);
  ctx.quadraticCurveTo(1126, 444, 1116, 428);
  ctx.closePath();
  ctx.fill();
  // His face and cap.
  ctx.fillStyle = '#e0b18c';
  ctx.beginPath();
  ctx.arc(1126, 352, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.arc(1126, 346, 23, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(1102, 342, 48, 6);
  // His eyes, on Mara.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(1118, 352, 2.5, 0, Math.PI * 2);
  ctx.arc(1134, 352, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // His folded hands.
  ctx.fillStyle = '#e0b18c';
  ellipse(ctx, 1126, 452, 16, 9);
  ctx.fill();
  // A small lantern glowing beside his chair.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(1040, 470, 18, 26);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(1049, 482, 6, 0, Math.PI * 2);
  ctx.fill();
}

/** Mara, the keeper's daughter: a red cloak that reads by silhouette. */
function drawMara(ctx, state) {
  const mara = state.mara;
  const x = mara.x;
  const y = mara.y;
  const bob = mara.walking ? Math.abs(Math.sin(mara.bob)) * 4 : 0;
  const legSwing = mara.walking ? Math.sin(mara.bob) * 7 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(mara.facing, 1);
  // Her boots and legs, mid-step when she walks.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Her red cloak.
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(-16, -92);
  ctx.quadraticCurveTo(-26, -40, -20, -30);
  ctx.lineTo(22, -30);
  ctx.quadraticCurveTo(28, -40, 18, -92);
  ctx.quadraticCurveTo(0, -100, -16, -92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-16, -92);
  ctx.quadraticCurveTo(-26, -40, -20, -30);
  ctx.lineTo(-6, -30);
  ctx.quadraticCurveTo(-10, -60, -16, -92);
  ctx.closePath();
  ctx.fill();
  // Her hood and hair.
  ctx.fillStyle = '#4a2e1c';
  ctx.beginPath();
  ctx.arc(0, -100, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98c';
  ctx.beginPath();
  ctx.arc(4, -100, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2e1c';
  ctx.beginPath();
  ctx.arc(2, -104, 12, Math.PI * 0.9, Math.PI * 1.9);
  ctx.fill();
  // Her arm, pointing the way she faces.
  ctx.strokeStyle = PALETTE.cloakDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -72);
  ctx.lineTo(24, -58);
  ctx.stroke();
  ctx.restore();
  // Her soft shadow on the floor.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ellipse(ctx, x, y + 4, 26, 6);
  ctx.fill();
}

/** A hotspot's golden glow: a pulsing outline and a small marker. */
function drawHotspotGlow(ctx, state, hotspotId) {
  const hs = HOTSPOTS[hotspotId];
  const done =
    (hotspotId === 'oilcan' && state.flags.hasOil) ||
    (hotspotId === 'toolbox' && state.flags.hasFlint);
  if (done) return;
  const phase = state.time * 2.4 + (hotspotId === 'lamp' ? 0 : hotspotId === 'oilcan' ? 2 : 4);
  const pulse = 0.55 + 0.35 * Math.sin(phase);
  const hovered = state.hoveredHotspot === hotspotId || state.focusedHotspot === hotspotId;
  ctx.save();
  ctx.globalAlpha = hovered ? 0.95 : pulse;
  ctx.strokeStyle = PALETTE.glow;
  ctx.lineWidth = hovered ? 4 : 3;
  ctx.setLineDash([10, 7]);
  roundRect(ctx, hs.rect.x - 8, hs.rect.y - 8, hs.rect.w + 16, hs.rect.h + 16, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  const cx = hs.rect.x + hs.rect.w / 2;
  const cy = hs.rect.y - 22;
  ctx.fillStyle = PALETTE.glow;
  ctx.beginPath();
  ctx.arc(cx, cy, hovered ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4d00';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', cx, cy + 0.5);
  ctx.restore();
}

/** The small wooden sign with the game's name, top left. */
function drawTitleSign(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 16, 14, 300, 40, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 14, 300, 40, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LAST LIGHTHOUSE', 30, 35);
}

/** The dialogue box: parchment, a speaker's name, and the line. */
function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(0, DIALOGUE_Y - 6, VIEW_WIDTH, 92);
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 40, DIALOGUE_Y, 1200, 84, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.parchmentDark;
  ctx.lineWidth = 2;
  roundRect(ctx, 40, DIALOGUE_Y, 1200, 84, 10);
  ctx.stroke();
  ctx.fillStyle = d.speaker === 'Bram' ? '#2e4a6b' : '#a33327';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker.toUpperCase(), 64, DIALOGUE_Y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, d.text, 1152, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, 64, DIALOGUE_Y + 58 + i * 26);
  });
  ctx.fillStyle = '#7a6a4a';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▼', 1216, DIALOGUE_Y + 72);
}

/** The inventory strip: two wooden slots and the keyboard hints. */
function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, VIEW_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 4);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('POCKET', 24, INVENTORY_Y + 36);
  const slots = ['oil', 'flint'];
  slots.forEach((itemId, i) => {
    const x = 110 + i * 96;
    const y = INVENTORY_Y + 8;
    const has = state.inventory.includes(itemId);
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = has ? '#3a2e20' : 'rgba(0, 0, 0, 0.25)';
    roundRect(ctx, x, y, 72, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.glow : '#8a6f4d';
    ctx.lineWidth = selected ? 3 : 2;
    if (!has) ctx.setLineDash([5, 4]);
    roundRect(ctx, x, y, 72, 56, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    if (has) {
      if (itemId === 'oil') drawOilCan(ctx, x + 10, y + 8, 0.62);
      else drawFlint(ctx, x + 12, y + 10, 0.72);
      ctx.fillStyle = PALETTE.parchment;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, x + 36, y + 50);
      ctx.fillStyle = '#c9b48a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(`[${ITEMS[itemId].key}]`, x + 60, y + 12);
    }
  });
  ctx.fillStyle = '#c9b48a';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a thing to use it · Click an item, then the lamp · Tab cycles · Esc closes', 1256, INVENTORY_Y + 36);
}

/** A hover tooltip naming the hotspot under the mouse. */
function drawTooltip(ctx, state) {
  if (!state.hoveredHotspot || !state.mouse) return;
  const hs = HOTSPOTS[state.hoveredHotspot];
  const label = hs.label;
  ctx.font = 'bold 16px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  let x = state.mouse.x + 16;
  let y = state.mouse.y - 36;
  if (x + w > VIEW_WIDTH - 8) x = state.mouse.x - w - 16;
  if (y < 8) y = state.mouse.y + 20;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
  roundRect(ctx, x, y, w, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12, y + 15);
}

/** A short toast line above the inventory strip. */
function drawToast(ctx, state) {
  if (!state.toast) return;
  ctx.font = 'italic 18px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 32;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.85)';
  roundRect(ctx, (VIEW_WIDTH - w) / 2, INVENTORY_Y - 40, w, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, VIEW_WIDTH / 2, INVENTORY_Y - 24);
}

/** The ending: the lamp burns, the ship turns, and the panel tells the tale. */
function drawEnding(ctx, state) {
  if (!state.flags.won) return;
  ctx.fillStyle = 'rgba(8, 10, 26, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 260, 150, 760, 340, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, 260, 150, 760, 340, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Light Shines Again', 640, 216);
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(
    ctx,
    'The beam cuts the storm, and the ship turns away from the rocks. Mara did it — the lighthouse lives another night.',
    660,
    3,
  );
  lines.forEach((line, i) => {
    ctx.fillText(line, 640, 268 + i * 30);
  });
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#7a6a4a';
  ctx.fillText('Bram is already snoring in his chair. The lamp will burn till dawn.', 640, 380);
  // The Play again button.
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 520, 414, 240, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Play again', 640, 448);
}

/** Paint one whole frame: the room, the people, the interface, the ending. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawRoom(ctx);
  drawWindowView(ctx, state);
  drawWindowFrame(ctx);
  drawShelf(ctx, state);
  drawLamp(ctx, state);
  drawToolbox(ctx, state);
  drawBram(ctx, state);
  drawMara(ctx, state);
  for (const id of Object.keys(HOTSPOTS)) drawHotspotGlow(ctx, state, id);
  drawTitleSign(ctx);
  drawDialogue(ctx, state);
  drawToast(ctx, state);
  drawInventory(ctx, state);
  drawTooltip(ctx, state);
  drawEnding(ctx, state);
}
