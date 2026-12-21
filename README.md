# Emote Workshop

Turn an image, animation or MP4 into emotes for Discord, Twitch and 7TV. Frame the artwork once per destination, check how it looks in chat, then download individual files or a ZIP.

**[Open the editor](https://emotes.gimba.uk)** · [Download the standalone HTML](https://github.com/Gimbuhh/Emote-Workshop/releases/latest/download/Emote.Workshop.html) · [What's new in v1.7](release-notes/1.7.md)

Use Chrome or Edge. Local files stay on your device, and the standalone editor works offline. Link imports need an internet connection.

![Emote Workshop v1.7 in Split view with a wizard cat, a 128×128 Discord emoji export and a chat preview](docs/images/emote-workshop-v1.7.png)

## Make your first emote

1. Choose **Try sample**, drop a file on the canvas or paste an image. **Import media** also accepts 7TV and Twitter/X links.
2. Select a destination. Drag the artwork to position it, scroll over the canvas to zoom, or use the arrow keys to nudge it.
3. Check **In chat** on dark and light backgrounds. If the face looks too small, try **Ignore transparent margins** and increase **Scale**.
4. Open **Compare** to inspect the actual export. **Split view** lets you drag a divider across the framed preview and the exported image at the same scale.
5. Enter a file name. Export the selected destination or choose **All destinations** for a ZIP.

## Choose an export

| Destination     | Dimensions                              | Still / animated  | File limit                                   |
| --------------- | --------------------------------------- | ----------------- | -------------------------------------------- |
| Discord emoji   | 128×128 recommended, 256×256 optional   | PNG / GIF         | Under 256 KB                                 |
| Discord sticker | 320×320                                 | PNG / APNG        | 512 KB                                       |
| Twitch pack     | 112×112, 56×56 and 28×28                | PNG / GIF         | 100 KB per PNG, 512 KB and 60 frames per GIF |
| 7TV             | Up to 1000×1000, preserving proportions | AVIF, WebP or GIF | 7 MB                                         |

**Which Discord size should I use?** Start with **128 × 128**. [Discord recommends uploads up to 128×128](https://support.discord.com/hc/en-us/articles/360041139231-How-to-Add-Emojis-on-Discord) and displays emoji at 32×32. A **256 × 256** copy gives you a larger file to reuse locally, but it does not make the emoji appear larger in chat. Both sizes share the same file limit, so 128×128 usually leaves more room for animation.

**Why did I get WebP instead of AVIF?** 7TV defaults to AVIF. If the browser cannot encode the requested format, the editor tries WebP and then GIF. Animated AVIF requests usually produce WebP. The export panel shows the actual format and file size before download.

## Refine the result

- **Framing** stays separate for each destination. **Fit** centers the artwork at 100% without cropping. Adding an outline to fitted artwork reduces **Scale** to make room. Removing the outline restores 100%. Manual zoom and **Keep canvas filled** take priority over automatic outline adjustments. **Fill** can crop the edges. **Keep canvas filled** adjusts scale as you change width or height. Scroll over a slider for small adjustments or type an exact value.
- **Appearance → Sharpen export** increases local contrast at the final resolution. Try it on soft details and leave it off for noisy images or crisp line art. Check **Compare → Actual size** to judge the result without enlargement.
- **Timeline** appears below the canvas for animations. Drag the handles to trim, or drag the selection to move it. **Seek** pauses on a frame. Use the arrow keys to step through the selection. The canvas and chat preview have independent playback controls.
- **Split view** uses the first selected frame for animations and the largest file for Twitch packs. Turn it off to compare the original with the export side by side, or switch between them on a phone.
- **Settings → Presets** saves framing, appearance and playback speed in this browser. Apply a preset to another file or destination and undo it in one step. Files, names, trim ranges and export formats stay separate. The website and local HTML may use separate storage.

If an animation exceeds a destination's limits, the editor can reduce color precision or sample fewer frames while preserving the selected duration. Shorten the range if the motion loses too much detail.

## Import files and links

Local imports support PNG, JPEG, GIF, WebP, AVIF and MP4 up to 100 MB.

**7TV** accepts an emote page or CDN link. Choose a 1× to 4× rendition. The default is 4× AVIF. WebP, GIF and PNG are available when the emote provides them.

**Twitter/X** accepts public posts and direct `video.twimg.com` MP4 links. The importer prefers a GIF attachment, then the first video, and selects the highest-quality available MP4. A `/video/N` or `/photo/N` suffix selects a specific attachment. If a post is unavailable, try a direct MP4 link or a saved file.

Post imports send the public post ID and optional attachment number to `https://emotes.gimba.uk/api/twitter`. Your browser downloads the media directly from Twitter. Direct MP4 links bypass the resolver.

## Development

Use Node.js 22 or newer and Chrome. To use Edge instead, set `CHROME_PATH` to its executable. Independent GIF checks require Python 3.12 or newer and Pillow.

```sh
npm ci
npm run build
npm run check
npm test
python -m pip install -r requirements-dev.txt
npm run test:gif:verify
```

Open `dist/index.html` to preview local changes. Edit the source in `dist/` and run `npm run build` to regenerate the tracked **Emote Workshop.html** and the ignored hosted build in `dist/server/`.

| Source                                  | Responsibility                         |
| --------------------------------------- | -------------------------------------- |
| `dist/app.js`                           | Editing, playback and export controls  |
| `dist/engine.js`                        | Media decoding, rendering and encoding |
| `dist/imports.js`                       | File selection and link imports        |
| `dist/workspace.js`                     | Presets and split comparisons          |
| `site-worker.mjs`, `twitter-import.mjs` | Hosted editor and public post resolver |

Run `npm run format` to format changes and `npm run docs:screenshot` to refresh the screenshot. See the [release process](docs/releasing.md) for version checks.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Artwork and third-party assets](ASSETS.md) · [MIT license](LICENSE)
