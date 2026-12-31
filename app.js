'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'step-beat.language';
const STATE_KEY = 'step-beat.state.v1';
const TRACKS = StepBeatAudio.TRACKS;
const TRACK_KEY_MAP = {
  kick: 'trackKick',
  snare: 'trackSnare',
  clap: 'trackClap',
  hhc: 'trackHhc',
  hho: 'trackHho',
  rim: 'trackRim'
};

// Built-in musical presets (32-step bit arrays: 1 = hit, 0 = rest)
const PRESETS = {
  house: {
    bpm: 122,
    swing: 12,
    steps: 16,
    pattern: {
      kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
      snare: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
      clap:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      hhc:   [1,0,1,0, 0,0,1,0, 1,0,1,0, 0,0,1,0, 1,0,1,0, 0,0,1,0, 1,0,1,0, 0,0,1,1],
      hho:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
      rim:   [0,0,0,1, 0,0,0,0, 0,0,0,1, 0,1,0,0, 0,0,0,1, 0,0,0,0, 0,0,1,0, 0,0,0,1]
    }
  },
  boombap: {
    bpm: 92,
    swing: 36,
    steps: 16,
    pattern: {
      kick:  [1,0,0,0, 0,0,0,1, 0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,0,1, 0,1,1,0, 0,0,0,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
      clap:  [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0],
      hhc:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
      hho:   [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0],
      rim:   [0,0,1,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,0,1, 0,0,0,0]
    }
  },
  lofi: {
    bpm: 78,
    swing: 44,
    steps: 16,
    pattern: {
      kick:  [1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0, 0,0,0,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
      clap:  [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
      hhc:   [1,0,1,1, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,1, 1,0,1,0, 1,0,1,0],
      hho:   [0,0,0,0, 0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,1, 0,0,0,0],
      rim:   [0,0,0,0, 0,0,0,1, 0,0,0,0, 0,1,0,0, 0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,1,0]
    }
  },
  break: {
    bpm: 136,
    swing: 8,
    steps: 32,
    pattern: {
      kick:  [1,0,1,0, 0,0,0,0, 0,0,1,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,1,1,0, 0,0,0,0],
      snare: [0,0,0,0, 1,0,0,1, 0,1,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0],
      clap:  [0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 1,0,0,1],
      hhc:   [1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,0, 1,1,1,0, 1,0,1,1],
      hho:   [0,0,0,1, 0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,0,1, 0,0,0,0, 0,0,0,1, 0,0,0,0],
      rim:   [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,1,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,1,0,0]
    }
  }
};

function clonePattern(src) {
  const out = {};
  for (const track of TRACKS) {
    const arr = Array.isArray(src?.[track]) ? src[track] : [];
    out[track] = Array.from({ length: 32 }, (_, i) => (arr[i] ? 1 : 0));
  }
  return out;
}

function defaultState() {
  const p = PRESETS.house;
  return {
    schemaVersion: 1,
    bpm: p.bpm,
    swing: p.swing,
    steps: p.steps,
    loops: 2,
    preset: 'house',
    muted: Object.fromEntries(TRACKS.map(t => [t, false])),
    pattern: clonePattern(p.pattern)
  };
}

function sanitizeState(raw) {
  if (!raw || typeof raw !== 'object') return defaultState();
  const base = defaultState();
  const bpm = Math.round(Number(raw.bpm));
  base.bpm = Number.isFinite(bpm) ? Math.max(60, Math.min(180, bpm)) : base.bpm;
  const swing = Math.round(Number(raw.swing));
  base.swing = Number.isFinite(swing) ? Math.max(0, Math.min(65, swing)) : base.swing;
  base.steps = Number(raw.steps) === 32 ? 32 : 16;
  const loops = Number(raw.loops);
  base.loops = [1, 2, 4].includes(loops) ? loops : 2;
  base.preset = Object.hasOwn(PRESETS, raw.preset) ? raw.preset : 'house';
  if (raw.muted && typeof raw.muted === 'object') {
    for (const t of TRACKS) base.muted[t] = Boolean(raw.muted[t]);
  }
  if (raw.pattern && typeof raw.pattern === 'object') {
    base.pattern = clonePattern(raw.pattern);
  }
  return base;
}

function encodeShareFragment(s) {
  // Compact bitfield: header(4 bytes) + 6 tracks * 4 bytes (32 bits) = 28 bytes -> base64url
  const bytes = new Uint8Array(28);
  bytes[0] = 1; // version
  bytes[1] = Math.max(60, Math.min(180, Math.round(s.bpm)));
  bytes[2] = Math.max(0, Math.min(65, Math.round(s.swing)));
  let flags = s.steps === 32 ? 1 : 0;
  for (let ti = 0; ti < TRACKS.length; ti++) {
    if (s.muted[TRACKS[ti]]) flags |= (1 << (ti + 1));
  }
  bytes[3] = flags;
  for (let ti = 0; ti < TRACKS.length; ti++) {
    const lane = s.pattern[TRACKS[ti]];
    const base = 4 + ti * 4;
    for (let byteIdx = 0; byteIdx < 4; byteIdx++) {
      let b = 0;
      for (let bit = 0; bit < 8; bit++) {
        if (lane[byteIdx * 8 + bit]) b |= (1 << bit);
      }
      bytes[base + byteIdx] = b;
    }
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function decodeShareFragment(token) {
  if (!token || typeof token !== 'string' || token.length > 80) return null;
  try {
    const padded = token.replaceAll('-', '+').replaceAll('_', '/') + '==='.slice((token.length + 3) % 4);
    const bin = atob(padded);
    if (bin.length !== 28) return null;
    const bytes = new Uint8Array(28);
    for (let i = 0; i < 28; i++) bytes[i] = bin.charCodeAt(i);
    if (bytes[0] !== 1) return null;
    const flags = bytes[3];
    const muted = {};
    const pattern = {};
    for (let ti = 0; ti < TRACKS.length; ti++) {
      const track = TRACKS[ti];
      muted[track] = Boolean(flags & (1 << (ti + 1)));
      const lane = new Array(32).fill(0);
      const base = 4 + ti * 4;
      for (let byteIdx = 0; byteIdx < 4; byteIdx++) {
        const b = bytes[base + byteIdx];
        for (let bit = 0; bit < 8; bit++) {
          lane[byteIdx * 8 + bit] = (b & (1 << bit)) ? 1 : 0;
        }
      }
      pattern[track] = lane;
    }
    return sanitizeState({
      bpm: bytes[1],
      swing: bytes[2],
      steps: (flags & 1) ? 32 : 16,
      loops: state ? state.loops : 2,
      preset: 'house',
      muted,
      pattern
    });
  } catch {
    return null;
  }
}

function loadInitialState() {
  let saved = null;
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) saved = sanitizeState(JSON.parse(raw));
  } catch {
    saved = null;
  }
  return saved || defaultState();
}

// App state
let state = loadInitialState();
let isPlaying = false;
let currentPage = 0;
let playheadStep = -1;
let audioCtx = null;
let masterBus = null;
let activeOpenHats = [];
let schedulerTimer = 0;
let nextStepIndex = 0;
let nextStepTime = 0;
let lastVisualStep = -1;
let pendingVisualTimers = [];
let tapTimes = [];
let undoSnapshot = null;
let isExporting = false;

// Check URL hash for a shared beat (without persisting until user edits)
(() => {
  const hash = location.hash || '';
  const m = hash.match(/#(?:.*&)?b=([A-Za-z0-9_-]+)/);
  if (m) {
    const shared = decodeShareFragment(m[1]);
    if (shared) state = shared;
  }
})();

// Global error escape hatch
function showFatalBanner() {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', () => showFatalBanner());
window.addEventListener('unhandledrejection', () => showFatalBanner());

const errorReloadBtn = el('errorReloadBtn');
if (errorReloadBtn) {
  errorReloadBtn.onclick = () => {
    try { localStorage.removeItem(STATE_KEY); } catch {}
    if (location.protocol !== 'file:') {
      location.assign(location.pathname + location.search);
    } else {
      state = defaultState();
      el('errorBanner').hidden = true;
      renderAll();
    }
  };
}

// Language setup
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
let toastTimer = 0;

function langCode() {
  return document.documentElement.lang || 'en';
}

function t(key) {
  const dict = messages[langCode()] || messages.en;
  return dict[key] ?? messages.en[key] ?? '';
}

function showToast(message, durationMs = 1800, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (onUndo) {
    undoSnapshot = onUndo;
    toastUndo.hidden = false;
    toast.classList.add('has-action');
    durationMs = Math.max(durationMs, 4200);
  } else {
    undoSnapshot = null;
    toastUndo.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  toastUndo.hidden = true;
  undoSnapshot = null;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

toastUndo.onclick = () => {
  const fn = undoSnapshot;
  hideToast();
  if (typeof fn === 'function') fn();
};

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  language.add(new Option(text.name, code));
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  const dict = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = dict.appName;
  language.options[0].textContent = dict.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', dict[id]);
  }
  el('bpmDown').setAttribute('aria-label', dict.bpmDec);
  el('bpmUp').setAttribute('aria-label', dict.bpmInc);
  el('presetSelect').setAttribute('aria-label', dict.presetLabel);
  el('loopSelect').setAttribute('aria-label', dict.loopsLabel);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (key === 'play') {
      node.textContent = isPlaying ? dict.stop : dict.play;
    } else if (key === 'exportWav') {
      node.textContent = isExporting ? dict.exporting : dict.exportWav;
    } else if (dict[key]) {
      node.textContent = dict[key];
    }
  }
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({
      app: 'step-beat',
      v: typeof RELEASE === 'string' ? RELEASE : '',
      lang: code
    });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

// Persistence
function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {}
}

function captureSnapshot() {
  return JSON.parse(JSON.stringify(state));
}

function restoreSnapshot(snap) {
  state = sanitizeState(snap);
  clampCurrentPage();
  saveState();
  renderAll();
  showToast(t('restored'));
}

// Viewport paging (desktop: 16 steps/page, mobile: 8 steps/page)
function stepsPerPage() {
  return window.innerWidth <= 760 ? 8 : 16;
}

function pageCount() {
  return Math.max(1, Math.ceil(state.steps / stepsPerPage()));
}

function clampCurrentPage() {
  const maxPage = pageCount() - 1;
  if (currentPage > maxPage) currentPage = maxPage;
  if (currentPage < 0) currentPage = 0;
}

// Audio Engine Lifecycle (iOS Safari safe)
function ensureAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
      masterBus = StepBeatAudio.createMasterBus(audioCtx);
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function auditionTrack(track) {
  const ctx = ensureAudio();
  if (!ctx || !masterBus) return;
  try {
    StepBeatAudio.trigger(track, ctx, masterBus, ctx.currentTime + 0.005, 0, activeOpenHats);
  } catch {}
}

function stepDurationPair(stepIndex) {
  // Duration from stepIndex to stepIndex + 1 in seconds
  const base = 60 / state.bpm / 4;
  const shift = (state.swing / 100) * base * 0.62;
  return stepIndex % 2 === 0 ? base + shift : base - shift;
}

function scheduleStep(stepIdx, time) {
  for (const track of TRACKS) {
    if (state.muted[track]) continue;
    if (state.pattern[track][stepIdx]) {
      StepBeatAudio.trigger(track, audioCtx, masterBus, time, stepIdx, activeOpenHats);
    }
  }
  const delayMs = Math.max(0, (time - audioCtx.currentTime) * 1000);
  const tid = setTimeout(() => {
    pendingVisualTimers = pendingVisualTimers.filter(id => id !== tid);
    if (!isPlaying) return;
    updatePlayhead(stepIdx);
  }, delayMs);
  pendingVisualTimers.push(tid);
}

function schedulerLoop() {
  if (!isPlaying || !audioCtx) return;
  const lookAheadSec = 0.12;
  while (nextStepTime < audioCtx.currentTime + lookAheadSec) {
    scheduleStep(nextStepIndex, nextStepTime);
    nextStepTime += stepDurationPair(nextStepIndex);
    nextStepIndex = (nextStepIndex + 1) % state.steps;
  }
  schedulerTimer = setTimeout(schedulerLoop, 25);
}

function startPlayback() {
  const ctx = ensureAudio();
  if (!ctx || !masterBus) {
    showToast(t('audioError'));
    return;
  }
  isPlaying = true;
  nextStepIndex = 0;
  nextStepTime = ctx.currentTime + 0.05;
  lastVisualStep = -1;
  updateTransportUI();
  schedulerLoop();
}

function stopPlayback() {
  isPlaying = false;
  clearTimeout(schedulerTimer);
  schedulerTimer = 0;
  for (const tid of pendingVisualTimers) clearTimeout(tid);
  pendingVisualTimers = [];
  activeOpenHats.length = 0;
  playheadStep = -1;
  lastVisualStep = -1;
  updateTransportUI();
  updatePlayhead(-1);
}

function togglePlay() {
  if (isPlaying) stopPlayback();
  else startPlayback();
}

// Rendering
function formatReadout(stepIdx) {
  const cur = stepIdx >= 0 ? stepIdx + 1 : 1;
  return String(cur).padStart(2, '0') + ' / ' + String(state.steps).padStart(2, '0');
}

function updateTransportUI() {
  const playBtn = el('playBtn');
  playBtn.classList.toggle('playing', isPlaying);
  playBtn.setAttribute('aria-pressed', String(isPlaying));
  el('playLabel').textContent = isPlaying ? t('stop') : t('play');
  el('stepReadout').textContent = formatReadout(playheadStep);
  el('bpmValue').textContent = String(state.bpm);
  el('bpmRange').value = String(state.bpm);
  el('swingValue').textContent = state.swing + '%';
  el('swingRange').value = String(state.swing);
  el('presetSelect').value = state.preset;
  el('loopSelect').value = String(state.loops);
  const s16 = el('steps16');
  const s32 = el('steps32');
  s16.classList.toggle('active', state.steps === 16);
  s16.setAttribute('aria-pressed', String(state.steps === 16));
  s32.classList.toggle('active', state.steps === 32);
  s32.setAttribute('aria-pressed', String(state.steps === 32));
}

function renderPageNav() {
  clampCurrentPage();
  const nav = el('pageNav');
  const per = stepsPerPage();
  const count = pageCount();
  nav.replaceChildren();
  nav.hidden = count <= 1;
  if (count <= 1) return;
  for (let p = 0; p < count; p++) {
    const start = p * per + 1;
    const end = Math.min(state.steps, (p + 1) * per);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'page-pill';
    btn.dataset.page = String(p);
    btn.dir = 'ltr';
    btn.textContent = start + '–' + end;
    const isActive = p === currentPage;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
    if (playheadStep >= p * per && playheadStep < (p + 1) * per) {
      btn.classList.add('has-playhead');
    }
    btn.onclick = () => {
      currentPage = p;
      renderGrid();
      renderPageNav();
      updatePlayhead(playheadStep);
    };
    nav.appendChild(btn);
  }
}

function renderBeatRuler() {
  const ruler = el('beatRuler');
  const per = stepsPerPage();
  const start = currentPage * per;
  ruler.replaceChildren();
  const spacer = document.createElement('div');
  spacer.className = 'ruler-spacer';
  ruler.appendChild(spacer);
  for (let i = 0; i < per; i++) {
    const stepIdx = start + i;
    const cell = document.createElement('div');
    cell.className = 'ruler-step' + (stepIdx % 4 === 0 ? ' beat-head' : '');
    cell.dataset.step = String(stepIdx);
    cell.textContent = String(stepIdx + 1);
    ruler.appendChild(cell);
  }
}

function renderGrid() {
  clampCurrentPage();
  const grid = el('grid');
  const per = stepsPerPage();
  const start = currentPage * per;
  grid.replaceChildren();
  renderBeatRuler();

  for (const track of TRACKS) {
    const row = document.createElement('div');
    row.className = 'track-row track-' + track + (state.muted[track] ? ' muted' : '');
    row.dataset.track = track;

    const meta = document.createElement('div');
    meta.className = 'track-meta';

    const nameBtn = document.createElement('button');
    nameBtn.type = 'button';
    nameBtn.className = 'track-name';
    const dot = document.createElement('span');
    dot.className = 'track-dot';
    const label = document.createElement('span');
    label.textContent = t(TRACK_KEY_MAP[track]);
    nameBtn.append(dot, label);
    nameBtn.setAttribute('aria-label', t(TRACK_KEY_MAP[track]));
    nameBtn.onclick = () => auditionTrack(track);

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'mute-btn' + (state.muted[track] ? ' muted' : '');
    muteBtn.textContent = 'M';
    muteBtn.setAttribute('aria-pressed', String(state.muted[track]));
    muteBtn.setAttribute('aria-label', (state.muted[track] ? t('unmute') : t('mute')) + ' ' + t(TRACK_KEY_MAP[track]));
    muteBtn.onclick = () => {
      state.muted[track] = !state.muted[track];
      saveState();
      row.classList.toggle('muted', state.muted[track]);
      muteBtn.classList.toggle('muted', state.muted[track]);
      muteBtn.setAttribute('aria-pressed', String(state.muted[track]));
      muteBtn.setAttribute('aria-label', (state.muted[track] ? t('unmute') : t('mute')) + ' ' + t(TRACK_KEY_MAP[track]));
    };

    meta.append(nameBtn, muteBtn);

    const stepsRow = document.createElement('div');
    stepsRow.className = 'steps-row';

    for (let i = 0; i < per; i++) {
      const stepIdx = start + i;
      if (stepIdx >= state.steps) break;
      const isOn = Boolean(state.pattern[track][stepIdx]);
      const beatGroup = Math.floor(stepIdx / 4);
      const pad = document.createElement('button');
      pad.type = 'button';
      pad.className = 'pad' +
        (beatGroup % 2 === 1 ? ' beat-alt' : '') +
        (stepIdx % 4 === 0 ? ' beat-head' : '') +
        (isOn ? ' active' : '');
      pad.dataset.track = track;
      pad.dataset.step = String(stepIdx);
      pad.setAttribute('aria-pressed', String(isOn));
      pad.setAttribute('aria-label', t(TRACK_KEY_MAP[track]) + ' ' + t('stepLabel') + ' ' + (stepIdx + 1));
      pad.onclick = () => {
        const next = state.pattern[track][stepIdx] ? 0 : 1;
        state.pattern[track][stepIdx] = next;
        pad.classList.toggle('active', Boolean(next));
        pad.setAttribute('aria-pressed', String(Boolean(next)));
        if (next && !isPlaying) auditionTrack(track);
        saveState();
      };
      stepsRow.appendChild(pad);
    }

    row.append(meta, stepsRow);
    grid.appendChild(row);
  }
}

function updatePlayhead(stepIdx) {
  playheadStep = stepIdx;
  el('stepReadout').textContent = formatReadout(stepIdx);

  if (lastVisualStep >= 0) {
    for (const node of document.querySelectorAll('.pad.current, .ruler-step.current')) {
      node.classList.remove('current');
    }
  }
  const per = stepsPerPage();
  for (const pill of el('pageNav').querySelectorAll('.page-pill')) {
    const p = Number(pill.dataset.page);
    const active = stepIdx >= p * per && stepIdx < (p + 1) * per;
    pill.classList.toggle('has-playhead', active);
  }
  if (stepIdx >= 0) {
    for (const node of document.querySelectorAll(`.pad[data-step="${stepIdx}"], .ruler-step[data-step="${stepIdx}"]`)) {
      node.classList.add('current');
    }
  }
  lastVisualStep = stepIdx;
}

function renderAll() {
  updateTransportUI();
  renderPageNav();
  renderGrid();
  updatePlayhead(playheadStep);
}

// Event bindings
el('playBtn').onclick = togglePlay;

function setBpm(next) {
  state.bpm = Math.max(60, Math.min(180, Math.round(Number(next) || 120)));
  el('bpmValue').textContent = String(state.bpm);
  el('bpmRange').value = String(state.bpm);
  saveState();
}

el('bpmDown').onclick = () => setBpm(state.bpm - 1);
el('bpmUp').onclick = () => setBpm(state.bpm + 1);
el('bpmRange').oninput = e => setBpm(e.target.value);

function setSwing(next) {
  state.swing = Math.max(0, Math.min(65, Math.round(Number(next) || 0)));
  el('swingValue').textContent = state.swing + '%';
  el('swingRange').value = String(state.swing);
  saveState();
}

el('swingRange').oninput = e => setSwing(e.target.value);

el('tapBtn').onclick = () => {
  ensureAudio();
  const now = performance.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2000) {
    tapTimes = [];
  }
  tapTimes.push(now);
  if (tapTimes.length > 6) tapTimes.shift();
  if (tapTimes.length >= 2) {
    let sum = 0;
    for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
    const avgMs = sum / (tapTimes.length - 1);
    const bpm = Math.round(60000 / avgMs);
    if (bpm >= 60 && bpm <= 180) setBpm(bpm);
  }
  auditionTrack('rim');
};

el('presetSelect').onchange = e => {
  const key = e.target.value;
  const preset = PRESETS[key];
  if (!preset) return;
  const prev = captureSnapshot();
  state.preset = key;
  state.bpm = preset.bpm;
  state.swing = preset.swing;
  state.steps = preset.steps;
  state.pattern = clonePattern(preset.pattern);
  for (const track of TRACKS) state.muted[track] = false;
  if (nextStepIndex >= state.steps) nextStepIndex = 0;
  currentPage = 0;
  saveState();
  renderAll();
  showToast(t('presetLoaded'), 4200, () => restoreSnapshot(prev));
};

function setSteps(len) {
  if (state.steps === len) return;
  if (len === 32) {
    // Copy bar 1 into bar 2 if bar 2 is completely empty for effortless extension
    let bar2Empty = true;
    for (const track of TRACKS) {
      if (state.pattern[track].slice(16, 32).some(Boolean)) {
        bar2Empty = false;
        break;
      }
    }
    if (bar2Empty) {
      for (const track of TRACKS) {
        for (let i = 0; i < 16; i++) state.pattern[track][16 + i] = state.pattern[track][i];
      }
    }
  }
  state.steps = len;
  if (nextStepIndex >= state.steps) nextStepIndex = 0;
  clampCurrentPage();
  saveState();
  renderAll();
}

el('steps16').onclick = () => setSteps(16);
el('steps32').onclick = () => setSteps(32);

el('loopSelect').onchange = e => {
  const v = Number(e.target.value);
  state.loops = [1, 2, 4].includes(v) ? v : 2;
  saveState();
};

el('clearBtn').onclick = () => {
  const prev = captureSnapshot();
  for (const track of TRACKS) {
    for (let i = 0; i < 32; i++) state.pattern[track][i] = 0;
    state.muted[track] = false;
  }
  saveState();
  renderGrid();
  showToast(t('cleared'), 4500, () => restoreSnapshot(prev));
};

// Trigger safe file download via DOM attribute API
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

el('exportBtn').onclick = async () => {
  if (isExporting) return;
  isExporting = true;
  el('exportBtn').disabled = true;
  const label = el('exportBtn').querySelector('[data-text="exportWav"]');
  if (label) label.textContent = t('exporting');
  try {
    const { blob, duration } = await StepBeatAudio.renderWav(state, state.loops);
    const filename = `step-beat-${state.bpm}bpm-${state.steps}s-x${state.loops}.wav`;
    downloadBlob(blob, filename);
    showToast(`${t('exportedWav')} (${duration.toFixed(1)}s)`);
  } catch {
    showToast(t('exportFailed'));
  } finally {
    isExporting = false;
    el('exportBtn').disabled = false;
    if (label) label.textContent = t('exportWav');
  }
};

el('shareBtn').onclick = async () => {
  const token = encodeShareFragment(state);
  const shareUrl = location.protocol === 'file:'
    ? `https://peterkuo.github.io/step-beat/#b=${token}`
    : `${location.origin}${location.pathname}#b=${token}`;
  const summary = t('shareText')
    .replace('{bpm}', String(state.bpm))
    .replace('{steps}', String(state.steps))
    .replace('{swing}', String(state.swing));
  const payload = `${summary}\n${shareUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: t('appName'), text: summary, url: shareUrl });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(payload);
    showToast(t('copiedShare'));
  } catch {
    // Fallback selectable prompt-free copy via temporary textarea
    const ta = document.createElement('textarea');
    ta.value = payload;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
    showToast(t('copiedShare'));
  }
};

// JSON Backup / Restore / Reset inside Help
el('backupExportBtn').onclick = () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `step-beat-backup-${state.bpm}bpm.json`);
  showToast(t('backupExported'));
};

el('backupImportBtn').onclick = () => {
  el('backupFileInput').value = '';
  el('backupFileInput').click();
};

el('backupFileInput').onchange = async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const prev = captureSnapshot();
    state = sanitizeState(parsed);
    currentPage = 0;
    saveState();
    renderAll();
    showToast(t('backupImported'), 4200, () => restoreSnapshot(prev));
  } catch {
    showToast(t('backupInvalid'));
  }
};

el('resetDemoBtn').onclick = () => {
  const prev = captureSnapshot();
  state = defaultState();
  currentPage = 0;
  saveState();
  renderAll();
  showToast(t('demoReset'), 4200, () => restoreSnapshot(prev));
};

// Responsive switch between 8-step mobile paging and 16-step desktop matrix
let lastPerPage = stepsPerPage();
window.addEventListener('resize', () => {
  const per = stepsPerPage();
  if (per !== lastPerPage) {
    lastPerPage = per;
    clampCurrentPage();
    renderPageNav();
    renderGrid();
    updatePlayhead(playheadStep);
  }
});

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === '?' && !dialog.open) {
    e.preventDefault();
    dialog.showModal();
    return;
  }
  if (dialog.open) return;
  if (e.code === 'Space') {
    if (tag === 'BUTTON') return;
    e.preventDefault();
    togglePlay();
  } else if (e.key.toLowerCase() === 't') {
    e.preventDefault();
    el('tapBtn').click();
  }
});

// Initial render
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
