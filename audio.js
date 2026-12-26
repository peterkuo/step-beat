'use strict';

// Procedural studio drum synthesis + seamless OfflineAudioContext WAV renderer.
// Zero samples, zero external dependencies, safe for iOS Safari memory limits.

const StepBeatAudio = (() => {
  const TRACKS = ['kick', 'snare', 'clap', 'hhc', 'hho', 'rim'];
  const MAX_WAV_SECONDS = 60;
  const WAV_SAMPLE_RATE = 44100;

  let noiseCache = new WeakMap();
  let curveCache = new WeakMap();

  function getNoiseBuffer(ctx) {
    let buf = noiseCache.get(ctx);
    if (buf) return buf;
    const len = Math.floor(ctx.sampleRate * 1.0);
    buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Deterministic xorshift32 for reproducible crisp noise across live & WAV export
    let seed = 0x5f3759df;
    for (let i = 0; i < len; i++) {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      data[i] = ((seed >>> 0) / 0x7fffffff) - 1;
    }
    noiseCache.set(ctx, buf);
    return buf;
  }

  function getSoftClipCurve(ctx) {
    let curve = curveCache.get(ctx);
    if (curve) return curve;
    const n = 512;
    curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 1.35) / Math.tanh(1.35);
    }
    curveCache.set(ctx, curve);
    return curve;
  }

  function createMasterBus(ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 12;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.004;
    comp.release.value = 0.12;

    const shaper = ctx.createWaveShaper();
    shaper.curve = getSoftClipCurve(ctx);
    shaper.oversample = 'none';

    const gain = ctx.createGain();
    gain.gain.value = 0.88;

    comp.connect(shaper);
    shaper.connect(gain);
    gain.connect(ctx.destination);
    return comp;
  }

  function triggerKick(ctx, dest, t, accent = 1) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.055);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.28);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.95 * accent, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

    osc.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.36);

    // Subtle beater click transient
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(950, t);
    click.frequency.exponentialRampToValueAtTime(180, t + 0.018);
    cg.gain.setValueAtTime(0.28 * accent, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
    click.connect(cg);
    cg.connect(dest);
    click.start(t);
    click.stop(t + 0.025);
  }

  function triggerSnare(ctx, dest, t, accent = 1) {
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, t);
    filter.Q.setValueAtTime(0.9, t);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.68 * accent, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(dest);
    noise.start(t);
    noise.stop(t + 0.19);

    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, t);
    body.frequency.exponentialRampToValueAtTime(112, t + 0.08);
    bg.gain.setValueAtTime(0.42 * accent, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    body.connect(bg);
    bg.connect(dest);
    body.start(t);
    body.stop(t + 0.12);
  }

  function triggerClap(ctx, dest, t, accent = 1) {
    const offsets = [0, 0.011, 0.023];
    for (let i = 0; i < offsets.length; i++) {
      const start = t + offsets[i];
      const n = ctx.createBufferSource();
      n.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, start);
      bp.Q.setValueAtTime(1.4, start);

      const g = ctx.createGain();
      const tail = i === offsets.length - 1 ? 0.17 : 0.032;
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime((i === 2 ? 0.56 : 0.42) * accent, start + 0.002);
      g.gain.exponentialRampToValueAtTime(0.001, start + tail);

      n.connect(bp);
      bp.connect(g);
      g.connect(dest);
      n.start(start, i * 0.05);
      n.stop(start + tail + 0.02);
    }
  }

  function triggerHatClosed(ctx, dest, t, accent = 1, activeOpenHats = null) {
    if (activeOpenHats) {
      for (const h of activeOpenHats) {
        try {
          h.gain.cancelScheduledValues(t);
          h.gain.setValueAtTime(Math.max(h.gain.value, 0.001), t);
          h.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
        } catch {}
      }
      activeOpenHats.length = 0;
    }
    const n = ctx.createBufferSource();
    n.buffer = getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7600, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32 * accent, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

    n.connect(hp);
    hp.connect(g);
    g.connect(dest);
    n.start(t);
    n.stop(t + 0.068);
  }

  function triggerHatOpen(ctx, dest, t, accent = 1, activeOpenHats = null) {
    const n = ctx.createBufferSource();
    n.buffer = getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6400, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(9200, t);
    bp.Q.setValueAtTime(0.8, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.30 * accent, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    n.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    g.connect(dest);
    n.start(t, 0.13);
    n.stop(t + 0.30);

    if (activeOpenHats) {
      const entry = { gain: g.gain, end: t + 0.30 };
      activeOpenHats.push(entry);
      if (activeOpenHats.length > 6) activeOpenHats.shift();
    }
  }

  function triggerRim(ctx, dest, t, accent = 1) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(510, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.032);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, t);
    bp.Q.setValueAtTime(2.6, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.45 * accent, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.048);

    osc.connect(bp);
    bp.connect(g);
    g.connect(dest);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  function trigger(track, ctx, dest, t, stepIndex = 0, activeOpenHats = null) {
    // Subtle groove velocity weighting: beat heads slightly punchier
    const accent = stepIndex % 4 === 0 ? 1.0 : stepIndex % 2 === 0 ? 0.88 : 0.78;
    if (track === 'kick') triggerKick(ctx, dest, t, accent);
    else if (track === 'snare') triggerSnare(ctx, dest, t, accent);
    else if (track === 'clap') triggerClap(ctx, dest, t, accent);
    else if (track === 'hhc') triggerHatClosed(ctx, dest, t, accent, activeOpenHats);
    else if (track === 'hho') triggerHatOpen(ctx, dest, t, accent, activeOpenHats);
    else if (track === 'rim') triggerRim(ctx, dest, t, accent);
  }

  // Computes the exact time offset of a 16th-note step with proportional swing.
  // swingPct: 0..65 (%). Odd steps (1, 3, 5...) delay by up to ~33% of a pair.
  function stepOffsetSeconds(stepIndex, bpm, swingPct) {
    const base = 60 / bpm / 4;
    const isOdd = stepIndex % 2 === 1;
    const shift = isOdd ? (swingPct / 100) * base * 0.62 : 0;
    return stepIndex * base + shift;
  }

  function loopDurationSeconds(steps, bpm) {
    return (60 / bpm / 4) * steps;
  }

  // Encodes Float32 PCM channels into standard 16-bit stereo RIFF WAVE bytes.
  function encodeWav16(channels, sampleRate, exactFrames) {
    const numCh = channels.length;
    const frames = Math.min(exactFrames, channels[0].length);
    const bytesPerSample = 2;
    const dataSize = frames * numCh * bytesPerSample;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numCh, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numCh * bytesPerSample, true);
    view.setUint16(32, numCh * bytesPerSample, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < numCh; c++) {
        let s = channels[c][i];
        if (s > 1) s = 1;
        else if (s < -1) s = -1;
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  async function renderWav(state, loops = 2) {
    const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineCtx) throw new Error('OfflineAudioContext unavailable');

    const safeLoops = Math.max(1, Math.min(8, Number(loops) || 1));
    const singleDur = loopDurationSeconds(state.steps, state.bpm);
    const totalDur = Math.min(MAX_WAV_SECONDS, singleDur * safeLoops);
    const exactFrames = Math.round(totalDur * WAV_SAMPLE_RATE);
    // Add 0.45s tail to capture open hats & snare decay, then fold seamlessly back to frame 0!
    const tailFrames = Math.round(0.45 * WAV_SAMPLE_RATE);
    const renderFrames = exactFrames + tailFrames;

    const ctx = new OfflineCtx(2, renderFrames, WAV_SAMPLE_RATE);
    const master = createMasterBus(ctx);
    const activeOpenHats = [];
    const totalSteps = state.steps * safeLoops;
    const renderLimitSec = exactFrames / WAV_SAMPLE_RATE;

    for (let n = 0; n < totalSteps; n++) {
      const loopIdx = Math.floor(n / state.steps);
      const stepIdx = n % state.steps;
      const t = loopIdx * singleDur + stepOffsetSeconds(stepIdx, state.bpm, state.swing);
      if (t >= renderLimitSec) break;
      for (const track of TRACKS) {
        if (state.muted[track]) continue;
        if (state.pattern[track][stepIdx]) {
          trigger(track, ctx, master, t, stepIdx, activeOpenHats);
        }
      }
    }

    const rendered = await ctx.startRendering();
    const ch0 = new Float32Array(rendered.getChannelData(0));
    const ch1 = rendered.numberOfChannels > 1 ? new Float32Array(rendered.getChannelData(1)) : ch0;

    // Seamless circular loop tail wrap-around so DAW looping never clicks!
    const overlap = Math.min(tailFrames, exactFrames);
    for (let i = 0; i < overlap; i++) {
      ch0[i] = Math.max(-1, Math.min(1, ch0[i] + ch0[exactFrames + i]));
      if (ch1 !== ch0) ch1[i] = Math.max(-1, Math.min(1, ch1[i] + ch1[exactFrames + i]));
    }
    // Tiny 3ms edge fade only at exact loop start/end zero safety
    const fadeSamples = Math.min(64, Math.floor(exactFrames / 10));
    for (let i = 0; i < fadeSamples; i++) {
      const k = i / fadeSamples;
      ch0[exactFrames - 1 - i] *= k;
      if (ch1 !== ch0) ch1[exactFrames - 1 - i] *= k;
    }

    return {
      blob: encodeWav16(ch1 !== ch0 ? [ch0, ch1] : [ch0, ch0], WAV_SAMPLE_RATE, exactFrames),
      duration: exactFrames / WAV_SAMPLE_RATE,
      frames: exactFrames
    };
  }

  return {
    TRACKS,
    createMasterBus,
    trigger,
    stepOffsetSeconds,
    loopDurationSeconds,
    renderWav
  };
})();
