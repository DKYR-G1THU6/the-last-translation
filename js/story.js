// 开场故事 / 结局对话后面的像素背景（192×108 小画布，放大铺满整个画面）
(function () {
  const W = 192, H = 108;
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function make(ctx) {
    const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c.replace('A', a)); g.addColorStop(1, c.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    const bands = (cols, y0, y1) => { const h = (y1 - y0) / cols.length; cols.forEach((c, i) => p(0, y0 + i * h, c, W, Math.ceil(h))); };
    const stars = (t, n, ymax, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * ymax, ph = r() * 6; const on = Math.sin(t * 2 + ph) > -0.3; p(x, y, on ? (r() < 0.2 ? '#fff6d8' : '#9aa4c8') : '#3a4060'); } };
    const dust = (t, n, seed, col) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() * W + t * (3 + r() * 4)) % W, y = (r() * H + Math.sin(t + i) * 3 + t * 1.5) % H; p(x, y, col || 'rgba(220,200,160,0.35)'); } };
    const text = (s, x, y, c, size, align) => { ctx.font = (size || 7) + 'px monospace'; ctx.textAlign = align || 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = c; ctx.fillText(s, x, y); };
    const vignette = a => { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (a || 0.75) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
    return { p, glow, bands, stars, dust, text, vignette };
  }

  const SCENES = {
    // 十年前，大学里的秘密翻译实验室：夜里的大学，只有一扇窗亮着
    campus(c, t) {
      const { p, glow, bands, stars, vignette } = c;
      bands(['#06070f', '#080a16', '#0b0e1d', '#0e1224', '#12162a', '#161a2e'], 0, 80);
      stars(t, 70, 60, 7);
      glow(156, 20, 26, 'rgba(200,210,255,A)', 0.18); p(150, 14, '#d8dcf0', 12, 12); p(148, 16, '#d8dcf0', 16, 8); p(152, 12, '#d8dcf0', 8, 16); p(153, 17, '#b8bcd4', 3, 2); p(158, 21, '#b8bcd4', 2, 2); p(156, 15, '#c8cce4', 2, 1);
      // 远处的树
      for (let x = -4; x < W; x += 9) { const h = 8 + ((x * 7) % 9); p(x, 80 - h, '#07080c', 10, h); p(x + 2, 78 - h, '#07080c', 6, 3); }
      // 主楼
      p(36, 42, '#191820', 120, 46); p(36, 42, '#24222c', 120, 2); p(30, 40, '#100f15', 132, 3);
      p(84, 22, '#1c1b24', 24, 20); p(82, 20, '#100f15', 28, 3); p(90, 12, '#1c1b24', 12, 10); p(95, 5, '#100f15', 2, 8);   // 钟楼
      p(91, 25, '#2c2a34', 10, 10); p(92, 26, '#8a8470', 8, 8); p(95, 27, '#2a2620', 2, 4); p(96, 30, '#2a2620', 3, 1);   // 钟（快十二点）
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) {
        const x = 42 + k * 12 + (k > 3 ? 8 : 0), y = 48 + r * 12;
        if (k === 4) continue;
        const lab = r === 1 && k === 6;
        if (lab) { const f = Math.sin(t * 9) > 0.85 ? '#7a6a40' : '#e8d080'; glow(x + 3, y + 4, 14, 'rgba(232,208,128,A)', 0.35); p(x, y, f, 6, 8); p(x, y + 3, '#a89050', 6, 1); p(x + 2, y, '#a89050', 1, 8); }
        else { p(x, y, '#0c0b10', 6, 8); p(x, y, '#15141c', 6, 1); }
      }
      p(88, 70, '#0a090d', 16, 18); p(87, 69, '#2a2832', 18, 1);   // 大门
      p(0, 86, '#0c0d10', W, 22); p(0, 86, '#16181c', W, 1);
      for (let x = 2; x < W; x += 6) { p(x, 82, '#050507', 1, 10); } p(0, 84, '#050507', W, 1);   // 铁栏
      vignette(0.7);
    },
    // 翻译员失踪，实验室被永久封锁：锁链 + 封条
    sealed(c, t) {
      const { p, glow, dust, vignette } = c;
      p(0, 0, '#16120f', W, H);
      for (let y = 0; y < 92; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < W; x += 12) { p(x, y, '#1e1915', 11, 5); }
      p(0, 92, '#0e0b09', W, 16); p(0, 92, '#221c17', W, 1);
      const lit = Math.sin(t * 13) > -0.7 || Math.sin(t * 3.1) > 0.4;
      if (lit) { glow(96, 10, 70, 'rgba(255,220,150,A)', 0.22); }
      p(95, 0, '#333', 1, 6); p(91, 6, '#2a2a2a', 10, 3); p(93, 9, lit ? '#ffe8a8' : '#4a4030', 6, 2);   // 吊灯
      // 门
      p(66, 22, '#0a0806', 60, 70); p(69, 25, '#3a2818', 54, 67);
      for (let x = 72; x < 122; x += 9) p(x, 25, '#2c1e12', 1, 67);
      p(72, 34, '#6a5a40', 22, 14); p(73, 35, '#cfc4a8', 20, 12); [37, 40, 43].forEach(y => p(75, y, '#5a5040', 16, 1));   // 门上的牌子
      p(115, 56, '#8a7a50', 3, 6);
      // 锁链 X
      for (let i = 0; i < 64; i += 4) { const a = 66 + i * 0.94, b = 28 + i, d = 126 - i * 0.94; p(a, b, i % 8 ? '#6a6a70' : '#9a9aa0', 3, 2); p(d - 3, b, i % 8 ? '#9a9aa0' : '#6a6a70', 3, 2); }
      p(90, 54, '#0a0806', 12, 12); p(91, 55, '#a88a30', 10, 10); p(93, 50, '#0a0806', 6, 6); p(94, 51, '#888', 4, 4); p(95, 52, '#16120f', 2, 3); p(95, 58, '#2a2010', 2, 3);   // 挂锁
      // 封条（黄黑斜条）
      for (let i = -10; i < W + 10; i++) { const y = 70 - i * 0.28; const s = Math.floor(i / 6) % 2 ? '#e0b020' : '#151210'; p(i, y, s, 1, 6); }
      for (let i = -10; i < W + 10; i++) { const y = 18 + i * 0.22; const s = Math.floor(i / 6) % 2 ? '#151210' : '#e0b020'; p(i, y, s, 1, 5); }
      dust(t, 26, 3);
      vignette(0.8);
    },
    // 午夜十二点，电脑自己开机，屏幕上是没完成的翻译文件
    midnight(c, t) {
      const { p, glow, vignette, text } = c;
      p(0, 0, '#08090b', W, H);
      for (let y = 0; y < 74; y += 8) p(0, y, '#0b0c0f', W, 4);
      glow(96, 46, 80, 'rgba(90,255,150,A)', 0.2 + 0.03 * Math.sin(t * 7));
      // 墙上的钟：12:00
      p(150, 10, '#1a1a1e', 20, 20); p(152, 12, '#c8c4b0', 16, 16); p(159, 13, '#202020', 2, 8); p(159, 19, '#202020', 2, 2); p(160, 13, '#a02020', 1, 7);
      // 桌子
      p(0, 74, '#1a120c', W, 4); p(0, 78, '#0e0a07', W, 30); p(20, 78, '#140e09', 4, 30); p(168, 78, '#140e09', 4, 30);
      // CRT 电脑
      p(64, 18, '#0a0a0a', 64, 50); p(66, 20, '#2c2a26', 60, 46); p(66, 20, '#3a3832', 60, 2);
      p(72, 25, '#062010', 48, 34);
      const n = Math.floor(t * 3) % 7;
      for (let i = 0; i < 6; i++) { const w = [40, 30, 36, 22, 34, 28][i]; if (i <= n) p(75, 28 + i * 5, i === 3 ? '#e04040' : '#40e080', i === n ? Math.min(w, (t * 40) % (w + 1)) : w, 2); }
      if (Math.floor(t * 2) % 2) p(75 + 2, 28 + Math.min(n, 5) * 5 + 3, '#9affc0', 3, 1);
      p(116, 62, '#40e060', 2, 2);
      p(84, 66, '#1a1814', 24, 4); p(78, 70, '#222018', 36, 4);
      p(60, 72, '#1e1c18', 72, 4); for (let x = 62; x < 130; x += 4) p(x, 73, '#2c2a24', 3, 1);   // 键盘
      p(150, 64, '#1e1c18', 8, 10); p(151, 62, '#d8d0b0', 6, 3);   // 杯子
      p(18, 60, '#2a2418', 30, 14); p(18, 60, '#bdb294', 30, 2); p(20, 63, '#a89c80', 26, 10); [65, 68, 71].forEach(y => p(23, y, '#6a604c', 18, 1));   // 一叠文件
      vignette(0.85);
    },
    // 翻译错误会自己改变：屏幕特写，红色的错误到处跳
    glitch(c, t) {
      const { p, glow, text, vignette } = c;
      p(0, 0, '#050605', W, H);
      p(8, 4, '#1c1a16', 176, 100); p(14, 9, '#041409', 164, 88);
      glow(96, 54, 100, 'rgba(60,255,140,A)', 0.12);
      const r = rng(Math.floor(t * 4));
      const words = ['Finger-licking', 'good', 'Teh Tarik', 'authentic', 'cuisine', 'Welcome', 'taste', 'menu', '好吃', '地道', '美食', '欢迎光临'];
      for (let i = 0; i < 9; i++) {
        const y = 14 + i * 9, bad = r() < 0.35;
        text(words[Math.floor(r() * words.length)] + ' → ' + words[Math.floor(r() * words.length)], 18 + (bad ? (r() - 0.5) * 6 : 0), y, bad ? '#ff4a4a' : '#40e080', 7);
        if (bad && r() < 0.6) { p(16, y + 3, '#ff3030', 60 + r() * 80, 1); }
      }
      if (Math.sin(t * 5) > 0.2) { p(100, 40, '#3a0808', 70, 16); p(100, 40, '#ff3030', 70, 1); p(100, 55, '#ff3030', 70, 1); text('ERROR', 135, 44, '#ff5050', 9, 'center'); }
      for (let y = 9; y < 97; y += 2) p(14, y, 'rgba(0,0,0,0.25)', 164, 1);
      const gy = (t * 40) % 88; p(14, 9 + gy, 'rgba(120,255,170,0.12)', 164, 3);
      if (r() < 0.3) { const y = 9 + r() * 80; ctx2(c).drawImage(ctx2(c).canvas, 14, y, 164, 4, 14 + (r() - 0.5) * 10, y, 164, 4); }
      vignette(0.6);
    },
    // 今晚，你收到了那封邮件
    mail(c, t) {
      const { p, glow, vignette } = c;
      p(0, 0, '#07070b', W, H);
      p(18, 10, '#101624', 46, 56); for (let y = 12; y < 64; y += 4) p(20, y, '#1c2438', 42, 2);   // 百叶窗透进来的月光
      p(16, 8, '#05050a', 50, 2); p(16, 66, '#05050a', 50, 2);
      for (let y = 70; y < 108; y += 4) p(10 + (y - 70) * 0.6, y, 'rgba(60,72,110,0.18)', 70, 2);
      p(0, 84, '#0e0c12', W, 24); p(0, 84, '#18151e', W, 2);   // 床
      glow(122, 56, 60, 'rgba(150,190,255,A)', 0.28);
      // 拿着手机的手
      p(96, 70, '#2a1e1a', 14, 20); p(134, 70, '#2a1e1a', 14, 20);
      p(104, 28, '#0a0a0e', 36, 58); p(106, 30, '#0e1220', 32, 54); p(108, 34, '#cfe0ff', 28, 46);
      p(108, 34, '#5a7ad0', 28, 6); p(110, 36, '#e8f0ff', 10, 2);
      const b = Math.sin(t * 4) * 1;
      p(113, 50 + b, '#f4f0e0', 18, 13); p(113, 50 + b, '#c8bfa0', 18, 1); for (let i = 0; i < 9; i++) { p(113 + i, 51 + b + i * 0.66, '#c8bfa0', 1, 1); p(130 - i, 51 + b + i * 0.66, '#c8bfa0', 1, 1); }
      p(128, 47 + b, '#e02020', 5, 5); p(130, 48 + b, '#fff', 1, 3);
      [68, 71, 74].forEach((y, i) => p(111, y, '#9aa8c8', [22, 16, 19][i], 1));
      p(99, 72, '#3a2a24', 6, 4); p(139, 72, '#3a2a24', 6, 4);   // 手指
      vignette(0.85);
    },

    // 结局：出口的门缓缓打开
    door(c, t, o) {
      const { p, glow, dust, vignette } = c;
      p(0, 0, '#0a0909', W, H);
      for (let y = 0; y < 86; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < W; x += 12) p(x, y, '#121010', 11, 5);
      p(0, 86, '#080707', W, 22);
      const k = Math.min(1, (o.age || 0) / 2.5);
      const gw = 4 + k * 40;
      ctx2(c).fillStyle = 'rgba(230,240,255,0.16)'; const g = ctx2(c); g.beginPath(); g.moveTo(96 - gw / 2, 86); g.lineTo(96 + gw / 2, 86); g.lineTo(96 + gw * 1.8, H); g.lineTo(96 - gw * 1.8, H); g.fill();
      glow(96, 56, 50 + k * 30, 'rgba(220,235,255,A)', 0.25 + k * 0.25);
      p(70, 24, '#050404', 52, 62);
      p(96 - gw / 2, 26, '#f4f8ff', gw, 60);
      p(72, 26, '#3a3a40', 24 - gw / 2, 60); p(96 + gw / 2, 26, '#3a3a40', 24 - gw / 2, 60);
      p(74 + (24 - gw / 2) - 6, 56, '#9a9aa0', 3, 3);
      p(84, 14, '#0e2a14', 24, 8); p(86, 16, '#40e060', 20, 4);   // EXIT 灯
      dust(t, 30, 11, 'rgba(240,245,255,0.5)');
      vignette(0.8);
    },
    // 实验室喇叭传来一段录音
    speaker(c, t) {
      const { p, glow, vignette } = c;
      p(0, 0, '#0b0a0c', W, H);
      for (let y = 0; y < H; y += 9) p(0, y, '#0f0e11', W, 1);
      p(0, 80, '#070608', W, 28);
      glow(96, 40, 70, 'rgba(255,40,40,A)', Math.sin(t * 4) > 0 ? 0.18 : 0.06);
      // 老式喇叭
      p(92, 6, '#1a1a1e', 8, 12); p(80, 16, '#2a2a30', 32, 6);
      const g = ctx2(c); g.fillStyle = '#3a3a42'; g.beginPath(); g.moveTo(84, 22); g.lineTo(108, 22); g.lineTo(122, 56); g.lineTo(70, 56); g.fill();
      g.fillStyle = '#121216'; g.beginPath(); g.ellipse(96, 56, 26, 6, 0, 0, Math.PI * 2); g.fill();
      p(76, 30, '#4a4a54', 2, 18); p(88, 24, '#4c4c56', 16, 2);
      p(110, 14, Math.sin(t * 6) > 0 ? '#ff3030' : '#501010', 3, 3);   // 红色录音灯
      for (let i = 0; i < 3; i++) {   // 声波
        const r = ((t * 30 + i * 14) % 42) + 8, a = Math.max(0, 0.6 - r / 60);
        g.strokeStyle = 'rgba(255,120,120,' + a + ')'; g.lineWidth = 1;
        g.beginPath(); g.arc(96, 62, r, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      }
      vignette(0.85);
    },
    // "You finally understand..."：走廊尽头站着一个人影
    figure(c, t) {
      const { p, glow, vignette } = c;
      p(0, 0, '#060607', W, H);
      const g = ctx2(c);
      for (let i = 0; i < 8; i++) {   // 透视走廊
        const k = 1 - i / 9, w = 190 * k, h = 104 * k, x = 96 - w / 2, y = 52 - h / 2 - 4 * (1 - k);
        g.strokeStyle = i % 2 ? '#141316' : '#1b1a1e'; g.lineWidth = 1; g.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));
        const on = Math.sin(t * (5 + i) + i * 2) > (i === 2 ? 0.6 : -0.8);
        p(96 - 6 * k, y + 1, on ? '#c8d0c0' : '#2a2c2a', 12 * k, 1);
        if (on) glow(96, y + 4, 26 * k, 'rgba(200,220,200,A)', 0.12);
      }
      p(0, 78, 'rgba(0,0,0,0.5)', W, 30);
      // 人影
      const sw = Math.sin(t * 1.3) * 0.5;
      p(93 + sw, 41, '#000', 6, 6); p(91 + sw, 47, '#000', 10, 12); p(92 + sw, 59, '#000', 3, 9); p(97 + sw, 59, '#000', 3, 9);
      if (Math.sin(t * 0.9) > 0.7) { p(94 + sw, 43, '#ff3030'); p(97 + sw, 43, '#ff3030'); }
      vignette(0.9);
    },
    // "But who told you that I was the one who disappeared?"：寻人启事上写着你的名字
    twist(c, t, o) {
      const { p, glow, text, vignette } = c;
      p(0, 0, '#0d0b0a', W, H);
      for (let y = 0; y < H; y += 6) for (let x = (y / 6) % 2 ? -8 : 0; x < W; x += 16) p(x, y, '#13100e', 15, 5);
      glow(96, 50, 70, 'rgba(255,40,30,A)', 0.14 + 0.05 * Math.sin(t * 3));
      p(62, 10, '#0a0807', 68, 88); p(64, 12, '#cdbf9c', 64, 84); p(64, 12, '#ddd0ae', 64, 2);
      p(70, 88, '#b0a27e', 20, 6); p(110, 20, '#b8aa86', 16, 10);   // 旧纸痕迹
      p(94, 9, '#a02020', 4, 4);   // 图钉
      text('MISSING', 96, 13, '#7a1010', 10, 'center');
      const name = (o.nick || '').slice(0, 10) || 'YOU';
      text(name, 96, 24, '#1a1010', 9, 'center');
      p(78, 36, '#2a2420', 36, 30); p(80, 38, '#4a4440', 32, 26);
      p(91, 42, '#0c0a0a', 10, 10); p(88, 52, '#0c0a0a', 16, 14);   // 照片里的人影
      text('?', 96, 41, '#e8e0d0', 9, 'center');
      text('TRANSLATOR · 失踪', 96, 70, '#2a2018', 6, 'center');
      // 血红的 X 和划痕
      for (let i = 0; i < 26; i++) { p(80 + i * 1.3, 38 + i, '#8a0a0a', 2, 1); p(112 - i * 1.3, 38 + i, '#8a0a0a', 2, 1); }
      if (Math.sin(t * 7) > 0.92) { p(0, 0, 'rgba(255,0,0,0.12)', W, H); }
      vignette(0.85);
    },
  };
  const ctx2 = c => c.ctx;

  // 在一个对话画面里挂上背景：names[i] 对应第 i 句对话
  function attach(el, names, opts) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'story-bg';
    el.insertBefore(cv, el.firstChild);
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const c = Object.assign(make(ctx), { ctx });
    let cur = null, start = performance.now(), born = 0, raf = 0, last = 0;
    const loop = now => {
      if (!cv.isConnected) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 90) return; last = now;
      const fn = SCENES[cur]; if (!fn) return;
      ctx.clearRect(0, 0, W, H);
      fn(c, (now - start) / 1000, Object.assign({ age: (now - born) / 1000 }, opts || {}));
    };
    raf = requestAnimationFrame(loop);
    return {
      show(i) {
        const n = names[Math.min(i, names.length - 1)];
        if (n === cur) return;
        cur = n; born = performance.now(); last = 0;
        cv.classList.remove('in'); void cv.offsetWidth; cv.classList.add('in');
      },
    };
  }

  window.STORY = { attach, SCENES, W, H };
})();
