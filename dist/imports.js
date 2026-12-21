'use strict';
function setupImports($, canImport, importImage) {
  let linkImportBusy = false;
  const sevenTvIdPattern = /^(?:[a-f\d]{24}|[0-9A-HJKMNP-TV-Z]{26})$/i,
    linkDownloadTimeout = 30000;
  function sevenTvEmoteId(value) {
    let url;
    try {
      url = new URL(value.trim());
    } catch {
      return '';
    }
    if (url.protocol !== 'https:') return '';
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const match =
      host === '7tv.app'
        ? url.pathname.match(/^\/emotes\/([^/]+)\/?$/)
        : host === 'cdn.7tv.app'
          ? url.pathname.match(/^\/emote\/([^/]+)\/(?:[1-4]x\.(?:avif|gif|png|webp))\/?$/i)
          : null;
    return match && sevenTvIdPattern.test(match[1]) ? match[1] : '';
  }
  function openImportDialog() {
    if (!canImport() || linkImportBusy || $('import-dialog').open) return;
    $('seventv-link').value = '';
    $('twitter-link').value = '';
    $('link-import-status').textContent = 'Choose a link to import.';
    $('twitter-import-hint').textContent =
      'Public post or video.twimg.com MP4 link. Imported as video; export as GIF.';
    $('link-import-status').classList.remove('error');
    $('import-dialog').showModal();
  }
  function setLinkImportBusy(value) {
    linkImportBusy = value;
    for (const control of $('import-dialog').querySelectorAll('input, select, button'))
      control.disabled = value;
  }
  async function importLink(label, download) {
    const status = $('link-import-status');
    setLinkImportBusy(true);
    status.classList.remove('error');
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), linkDownloadTimeout);
    try {
      const file = await download(controller.signal, status);
      clearTimeout(timeout);
      setLinkImportBusy(false);
      $('import-dialog').close();
      await importImage(file);
    } catch (error) {
      const detail =
        error.name === 'AbortError'
          ? `${label} took longer than 30 seconds to respond.`
          : error instanceof TypeError
            ? 'The media could not be downloaded. Check your connection or browse for a saved file.'
            : error.message;
      status.textContent = `Could not import that ${label}. ${detail}`;
      status.classList.add('error');
    } finally {
      clearTimeout(timeout);
      setLinkImportBusy(false);
    }
  }
  async function downloadLinkFile(url, name, type, label, signal) {
    const response = await fetch(url, {
      signal,
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error(`${label} returned ${response.status}.`);
    return new File([await linkMediaBlob(response, label)], name, { type });
  }
  async function importSevenTvLink(value, requestedSize, requestedFormat) {
    if (linkImportBusy || !canImport()) return;
    const id = sevenTvEmoteId(value);
    if (!id) {
      $('link-import-status').textContent =
        'Paste a valid 7tv.app emote or cdn.7tv.app emote link.';
      $('link-import-status').classList.add('error');
      $('seventv-link').focus();
      return;
    }
    const formats = {
        avif: 'image/avif',
        webp: 'image/webp',
        gif: 'image/gif',
        png: 'image/png',
      },
      size = ['1', '2', '3', '4'].includes(requestedSize) ? requestedSize : '4',
      format = Object.hasOwn(formats, requestedFormat) ? requestedFormat : 'avif';
    await importLink('7TV emote', (signal, status) => {
      status.textContent = `Downloading the ${size}x ${format.toUpperCase()}…`;
      return downloadLinkFile(
        `https://cdn.7tv.app/emote/${id}/${size}x.${format}`,
        `7tv_${id}.${format}`,
        formats[format],
        '7TV emote',
        signal,
      );
    });
  }
  function twitterMediaUrl(value) {
    try {
      const url = new URL(value);
      if (
        url.protocol === 'https:' &&
        url.hostname === 'video.twimg.com' &&
        !url.username &&
        !url.password &&
        !url.port &&
        /^\/(?:tweet_video|ext_tw_video|amplify_video)\/.+\.mp4$/i.test(url.pathname)
      ) {
        url.hash = '';
        return url.href;
      }
    } catch {}
    return '';
  }
  function twitterPost(value) {
    try {
      const url = new URL(value.trim()),
        host = url.hostname.replace(/^(?:www|mobile|m)\./, ''),
        match = url.pathname.match(
          /^\/(?:(?:[a-z0-9_]+|i\/web)\/status|i\/status|statuses)\/([1-9]\d{0,19})(?:\/(?:video|photo)\/([1-9]\d?))?\/?$/i,
        );
      if (
        url.protocol === 'https:' &&
        ['x.com', 'twitter.com'].includes(host) &&
        !url.username &&
        !url.password &&
        !url.port &&
        match
      )
        return { id: match[1], index: match[2] || '' };
    } catch {}
    return null;
  }
  async function linkMediaBlob(response, label) {
    const limit = 100 * 1024 * 1024;
    if (Number(response.headers.get('content-length')) > limit) {
      await response.body?.cancel();
      throw new Error(`The ${label} is larger than 100 MB.`);
    }
    const reader = response.body.getReader(),
      chunks = [];
    let bytes = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > limit) {
          await reader.cancel();
          throw new Error(`The ${label} is larger than 100 MB.`);
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    if (!bytes) throw new Error(`The ${label} is empty.`);
    return new Blob(chunks);
  }
  async function importTwitterLink(value) {
    if (linkImportBusy || !canImport()) return;
    let mediaUrl = twitterMediaUrl(value.trim());
    const post = twitterPost(value),
      status = $('link-import-status');
    status.classList.remove('error');
    if (!mediaUrl && !post) {
      status.textContent =
        'Paste a valid x.com or twitter.com post link, or a video.twimg.com MP4 link.';
      status.classList.add('error');
      $('twitter-link').focus();
      return;
    }
    await importLink('Twitter/X media', async (signal, status) => {
      if (post) {
        status.textContent = 'Finding the Twitter/X GIF or video…';
        const query = new URLSearchParams({ id: post.id, media: post.index }),
          response = await fetch(`https://emotes.gimba.uk/api/twitter?${query}`, {
            signal,
            credentials: 'omit',
            redirect: 'error',
            referrerPolicy: 'no-referrer',
            headers: { 'X-Emote-Workshop-Import': 'twitter' },
          });
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error(
            'The Twitter/X import service is unavailable. Try again or use a direct MP4 link or saved file.',
          );
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || `Twitter/X returned ${response.status}.`);
        mediaUrl = twitterMediaUrl(data.mediaUrl);
        if (!mediaUrl) throw new Error('Twitter/X did not provide a supported MP4 link.');
      }
      status.textContent = 'Downloading the Twitter/X animation…';
      const name = post
        ? `twitter_${post.id}${post.index ? `_${post.index}` : ''}.mp4`
        : `twitter_${new URL(mediaUrl).pathname.split('/').pop()}`;
      return downloadLinkFile(mediaUrl, name, 'video/mp4', 'Twitter/X media', signal);
    });
  }
  for (const id of ['import-top', 'empty-import', 'replace'])
    $(id).addEventListener('click', openImportDialog);
  $('browse-files').addEventListener('click', () => {
    $('import-dialog').close();
    $('file-input').click();
  });
  $('import-dialog').addEventListener('click', (event) => {
    if (event.target === $('import-dialog') && !linkImportBusy) $('import-dialog').close();
  });
  $('import-dialog').addEventListener('cancel', (event) => {
    if (linkImportBusy) event.preventDefault();
  });
  for (const [input, button] of [
    ['seventv-link', 'import-seventv'],
    ['twitter-link', 'import-twitter'],
  ]) {
    $(input).addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (!linkImportBusy) $('import-dialog').querySelector('form').requestSubmit($(button));
    });
  }
  $('import-dialog')
    .querySelector('form')
    .addEventListener('submit', (event) => {
      if (event.submitter?.value === 'cancel') {
        if (linkImportBusy) event.preventDefault();
        return;
      }
      event.preventDefault();
      if (event.submitter?.id === 'import-twitter') {
        importTwitterLink($('twitter-link').value);
      } else
        importSevenTvLink(
          $('seventv-link').value,
          $('seventv-size').value,
          $('seventv-format').value,
        );
    });
  $('file-input').addEventListener('change', (e) => {
    importImage(e.target.files[0]);
    e.target.value = '';
  });
  return () => linkImportBusy;
}
