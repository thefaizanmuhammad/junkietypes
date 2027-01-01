import test from 'node:test';
import assert from 'node:assert/strict';
import { RooftopCat, flight } from '../js/cat.js';
import { rooftops, seeded } from '../js/city.js';

test('jumps accelerate downward and reach higher and lower roofs', () => {
  for (const y of [72, 84, 99]) {
    const start = { x: 130, y: 84 },
      end = { x: 106, y };
    const arc = flight(start, end);
    const { position, duration } = arc;
    assert.deepEqual(position(0), start);
    assert.ok(position(duration / 2).y < Math.min(start.y, end.y));
    assert.equal(position(duration / 2).x, 118);
    assert.ok(Math.abs(position(duration).y - y) < 1e-8);
    assert.equal(position(duration).x, end.x);
    const delta = duration / 5;
    assert.ok(position(2 * delta).y - 2 * position(delta).y + start.y > 0);
  }
});

test('cat stays on the correct roof between leaps across different widths', () => {
  for (const width of [172, 231, 440, 578, 1024]) {
    const roofs = rooftops(width);
    const cat = new RooftopCat(roofs, seeded(width));
    let jumps = 0;
    for (let frame = 0; frame < 5400; frame++) {
      const previous = cat.pose,
        index = cat.index;
      cat.tick(1 / 30);
      if (cat.pose === 'jump') continue;
      if (previous === 'jump') {
        jumps++;
        assert.equal(cat.pose, 'land');
        assert.equal(cat.index, index + cat.direction);
      }
      const roof = roofs[cat.index];
      assert.ok(cat.x >= roof.left && cat.x <= roof.right);
      assert.equal(cat.y, roof.y);
    }
    assert.ok(jumps > 10);
  }
});

test('typing mid-jump allows the landing, then holds the cat until idle', () => {
  const cat = new RooftopCat(rooftops(578), seeded(23));
  for (let frame = 0; frame < 500 && cat.pose !== 'jump'; frame++) cat.tick(1 / 30);
  assert.equal(cat.pose, 'jump');
  const target = cat.target;
  cat.tick(0.04, true);
  assert.equal(cat.pose, 'jump');
  for (let i = 0; i < 300; i++) cat.tick(0.05, true);
  assert.equal(cat.pose, 'sit');
  assert.deepEqual({ x: cat.x, y: cat.y }, target);
  cat.tick(0.05);
  assert.notEqual(cat.pose, 'sit');
});
