// The Last Lighthouse — boot and the one loop. The world advances in fixed 1/60 s
// steps and the renderer paints what is there, every frame. ?shot=cover|talk|use|end
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady, so a screenshot is a real render of the game's own code.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createGameState, resetGameState } from './state.js';
import { OPENING_LINE } from './dialogue.js';
import { EVENT_PICKUP, EVENT_TALK, EVENT_WIN, say, stepWorld } from './world.js';
import { drawGame } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const state = createGameState();
const audio = createAudio();

/** Fit the 1280x720 stage into the window, keeping its shape. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

/** The sound for a world event: a pickup chimes, a talk murmurs, a win sings. */
function soundFor(event) {
  if (event & EVENT_WIN) audio.win();
  else if (event & EVENT_PICKUP) audio.pickup();
  else if (event & EVENT_TALK) audio.talk();
  else audio.click();
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawGame(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, state, {
    onEvent: soundFor,
    onRestart() {
      resetGameState(state);
      say(state, 'Mara', OPENING_LINE);
      status.textContent = 'A new night begins. The lamp is dark.';
    },
  });
  say(state, 'Mara', OPENING_LINE);
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepWorld(state, STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, state);
    const d = state.dialogue;
    status.textContent = d ? `${d.speaker}: ${d.text}` : '';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
