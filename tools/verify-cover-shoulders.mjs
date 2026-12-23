import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.PINK_WARS_BASE_URL || 'http://127.0.0.1:4173';
const output = process.env.AUDIT_OUTPUT || '/tmp/pink-wars-cover-qa';
const baseline = process.env.PW_COVER_BASELINE === '1';
const selectedWeapon = process.env.PW_COVER_WEAPON || 'duor9';

await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
});
const results = {};
try {
  const page = await browser.newPage({ viewport: { width: 864, height: 540 } });
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()); });
  page.setDefaultTimeout(45000);
  await page.addInitScript(() => {
    localStorage.setItem('pink-war-view', 'third');
    localStorage.setItem('rosee-settings', JSON.stringify({ sound: false, music: false }));
    // The test drives discrete shot inputs. Avoid locking the host browser cursor.
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.resolve();
  });
  const url = new URL('/niveau4.html', base);
  url.search = 'debug=1&renderer=webgl&quality=low&character=ghju&autostart=1';
  await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => {
    const s = window.__PINK_M04?.snapshot();
    return s?.running && s.rig && s.view === 'third';
  }, null, { timeout: 150000 });
  console.log('JANUS chargé');
  await page.evaluate(async selectedWeapon => {
    const d = __PINK_M04.debug;
    const g = d.game();
    const { WEAPONS } = await import('/game-logic.js');
    const index = WEAPONS.findIndex(w => w.id === selectedWeapon);
    if (index < 0) throw new Error('Arme inconnue '+selectedWeapon);
    g.ownedWeapons.add(index);
    g.selectWeapon(index);
    d.god();
    d.clear();
    const original = g.event.bind(g);
    window.qaShots = [];
    g.event = (type, options) => {
      if (type === 'shot' && !options.companion) {
        qaShots.push({ hand: options.hand, origin: options.origin, playerX: g.player.x, direction: options.direction });
      }
      return original(type, options);
    };
  }, selectedWeapon);
  const cover = page.locator('.pw-player-cover');
  for (const [label, dx] of [['gauche', -1], ['droite', 1]]) {
    await page.evaluate(dx => {
      const d = __PINK_M04.debug;
      // Guard booth on the JANUS quay. Sample two corners of the same collider.
      d.teleport(18 + dx * 1.76, 82.24);
      d.look(0, 0);
    }, dx);
    await page.waitForFunction(() => {
      const b = document.querySelector('.pw-player-cover');
      return b && !b.hidden && !b.disabled && b.getAttribute('aria-pressed') === 'false';
    });
    await cover.dispatchEvent('pointerdown', { pointerType: 'mouse', pointerId: 1, button: 0 });
    await page.waitForFunction(() => __PINK_M04.debug.cover().active);
    console.log('Couvert enclenché '+label);
    await page.evaluate(() => __PINK_M04.debug.look(0, 0));
    await page.keyboard.down('KeyO');
    await page.waitForFunction(() => __PINK_M04.debug.cover().peek > .95);
    console.log('Visée '+label);
    const count = await page.evaluate(() => qaShots.length);
    await page.locator('#game').dispatchEvent('pointerdown', { pointerType: 'mouse', pointerId: 1, button: 0 });
    await page.waitForFunction(n => qaShots.length > n, count);
    console.log('Tir '+label);
    await page.locator('#game').dispatchEvent('pointerup', { pointerType: 'mouse', pointerId: 1, button: 0 });
    await page.waitForTimeout(300);
    results[label] = await page.evaluate((count) => {
      const d = __PINK_M04.debug, p = d.game().player;
      const cam = d.scene.children.find(o => o.isPerspectiveCamera);
      return {
        version: __PINK_M04.snapshot().revision,
        renderer: __PINK_M04.snapshot().backend,
        cover: d.cover(),
        weapon: d.game().weapon.id,
        cameraOffsetX: cam.position.x - p.x,
        muzzleOffsetX: qaShots[count].origin.x - qaShots[count].playerX,
        shot: qaShots[count]
      };
    }, count);
    await page.screenshot({ path: output + '/' + selectedWeapon + '-' + label + (baseline ? '-avant' : '-apres') + '.png', timeout: 60000 });
    if (!baseline) {
      assert.equal(results[label].cover.shoulderSide, dx);
      if (results[label].weapon === 'duor9') assert.equal(results[label].shot.hand, dx < 0 ? 'left' : 'right');
      assert.ok(results[label].cameraOffsetX * dx > .2, 'camera crosses to the exposed shoulder');
      assert.ok(results[label].muzzleOffsetX * dx > .03, 'projectile leaves the exposed shoulder');
    }
    await page.keyboard.up('KeyO');
    await cover.dispatchEvent('pointerdown', { pointerType: 'mouse', pointerId: 1, button: 0 });
    await page.waitForFunction(() => !__PINK_M04.debug.cover().active);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify(results));
} finally {
  await writeFile(output + '/results-' + selectedWeapon + (baseline ? '-avant' : '-apres') + '.json', JSON.stringify(results, null, 2));
  await browser.close();
}
