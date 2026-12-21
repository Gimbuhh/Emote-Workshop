const launchBrowser = require('./browser-launch.cjs');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await launchBrowser();
  try {
    for (const file of ['dist/index.html', 'Emote Workshop.html']) {
      const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.setDefaultTimeout(7500);
      await page.goto(pathToFileURL(file).href);
      const ready = () => page.waitForSelector('#export-current:enabled');
      await page.click('#sample');
      await ready();
      assert(await page.isHidden('#toast'), 'Routine imports stay quiet');
      assert((await page.locator('#editor-canvas').boundingBox()).width > 440);
      const summary = page.locator('summary').filter({ hasText: 'Appearance' });
      await summary.press('Enter');
      assert(await page.isHidden('#brightness'));
      await summary.press('Enter');
      const enterValue = async (key, value) => {
        await page.fill('#' + key + '-value', String(value));
        await page.press('#' + key + '-value', 'Enter');
      };
      assert.equal(await page.inputValue('#zoom'), '100');
      await enterValue('outline', 4);
      assert.equal(await page.inputValue('#zoom'), '93');
      await page.click('#undo');
      assert.equal(await page.inputValue('#outline'), '0');
      assert.equal(await page.inputValue('#zoom'), '100');
      await page.click('#fit');
      assert(await page.isEnabled('#redo'), 'Fit preserves redo when framing is unchanged');
      await page.click('#redo');
      await enterValue('zoom', 125);
      await enterValue('outline', 6);
      assert.equal(await page.inputValue('#zoom'), '125');
      await page.click('[data-reset-slider="zoom"]');
      assert.equal(await page.inputValue('#zoom'), '90');
      await page.click('#fill');
      assert.equal(await page.inputValue('#zoom'), '100');
      await page.click('#fit');
      assert.equal(await page.inputValue('#zoom'), '90');
      await page.click('[data-reset-slider="outline"]');
      assert.equal(await page.inputValue('#zoom'), '100');
      await page.click('#sharpen');
      await page.fill('#zoom-value', '120');
      await page.press('#zoom-value', 'Enter');
      await page.click('#presets');
      await page.fill('#preset-name', 'Portrait');
      await page.press('#preset-name', 'Enter');
      assert.equal(await page.inputValue('#preset-list'), 'Portrait');
      await page.press('#preset-name', 'Escape');
      await page.reload();
      await page.click('#sample');
      await ready();
      await page.click('#platform-twitch');
      await page.click('#presets');
      await page.click('#apply-preset');
      assert.equal(await page.inputValue('#zoom'), '120');
      assert.equal(await page.getAttribute('#sharpen', 'aria-pressed'), 'true');
      await page.click('#undo');
      assert.equal(await page.inputValue('#zoom'), '100');
      assert.equal(await page.getAttribute('#sharpen', 'aria-pressed'), 'false');
      await page.click('#presets');
      await page.click('#delete-preset');
      assert(await page.isDisabled('#apply-preset'));
      await page.click('#close-presets');
      await ready();
      await page.click('#compare-toggle');
      await page.click('#split-toggle');
      await page.waitForSelector('#split-view');
      assert.equal(await page.getAttribute('#split-after', 'width'), '112');
      await page.press('#split-position', 'ArrowRight');
      assert.equal(await page.inputValue('#split-position'), '51');
      await page.click('#compare-toggle');
      await page.setInputFiles('#file-input', 'tests/fixtures/animated.avif');
      await ready();
      await page.setViewportSize({ width: 320, height: 740 });
      await page.click('#compare-toggle');
      await page.click('#split-toggle');
      await page.waitForSelector('#split-view');
      assert.equal(await page.innerText('#split-note'), 'First selected frame');
      assert(await page.evaluate(() => document.documentElement.scrollWidth === 320));
      await page.press('#seek-frame', 'ArrowRight');
      await page.waitForFunction(
        () => document.querySelector('#animated-canvas-preview').dataset.frameIndex === '1',
      );
      assert.equal(await page.getAttribute('#editor-animation-toggle', 'aria-pressed'), 'false');
      assert(await page.isHidden('#split-view'));
      assert.deepEqual(errors, []);
      console.log(file, 'presets, keyboard controls, responsive canvas, split and seek OK');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
