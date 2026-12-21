'use strict';

function setupPresets($, defaults, current, apply) {
  const key = 'emote-workshop.presets.v1',
    dialog = $('preset-dialog'),
    list = $('preset-list'),
    status = $('preset-status'),
    name = $('preset-name');
  let saved = [];
  function valid({ name, settings }) {
    if (typeof name !== 'string' || !name.trim() || name.length > 40 || !settings) return false;
    return Object.entries(defaults).every(([field, value]) => {
      const v = settings[field];
      if (typeof value === 'boolean') return typeof v === 'boolean';
      if (field === 'color') return /^#[0-9a-f]{6}$/i.test(v);
      if (!Number.isFinite(v)) return false;
      if (field === 'x' || field === 'y') return Math.abs(v) <= 2;
      return v >= Number($(field).min) && v <= Number($(field).max);
    });
  }
  function refresh() {
    list.replaceChildren(...saved.map((p) => new Option(p.name, p.name)));
    if (!saved.length) list.add(new Option('No saved presets', ''));
    list.disabled = $('apply-preset').disabled = $('delete-preset').disabled = !saved.length;
  }
  function store(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      status.textContent = 'Cannot save in this browser. Check site storage permissions.';
      return false;
    }
    saved = next;
    refresh();
    return true;
  }
  $('presets').onclick = () => {
    name.value = '';
    status.textContent = 'Stored in this browser only.';
    try {
      saved = JSON.parse(localStorage.getItem(key) || '[]').filter((p) => p && valid(p));
    } catch {
      saved = [];
      status.textContent = 'Could not read saved presets in this browser.';
    }
    refresh();
    dialog.showModal();
  };
  $('close-presets').onclick = () => dialog.close();
  $('preset-form').onsubmit = (e) => {
    e.preventDefault();
    const label = name.value.trim();
    if (!label || saved.some((p) => p.name.toLowerCase() === label.toLowerCase())) {
      status.textContent = 'Choose a new, non-empty name.';
      name.focus();
      return;
    }
    if (store([...saved, { name: label, settings: current() }])) {
      list.value = label;
      name.value = '';
      status.textContent = 'Preset saved in this browser.';
    }
  };
  $('delete-preset').onclick = () => {
    if (store(saved.filter((p) => p.name !== list.value))) status.textContent = 'Preset deleted.';
  };
  $('apply-preset').onclick = () => {
    const preset = saved.find((p) => p.name === list.value);
    if (!preset) return;
    const next = {};
    for (const field of Object.keys(defaults)) next[field] = preset.settings[field];
    dialog.close();
    apply(next);
  };
}

// A matched pair of still frames avoids drift between native animation
// playback and an independently decoded, possibly resampled export.
function setupSplitView($, getFrames, onChange) {
  const button = $('split-toggle'),
    view = $('split-view'),
    stage = $('drop-zone'),
    slider = $('split-position');
  let revision = 0;
  function reset() {
    revision++;
    button.disabled = false;
    button.setAttribute('aria-pressed', 'false');
    if (!view.hidden) onChange(false);
    view.hidden = true;
    stage.classList.remove('splitting');
    $('split-note').textContent = '';
  }
  slider.oninput = () => {
    view.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', slider.value + '% editing preview');
  };
  button.onclick = async () => {
    if (!view.hidden) {
      reset();
      return;
    }
    const token = ++revision;
    button.disabled = true;
    try {
      const { before, after, animated } = await getFrames();
      if (token !== revision) return;
      for (const [id, blob] of [
        ['split-before', before],
        ['split-after', after],
      ]) {
        const bitmap = await createImageBitmap(blob);
        try {
          if (token !== revision) return;
          const canvas = $(id);
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext('2d').drawImage(bitmap, 0, 0);
        } finally {
          bitmap.close();
        }
      }
      button.setAttribute('aria-pressed', 'true');
      view.hidden = false;
      stage.classList.add('splitting');
      onChange(true);
      $('split-note').textContent = animated ? 'First selected frame' : 'Drag to compare';
      slider.focus({ preventScroll: true });
    } catch {
      if (token === revision) $('split-note').textContent = 'Preview unavailable. Try again.';
    } finally {
      if (token === revision) button.disabled = false;
    }
  };
  return reset;
}
