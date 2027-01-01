// Optional browser checks. The site itself has no dependencies.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
process.argv[2] = '4268';
const { server } = await import('../serve.mjs');
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text());
  });
  const log = console.log;
  const press = (key) => page.keyboard.press(key);
  const type = (str) => page.keyboard.type(str);
  const click = (sel) => page.locator(sel).click({ timeout: 2500 });
  const reset = () => click('#restart');
  const get = (sel) => page.locator(sel).textContent();
  const words = () => page.locator('.word').allTextContents();
  await page.goto('http://127.0.0.1:4268/');
  page.setDefaultTimeout(3000);
  const state = () => page.locator('html').getAttribute('data-state');
  const shown = (sel) => page.locator(sel).isVisible();
  const focus = () => page.evaluate(() => document.activeElement.id);
  const waitFrame = () =>
    page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    );
  assert.equal(await state(), 'ready');
  assert.ok(await page.locator('#home img').evaluate((img) => img.complete && img.naturalWidth > 0));
  assert.equal(await get('#speed'), '0');
  assert.equal(await get('#accuracy'), '100%');
  await page.waitForFunction(() => document.querySelector('#landscape').width > 1);
  await click('#about');
  assert.match(await get('.story'), /2024.*first website/s);
  assert.match(await get('.story'), /web development and software engineering/);
  assert.match(await get('.story'), /Faizan Muhammad/);
  await click('#close');
  await page.waitForFunction(() => document.activeElement.id === 'input');
  log('PASS pixel art, About and focus restoration');
  await press('Control+a');
  assert.equal(await state(), 'ready');
  await click('#track');
  assert.equal(await focus(), 'input');
  await click('#lengths button:last-child');
  await click('[data-level=hard]');
  assert.equal(await get('#count'), '90');
  await type('hello');
  await press('Tab');
  assert.equal(await focus(), 'restart');
  await press('Enter');
  assert.equal(await get('#count'), '90');
  assert.equal(await state(), 'ready');
  log('PASS keyboard shortcuts and duration');
  await click('[data-mode=words]');
  await click('#lengths button:first-child');
  let prompt = await words();
  assert.equal(prompt.length, 10);
  await type(prompt.join(' ').slice(0, -1) + '!');
  assert.equal(await state(), 'finished');
  assert.equal(await get('#mistakes'), '1');
  assert.ok(await shown('#plot'));
  await click('#retry');
  assert.deepEqual(await words(), prompt);
  await type('!');
  await press('Backspace');
  await type(prompt.join(' '));
  assert.equal(await state(), 'finished');
  assert.equal(await get('#mistakes'), '1');
  await click('#history');
  assert.equal(await page.locator('.record').count(), 2);
  await press('Escape');
  await click('#next');
  assert.notDeepEqual(await words(), prompt);
  log('PASS finish with error, retry, corrections and history');
  await click('#settings');
  await click('#strict');
  await click('#punctuation');
  await click('#numbers');
  await click('#close');
  await page.waitForFunction(
    () => !document.querySelector('#panel').open && document.activeElement.id === 'input',
  );
  await type('!');
  assert.equal(await page.locator('.wrong').count(), 0);
  assert.equal(await state(), 'running');
  await reset();
  await click('#settings');
  await click('#strict');
  await click('#punctuation');
  await click('#numbers');
  await click('#close');
  await click('#settings');
  await click('#animation');
  await click('#close');
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-animation'), 'false');
  const canvasFrame = () => page.locator('#landscape').evaluate((el) => el.toDataURL());
  async function checkMotion(expected) {
    await waitFrame();
    const before = await canvasFrame();
    await page.waitForTimeout(450);
    assert.equal((await canvasFrame()) !== before, expected, 'unexpected city motion');
  }
  await checkMotion(false);
  await click('#settings');
  await click('#animation');
  await click('#close');
  await checkMotion(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await checkMotion(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await type('t');
  await checkMotion(false);
  await reset();
  await checkMotion(true);
  log('PASS city pauses for typing, reduced motion and manual setting');
  log('PASS strict mode, animation settings and persistence');
  await click('[data-mode=passage]');
  await click('#lengths button:last-child');
  prompt = await words();
  await type(prompt.slice(0, 18).join(' ') + ' ');
  await waitFrame();
  await page
    .locator('#scroll-layer')
    .evaluate((layer) => Promise.all(layer.getAnimations().map((animation) => animation.finished)));
  const bounds = () =>
    page.evaluate(() => {
      const caret = document.querySelector('#caret').getBoundingClientRect(),
        box = document.querySelector('#track').getBoundingClientRect();
      return [
        caret.top >= box.top - 1 && caret.bottom <= box.bottom + 1,
        caret.left >= box.left - 1 && caret.right <= box.right + 1,
        document.documentElement.scrollWidth <= innerWidth,
      ];
    });
  assert.deepEqual(await bounds(), [true, true, true]);
  await type(prompt.slice(18).join(' '));
  assert.equal(await state(), 'finished');
  log('PASS full passage and autoscroll');
  await click('#next');
  await click('[data-mode=time]');
  await click('#lengths button:first-child');
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2027-01-01T00:00:04Z'));
  await type('x');
  await press('Backspace');
  await page.clock.fastForward(15100);
  assert.equal(await get('#final-wpm'), '0');
  assert.equal(await get('#raw'), '0');
  await click('#next');
  prompt = await words();
  await type(prompt.slice(0, 8).join(' ') + ' ');
  await page.clock.runFor(2500);
  let initial = Number(await get('#speed'));
  await page.clock.runFor(3000);
  assert.ok(Number(await get('#speed')) < initial);
  await type(prompt.slice(8, 60).join(' ') + ' ');
  assert.ok((await words()).length > 90);
  await page.clock.runFor(5500);
  await type(prompt.slice(60, 65).join(' '));
  await page.clock.runFor(4100);
  assert.equal(await state(), 'finished');
  assert.equal(await get('#elapsed'), '15s');
  assert.equal(await get('#final-accuracy'), '100%');
  await page.clock.resume();
  log('PASS timeout, erased input, idle WPM decay and continuous timed stream');

  await click('#next');
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [700, 390],
    [701, 390],
    [844, 390],
    [960, 540],
    [1024, 768],
    [1280, 720],
    [1536, 864],
    [1366, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    if (height >= 690 && width >= 1024)
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
        'vertical overflow at ' + width,
      );
    await click('[data-mode=passage]');
    await click('#lengths button:last-child');
    await click('[data-mode=time]');
    await click('#lengths button:nth-child(3)');
    assert.equal(await get('#count'), '60');
    await type('a');
    await waitFrame();
    assert.deepEqual(await bounds(), [true, true, true], width + ' width failed');
    await reset();
  }
  log('PASS responsive controls and caret on 12 sizes');
  const mobile = await browser.newPage({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true,
  });
  mobile.on('pageerror', (e) => errors.push(e.message));
  await mobile.goto('http://127.0.0.1:4268/');
  await mobile.tap('[data-mode=passage]');

  await mobile.tap('[data-level=hard]');
  await mobile.tap('#track');
  await mobile.keyboard.type('Test ');
  assert.equal(await mobile.locator('html').getAttribute('data-state'), 'running');
  assert.equal(await mobile.evaluate(() => document.activeElement.id), 'input');
  await mobile.keyboard.press('Backspace');
  await mobile.tap('#restart');
  assert.equal(await mobile.locator('html').getAttribute('data-state'), 'ready');
  await mobile.close();
  log('PASS touch, keyboard input, backspace and restart');
  assert.deepEqual(errors, []);
  log('PASS no uncaught page errors');
} finally {
  await browser?.close();
  server.close();
}
