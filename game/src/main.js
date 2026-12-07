import { FIELD, STEP } from './config.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { World } from './world.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const doc = typeof document !== 'undefined' ? document : null;
const win = typeof window !== 'undefined' ? window : {};
const loc = win.location || { search: '' };

const canvas = doc ? doc.getElementById('game') : null;
const ctx = canvas ? canvas.getContext('2d') : null;
const statusEl = doc ? doc.getElementById('status') : null;

if (canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
}

const params = new URLSearchParams(loc.search || '');
const seedParam = parseInt(params.get('seed'), 10);
const seed = isNaN(seedParam) ? 7 : seedParam;
const shot = params.get('shot');

const world = new World(seed);
const input = new Input();
const sound = new Sound();

function updateStatus() {
  if (!statusEl) return;
  const text = `Phase: ${world.phase}, Scene: ${world.scene}, Score: ${world.score}, Solved: ${world.solved}`;
  if (statusEl.textContent !== text) {
    statusEl.textContent = text;
  }
}

if (shot) {
  stageShot(shot, world);
  if (ctx && canvas) {
    drawGame(ctx, world);
  }
  updateStatus();
  globalThis.__lanternShot = true;
} else {
  if (canvas && win.addEventListener) {
    input.attach(win, canvas);

    // Canvas mousedown listener that starts game when phase is 'title'
    canvas.addEventListener('mousedown', () => {
      if (world.phase === 'title') {
        world.start();
        updateStatus();
      }
    });
  }

  let lastTime = win.performance && win.performance.now ? win.performance.now() : 0;
  let accumulator = 0;

  function frame(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    accumulator += Math.min(dt, 0.1);

    while (accumulator >= STEP) {
      // Check title start via Enter/Space or anyPressed
      if (world.phase === 'title') {
        if (input.anyPressed() || input.keys.has('Enter') || input.keys.has('Space')) {
          world.start();
        }
      } else if (world.phase === 'won') {
        if (input.keys.has('KeyR') || input.pressed('KeyR')) {
          world.seed += 1;
          world.reset();
          world.start();
        }
      }

      world.update(STEP, {
        mouse: input.mouse,
        clicks: input.takeClicks(),
        pressed: input.pressedSet || { has: (k) => input.pressed(k) },
        keys: input.keys
      });

      // Drain events and play sound methods
      if (world.events && world.events.length > 0) {
        for (const ev of world.events) {
          if (ev === 'click') sound.click();
          else if (ev === 'pickup') sound.pickup();
          else if (ev === 'talk') sound.talk();
          else if (ev === 'unlock') sound.unlock();
          else if (ev === 'pour') sound.pour();
          else if (ev === 'strike') sound.strike();
          else if (ev === 'win') sound.win();
          else if (ev === 'step') sound.step();
        }
        world.events = [];
      }

      accumulator -= STEP;
    }

    updateStatus();

    if (ctx && canvas) {
      drawGame(ctx, world);
      if (canvas.style) {
        canvas.style.cursor = world.hovered ? 'pointer' : 'default';
      }
    }

    input.endFrame();

    if (win.requestAnimationFrame) {
      win.requestAnimationFrame(frame);
    }
  }

  updateStatus();
  if (win.requestAnimationFrame) {
    win.requestAnimationFrame(frame);
  }
}
