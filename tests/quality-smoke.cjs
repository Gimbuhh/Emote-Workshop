const launchBrowser = require('./browser-launch.cjs');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL('dist/index.html').href);
    const results = await page.evaluate(async () => {
      const engine = new EmoteEngine(),
        canvas = new OffscreenCanvas(1536, 1536),
        ctx = canvas.getContext('2d');
      const state = {
        zoom: 100,
        x: 0,
        y: 0,
        width: 100,
        stretch: 100,
        rotation: 0,
        outline: 0,
        brightness: 100,
        color: '#ffffff',
        flip: false,
        trim: false,
      };
      // Fine alternating stripes above the export Nyquist frequency should resolve to gray.
      // Lower-frequency stripes should retain contrast.
      for (let x = 0; x < canvas.width; x++) {
        ctx.fillStyle = x % 6 < 3 ? 'black' : 'white';
        ctx.fillRect(x, 0, 1, 512);
        ctx.fillStyle = x % 48 < 24 ? 'black' : 'white';
        ctx.fillRect(x, 512, 1, 512);
      }
      ctx.fillStyle = '#ff4020';
      ctx.beginPath();
      ctx.arc(768, 1280, 222, 0, 2 * Math.PI);
      ctx.fill();
      await engine.call('load', {
        file: new File([await canvas.convertToBlob()], 'detail.png', { type: 'image/png' }),
      });
      const results = [];
      for (const [mode, emojiSize] of [
        ['emoji', 128],
        ['emoji', 256],
        ['twitch'],
        ['sticker'],
        ['seventv'],
      ]) {
        for (const output of await engine.call('render', {
          mode,
          state,
          emojiSize,
          format: 'webp',
        })) {
          const image = await createImageBitmap(output.blob),
            w = image.width;
          const c = new OffscreenCanvas(w, w).getContext('2d');
          c.drawImage(image, 0, 0);
          const row = (y) =>
            Array.from(c.getImageData(2, Math.floor(w * y), w - 4, 1).data).filter(
              (_, i) => i % 4 === 0,
            );
          const error = Math.sqrt(
            row(0.16).reduce((sum, v) => sum + (v - 127.5) ** 2, 0) / (w - 4),
          );
          const contrast = row(0.5).reduce((sum, v) => sum + Math.abs(v - 127.5), 0) / (w - 4);
          const center = Array.from(
            c.getImageData(Math.floor(w / 2), Math.floor((w * 5) / 6), 1, 1).data,
          );
          results.push({
            mode,
            w,
            error,
            contrast,
            center,
            bytes: output.bytes,
            limit: output.limit,
          });
          image.close();
        }
      }
      // Test sharpening at native resolution on a subtle transition.
      const native = new OffscreenCanvas(128, 128),
        n = native.getContext('2d');
      n.fillStyle = '#888';
      n.fillRect(2, 2, 124, 124);
      n.fillStyle = '#777';
      n.fillRect(2, 2, 62, 124);
      await engine.call('load', {
        file: new File([await native.convertToBlob()], 'tones.png', { type: 'image/png' }),
      });
      const [sharp] = await engine.call('render', {
        mode: 'emoji',
        state: { ...state, sharpen: true },
      });
      const bitmap = await createImageBitmap(sharp.blob);
      n.clearRect(0, 0, 128, 128);
      n.drawImage(bitmap, 0, 0);
      bitmap.close();
      if (
        n.getImageData(64, 64, 1, 1).data[0] <= 136 ||
        n.getImageData(1, 64, 1, 1).data[3] !== 0 ||
        n.getImageData(2, 64, 1, 1).data[0] !== 119
      )
        throw Error('Sharpening must protect transparent edges and enhance interior contrast');
      engine.close();
      return results;
    });
    console.table(results);
    for (const item of results) {
      assert(item.bytes <= item.limit);
      if (item.w <= 320) assert(item.error < 3, 'Fine stripes should resolve to gray');
      if (item.w >= 112) assert(item.contrast > 85, 'Visible stripes should retain contrast');
      assert.deepEqual(item.center, [255, 64, 32, 255]);
    }
  } finally {
    await browser.close();
  }
})();
