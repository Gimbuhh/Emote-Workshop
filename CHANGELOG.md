# Changelog

## v1.7 - 2026-12-21

You can reuse edits across files, inspect an animation frame by frame and check how much detail survives export.

### Highlights

- **Presets**: The browser saves your framing, appearance and playback speed so you can apply them to another file or destination. One undo restores the previous settings.
- **Split view**: A draggable divider in **Compare** lines up the editing preview and the exported image at the same scale.
  - Animations show the first selected frame so playback stays aligned.
  - Twitch packs show the largest exported image.
- **Sharpen export**: This optional setting increases contrast in fine details at the final size while protecting transparent edges.

### Canvas & Timeline

- **Fit**: New imports and scale resets use 100% by default. Fitted artwork scales down to make room for an outline and returns to 100% when you remove it.
- **Workspace layout**: The canvas adapts to the available space, settings sections collapse individually and the timeline sits below the canvas.
- **Frame seeking**: **Seek** pauses the canvas on a selected frame. The arrow keys step through the selection while the slider has focus.

### Export Quality

- **Small images**: Downscaling reduces false patterns in fine detail, and GIFs reproduce colors more accurately.
- **Discord emoji**: **Emoji size** marks 128×128 as recommended. The optional 256×256 export uses the same file size limit.
- **Discord stickers**: The editor tries full-color APNG before reducing color precision to fit the upload limit.
- **7TV images**: Still images use higher quality settings. Animated WebP exports reduce quality in smaller steps when the first attempt exceeds the size limit.

### Fixes

- **Undo and redo**: Clicking the canvas without moving the artwork preserves redo history. Keyboard shortcuts also work while a slider has focus.
- **Mobile playback**: Animation controls fit on narrow phone screens.

Package version: `1.7.0`; Git tag: `v1.7`. [Release notes](release-notes/1.7.md).

## v1.6 - 2026-10-23

### Discord Emoji

- **Emoji size**: You can switch between 128×128 and 256×256 without changing the framing.
  - Previews, PNG and GIF downloads, and ZIP files use the selected size.
  - Both sizes stay under 256 KB. Discord may resize uploaded emoji.

### Export Preview

- **Actual size**: **Compare** opens the export without enlargement. Turning off **Actual size** enlarges it for inspection.
- **Image dimensions**: The original and converted images show their pixel dimensions above each preview. Tips below the canvas explain where to check export detail and chat size.

### Fixes

- **PNG labels**: Static Discord and Twitch exports no longer show an incorrect **AVIF unavailable** warning.

Package version: `1.6.0`; Git tag: `v1.6`. [Release notes](release-notes/1.6.md).

## v1.5 - 2026-09-30

### Slider Controls

- **Mouse wheel**: Scrolling up over an adjustment slider increases its value. Scrolling down decreases it.
  - Scale, width, height, brightness and playback speed change by one percentage point per notch.
  - Rotation changes by 1° and outline thickness by 0.5 px per notch.
- **Trackpad gestures**: Small movements accumulate into precise steps. Faster gestures make larger adjustments, with the same sensitivity as canvas zoom.
- **Live adjustments**: Scrolling over an active slider keeps the page in place and updates the preview. Changes respect **Keep canvas filled** and each destination’s undo and redo history.

Package version: `1.5.0`; Git tag: `v1.5`. [Release notes](release-notes/1.5.md).

## v1.4 - 2026-09-29

### Twitter/X Imports

- **Public posts**: **Import media** opens GIFs and videos from public Twitter/X posts on the website and in the standalone editor.
  - The importer prefers a GIF attachment and downloads the highest-quality available MP4. A `/video/N` or `/photo/N` suffix selects a specific attachment.
  - Twitter serves GIFs as MP4. You can export the animation as a GIF for Twitch, Discord emoji or 7TV.
- **Direct MP4 links**: The editor accepts `video.twimg.com` MP4 links up to 100 MB with a 30-second download timeout. A direct link or saved file also works when a post is unavailable.
- **Local processing**: A hosted service receives only the public post ID and optional attachment number. Your browser downloads the media directly from Twitter and processes it on your device. Direct MP4 links bypass the service, and saved files work offline.

Package version: `1.4.0`; Git tag: `v1.4`. [Release notes](release-notes/1.4.md).

## v1.3 - 2026-09-21

This release brings 7TV link imports, more export formats and longer animations for Discord and Twitch.

### Security

- **Animation previews**: The editor validates the image format and rebuilds the preview from decoded media before playback.

### Highlights

- **7TV imports**: **Import media** opens emote pages and direct CDN links. You can choose a 1× to 4× rendition in AVIF, WebP, GIF or PNG when available. The default is 4× AVIF.
- **Longer animations**: Discord and Twitch exports can exceed five seconds. The editor keeps the selected duration when possible and reduces frame count or color detail as needed to meet upload limits.

### Imports & Exports

- **Import progress**: Large animations decode in batches. Progress updates show when the editor decodes frames and checks transparency.
- **7TV formats**: The editor prefers AVIF and lets you choose WebP or GIF directly. If animated AVIF encoding is unavailable, it tries animated WebP and then GIF. The export panel shows the resulting format.
- **Discord stickers**: APNG files store only the parts that change between frames. Stickers with localized motion can keep their full duration at 320×320 within the 512 KB limit.

### Fixes

- **Continuous playback**: Imported animations start as soon as decoding finishes and keep playing when the export becomes ready. An edit or playback action switches to the processed preview.
- **Playback controls**: Switching between **Play** and **Pause** keeps **Compare** in place.
- **Control styling**: The import badge sits in the center, the file name field has a single focus ring and framing toggles highlight the entire control.

Package version: `1.3.0`; Git tag: `v1.3`. [Release notes](release-notes/1.3.md).

## v1.2 - 2026-09-20

You can compare the source with the finished export and control canvas and chat playback independently.

### Highlights

- **Compare**: The original and converted images play side by side on desktop. On smaller screens, you can switch between **Original** and **Converted**.
  - Both previews show the format and file size.
  - The size comparison shows the percentage saved or added.
- **Keep canvas filled**: This optional control adjusts scale as you change width or height.
- **Independent playback**: You can pause the canvas to inspect a frame while the animation continues in chat, or pause chat separately.

### Animation

- **Range movement**: You can move the entire selection with a mouse, touch or keyboard without changing its length.
- **Playback speed**: Slowing down a Discord or Twitch animation trims the selection to five seconds. Speeding it up restores eligible frames.
- **Smoother motion**: Animated AVIF and GIF conversions reduce color detail before dropping more frames when the file size limit allows.

### Editor

- **Trackpad zoom**: Slow gestures make finer adjustments and fast gestures cover more ground. A mouse wheel still changes scale by one percentage point per notch.
- **Layout**: Larger control text, clearer hints and distinct destination colors make the compact workspace easier to scan.
- **Project links**: The header links to GitHub. The README opens with a guide to the hosted editor and a screenshot of the workflow.

### Fixes

- **7TV proportions**: Transparent padding keeps very wide or tall artwork below the 3:1 aspect ratio limit.
- **Version link**: The version number opens the main changelog directly.

Package version: `1.2.0`; Git tag: `v1.2`. [Release notes](release-notes/1.2.md).

## v1.1.1 - 2026-09-19

This update improves trackpad zoom and keeps large animations within processing and upload limits.

### Security

- **Media limits**: The editor samples oversized animations before rendering and rejects MP4 data with excessive frame counts, dimensions or pixel totals, or invalid frame timing.

### Highlights

- **Trackpad zoom**: Small scroll movements accumulate before scale changes, making precise adjustments easier. A mouse wheel still changes scale by one percentage point per notch.
- **Version link**: The header shows the installed version and opens its matching GitHub release.

### Fixes

- **Twitch upload limits**: Static PNGs stay within 100 KB. Animated GIFs stay within 512 KB and 60 frames.
- **7TV timing**: Long GIFs preserve their intended playback timing even when a frame lasts longer than a single GIF delay can represent.

Package version: `1.1.1`; Git tag: `v1.1.1`. [Release notes](release-notes/1.1.1.md).

## v1.1 - 2026-09-17

### Canvas Zoom

- **Scroll to zoom**: Scrolling up over the canvas increases scale by one percentage point. Scrolling down decreases it. Canvas instructions and accessible labels explain the control.
  - Zoom stays between 10% and 300%, updates the previews and supports undo and redo for each destination.
  - Zoom pauses during imports and exports. Horizontal scrolling, Ctrl- or Command-modified gestures and scrolling outside the canvas keep their usual browser behavior.

Package version: `1.1.0`; Git tag: `v1.1`. [Release notes](release-notes/1.1.md).

## v1.0 - 2026-09-17

Emote Workshop turns images and videos into Twitch emotes, Discord emoji and stickers, and 7TV emotes.

### Highlights

- **Offline editing**: The standalone HTML opens in Chrome or Edge without installation or a server. Media stays on your device.
- **Chat previews**: Light and dark backgrounds show how the artwork looks in a message.
- **Downloads**: You can export one destination or download all destinations in a ZIP. The editor checks dimensions and file sizes before download.

### Editing

- **Media imports**: The editor accepts PNG, JPEG, GIF, WebP, AVIF and MP4 files. You can browse, drag in a file, paste an image or try the included sample.
- **Framing**: Each destination keeps its own settings and undo history.
  - Dragging and arrow keys move the artwork. Guides help you snap it to the center.
  - Scale, fit, fill, rotation, flip and transparent-margin trimming control the crop. Width and height stretch independently from 100% to 300%.
  - Outlines and brightness adjust the appearance. Numeric fields accept exact values and reset individually.
- **Animation**: A thumbnail timeline, exact start and end frames, playback controls and speed settings from 50% to 150% let you choose the loop.

### Exports

- **Twitch packs**: Each pack includes 112×112, 56×56 and 28×28 images.
- **Discord sizes**: Emoji export at 128×128 and stickers at 320×320.
- **7TV dimensions**: Exports preserve proportions within 1000×1000 pixels and 7 MB.
- **File formats**: Still images use PNG. Animations use GIF for Twitch, Discord emoji and 7TV, and APNG for Discord stickers.

### Known Limitations

- **Animation length**: Discord and Twitch selections have a five-second limit. 7TV has no five-second cap.
- **Media support**: Animation and video decoding depend on browser support. Large files may lose frames or color detail to meet processing and upload limits.

Package version: `1.0.0`; Git tag: `1.0`. [Release notes](release-notes/1.0.md).
