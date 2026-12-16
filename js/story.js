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
    sealed(c, t, o) {
      const { p, glow, dust, vignette, text } = c;
      p(0, 0, '#0b0908', W, H);
      for (let y = 0; y < 92; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < W; x += 12) { p(x, y, '#120f0d', 11, 5); }
      p(0, 92, '#070606', W, 16);
      // 坏掉的吊灯：大部分时间是暗的，偶尔闪一下
      const fl = Math.sin(t * 17) > 0.6 && Math.sin(t * 2.3) > -0.2;
      if (fl) glow(96, 10, 60, 'rgba(255,200,140,A)', 0.14);
      p(95, 0, '#222', 1, 6); p(91, 6, '#1a1a1a', 10, 3); p(93, 9, fl ? '#d8c088' : '#2a241c', 6, 2);
      // 门（更暗、更旧）
      p(66, 22, '#050403', 60, 70); p(69, 25, '#22180f', 54, 67);
      for (let x = 72; x < 122; x += 9) p(x, 25, '#170f09', 1, 67);
      p(72, 34, '#3a3326', 22, 14); p(73, 35, '#6a6252', 20, 12); [37, 40, 43].forEach(y => p(75, y, '#3a3428', 16, 1));
      // 门上的抓痕
      [[100, 30], [104, 32], [108, 30], [112, 33]].forEach(([x, y]) => { for (let i = 0; i < 22; i++) p(x + i * 0.15, y + i, '#0c0806', 1, 1); });
      // 血手印（从里面往外推的）
      const hand = (x, y, s) => { p(x, y + 3 * s, '#5a0808', 5 * s, 5 * s); for (let f = 0; f < 4; f++) p(x + f * 1.3 * s, y, '#5a0808', s, 3 * s + (f === 1 || f === 2 ? s : 0)); p(x - s, y + 4 * s, '#5a0808', s, 2 * s); for (let d = 0; d < 6; d++) p(x + 1 + d % 3 * 1.5, y + 8 * s + d, '#4a0606', 1, 1); };
      hand(78, 52, 1); hand(106, 46, 1); hand(88, 66, 1);
      // 门缝下面渗出来的血
      const pool = Math.min(1, (o.age || 0) / 3) * 26;
      p(96 - pool, 91, '#3a0505', pool * 2, 2); p(96 - pool * 0.6, 93, '#300404', pool * 1.2, 1);
      // 锁链 + 生锈的挂锁
      for (let i = 0; i < 64; i += 4) { const a2 = 66 + i * 0.94, b2 = 28 + i, d = 126 - i * 0.94; p(a2, b2, i % 8 ? '#3a3a3e' : '#56565a', 3, 2); p(d - 3, b2, i % 8 ? '#56565a' : '#3a3a3e', 3, 2); }
      p(90, 54, '#050403', 12, 12); p(91, 55, '#5a4418', 10, 10); p(92, 56, '#4a2a10', 3, 3); p(93, 50, '#050403', 6, 6); p(94, 51, '#4a4a4a', 4, 4); p(95, 52, '#0b0908', 2, 3); p(95, 58, '#1a1008', 2, 3);
      // 脏旧的封条
      for (let i = -10; i < W + 10; i++) { const y = 70 - i * 0.28; const st = Math.floor(i / 6) % 2 ? '#6a5410' : '#0c0a08'; p(i, y, st, 1, 6); }
      for (let i = -10; i < W + 10; i++) { const y = 18 + i * 0.22; const st = Math.floor(i / 6) % 2 ? '#0c0a08' : '#6a5410'; p(i, y, st, 1, 5); }
      // 墙上潦草的红字
      text('DO NOT', 30, 40, '#4a0a08', 8, 'center'); text('OPEN', 30, 50, '#4a0a08', 8, 'center'); p(18, 60, '#3a0606', 1, 6); p(36, 59, '#3a0606', 1, 9);
      // 门缝里偶尔有一双眼睛在看
      const peek = Math.sin(t * 0.8) > 0.75;
      p(95, 25, '#000', 2, 67);
      if (peek) { p(94, 46, '#ff2020', 1, 1); p(97, 46, '#ff2020', 1, 1); glow(96, 46, 6, 'rgba(255,0,0,A)', 0.4); }
      dust(t, 18, 3, 'rgba(160,140,120,0.25)');
      vignette(0.9);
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
      p(0, 0, '#060505', W, H);
      for (let y = 0; y < 86; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < W; x += 12) p(x, y, '#0c0a0a', 11, 5);
      p(0, 86, '#040303', W, 22);
      const k = Math.min(1, (o.age || 0) / 3), gw = 2 + k * 18;
      const fl = Math.sin(t * 11) > -0.5 || Math.sin(t * 3) > 0.5;   // 门后的光在闪
      const g = c.ctx;
      if (fl) { g.fillStyle = 'rgba(140,30,20,0.16)'; g.beginPath(); g.moveTo(96 - gw / 2, 86); g.lineTo(96 + gw / 2, 86); g.lineTo(96 + gw * 2.2, H); g.lineTo(96 - gw * 2.2, H); g.fill(); glow(96, 60, 30 + k * 20, 'rgba(180,40,30,A)', 0.2); }
      p(70, 24, '#020101', 52, 62);
      p(96 - gw / 2, 26, fl ? '#5a1410' : '#1a0605', gw, 60);   // 门后只有暗红的光
      // 门缝里站着一个人影（门开得越大越清楚）
      if (k > 0.4) { const a = Math.min(1, (k - 0.4) * 2.5); g.globalAlpha = a; p(94, 46, '#000', 4, 4); p(93, 50, '#000', 6, 14); p(93, 64, '#000', 2, 10); p(97, 64, '#000', 2, 10); if (Math.sin(t * 1.7) > 0.5) { p(94, 47, '#ff3030'); p(97, 47, '#ff3030'); } g.globalAlpha = 1; }
      p(72, 26, '#16141a', 24 - gw / 2, 60); p(96 + gw / 2, 26, '#16141a', 24 - gw / 2, 60);
      p(74 + (24 - gw / 2) - 6, 56, '#4a4a50', 3, 3);
      // 坏掉的出口灯：一闪一闪，偶尔变红
      const ex = Math.sin(t * 7) > 0.3; const red = Math.sin(t * 0.9) > 0.6;
      p(84, 14, '#0a140a', 24, 8); p(86, 16, ex ? (red ? '#c02020' : '#2a8a3a') : '#0e200e', 20, 4); if (ex) glow(96, 18, 18, red ? 'rgba(200,30,30,A)' : 'rgba(40,160,60,A)', 0.2);
      // 一道血迹拖进门里
      for (let i = 0; i < 40; i++) { const y = H - i * 0.55, x = 96 + Math.sin(i * 0.25) * 6 - i * 0.05; p(x - 2, y, i % 3 ? '#3a0606' : '#2a0404', 4 - (i > 30 ? 2 : 0), 1); }
      // 墙上的抓痕和手印
      for (let j = 0; j < 4; j++) for (let i = 0; i < 18; i++) p(40 + j * 3 + i * 0.3, 40 + i, '#140c0c', 1, 1);
      p(140, 52, '#3a0606', 5, 5); for (let f = 0; f < 4; f++) p(140 + f * 1.3, 49, '#3a0606', 1, 3);
      dust(t, 16, 11, 'rgba(140,120,110,0.25)');
      vignette(0.92);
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
  // ---------- 关卡转场的小插图（卡片形式，不铺满）----------
  const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  function wrap(c, lines, x, y, lh, col, size, jitter, t) {
    lines.forEach((ln, i) => { const j = jitter ? Math.sin(t * 20 + i * 3) * jitter : 0; c.text(ln, x + j, y + i * lh, col, size, 'center'); });
  }
  function desk(c) { const { p } = c; p(0, 0, '#2a1c12', W, H); for (let y = 0; y < H; y += 7) p(0, y, '#24180f', W, 1); for (let x = 13; x < W; x += 47) p(x, 0, '#1e140c', 1, H); }
  function bricks(c, a, b) { const { p } = c; p(0, 0, a, W, H); for (let y = 0; y < H; y += 6) for (let x = (y / 6) % 2 ? -8 : 0; x < W; x += 16) p(x, y, b, 15, 5); }
  function paper(c, x, y, w, h, col) { const { p } = c; p(x + 2, y + 2, 'rgba(0,0,0,0.45)', w, h); p(x, y, col || '#d8ccaa', w, h); p(x, y, '#e8dec0', w, 1); for (let yy = y + 8; yy < y + h - 4; yy += 5) p(x + 5, yy, '#8a8068', w - 10 - ((yy * 7) % 13), 1); }
  function monitor(c, scr) { const { p } = c; p(0, 0, '#08090a', W, H); p(30, 6, '#0a0a0a', 132, 92); p(32, 8, '#2c2a26', 128, 88); p(32, 8, '#3a3832', 128, 2); p(40, 14, scr || '#041409', 112, 72); for (let y = 14; y < 86; y += 2) p(40, y, 'rgba(0,0,0,0.25)', 112, 1); }
  function lamp(c, on, t) { const { p, glow } = c; p(95, 0, '#333', 2, 10); p(86, 10, '#1a1a1e', 20, 6); p(90, 16, on ? '#fff0b8' : '#2a2620', 12, 2); if (on) { const g = c.ctx; g.fillStyle = 'rgba(255,230,160,0.14)'; g.beginPath(); g.moveTo(88, 18); g.lineTo(104, 18); g.lineTo(150, 100); g.lineTo(42, 100); g.fill(); glow(96, 18, 30, 'rgba(255,230,160,A)', 0.4); } }
  function table(c) { const { p } = c; p(20, 70, '#3a2a1c', 152, 6); p(20, 76, '#24180f', 152, 4); p(28, 80, '#1a120b', 6, 28); p(158, 80, '#1a120b', 6, 28); }
  const ARGS = n => n.split('|').slice(1);
  const CARDS = {
    // 第一关
    stamp(c, t, o) {
      const { p } = c; desk(c); paper(c, 60, 8, 72, 94); c.text('TRANSLATION', 96, 12, '#5a5040', 6, 'center');
      const k = ease(o.age / 0.25), sc = 2.2 - 1.2 * k, g = c.ctx;
      g.save(); g.translate(98, 56); g.rotate(-0.22); g.scale(sc, sc); g.globalAlpha = Math.min(1, o.age * 5);
      g.strokeStyle = '#c01818'; g.lineWidth = 2; g.strokeRect(-30, -9, 60, 18); c.text('ERROR', 0, -6, '#c01818', 12, 'center'); g.restore();
      [[70, 30], [118, 84], [80, 90]].forEach(([x, y], i) => { if (o.age > 0.3 + i * 0.15) { p(x, y, '#c01818', 8, 3); p(x + 1, y - 1, '#c01818', 5, 1); } });
    },
    wall(c, t, o) {
      const { p, dust } = c; bricks(c, '#1a1512', '#211a16');
      const ln = ARGS(o.name), k = Math.min(1, o.age / 1.2);
      c.ctx.save(); c.ctx.beginPath(); c.ctx.rect(0, 0, 10 + k * 180, H); c.ctx.clip();
      wrap(c, ln, 96, 54 - ln.length * 7, 14, '#d8d0b8', 10, 0.3, t); c.ctx.restore();
      dust(t, 14, 5);
    },
    blood(c, t, o) {
      const { p } = c; bricks(c, '#140d0c', '#1c1210');
      const ln = ARGS(o.name), k = Math.min(1, o.age / 1.5);
      c.ctx.save(); c.ctx.beginPath(); c.ctx.rect(0, 0, 10 + k * 180, H); c.ctx.clip();
      wrap(c, ln, 96, 50 - ln.length * 7, 14, '#a01010', 10, 0.5, t);
      for (let i = 0; i < 9; i++) { const x = 30 + i * 16, h = 4 + ((i * 13) % 11) + Math.min(10, o.age * 4); p(x, 54 - ln.length * 7 + ln.length * 14 - 4, '#7a0a0a', 1, h); }
      c.ctx.restore();
    },
    cabinet(c, t, o) { CARDS.cabinetOpen(c, t, Object.assign({}, o, { closed: true })); },
    cabinetOpen(c, t, o) {
      const { p, glow } = c; bricks(c, '#16130f', '#1c1814'); p(0, 96, '#0c0a08', W, 12);
      p(64, 8, '#0a0a0a', 64, 90); p(66, 10, '#4a4e50', 60, 86);
      const out = o.closed ? 0 : ease(o.age / 0.5) * 14;
      [[14, 1], [40, 0], [66, 0]].forEach(([y, top]) => { const dx = top ? out : 0; if (top && dx) { p(70 - dx * 0.2, 10 + y - 2 + 22, '#2a2e30', 52 + dx * 0.4, 4); } p(70 - dx * 0.2, 10 + y - (top ? dx * 0.3 : 0), '#5a5e60', 52 + dx * 0.4, 22); p(70 - dx * 0.2, 10 + y - (top ? dx * 0.3 : 0), '#6a6e70', 52 + dx * 0.4, 1); p(88, 18 + y - (top ? dx * 0.3 : 0), '#2a2a2a', 16, 3); p(94, 24 + y - (top ? dx * 0.3 : 0), o.closed && top ? '#b09040' : '#3a3a3a', 4, 4); });
      if (!o.closed && o.age > 0.4) { glow(96, 18, 30, 'rgba(255,230,160,A)', 0.35); p(84, 2, '#e8dcb8', 22, 14); p(84, 2, '#f4ecd0', 22, 1); for (let x = 84; x < 106; x += 3) p(x, 15, '#16130f', 2, 1); [6, 9, 12].forEach(y => p(87, y, '#8a8068', 15, 1)); }
    },
    // 第二关
    photos(c, t) {
      const { p, glow } = c; bricks(c, '#1c1612', '#221b16'); glow(96, 40, 90, 'rgba(255,200,120,A)', 0.1);
      const ph = [[12, 10, -0.1, '#6a5a48'], [44, 6, 0.08, '#4a5a5a'], [150, 12, 0.12, '#5a4a3a'], [20, 58, 0.05, '#5a4a50'], [150, 60, -0.08, '#4a4a3a'], [124, 34, 0.15, '#3a4a4a']];
      const g = c.ctx;
      ph.forEach(([x, y, r, col]) => { g.save(); g.translate(x + 13, y + 15); g.rotate(r + Math.sin(t + x) * 0.01); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-12, -13, 28, 32); g.fillStyle = '#e0d8c4'; g.fillRect(-14, -15, 28, 32); g.fillStyle = col; g.fillRect(-11, -12, 22, 20); g.fillStyle = '#1a1410'; g.fillRect(-4, -6, 8, 6); g.fillRect(-6, 0, 12, 8); g.restore(); });
      p(74, 18, '#cdb880', 44, 64); p(74, 18, '#dcc890', 44, 2); c.text('MENU', 96, 22, '#6a3a1a', 8, 'center'); for (let y = 34; y < 78; y += 6) { p(78, y, '#7a6a48', 22, 1); p(108, y, '#7a6a48', 6, 1); }
      p(100, 60, 'rgba(120,80,30,.35)', 12, 10);   // 污渍
      [[60, 84], [118, 86], [134, 94], [40, 40]].forEach(([x, y], i) => { const g2 = c.ctx; g2.strokeStyle = '#8a1a14'; g2.lineWidth = 1; g2.beginPath(); if (i % 2) { g2.arc(x, y, 5, 0, 6.3); g2.moveTo(x - 6, y); g2.lineTo(x + 6, y); } else { g2.moveTo(x, y - 6); g2.lineTo(x + 6, y + 4); g2.lineTo(x - 6, y + 4); g2.closePath(); g2.moveTo(x, y - 2); g2.lineTo(x, y + 2); } g2.stroke(); });
    },
    photoBack(c, t, o) {
      const { p, glow } = c; desk(c);
      const k = ease(o.age / 0.6), w = Math.abs(Math.cos(k * Math.PI)) * 56, back = k > 0.5;
      p(96 - w / 2 + 2, 22, 'rgba(0,0,0,.5)', w, 68); p(96 - w / 2, 20, back ? '#d8d0bc' : '#e0d8c4', w, 68);
      if (!back) { p(96 - w / 2 + 4, 24, '#5a4a3a', Math.max(0, w - 8), 48); }
      else if (w > 30) { glow(96, 54, 40, 'rgba(255,230,160,A)', 0.3 * k); p(80, 40, '#f0e6c8', 32, 26); p(80, 38, 'rgba(220,220,200,.6)', 10, 4); p(102, 38, 'rgba(220,220,200,.6)', 10, 4); [46, 50, 54, 58].forEach(y => p(84, y, '#8a8068', 24 - (y % 7), 1)); c.text('1987', 96 - w / 2 + 8, 76, '#8a8068', 6); }
    },
    // 第三关
    notice(c, t, o) {
      const { p } = c; desk(c); paper(c, 40, 6, 70, 96, '#e0dccc'); c.text('NOTICE', 75, 10, '#2a2a3a', 7, 'center');
      for (let y = 22; y < 96; y += 3) p(45, y, '#6a6a78', 60, 1);
      p(116, 40, '#cdbf9c', 58, 38); p(116, 40, '#bfb08a', 58, 1); for (let i = 0; i < 29; i++) { p(116 + i, 40 + i * 0.6, '#a89870', 1, 1); p(173 - i, 40 + i * 0.6, '#a89870', 1, 1); }
      c.text('TO: ???', 145, 60, '#3a3020', 7, 'center');
      if (o.age > 0.3) { const g = c.ctx; g.strokeStyle = '#c01818'; g.lineWidth = 2; g.beginPath(); g.moveTo(124, 70); g.lineTo(168, 56); g.stroke(); g.beginPath(); g.arc(145, 63, 14, 0, 6.3); g.stroke(); }
    },
    note(c, t, o) {
      const { p } = c; p(0, 0, '#0a0a0c', W, H); lamp(c, true, t); table(c);
      p(58, 46, 'rgba(0,0,0,.5)', 76, 26); p(56, 44, '#e8e0c8', 76, 26); p(56, 44, '#f4ecd8', 76, 1);
      p(56, 42, 'rgba(0,0,0,0)', 1, 1); wrap(c, ARGS(o.name), 95, 49, 9, '#2a2018', 6);
      p(140, 60, '#1a1a1a', 14, 10); p(141, 61, '#8a2a20', 12, 3);   // 烟灰缸
    },
    idcard(c, t, o) {
      const { p, glow } = c; p(0, 0, '#0c0b0e', W, H); glow(96, 54, 80, 'rgba(255,240,200,A)', 0.12);
      const k = ease(o.age / 0.5), y = 120 - k * 104;
      p(44, y + 2, 'rgba(0,0,0,.5)', 106, 72); p(42, y, '#d0d4d8', 106, 72); p(42, y, '#6a2a2a', 106, 12); c.text('IDENTITY CARD', 95, y + 3, '#f0e0d0', 7, 'center');
      p(50, y + 18, '#3a3a40', 30, 38); p(59, y + 24, '#0c0c0e', 12, 12); p(55, y + 36, '#0c0c0e', 20, 20); c.text('?', 65, y + 25, '#e0e0e0', 9, 'center');
      c.text('失踪的翻译官', 114, y + 24, '#1a1a22', 9, 'center'); p(86, y + 38, '#7a7a88', 52, 1); p(86, y + 44, '#7a7a88', 40, 1); p(86, y + 50, '#7a7a88', 46, 1);
      p(120, y + 52, '#a02020', 22, 12); c.text('LOST', 131, y + 54, '#f0d0d0', 7, 'center');
    },
    lampOff(c, t, o) {
      const { p, glow } = c; p(0, 0, '#08080a', W, H);
      const on = o.age < 0.5 ? Math.sin(o.age * 60) > 0 : false;
      lamp(c, on, t); table(c);
      p(82, 58, on ? '#e8e0c8' : '#3a362c', 28, 12); if (!on) glow(96, 64, 22, 'rgba(255,240,200,A)', 0.12 + 0.05 * Math.sin(t * 3));
    },
    // 第四关
    countdown(c, t, o) {
      const { p, glow } = c; monitor(c, '#140404'); glow(96, 50, 70, 'rgba(255,40,40,A)', 0.15);
      const s = Math.max(0, 600 - Math.floor(o.age * 7)), txt = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
      c.text(txt, 96, 32, Math.floor(t * 2) % 2 ? '#ff4040' : '#c02020', 22, 'center'); c.text('TIME LEFT', 96, 64, '#a03030', 7, 'center');
    },
    screen(c, t, o) {
      const { glow } = c; monitor(c); glow(96, 50, 70, 'rgba(60,255,140,A)', 0.12);
      const ln = ARGS(o.name), n = Math.floor(o.age * 30); let left = n;
      ln.forEach((l, i) => { const show = l.slice(0, Math.max(0, left)); left -= l.length; c.text(show, 96, 36 + i * 12, '#50f090', 8, 'center'); });
    },
    lock(c, t) {
      const { p, glow } = c; monitor(c, '#180404'); const on = Math.floor(t * 3) % 2; glow(96, 50, 70, 'rgba(255,30,30,A)', on ? 0.25 : 0.08);
      p(84, 26, '#0a0202', 24, 18); p(87, 29, on ? '#ff3030' : '#801010', 18, 15); p(89, 31, '#180404', 14, 13);
      p(80, 42, '#0a0202', 32, 26); p(82, 44, on ? '#ff3030' : '#801010', 28, 22); p(94, 50, '#180404', 4, 8);
      c.text('SYSTEM LOCKED', 96, 72, on ? '#ff5050' : '#a02020', 7, 'center');
    },
    printer(c, t, o) {
      const { p } = c; desk(c); p(0, 0, '#0c0a09', W, 40);
      p(52, 44, '#0a0a0a', 88, 44); p(54, 46, '#c8c8c0', 84, 40); p(54, 46, '#e0e0d8', 84, 2); p(60, 56, '#1a1a1a', 72, 4); p(120, 70, '#202020', 12, 7); c.text('00:01', 126, 70, '#ff3030', 6, 'center');
      const k = Math.min(1, o.age / 1.4), h = 6 + k * 40;
      p(66, 56 - h, '#f0ece0', 60, h); p(66, 56 - h, '#ffffff', 60, 1); for (let y = 56 - h + 6; y < 54; y += 5) p(70, y, '#8a8678', 40 + (y % 9), 1);
    },
    // 第五关
    report(c, t) {
      const { p } = c; desk(c);
      p(46, 10, 'rgba(0,0,0,.5)', 104, 90); p(44, 8, '#8a6a3a', 104, 90); p(44, 8, '#a07a44', 104, 2); p(48, 14, '#e8dec4', 96, 80);
      c.text('FINAL AUDIT REPORT', 96, 20, '#2a2018', 7, 'center'); for (let y = 34; y < 80; y += 5) p(56, y, '#8a8068', 70 - (y % 11), 1);
      p(110, 70, '#a01818', 30, 12); c.text('机密', 125, 72, '#a01818', 8, 'center');
      const g = c.ctx; g.strokeStyle = 'rgba(110,70,30,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 82, 8, 0, 6.3); g.stroke();
    },
    three(c, t) {
      const { p, glow } = c; desk(c);
      ['A', 'B', 'C'].forEach((l, i) => { const x = 18 + i * 56, bad = Math.floor(t * 1.5) % 3 === i; if (bad) glow(x + 24, 52, 30, 'rgba(255,40,40,A)', 0.25); paper(c, x, 14, 48, 80); c.text(l, x + 24, 18, bad ? '#c01818' : '#2a2018', 10, 'center'); });
    },
    lastPage(c, t, o) {
      const { p, glow } = c; desk(c); paper(c, 50, 6, 92, 96); c.text('— END OF REPORT —', 96, 84, '#5a5040', 6, 'center');
      glow(110, 30, 34, 'rgba(255,230,160,A)', 0.3); p(96, 18, '#f4ecd0', 34, 26); [24, 28, 32, 36].forEach(y => p(100, y, '#8a8068', 22 - (y % 5), 1));
      p(104, 12, '#9a9aa0', 3, 12); p(108, 12, '#9a9aa0', 3, 10); p(104, 12, '#9a9aa0', 7, 2);   // 回形针
    },
    // 最终任务
    master(c, t) {
      const { p, glow } = c; monitor(c, '#0a0a12'); glow(96, 50, 60, 'rgba(160,160,255,A)', 0.15);
      p(84, 24, '#c8c8d8', 24, 28); p(82, 30, '#c8c8d8', 28, 14); p(88, 34, '#0a0a12', 5, 4); p(99, 34, '#0a0a12', 5, 4); p(90, 44, '#0a0a12', 12, 2);   // 面具
      if (Math.sin(t * 2) > 0.6) { p(89, 35, '#ff3030', 3, 2); p(100, 35, '#ff3030', 3, 2); }
      c.text('CHIEF GAME MASTER', 96, 64, '#a0a0d0', 7, 'center');
    },
    lockedDoc(c, t, o) {
      const { p } = c; desk(c); paper(c, 58, 8, 76, 94); c.text('FINAL DOCUMENT', 96, 13, '#2a2018', 6, 'center');
      for (let i = 0; i < 76; i += 4) { p(58 + i, 14 + i * 1.1, i % 8 ? '#6a6a70' : '#9a9aa0', 3, 2); p(130 - i, 14 + i * 1.1, i % 8 ? '#9a9aa0' : '#6a6a70', 3, 2); }
      p(88, 50, '#0a0806', 16, 16); p(89, 51, '#a88a30', 14, 14); p(91, 45, '#0a0806', 10, 7); p(92, 46, '#888', 8, 5); p(93, 47, '#2a1c12', 6, 4); p(95, 56, '#2a2010', 2, 5);
    },
  };
  const CARD_SFX = { stamp: 'stamp', wall: 'scrawl', blood: 'sting', cabinet: 'click', cabinetOpen: 'drawer', photos: 'creak', photoBack: 'page', notice: 'stamp', note: 'page', idcard: 'unlock', lampOff: 'lampoff', countdown: 'beep', screen: 'type', lock: 'alarm', printer: 'print', report: 'page', three: 'page', lastPage: 'page', master: 'glitch', lockedDoc: 'door' };
  Object.keys(CARDS).forEach(k => { SCENES[k] = CARDS[k]; });

  const ctx2 = c => c.ctx;

  // 在一个对话画面里挂上背景：names[i] 对应第 i 句对话
  function attach(el, names, opts) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'story-bg' + (opts && opts.card ? ' card' : '');
    el.insertBefore(cv, el.firstChild);
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const c = Object.assign(make(ctx), { ctx });
    let cur = null, start = performance.now(), born = 0, raf = 0, last = 0;
    const loop = now => {
      if (!cv.isConnected) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 90) return; last = now;
      if (!cur) return;
      const fn = SCENES[cur.split('|')[0]]; if (!fn) return;
      ctx.clearRect(0, 0, W, H);
      fn(c, (now - start) / 1000, Object.assign({ age: (now - born) / 1000, name: cur }, opts || {}));
      if (opts && opts.card) c.vignette(0.55);
    };
    raf = requestAnimationFrame(loop);
    return {
      show(i) {
        const n = names[Math.min(i, names.length - 1)];
        if (!n || n === cur) return;
        cur = n; born = performance.now(); last = 0;
        const fx = CARD_SFX[n.split('|')[0]]; if (fx && window.SFX) setTimeout(() => SFX.play(fx), 120);
        cv.classList.remove('in'); void cv.offsetWidth; cv.classList.add('in');
      },
    };
  }

  window.STORY = { attach, SCENES, W, H };
})();
