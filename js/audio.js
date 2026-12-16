/* 全部声音都用 WebAudio 实时合成，不需要音频文件。 */
(function () {
  const A = {
    ctx: null, master: null, sfx: null, bgm: null, bgmNodes: [], bgmTimer: null,
    settings: { bgm: true, sfx: true, bgmVol: 100, sfxVol: 100 },
  };
  try { Object.assign(A.settings, JSON.parse(localStorage.getItem('tlt_audio') || '{}')); } catch (e) { }
  // 旧存档只有开/关：关 = 音量 0
  if (A.settings.bgm === false && A.settings.bgmVol == null) A.settings.bgmVol = 0;
  if (A.settings.sfx === false && A.settings.sfxVol == null) A.settings.sfxVol = 0;
  if (!(A.settings.bgmVol >= 0)) A.settings.bgmVol = 100;
  if (!(A.settings.sfxVol >= 0)) A.settings.sfxVol = 100;
  const saveSettings = () => { try { localStorage.setItem('tlt_audio', JSON.stringify(A.settings)); } catch (e) { } };

  A.unlock = function () {
    if (!A.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      A.ctx = new AC();
      A.master = A.ctx.createGain(); A.master.gain.value = 0.9; A.master.connect(A.ctx.destination);
      A.sfx = A.ctx.createGain(); A.sfx.connect(A.master);
      A.bgm = A.ctx.createGain(); A.bgm.connect(A.master);
      A.noiseBuf = A.ctx.createBuffer(1, A.ctx.sampleRate * 2, A.ctx.sampleRate);
      const d = A.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      A.apply();
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
  };
  A.apply = function () {
    A.settings.bgm = A.settings.bgmVol > 0; A.settings.sfx = A.settings.sfxVol > 0;
    saveSettings();
    if (!A.ctx) return;
    const v = x => Math.pow(x / 100, 1.6);   // 听感上更均匀
    A.sfx.gain.value = v(A.settings.sfxVol);
    A.bgm.gain.value = 0.55 * v(A.settings.bgmVol);
  };
  document.addEventListener('visibilitychange', () => { if (!A.ctx) return; if (document.hidden) A.ctx.suspend(); else A.ctx.resume(); });

  function now() { return A.ctx.currentTime; }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f, t, a, d, peak, out, f2) {
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    env(g, t, a, peak, d); o.connect(g); g.connect(out || A.sfx); o.start(t); o.stop(t + a + d + 0.05);
  }
  function noise(t, d, peak, filterType, freq, q, out) {
    const s = A.ctx.createBufferSource(); s.buffer = A.noiseBuf; s.loop = true;
    const f = A.ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q || 1;
    const g = A.ctx.createGain(); env(g, t, 0.005, peak, d);
    s.connect(f); f.connect(g); g.connect(out || A.sfx); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }

  // 怪物叫声（远处环境音，跟 BGM 一起随机出现）。vol 0~1，pan -1~1
  function voice(type, freq, f2, dur, peak, filt, fq, vib, vibAmt, out) {
    const t = now(), o = A.ctx.createOscillator(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter(), l = A.ctx.createOscillator(), lg = A.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    l.frequency.value = vib; lg.gain.value = vibAmt; l.connect(lg); lg.connect(o.frequency);
    f.type = 'bandpass'; f.frequency.value = filt; f.Q.value = fq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + dur + 0.05); l.stop(t + dur + 0.05);
  }
  A.cry = function (kind, vol, pan) {
    if (!A.ctx || !A.settings.sfx) return;
    const t = now(), v = vol == null ? 0.6 : vol;
    const out = A.ctx.createStereoPanner ? A.ctx.createStereoPanner() : A.ctx.createGain();
    if (out.pan) out.pan.value = pan || 0;
    // 远处的感觉：低通 + 回声
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    const dl = A.ctx.createDelay(1); dl.delayTime.value = 0.23; const fb = A.ctx.createGain(); fb.gain.value = 0.35;
    out.connect(lp); lp.connect(A.sfx); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(A.sfx);
    setTimeout(() => { try { out.disconnect(); lp.disconnect(); dl.disconnect(); fb.disconnect(); } catch (e) { } }, 6000);
    if (kind === 'stalker') {          // 失语者：沙哑、断断续续的尖叫
      voice('sawtooth', 520, 900, 0.5, 0.16 * v, 1400, 4, 23, 60, out);
      setTimeout(() => A.ctx && voice('sawtooth', 820, 380, 1.1, 0.2 * v, 1200, 3, 31, 90, out), 380);
      noise(t + 0.35, 1.0, 0.07 * v, 'bandpass', 2500, 2, out);
    } else if (kind === 'wanderer') {  // 误译体：低沉拖长的呻吟
      voice('sawtooth', 110, 70, 2.4, 0.22 * v, 420, 2, 5, 8, out);
      voice('triangle', 165, 98, 2.4, 0.12 * v, 600, 2, 4.5, 6, out);
      noise(t, 2.2, 0.05 * v, 'lowpass', 300, 1, out);
    } else {                           // 凝视者：一顿一顿的石头摩擦 + 扭曲的耳语（手机喇叭也听得清的中频）
      for (let i = 0; i < 6; i++) {
        const tt = t + i * 0.19 + Math.random() * 0.05;
        noise(tt, 0.16 + Math.random() * 0.08, 0.5 * v, 'bandpass', 520 + Math.random() * 260, 3, out);
        noise(tt, 0.12, 0.35 * v, 'bandpass', 180, 4, out);
      }
      setTimeout(() => {
        if (!A.ctx) return;
        noise(now(), 1.4, 0.28 * v, 'bandpass', 2600, 5, out);
        noise(now() + 0.15, 1.1, 0.2 * v, 'bandpass', 1700, 7, out);
        voice('square', 210, 190, 1.4, 0.16 * v, 1100, 5, 6.5, 35, out);
      }, 1150);
    }
  };

  A.play = function (name, opt) {
    if (!A.ctx || !A.settings.sfx) return;
    const t = now();
    switch (name) {
      case 'step': noise(t, 0.06, 0.12 * (opt || 1), 'bandpass', 380 + Math.random() * 120, 2); break;
      case 'heart': tone('sine', 62, t, 0.01, 0.16, 0.5 * opt, null, 40); tone('sine', 55, t + 0.2, 0.01, 0.2, 0.38 * opt, null, 36); break;
      case 'pickup': [660, 880, 1320].forEach((f, i) => tone('triangle', f, t + i * 0.06, 0.005, 0.18, 0.12)); break;
      case 'page': tone('sine', 440, t, 0.02, 0.5, 0.12); tone('sine', 660, t + 0.05, 0.02, 0.6, 0.08); noise(t, 0.25, 0.05, 'highpass', 3000); break;
      case 'correct': [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, t + i * 0.08, 0.005, 0.35, 0.13)); break;
      case 'wrong': tone('square', 160, t, 0.01, 0.45, 0.12, null, 70); tone('sawtooth', 110, t, 0.01, 0.5, 0.08, null, 50); break;
      case 'hurt': noise(t, 0.35, 0.5, 'lowpass', 900); tone('sawtooth', 90, t, 0.01, 0.4, 0.25, null, 40); tone('sine', 1800, t, 0.005, 0.5, 0.04, null, 1200); break;
      case 'door': tone('sawtooth', 70, t, 0.1, 1.2, 0.15, null, 45); noise(t, 1.0, 0.12, 'lowpass', 400); tone('triangle', 880, t + 0.3, 0.01, 0.8, 0.08); break;
      case 'unlock': [392, 523, 784].forEach((f, i) => tone('sine', f, t + i * 0.12, 0.01, 0.6, 0.12)); break;
      case 'click': noise(t, 0.03, 0.25, 'highpass', 2000); break;
      // 关卡转场插图的音效
      case 'stamp': noise(t, 0.12, 0.5, 'lowpass', 500, 1); tone('sine', 90, t, 0.005, 0.25, 0.35, null, 45); noise(t + 0.02, 0.05, 0.2, 'bandpass', 1500, 2); break;
      case 'drawer': noise(t, 0.5, 0.18, 'bandpass', 700, 3); tone('sawtooth', 60, t, 0.05, 0.45, 0.05, null, 50); noise(t + 0.52, 0.06, 0.45, 'lowpass', 900, 1); tone('sine', 120, t + 0.52, 0.005, 0.2, 0.25, null, 60); break;
      case 'creak': tone('sawtooth', 180, t, 0.15, 1.3, 0.06, null, 110); tone('square', 240, t + 0.2, 0.1, 0.9, 0.025, null, 160); noise(t, 1.2, 0.05, 'bandpass', 600, 6); break;
      case 'paperfly':   // 答错：纸张被一阵阴风卷走（哗啦啦翻飞 + 呼的一声远去 + 远处轻轻落地）
        for (let i = 0; i < 10; i++) noise(t + i * 0.045 + Math.random() * 0.02, 0.05, 0.11 - i * 0.007, 'bandpass', 1800 + i * 260, 2.5);
        noise(t, 0.9, 0.09, 'bandpass', 700, 1.2);
        tone('sine', 520, t + 0.05, 0.08, 0.8, 0.05, undefined, 140);
        tone('triangle', 330, t + 0.1, 0.1, 0.9, 0.03, undefined, 90);
        for (let i = 0; i < 3; i++) noise(t + 1.0 + i * 0.07, 0.05, 0.035 - i * 0.01, 'bandpass', 2600, 3);
        break;
      case 'scrawl': for (let i = 0; i < 7; i++) noise(t + i * 0.09 + Math.random() * 0.03, 0.07, 0.09, 'bandpass', 2500 + Math.random() * 1500, 3); break;
      case 'lampoff': tone('sawtooth', 120, t, 0.01, 0.5, 0.05, null, 100); noise(t + 0.5, 0.04, 0.35, 'highpass', 1500); tone('sine', 60, t + 0.5, 0.005, 0.3, 0.2, null, 30); break;
      case 'static': {   // 广播的沙沙杂音 + 噼啪声
        noise(t, 2.6, 0.09, 'bandpass', 1800, 0.7); noise(t, 2.6, 0.05, 'highpass', 5000, 0.5); tone('sine', 50, t, 0.05, 2.5, 0.05);
        for (let i = 0; i < 16; i++) noise(t + Math.random() * 2.5, 0.015 + Math.random() * 0.03, 0.2 + Math.random() * 0.2, 'highpass', 2500 + Math.random() * 3000, 1);
        tone('square', 1000, t + 0.05, 0.005, 0.08, 0.025); break;
      }
      case 'peeper': {   // 破洞里的东西：沙哑地吸一口气，然后指甲在砖上嗒嗒地敲，最后一声嘶嘶的耳语
        const n = A.ctx.createBufferSource(); n.buffer = A.noiseBuf; n.loop = true; const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(700, t); bp.frequency.linearRampToValueAtTime(1600, t + 0.9);
        const g = A.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.8); g.gain.linearRampToValueAtTime(0.0001, t + 1.0);
        n.connect(bp); bp.connect(g); g.connect(A.sfx); n.start(t); n.stop(t + 1.05);
        [1.15, 1.27, 1.33, 1.52, 1.6, 1.68, 1.9].forEach(d => { noise(t + d, 0.018, 0.3, 'highpass', 3500, 2); tone('sine', 2200 + Math.random() * 600, t + d, 0.002, 0.03, 0.04); });
        noise(t + 2.05, 0.6, 0.07, 'highpass', 4500, 0.7);
        break;
      }
      case 'beep': [0, 0.5, 1.0].forEach(d => tone('square', 1040, t + d, 0.005, 0.12, 0.06)); break;
      case 'alarm': for (let i = 0; i < 4; i++) tone('sawtooth', 520, t + i * 0.35, 0.01, 0.28, 0.07, null, 380); break;
      case 'print': for (let i = 0; i < 10; i++) noise(t + i * 0.07, 0.05, 0.14, 'bandpass', 1200 + (i % 2) * 400, 4); tone('square', 90, t, 0.02, 0.7, 0.03); break;
      case 'reward': {   // 获得新皮肤：上扬的风声 + 一记低鼓 + 明亮的琶音和弦 + 闪光
        noise(t, 0.5, 0.18, 'bandpass', 1200, 1.2); tone('sine', 220, t, 0.4, 0.2, 0.12, null, 880);
        const h = t + 0.45;
        tone('sine', 110, h, 0.005, 0.6, 0.45, null, 55); noise(h, 0.25, 0.3, 'lowpass', 600);
        [523, 659, 784, 1046, 1318].forEach((f, i) => { tone('triangle', f, h + i * 0.07, 0.005, 1.1, 0.2); tone('sine', f * 2, h + i * 0.07, 0.005, 0.5, 0.05); });
        [523, 659, 784].forEach(f => tone('sawtooth', f / 2, h + 0.35, 0.05, 1.6, 0.05));
        for (let i = 0; i < 8; i++) tone('sine', 2000 + Math.random() * 2200, h + 0.4 + i * 0.09, 0.003, 0.25, 0.05);
        break;
      }
      case 'whoosh': { const v = opt || 1; noise(t, 0.22, 0.12 * v, 'bandpass', 900, 1.5); noise(t + 0.03, 0.18, 0.08 * v, 'highpass', 2500, 1); break; }
      case 'fall': tone('sine', 520, t, 0.02, 1.2, 0.18, null, 60); noise(t, 1.0, 0.15, 'lowpass', 900, 1); tone('sawtooth', 180, t + 0.1, 0.05, 1.0, 0.06, null, 40); break;
      case 'crack': noise(t, 0.05, 0.35, 'highpass', 1800, 2); noise(t + 0.07, 0.04, 0.25, 'highpass', 2400, 2); noise(t + 0.12, 0.08, 0.2, 'bandpass', 900, 3); break;
      case 'crumble': noise(t, 0.6, 0.4, 'lowpass', 700, 1); for (let i = 0; i < 5; i++) noise(t + 0.05 + i * 0.08 + Math.random() * 0.04, 0.05, 0.25, 'bandpass', 600 + Math.random() * 900, 4); tone('sine', 70, t, 0.01, 0.5, 0.2, null, 40); break;
      case 'growl': {
        const o = A.ctx.createOscillator(), g = A.ctx.createGain(), lfo = A.ctx.createOscillator(), lg = A.ctx.createGain(), f = A.ctx.createBiquadFilter();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(75, t); o.frequency.linearRampToValueAtTime(55, t + 1.2);
        lfo.frequency.value = 14; lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency);
        f.type = 'lowpass'; f.frequency.value = 500; env(g, t, 0.15, 0.25 * (opt || 1), 1.1);
        o.connect(f); f.connect(g); g.connect(A.sfx); o.start(t); lfo.start(t); o.stop(t + 1.4); lfo.stop(t + 1.4);
        noise(t, 0.9, 0.08 * (opt || 1), 'bandpass', 300, 3); break;
      }
      case 'sting': tone('sawtooth', 220, t, 0.01, 1.4, 0.1, null, 233); tone('sawtooth', 311, t, 0.01, 1.4, 0.08, null, 330); noise(t, 0.6, 0.15, 'highpass', 4000); break;
      case 'breath': {
        // 吸气（高一点）+ 呼气（低一点）
        const v = opt || 0.5;
        const mk = (t0, dur, f0, f1, peak) => {
          const src = A.ctx.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
          const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t0); bp.frequency.linearRampToValueAtTime(f1, t0 + dur);
          const g = A.ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
          src.connect(bp); bp.connect(g); g.connect(A.sfx); src.start(t0, Math.random()); src.stop(t0 + dur + 0.05);
        };
        const sp = 1.25 - v * 0.5;
        mk(t, 0.45 * sp, 900, 1500, 0.10 * v);
        mk(t + 0.5 * sp, 0.6 * sp, 1100, 600, 0.12 * v);
        break;
      }
      case 'type': noise(t, 0.02, 0.06, 'highpass', 3000); break;
      case 'glitch': for (let i = 0; i < 6; i++) tone('square', 100 + Math.random() * 1500, t + i * 0.05, 0.002, 0.05, 0.06); break;
    }
  };

  // 1 格血时的持续恐怖音：低沉的嗡鸣 + 缓慢起伏的风声（不刺耳，只是压迫感）
  A.startDread = function () {
    if (!A.ctx || A.dread) return;
    const t = now(), out = A.ctx.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.9, t + 2.5); out.connect(A.sfx);
    const nodes = [];
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.connect(out);
    [[55, 'sine', 0.16], [58.3, 'sine', 0.12], [110, 'triangle', 0.035]].forEach(([f, type, gv]) => {
      const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.value = gv;
      o.connect(g); g.connect(lp); o.start(); nodes.push(o);
    });
    const ns = A.ctx.createBufferSource(); ns.buffer = A.noiseBuf; ns.loop = true;
    const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 1.5;
    const ng = A.ctx.createGain(); ng.gain.value = 0.03;
    const l2 = A.ctx.createOscillator(), lg2 = A.ctx.createGain(); l2.frequency.value = 0.18; lg2.gain.value = 0.028; l2.connect(lg2); lg2.connect(ng.gain);
    ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(); l2.start(); nodes.push(ns, l2);
    A.dread = { out, nodes };
  };
  A.stopDread = function () {
    if (!A.dread) return;
    clearTimeout(A.dreadTimer);
    const { out, nodes } = A.dread, t = now(); A.dread = null;
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value || 0.0001, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    setTimeout(() => nodes.forEach(n => { try { n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } }), 900);
  };

  // 背景音乐：低频嗡鸣 + 风声 + 偶尔的诡异音
  A.startBgm = function (base) {
    if (!A.ctx) return;
    A.stopBgm();
    const t = now(), out = A.ctx.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(1, t + 3); out.connect(A.bgm);
    const nodes = [out];
    const lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 4; lp.connect(out);
    const lfo = A.ctx.createOscillator(), lg = A.ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 120; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); nodes.push(lfo);
    [base, base * 1.007, base * 1.5 * 0.998, base / 2].forEach((f, i) => {
      const o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = i === 3 ? 'sine' : 'sawtooth'; o.frequency.value = f; g.gain.value = i === 3 ? 0.25 : 0.09; o.connect(g); g.connect(lp); o.start(); nodes.push(o);
    });
    const ns = A.ctx.createBufferSource(); ns.buffer = A.noiseBuf; ns.loop = true;
    const bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.7;
    const ng = A.ctx.createGain(); ng.gain.value = 0.035;
    const lfo2 = A.ctx.createOscillator(), lg2 = A.ctx.createGain(); lfo2.frequency.value = 0.11; lg2.gain.value = 350; lfo2.connect(lg2); lg2.connect(bp.frequency); lfo2.start(); nodes.push(lfo2);
    ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(); nodes.push(ns);
    A.bgmNodes = nodes; A.bgmOut = out;
    const eerie = () => {
      if (!A.ctx || A.bgmOut !== out) return;
      const tt = now(), f = base * [4, 4.76, 5.33, 6, 7.13][(Math.random() * 5) | 0];
      tone('sine', f, tt, 1.5, 3, 0.05, out, f * (Math.random() < 0.5 ? 0.97 : 1.02));
      A.bgmTimer = setTimeout(eerie, 5000 + Math.random() * 7000);
    };
    A.bgmTimer = setTimeout(eerie, 3000);
  };
  A.stopBgm = function () {
    clearTimeout(A.bgmTimer);
    if (!A.ctx || !A.bgmOut) return;
    const out = A.bgmOut, nodes = A.bgmNodes, t = now();
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value || 0.0001, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 1);
    setTimeout(() => { nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } }); }, 1200);
    A.bgmOut = null; A.bgmNodes = [];
  };

  window.SFX = A;
})();
