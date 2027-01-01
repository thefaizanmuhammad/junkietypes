export const HEIGHT = 112;
const H = HEIGHT;

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function surface(width, height = H) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function brush(ctx) {
  return (color, x, y, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
}

export function makeSky(w) {
  const canvas = surface(w),
    ctx = canvas.getContext('2d');
  const fill = brush(ctx);
  const random = seeded(2024);
  const sky = ctx.createLinearGradient(0, 0, 0, 80);
  for (const [stop, color] of [
    [0, '#120f22'],
    [0.14, '#171329'],
    [0.34, '#241e45'],
    [0.55, '#4f397a'],
    [0.7, '#9160ae'],
    [0.86, '#e888b6'],
    [1, '#ffb48d'],
  ])
    sky.addColorStop(stop, color);
  fill(sky, 0, 0, w, H);
  const stars = [];
  for (let i = 0; i < w * 0.25; i++) {
    const x = Math.floor(random() * w),
      y = 6 + Math.floor(random() * 41);
    if (i % 6 === 0) stars.push({ x, y, phase: random() * 7 });
    else fill(['#8276b6', '#ab97c8', '#726799', '#c080ad'][i % 4], x, y);
  }
  const moon = Math.floor(w * 0.715);
  const halo = ctx.createRadialGradient(moon, 18, 4, moon, 18, 20);
  halo.addColorStop(0, '#f9afa52c');
  halo.addColorStop(1, '#f9afa500');
  fill(halo, moon - 20, -2, 40, 40);
  for (let y = -8; y <= 8; y++)
    for (let x = -8; x <= 8; x++) {
      if (x * x + y * y <= 63 && (x + 3) ** 2 + (y + 2) ** 2 >= 57)
        fill(y > 5 ? '#ffc1a0' : '#ffdec0', moon + x, 18 + y);
    }
  const clouds = [];
  for (const [fraction, altitude, size] of [
    [0.01, 45, 52],
    [0.12, 26, 44],
    [0.25, 39, 27],
    [0.39, 33, 37],
    [0.58, 43, 54],
    [0.785, 33, 33],
    [0.91, 19, 60],
  ]) {
    if (w < 320 && (fraction === 0.25 || fraction === 0.58)) continue;
    const cloud = surface(size, 15);
    const pixel = brush(cloud.getContext('2d'));
    const puffs = Array.from({ length: 6 }, () => ({
      x: (0.16 + random() * 0.68) * size,
      r: 2 + random() * 6,
    }));
    for (let x = 0; x < size; x++) {
      const height = Math.round(
        Math.max(
          ...puffs.map((p) => p.r - Math.abs(x - p.x) * 0.52),
          Math.sin((Math.PI * x) / size) * 2,
        ) +
          random() * 0.65,
      );
      const top = 11 - height;
      pixel('#704782', x, top, 1, height);
      pixel('#af649b', x, top, 1, Math.ceil(height * 0.5));
      if (height > 3) pixel('#e28caa', x, top, 1, 1);
      if (random() < 0.4) pixel('#644982', x, 11);
    }
    pixel('#844f8d', size * 0.12, 13, size * 0.33);
    clouds.push({
      image: cloud,
      x: fraction * w - size / 2,
      y: altitude - 6,
      speed: 0.62 + random() * 0.86,
    });
  }
  return { canvas, stars, clouds };
}

// The cat and renderer use the same roof coordinates on every screen.
export function rooftops(w) {
  const count = Math.max(4, Math.round(w / 74));
  const span = w / count;
  const random = seeded(24);
  return Array.from({ length: count }, (_, i) => {
    const side = Math.abs((i + 0.5) / count - 0.5) * 2;
    const y = Math.round(95 - side * 23 + random() * 9);
    return {
      left: Math.round(span * i) + (i ? 6 : 1),
      right: Math.round(span * (i + 1)) - (i === count - 1 ? 1 : 7),
      y: i === count - 2 ? 78 : y,
    };
  });
}

export function makeCity(w, roofs) {
  const random = seeded(715);
  const r = (n) => Math.floor(random() * n);
  const canvas = surface(w),
    ctx = canvas.getContext('2d');
  const fill = brush(ctx);
  const lamps = [],
    windows = [];
  const lampsOn = ['#ffa58e', '#cc81b9', '#ffc3a4', '#ad8ed0', '#dd91c4'];
  function building(x, y, width, base, wall, lit, depth) {
    fill(wall, x, y, width, H - y);
    fill(base, x, y, width * 0.68, H - y);
    fill(lit, x, y, Math.max(1, width - 2), 1);
    if (r(3)) fill(base, x + 1, y - 2, Math.max(2, r(width * 0.6)), 2);
    if (!r(3)) fill(wall, x + 3, y - 4, 1, 4);
    const dx = depth === 0 ? 3 : 4;
    for (let a = x + 2; a < x + width - 1; a += dx)
      for (let b = y + 3; b < H; b += dx) {
        const c = depth === 0 ? lit : lampsOn[r(lampsOn.length)];
        const on = random() < (depth === 0 ? 0.45 : 0.28);
        const dim = depth === 0 ? wall : base;
        fill(on ? c : dim, a, b, depth === 2 ? 2 : 1, depth === 0 ? 1 : 2);
        if (depth && !r(5))
          lamps.push({ x: a, y: b, color: c, off: dim, on, width: depth === 2 ? 2 : 1 });
      }
  }
  for (let x = -4; x < w;) {
    const ww = 5 + r(10);
    building(x, 56 + r(17), ww, '#9c629c', '#865595', '#ef95b0', 0);
    x += ww + r(3);
  }
  for (let x = -2; x < w;) {
    const ww = 7 + r(12);
    building(x, 53 + r(23), ww, '#584480', '#47386e', '#c073aa', 1);
    x += ww + r(6);
  }
  // A few recognizable silhouettes break up the finer distant blocks.
  for (const [f, y, width] of [
    [0.202, 45, 11],
    [0.315, 38, 12],
    [0.448, 49, 10],
    [0.61, 30, 17],
    [0.68, 48, 12],
    [0.836, 44, 11],
  ]) {
    const x = Math.floor(w * f);
    building(x, y, width, '#473777', '#342c5c', '#cf75a3', 2);
    fill('#342c5c', x + 2, y - 4, width - 5, 5);
    fill('#493366', x + 4, y - 11, 1, 8);
    fill('#ff8c98', x + 4, y - 12, 1, 2);
    fill('#79578d', x + width - 5, y - 7, 1, 4);
    if (f === 0.61) {
      fill('#241f49', x - 2, y + 10, 3, 38);
      fill('#e485b3', x + width - 2, y, 1, 15);
      fill('#fd9ca7', x + 2, y - 3, 3);
    }
  }
  for (let x = -4; x < w;) {
    const ww = 10 + r(16);
    building(x, 66 + r(18), ww, '#30295a', '#241e46', '#755197', 2);
    x += ww + r(4);
  }

  const night = '#0b0a1c';
  function pole(x, y) {
    fill(night, x, y, 2, H - y);
    for (const height of [y + 4, y + 10]) {
      fill(night, x - 6, height, 14, 1);
      for (const dx of [-5, -2, 3, 6]) fill(night, x + dx, height - 2, 1, 3);
    }
  }
  function wire(x, y, x2, y2, sag) {
    for (let i = x; i <= x2; i++) {
      const t = (i - x) / (x2 - x);
      fill('#15112d', i, y + (y2 - y) * t + 4 * t * (1 - t) * sag);
    }
  }
  for (const [a, b, h1, h2] of [
    [0.055, 0.164, 34, 53],
    [0.86, 0.967, 48, 30],
  ]) {
    const x = Math.round(a * w),
      end = Math.round(b * w);
    pole(x, h1);
    pole(end, h2);
    for (const d of [3, 9]) {
      wire(x, h1 + d, end, h2 + d, 8);
      if (a < 0.5) wire(-3, h1 + d - 5, x, h1 + d, 3);
      else wire(end, h2 + d, w + 3, h2 + d - 8, 3);
    }
  }
  // Lamp paints are captured before adding any foreground features.
  const behind = ctx.getImageData(0, 0, w, H).data;
  function shrub(x, y) {
    for (let j = 0; j < 65; j++) {
      const dx = r(21) - 10;
      fill(
        ['#14112e', '#292047', '#392a60'][r(3)],
        x + dx,
        y + Math.abs(dx) * 0.46 + r(11),
        2 + r(3),
        2 + r(3),
      );
    }
  }
  for (const [i, { left, right, y }] of roofs.entries()) {
    const width = right - left + 1;
    const edge = i === 0 || i === roofs.length - 1;
    const slope = Math.min(Math.floor(width * 0.36), 16);
    fill(night, left - 4, y + 8, width + 8, H - y);
    for (let j = 0; j <= slope; j++) {
      const overhang = Math.floor(j * 0.82);
      fill('#211e41', left - overhang, y + j, width + 2 * overhang);
      if (!(j % 4)) fill('#17142f', left - overhang, y + j, width + 2 * overhang);
      for (let x = left + 3; x < right; x += 7) fill('#100e26', x - overhang, y + j, 2);
      fill('#0f0d24', left - overhang, y + j, 3);
      fill('#16122b', right + overhang - 2, y + j, 3);
    }
    fill('#51406f', left, y, width);
    fill(night, left - 3, y + slope, width + 6, H - y - slope);
    for (let x = left + 5; x < right - 6; x += 15 + r(8)) {
      if (r(4) === 0) continue;
      const color = lampsOn[r(3)];
      if (y + slope + 10 <= H && x > w * 0.2) windows.push({ x, y: y + slope + 5, dim: 0, off: false });
      fill('#241731', x - 1, y + slope + 4, 10, 9);
      fill(color, x, y + slope + 5, 8, 7);
      fill('#412744', x + 4, y + slope + 5, 1, 7);
      if (!r(2)) fill('#412744', x, y + slope + 7, 8);
    }
    if (edge) fill(night, i === 0 ? left + 2 : right - 7, y - 6, 6, 7);
    if (i > 0) shrub(left - 6, y + slope - 3);
  }
  for (let x = 0; x < w; x += 11 + r(8)) shrub(x, 104 + r(5));
  const shade = ctx.createLinearGradient(0, 88, 0, H);
  shade.addColorStop(0, '#0c0b2000');
  shade.addColorStop(1, '#090819e6');
  fill(shade, 0, 88, w, H - 88);
  const pixels = ctx.getImageData(0, 0, w, H).data;
  const visible = lamps.filter((lamp) => {
    const { x, y, width } = lamp;
    if (x < 0 || x + width > w || y >= 87) return false;
    for (let dx = 0; dx < width; dx++)
      for (let dy = 0; dy < 2; dy++) {
        const j = 4 * ((y + dy) * w + x + dx);
        if (pixels[j] !== behind[j] || pixels[j + 1] !== behind[j + 1]) return false;
        // A pole or nearer building may already have covered this pane.
        if (behind[j] !== parseInt((lamp.on ? lamp.color : lamp.off).slice(1, 3), 16)) return false;
      }
    return true;
  });
  return { canvas, lamps: visible, windows };
}
