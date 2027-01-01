import { HEIGHT, brush, makeCity, makeSky, rooftops } from './city.js';
import { RooftopCat, drawCat } from './cat.js';

const canvas = document.getElementById('landscape');
const root = document.documentElement;
const ctx = canvas.getContext('2d', { alpha: false });
const rect = brush(ctx);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduced.matches || root.dataset.animation === 'false';
const typing = () => root.dataset.state === 'running';
let scene;
let frame;
let last;
let seconds = 0;

function createScene() {
  if (!canvas.clientHeight) return;
  const width = Math.max(172, Math.round((HEIGHT * canvas.clientWidth) / canvas.clientHeight));
  if (scene?.width === width) return;
  canvas.width = width;
  canvas.height = HEIGHT;
  const roofs = rooftops(width);
  const city = makeCity(width, roofs);
  scene = {
    width,
    sky: makeSky(width),
    city,
    lights: brush(city.canvas.getContext('2d')),
    cat: new RooftopCat(roofs),
    nextLight: seconds + 0.5,
    nextWindow: seconds + 1.9,
    meteor: seconds + 8 + Math.random() * 9,
  };
  sync();
}

function updateLights(dt) {
  const { city, lights } = scene;
  if (seconds >= scene.nextWindow && city.windows.length) {
    const room = city.windows[Math.floor(Math.random() * city.windows.length)];
    room.off = !room.off;
    scene.nextWindow = seconds + 4 + Math.random() * 7;
  }
  for (const room of city.windows) {
    room.dim = Math.max(0, Math.min(1, room.dim + (room.off ? dt : -dt) * 5));
  }
  if (seconds < scene.nextLight || !city.lamps.length) return;
  const lamp = city.lamps[Math.floor(Math.random() * city.lamps.length)];
  if (!lamp.changed || seconds - lamp.changed > 7) {
    lamp.changed = seconds;
    lamp.on = !lamp.on;
    lights(lamp.on ? lamp.color : lamp.off, lamp.x, lamp.y, lamp.width, 2);
  }
  scene.nextLight = seconds + 0.4 + Math.random() * 0.85;
}

function draw() {
  const { sky, city, cat, width, meteor } = scene;
  ctx.drawImage(sky.canvas, 0, 0);
  for (const { image, x, y, speed } of sky.clouds) {
    const left = Math.floor((x + seconds * speed + width) % width);
    ctx.drawImage(image, left, y);
    if (left + image.width > width) ctx.drawImage(image, left - width, y);
  }
  for (const { x, y, phase } of sky.stars) {
    const value = (1 + Math.sin(phase + seconds * (0.75 + phase * 0.11))) / 2;
    ctx.globalAlpha = 0.38 + value * 0.62;
    rect('#fff0ed', x, y);
    if (value > 0.73) {
      ctx.globalAlpha = (value - 0.73) * 2.4;
      rect('#ffcee2', x - 1, y, 3);
      rect('#ffcee2', x, y - 1, 1, 3);
    }
  }
  const elapsed = seconds - meteor;
  if (elapsed >= 0 && elapsed < 1.3) {
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = (1 - i / 14) * Math.sin((Math.PI * elapsed) / 1.3);
      rect('#ffe0e1', width * 0.55 - elapsed * 44 + i, 7 + elapsed * 20 - i * 0.45);
    }
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(city.canvas, 0, 0);
  for (const room of city.windows) {
    if (!room.dim) continue;
    ctx.globalAlpha = 0.9 * room.dim;
    rect('#161027', room.x, room.y, 8, 7);
  }
  ctx.globalAlpha = 1;
  drawCat(ctx, cat);
}

// Pause the loop completely during a typing test once the cat is safely down.
function animate(now) {
  const dt = Math.min(0.08, (now - last) / 1000);
  if (dt >= 1 / 40) {
    last = now;
    const quiet = typing();
    if (!quiet) {
      seconds += dt;
      updateLights(dt);
      if (seconds > scene.meteor + 1.3) scene.meteor = seconds + 16 + Math.random() * 30;
    }
    scene.cat.tick(dt, quiet);
    draw();
    if (quiet && scene.cat.pose === 'sit') return;
  }
  frame = requestAnimationFrame(animate);
}

function sync() {
  cancelAnimationFrame(frame);
  if (!scene || document.hidden) return;
  if (still()) scene.cat.settle();
  draw();
  if (still() || (typing() && scene.cat.pose === 'sit')) return;
  last = performance.now();
  frame = requestAnimationFrame(animate);
}

new ResizeObserver(createScene).observe(canvas);
new MutationObserver(sync).observe(root, {
  attributes: true,
  attributeFilter: ['data-state', 'data-animation'],
});
reduced.addEventListener('change', sync);
document.addEventListener('visibilitychange', sync);
createScene();
