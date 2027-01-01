// Positions are in scene pixels. The cat's origin is between its paws.
const gravity = 330;
export function flight(from, to) {
  const apex = Math.min(from.y, to.y) - Math.max(10, Math.abs(to.x - from.x) * 0.36);
  const up = Math.sqrt((2 * (from.y - apex)) / gravity);
  const down = Math.sqrt((2 * (to.y - apex)) / gravity);
  const duration = up + down;
  return {
    duration,
    position(t) {
      const time = Math.min(duration, t);
      return {
        x: from.x + ((to.x - from.x) * time) / duration,
        y: from.y + gravity * time * (time / 2 - up),
      };
    },
  };
}

export class RooftopCat {
  constructor(roofs, random = Math.random) {
    this.roofs = roofs;
    this.random = random;
    this.index = roofs.length - 2;
    const roof = roofs[this.index];
    this.x = Math.round(roof.left + (roof.right - roof.left) * 0.72);
    this.y = roof.y;
    this.direction = -1;
    this.clock = 0;
    this.phase('sit', 2.2 + random() * 1.4);
  }
  phase(name, duration) {
    this.pose = name;
    this.age = 0;
    this.duration = duration;
  }
  get progress() {
    return Math.min(this.age / this.duration, 1);
  }

  walk() {
    if (this.index === 0) this.direction = 1;
    else if (this.index === this.roofs.length - 1) this.direction = -1;
    else if (this.random() < 0.15) this.direction *= -1;
    const roof = this.roofs[this.index];
    const next = this.roofs[this.index + this.direction];
    this.start = this.x;
    this.edge = this.direction > 0 ? roof.right - 5 : roof.left + 5;
    this.target = { x: this.direction > 0 ? next.left + 7 : next.right - 7, y: next.y };
    this.phase('walk', Math.max(0.24, Math.abs(this.edge - this.x) / (24 + this.random() * 11)));
  }

  settle() {
    if (this.pose === 'jump') {
      this.index += this.direction;
      Object.assign(this, this.target);
    }
    this.phase('sit', 1.5);
  }

  tick(dt, quiet = false) {
    this.clock += dt;
    this.age += dt;
    if (quiet && this.pose !== 'jump' && this.pose !== 'land') {
      if (this.pose !== 'sit') this.settle();
      return;
    }
    const p = this.progress;
    switch (this.pose) {
      case 'sit':
        if (p >= 1) {
          if (this.random() < 0.28) this.phase('stretch', 0.86);
          else this.walk();
        }
        break;
      case 'stretch':
        if (p >= 1) this.walk();
        break;
      case 'walk':
        // Brief acceleration and braking keep the paws planted before takeoff.
        this.x = this.start + (this.edge - this.start) * (p - Math.sin(2 * Math.PI * p) * 0.062);
        if (p >= 1) this.phase('crouch', 0.18 + this.random() * 0.09);
        break;
      case 'crouch':
        if (p >= 1) {
          this.arc = flight({ x: this.x, y: this.y }, this.target);
          this.phase('jump', this.arc.duration);
        }
        break;
      case 'jump':
        Object.assign(this, this.arc.position(this.age));
        if (p >= 1) {
          this.index += this.direction;
          Object.assign(this, this.target);
          this.phase('land', 0.24);
        }
        break;
      case 'land':
        if (p >= 1) {
          if (!quiet && this.random() < 0.26) this.walk();
          else this.phase('sit', 2.8 + this.random() * 6);
        }
        break;
    }
  }
}

// Small overlapping pixel shapes allow independent head, spine, legs and tail poses.
export function drawCat(ctx, cat) {
  const { x, y, pose, direction, clock, progress: p } = cat;
  const fur = '#fff4ec',
    edge = '#c6b3e5',
    shade = '#e8d9fa',
    pink = '#f49bba';
  const seated = pose === 'sit',
    air = pose === 'jump',
    walk = pose === 'walk';
  const stride = walk ? Math.sin((x * Math.PI) / 4.5) : 0;
  const compress = pose === 'crouch' ? p : pose === 'land' ? Math.sin(p * Math.PI) : 0;
  const reach = pose === 'stretch' ? Math.sin(p * Math.PI) : 0;
  const box = (a, b, w, h, c = fur) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(a), Math.round(b), w, h);
  };
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(direction, 1);
  const hip = seated ? -4 : air ? -4 - 3 * p : -6 + compress * 2 + Math.abs(stride) * 0.65 - reach;
  const neck = seated
    ? -11
    : air
      ? -10 + 5 * p
      : -9 + 4 * compress + Math.abs(stride) * 0.65 + reach * 5;
  // Draw the tail from its base to its tip with a travelling curve.
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    let tx, ty;
    if (seated) {
      tx = -2 - 9 * t + 3 * t * t + Math.sin(t * 5 + clock * 2.1) * t * 1.5;
      ty = -3 + 4 * t - 2 * Math.sin(t * 5) + t * t * Math.cos(clock * 1.8) * 2;
    } else {
      tx = -4 - 9 * t + 2 * Math.sin(t * 4) * t;
      ty = hip - t * (air ? 6 * p - 2 : 5) - 2 * Math.sin(t * Math.PI * 1.6 + clock * 3) * t;
    }
    box(tx, ty, 2, 2, i < 6 ? edge : shade);
  }
  let headX = seated ? 0 : air ? 6 : 5;
  if (seated) {
    box(-4, -6, 8, 6, shade);
    box(-3, -10, 6, 9);
    box(-4, -6, 1, 5, edge);
    box(-4, -2, 9, 2);
    box(1, -4, 1, 4, shade);
  } else {
    // The far pair of paws leads the near pair by half a gait cycle.
    for (const side of [-1, 1]) {
      const color = side === 1 ? fur : edge;
      const front = air ? 3 : Math.round(2 * stride * side + reach * 3);
      const back = air ? -3 : Math.round(-stride * side * 2);
      const frontY = air ? Math.round(-5 + 5 * p) : -Number(stride * side > 0.4);
      const backY = air ? Math.round(-1 - 5 * p) : -Number(-stride * side > 0.4);
      box(-4, hip + 1, 3, 3, color);
      box(-4 + back / 2, hip + 2, 2, Math.max(2, Math.round(backY - hip - 2)), color);
      box(-4 + back, backY - 2, 3, 2, color);
      box(3 + front / 2, neck + 3, 2, Math.max(1, Math.round(frontY - neck - 3)), color);
      box(3 + front, frontY - 2, 3, 2, color);
    }
    for (let i = 0; i < 11; i++) {
      const spine = hip + ((neck + 2 - hip) * i) / 10;
      box(i - 5, spine - 1, 1, 5, shade);
      box(i - 5, spine - 1, 1, 4);
    }
    box(-5, hip, 4, 4, fur);
  }
  const glance = seated && Math.sin(clock * 1.3) > 0.25;
  const blink = clock % 3.7 < 0.115;
  const ear = seated && clock % 4.3 < 0.16 ? 1 : 0;
  const hy = Math.round(neck) + (seated && Math.sin(clock * 2) > 0.82 ? 1 : 0);
  box(headX - 4, hy - 2, 8, 6, shade);
  box(headX - 3, hy - 2, 7, 6);
  box(headX - 4, hy - 5 + ear, 2, 4);
  box(headX - 2, hy - 3, 1, 2);
  box(headX + 2, hy - 5, 2, 4);
  box(headX + 1, hy - 3, 1, 2);
  if (!seated || glance) {
    box(headX + 4, hy + 1, 1, 2);
    box(headX + 2, hy, 1, blink ? 1 : 2, '#2d1c49');
    box(headX + 4, hy + 1, 1, 1, pink);
    box(headX + 1, hy + 2, 1, 1, pink);
  }
  ctx.restore();
}
