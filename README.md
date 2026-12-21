# Emote Workshop

A browser-based emote editor for Twitch, Discord, and 7TV.

## How to use

1. **[Open Emote Workshop](https://emotes.gimba.uk)** in Chrome or Edge.
2. Import an image, animation, MP4, 7TV emote link, or Twitter/X GIF or video post — or choose **Try sample**.
3. Select Twitch, Discord, or 7TV and adjust the framing while checking the live previews.
4. Use **Compare** to inspect the original beside the converted file, including its format and size.
5. Enter a file name and export the current destination or every destination at once.

Media is processed on your device; no account or upload is required. For a fully offline local-file workflow, [download the standalone HTML](https://github.com/Gimbuhh/Emote-Workshop/releases/latest/download/Emote.Workshop.html) and open it in Chrome or Edge. Link imports need an internet connection.

**Twitter/X post import:** Choose **Import media** and paste a public `x.com` or `twitter.com` post into **Twitter/X GIF or video link**. This works on the website and in **Emote Workshop.html**, without installing or running a local server. Twitter serves GIFs as MP4; the editor imports the animation and can export it as GIF for Twitch or Discord emoji, or with the 7TV **GIF** export option. The importer prefers a GIF attachment, otherwise the first video, and picks its highest-quality available MP4. A `/video/N` or `/photo/N` suffix selects that attachment. Private, deleted, restricted, and some public posts do not expose downloadable media through public embeds. A direct `https://video.twimg.com/…mp4` link or saved MP4 is the fallback.

Post links use `https://emotes.gimba.uk/api/twitter` to find the MP4 URL because Twitter's public embed endpoint blocks browser access from other sites. Only the public post ID and optional attachment number are sent to this service. The browser downloads the media directly from Twitter and processes it on your device. Direct MP4 links bypass the resolver; saved-file imports work fully offline.

![Emote Workshop v1.6 comparing a 256-pixel Discord emoji export](docs/images/emote-workshop-v1.6.png)

## What it makes

Import PNG, JPEG, GIF, WebP, AVIF, or MP4 (animated sources supported), or paste a 7TV emote page/CDN link to import one of its 1x–4x renditions. The largest 4x AVIF is the default, with WebP, GIF, and PNG available when the emote provides them. Then pick a destination, adjust framing, and export:

- **Twitch** manual-upload packs at 112×112, 56×56, and 28×28, with animated exports limited to 512 KB and 60 frames
- **Discord** emoji at 128×128 or 256×256 and stickers at 320×320
- **7TV** up to 1000×1000 and 7 MB, preserving aspect ratio without upscaling, with an AVIF-first export preference plus WebP and GIF choices

The editor keeps separate framing for each destination, with undo/redo, drag or keyboard positioning, center snapping, rotation, flip, fit/fill, transparent-margin trimming, width/height stretching, outlines, and brightness. Hover over a slider and scroll up to increase its value or down to decrease it. Percentage sliders move by one percentage point per mouse-wheel notch; rotation and outline use their displayed step. Trackpad scrolling accumulates into small steps. **Keep canvas filled** can update Scale automatically while Width or Height changes.

For animation, use the filmstrip to resize or drag the selected frame range, adjust playback speed, and preview the canvas independently from the chat example. The full selected duration is retained when the destination's file-size and frame-count limits allow it; longer animations are sampled progressively when needed instead of being cut off at five seconds. Twitch and Discord emoji animations export as GIF, Discord sticker animations export as APNG, and their static sources export as PNG.

For 7TV, AVIF is the default preference, WebP and GIF can be selected directly, and the produced format is always shown before download. Current Chrome and Edge releases do not expose animated AVIF encoding to web applications, so animated AVIF requests automatically fall back to animated WebP and then GIF while preserving timing and transparency. Still-image AVIF is used when the browser can encode it; otherwise it follows the same fallback order.

The original and converted formats, file sizes, dimensions, and destination limits are checked before download. **Compare** shows the untouched source and actual converted output side by side on larger screens, with an Original/Converted switch on mobile. All media processing is local. The content security policy permits user-initiated media downloads from 7TV and Twitter's media CDNs and requests to the hosted post resolver; saved-file workflows remain fully offline. Following an explicit GitHub link leaves the offline editor.

The large editing canvas shows more detail than a small emote export can retain. Use **Compare** to inspect the actual exported file: **Actual size** shows it without enlargement, and turning that off enlarges it for inspection. **In chat** previews its message size. Discord emoji default to 128×128; choose **Emoji size → 256 × 256** to try a larger export. Both sizes must remain under 256 KB, and Discord may resize the uploaded image. Fine text and facial details from large source images may be lost; crop around the important artwork or use a 320×320 sticker when a larger image is needed. PNG exports preserve full color and transparency without lossy compression.

Choose **Try sample** to try it with the included sample artwork.

## Development

Requirements: Node.js 22+, and for the independent GIF verification Python 3.12+ with Pillow.

```text
npm ci
npm run build      # rebuild the standalone HTML and hosted Worker
npm run check      # syntax, formatting, offline-build freshness
npm test           # full test suite
npm run test:gif:verify  # independent GIF verification (needs Python + Pillow)
```

- `dist/` contains authored editor source, except for generated `dist/server/` — commit source changes and leave `dist/server/` ignored.
- **Emote Workshop.html** is generated but intentionally committed; rebuild it whenever the authored editor changes.
- Open `dist/index.html` in Chrome or Edge to preview authored editor changes locally. Public post imports use the hosted resolver.
- `site-worker.mjs` is the hosted entrypoint source, and `twitter-import.mjs` resolves public post metadata. `npm run build` generates the deployable Worker under `dist/server/` without adding runtime dependencies.
- `npm run format` formats; browser tests use an installed Chrome (`npx playwright install chrome`).
- The GitHub Actions workflow runs these checks and release metadata verification on pushes and pull requests.

## Project policies

- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Release process](docs/releasing.md)
- [Artwork and third-party assets](ASSETS.md)
- [MIT license](LICENSE)
