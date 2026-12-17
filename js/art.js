/* 程序生成的像素美术（16x16 像素画，放大 2 倍 = 32px）。
 * 以后如果要换成真正的素材图，只需要用同样的 key 加载图片即可。 */
(function () {
  const S = 2; // 每个像素画成 2x2

  const THEMES = {
    library:  { floor: ['#2a1d14', '#2f2117', '#25190f'], floorLine: '#1c130d', wallTop: '#140e0b', wallFace: '#3a2a20', detail: ['#5b2e2a', '#2e4a3a', '#4a3e22', '#2c3552', '#5a4a3a'], fog: 0x1a0f08 },
    hospital: { floor: ['#2a3032', '#262c2e', '#2d3436'], floorLine: '#1d2224', wallTop: '#121617', wallFace: '#4a5254', detail: ['#5a2222', '#3d4547', '#606a6c'], fog: 0x0c1414 },
    school:   { floor: ['#2c2a26', '#24221f', '#302d29'], floorLine: '#1a1917', wallTop: '#111214', wallFace: '#363c4a', detail: ['#4f5b48', '#2a3a2a', '#5a5f70'], fog: 0x0e0e14 },
    forest:   { floor: ['#17220f', '#1a2611', '#141d0d'], floorLine: '#0f170a', wallTop: '#08100a', wallFace: '#1d2a17', detail: ['#2e3d20', '#3a2a1a', '#263820'], fog: 0x081008 },
    culture:  { floor: ['#2a1414', '#241010', '#301818'], floorLine: '#180a0a', wallTop: '#120808', wallFace: '#4a1e1a', detail: ['#8a7a5a', '#6a5a4a', '#a08a60'], fog: 0x140606 },
    lab:      { floor: ['#1c2228', '#182026', '#20262e'], floorLine: '#10161a', wallTop: '#0a0e12', wallFace: '#2a3440', detail: ['#2a8a6a', '#3a6aa0', '#a03a3a'], fog: 0x061014 },
    void:     { floor: ['#1a1020', '#160d1c', '#1e1326'], floorLine: '#110a16', wallTop: '#0b060e', wallFace: '#2a1834', detail: ['#6a2a6a', '#3a2a6a', '#8a3a4a'], fog: 0x10061a },
  };

  // 简单可复现随机数
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function P(ctx, ox, oy, x, y, c, w = 1, h = 1) { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, (oy + y) * S, w * S, h * S); }

  function canvasTex(scene, key, w, h) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, w, h);
    return t;
  }

  // ---------- 地图图块：0,1,2 地板；3 墙顶；4 墙面（下面是地板） ----------
  function makeTileset(scene, themeKey) {
    const th = THEMES[themeKey] || THEMES.library;
    const key = 'tiles_' + themeKey;
    if (scene.textures.exists(key)) return key;
    const tex = canvasTex(scene, key, 16 * S * 17, 16 * S);
    const ctx = tex.context;
    const r = mulberry(themeKey.length * 977);
    for (let v = 0; v < 3; v++) {
      const ox = v * 16;
      P(ctx, ox, 0, 0, 0, th.floor[v], 16, 16);
      for (let i = 0; i < 26; i++) P(ctx, ox, 0, (r() * 16) | 0, (r() * 16) | 0, r() < 0.5 ? th.floorLine : th.floor[(v + 1) % 3]);
      if (themeKey === 'library') { for (let y = 3; y < 16; y += 4) P(ctx, ox, 0, 0, y, th.floorLine, 16, 1); P(ctx, ox, 0, (5 + v * 4) % 16, 0, th.floorLine, 1, 3); P(ctx, ox, 0, (11 + v * 3) % 16, 4, th.floorLine, 1, 3); }
      if (themeKey === 'hospital') { P(ctx, ox, 0, 0, 0, th.floorLine, 16, 1); P(ctx, ox, 0, 0, 8, th.floorLine, 16, 1); P(ctx, ox, 0, 0, 0, th.floorLine, 1, 16); P(ctx, ox, 0, 8, 0, th.floorLine, 1, 16); if (v === 2) { P(ctx, ox, 0, 3, 10, '#3a1616', 3, 2); P(ctx, ox, 0, 5, 11, '#3a1616', 2, 2); } }
      if (themeKey === 'school') { const c2 = '#1f1d1a'; for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) if (((x + y) / 8) % 2 === 0) P(ctx, ox, 0, x, y, c2, 8, 8); }
      if (themeKey === 'forest') { for (let i = 0; i < 6; i++) { const x = (r() * 15) | 0, y = (r() * 14) | 0; P(ctx, ox, 0, x, y, '#24361a'); P(ctx, ox, 0, x + 1, y + 1, '#24361a'); } if (v === 1) { P(ctx, ox, 0, 6, 6, '#2a2018', 3, 2); } }
      if (themeKey === 'culture') { if (v === 0) { P(ctx, ox, 0, 4, 4, '#3a2a1a', 4, 3); P(ctx, ox, 0, 5, 5, '#5a4a3a', 2, 1); } }
      if (themeKey === 'lab') { P(ctx, ox, 0, 0, 0, th.floorLine, 16, 1); P(ctx, ox, 0, 0, 0, th.floorLine, 1, 16); if (v === 2) P(ctx, ox, 0, 2, 9, '#0e3a30', 9, 1); }
      if (themeKey === 'void') { if (v === 1) { P(ctx, ox, 0, 6, 5, '#3a1a4a', 4, 1); P(ctx, ox, 0, 7, 5, '#3a1a4a', 1, 5); P(ctx, ox, 0, 5, 9, '#3a1a4a', 5, 1); } }
    }
    // 墙顶
    P(ctx, 48, 0, 0, 0, th.wallTop, 16, 16);
    for (let i = 0; i < 14; i++) P(ctx, 48, 0, (r() * 16) | 0, (r() * 16) | 0, '#000000');
    if (themeKey === 'forest') for (let i = 0; i < 10; i++) P(ctx, 48, 0, (r() * 14) | 0, (r() * 14) | 0, '#0f1c0d', 2, 2);
    // 墙面
    P(ctx, 64, 0, 0, 0, th.wallTop, 16, 5);
    P(ctx, 64, 0, 0, 5, th.wallFace, 16, 11);
    P(ctx, 64, 0, 0, 5, '#000000', 16, 1);
    if (themeKey === 'library') {
      for (let shelf = 0; shelf < 2; shelf++) {
        const y0 = 6 + shelf * 5; let x = 1;
        while (x < 15) { const w = 1 + ((r() * 2) | 0); const h = 3 + ((r() * 2) | 0); P(ctx, 64, 0, x, y0 + (4 - h), th.detail[(r() * th.detail.length) | 0], w, h); x += w; if (r() < 0.2) x++; }
        P(ctx, 64, 0, 0, y0 + 4, '#1e140e', 16, 1);
      }
    } else if (themeKey === 'hospital') {
      for (let y = 7; y < 15; y += 4) P(ctx, 64, 0, 0, y, '#3d4547', 16, 1);
      P(ctx, 64, 0, 4, 6, '#5a2222', 2, 5); P(ctx, 64, 0, 3, 9, '#5a2222', 1, 3); P(ctx, 64, 0, 11, 8, '#606a6c', 3, 3);
    } else if (themeKey === 'school') {
      for (let x = 0; x < 16; x += 4) { P(ctx, 64, 0, x, 6, '#2a2f3a', 1, 9); P(ctx, 64, 0, x + 2, 9, '#7a7f8a'); }
    } else if (themeKey === 'forest') {
      P(ctx, 64, 0, 0, 0, '#0c160a', 16, 9); for (let i = 0; i < 12; i++) P(ctx, 64, 0, (r() * 15) | 0, (r() * 8) | 0, '#1a2a14', 2, 2);
      P(ctx, 64, 0, 3, 9, '#2a1d12', 3, 7); P(ctx, 64, 0, 10, 9, '#2a1d12', 2, 7);
    } else if (themeKey === 'culture') {
      P(ctx, 64, 0, 2, 7, '#2a1a10', 5, 5); P(ctx, 64, 0, 3, 8, th.detail[0], 3, 3); P(ctx, 64, 0, 4, 9, '#3a2a1a', 1, 1);
      P(ctx, 64, 0, 9, 8, '#2a1a10', 5, 4); P(ctx, 64, 0, 10, 9, th.detail[2], 3, 2);
      P(ctx, 64, 0, 0, 13, '#2a0e0c', 16, 1);
    } else if (themeKey === 'lab') {
      P(ctx, 64, 0, 2, 7, '#0a0e12', 6, 5); P(ctx, 64, 0, 3, 8, '#1a5a4a', 4, 3); P(ctx, 64, 0, 3, 8, '#2a8a6a', 3, 1); P(ctx, 64, 0, 3, 10, '#2a8a6a', 2, 1);
      P(ctx, 64, 0, 10, 7, '#0a0e12', 4, 7); P(ctx, 64, 0, 11, 8, '#a03a3a', 1, 1); P(ctx, 64, 0, 11, 10, '#3a6aa0', 2, 1); P(ctx, 64, 0, 11, 12, '#3a6aa0', 2, 1);
    } else if (themeKey === 'void') {
      for (let i = 0; i < 4; i++) { const x = 2 + i * 3; P(ctx, 64, 0, x, 8, th.detail[i % 3], 1, 3); P(ctx, 64, 0, x - 1, 9, th.detail[i % 3], 3, 1); }
    }
    P(ctx, 64, 0, 0, 15, '#000000', 16, 1);
    // 墙面变体 5,6,7：在普通墙面上叠装饰
    for (let k = 5; k <= 7; k++) ctx.drawImage(tex.canvas, 64 * S, 0, 16 * S, 16 * S, k * 16 * S, 0, 16 * S, 16 * S);
    const forest = themeKey === 'forest';
    // 5：画框 / 树上的抓痕
    if (forest) { P(ctx, 80, 0, 4, 10, '#0a0604', 1, 4); P(ctx, 80, 0, 6, 9, '#0a0604', 1, 5); P(ctx, 80, 0, 8, 10, '#0a0604', 1, 4); }
    else { P(ctx, 80, 0, 4, 6, '#1a1008', 8, 7); P(ctx, 80, 0, 5, 7, '#3a3a34', 6, 5); P(ctx, 80, 0, 6, 8, '#d8ccaa', 4, 3); P(ctx, 80, 0, 7, 9, '#000', 1, 1); P(ctx, 80, 0, 9, 9, '#000', 1, 1); P(ctx, 80, 0, 4, 6, '#8a6a30', 8, 1); }
    // 6：血手印 + 裂缝
    P(ctx, 96, 0, 5, 8, '#5a0a0a', 3, 3); P(ctx, 96, 0, 5, 7, '#5a0a0a', 1, 1); P(ctx, 96, 0, 7, 7, '#5a0a0a', 1, 1); P(ctx, 96, 0, 8, 9, '#5a0a0a', 1, 1); P(ctx, 96, 0, 6, 11, '#4a0808', 1, 3);
    P(ctx, 96, 0, 11, 6, '#000', 1, 2); P(ctx, 96, 0, 12, 8, '#000', 1, 2); P(ctx, 96, 0, 11, 10, '#000', 1, 2);
    // 7：告示纸 / 钟
    if (forest) { P(ctx, 112, 0, 5, 7, '#c8c0a8', 5, 6); P(ctx, 112, 0, 6, 9, '#000', 1, 1); P(ctx, 112, 0, 8, 9, '#000', 1, 1); }
    else if (themeKey === 'lab' || themeKey === 'school') { P(ctx, 112, 0, 5, 6, '#0a0a0a', 6, 6); P(ctx, 112, 0, 6, 7, '#d8d4c8', 4, 4); P(ctx, 112, 0, 8, 7, '#000', 1, 2); P(ctx, 112, 0, 8, 9, '#a02020', 1, 1); }
    else { P(ctx, 112, 0, 4, 7, '#d8ccaa', 7, 6); P(ctx, 112, 0, 5, 8, '#a02020', 5, 1); P(ctx, 112, 0, 5, 10, '#6a5a3a', 4, 1); P(ctx, 112, 0, 5, 11, '#6a5a3a', 3, 1); P(ctx, 112, 0, 7, 6, '#8a8a8a', 1, 1); }
    // 8：地板上的空洞（方形、边缘参差不齐的塌陷坑；每块会随机旋转/翻转，看起来不重复）
    P(ctx, 128, 0, 0, 0, '#1a120c', 16, 16);                 // 断口
    const top = [1, 1, 2, 1, 1, 2, 2, 1, 1, 1, 2, 1, 1, 2, 1, 1], bot = [14, 15, 14, 14, 13, 14, 15, 15, 14, 14, 15, 14, 13, 14, 15, 14];
    const lef = [1, 2, 1, 1, 2, 1, 1, 1, 2, 2, 1, 1, 1, 2, 1, 1], rig = [14, 14, 15, 14, 14, 13, 14, 15, 15, 14, 14, 15, 14, 14, 13, 14];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (y >= top[x] && y <= bot[x] && x >= lef[y] && x <= rig[y]) P(ctx, 128, 0, x, y, y <= top[x] + 1 ? '#2a1e14' : y <= top[x] + 3 ? '#0c0806' : '#000000');
    [[0, 0], [15, 0], [0, 15], [15, 15], [7, 0], [0, 9], [15, 5]].forEach(([x, y]) => P(ctx, 128, 0, x, y, th.floor[1]));   // 残留的地板碎块
    P(ctx, 128, 0, 4, 6, '#140e0a', 2, 1); P(ctx, 128, 0, 10, 10, '#0e0a08', 1, 2);
    // 9：碎裂的地板（还能走，但走过一次就会塌）
    ctx.drawImage(tex.canvas, 0, 0, 16 * S, 16 * S, 144 * S, 0, 16 * S, 16 * S);
    const cr = '#050302';
    [[2, 3], [3, 4], [4, 4], [5, 5], [6, 6], [7, 6], [8, 7], [9, 8], [9, 9], [10, 10], [11, 10], [12, 11], [13, 13], [7, 7], [6, 8], [5, 9], [4, 10], [4, 11], [9, 5], [10, 4], [11, 3], [12, 3], [8, 10], [7, 11], [7, 12]].forEach(([x, y]) => P(ctx, 144, 0, x, y, cr));
    [[3, 3], [6, 5], [10, 9], [11, 4], [5, 10]].forEach(([x, y]) => P(ctx, 144, 0, x, y, '#6a5a48'));
    P(ctx, 144, 0, 0, 0, '#3a2a1c', 16, 1); P(ctx, 144, 0, 0, 15, '#3a2a1c', 16, 1); P(ctx, 144, 0, 0, 0, '#3a2a1c', 1, 16); P(ctx, 144, 0, 15, 0, '#3a2a1c', 1, 16);
    // 10：一格蜘蛛网墙  11、12：横跨两格的悬链线蜘蛛网（左、右）  13：破洞墙  14：破洞下面的碎石地板（能走）
    for (let k = 10; k <= 13; k++) ctx.drawImage(tex.canvas, 64 * S, 0, 16 * S, 16 * S, k * 16 * S, 0, 16 * S, 16 * S);
    ctx.drawImage(tex.canvas, 0, 0, 16 * S, 16 * S, 14 * 16 * S, 0, 16 * S, 16 * S);
    const at = (k, fn) => { ctx.save(); ctx.translate(k * 16 * S, 0); ctx.beginPath(); ctx.rect(0, 0, 16 * S, 16 * S); ctx.clip(); fn((x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x * S, y * S, w * S, h * S); }); ctx.restore(); };
    at(10, Pk => NW.cobweb(Pk, th, ctx));
    ctx.save(); ctx.translate(11 * 16 * S, 0); NW.cobweb2(ctx); ctx.restore();
    at(13, Pk => NW.hole(Pk, th));
    at(14, Pk => NW.rubble(Pk, th));
    // 15、16：普通墙面的两种变体（同一关的墙不再千篇一律）
    for (const k of [15, 16]) {
      const ox = k * 16, v = k - 15, Q = (x, y, c, w = 1, h = 1) => P(ctx, ox, 0, x, y, c, w, h);
      Q(0, 0, th.wallTop, 16, 5); Q(0, 5, th.wallFace, 16, 11); Q(0, 5, '#000000', 16, 1);
      WV[themeKey] ? WV[themeKey](Q, v, th, r) : null;
      Q(0, 15, '#000000', 16, 1);
    }
    tex.refresh();
    return key;
  }


  // 每关普通墙面的变体：v = 0 / 1
  const WV = {
    // 档案室：书架少了书、书歪倒、横放的一叠书 / 下层几乎空了，只剩散落的纸
    library(Q, v, th, r) {
      const book = () => th.detail[(r() * th.detail.length) | 0];
      for (let shelf = 0; shelf < 2; shelf++) {
        const y0 = 6 + shelf * 5;
        if (v === 0) {
          let x = 1;
          while (x < 15) {
            if (r() < 0.3) { x += 2; continue; }                                     // 空位
            const w = 1 + ((r() * 2) | 0), h = 3 + ((r() * 2) | 0);
            Q(x, y0 + (4 - h), book(), w, h); x += w;
          }
          if (shelf === 0) { Q(11, y0 + 1, th.detail[0], 1, 1); Q(12, y0 + 2, th.detail[0], 1, 1); Q(13, y0 + 3, th.detail[0], 1, 1); Q(12, y0 + 1, '#1e140e'); }   // 歪倒的书
          else { Q(2, y0 + 3, th.detail[3], 5, 1); Q(2, y0 + 2, th.detail[1], 4, 1); Q(3, y0 + 1, th.detail[4], 3, 1); }               // 横放的一叠
        } else if (shelf === 0) {
          let x = 2; while (x < 14) { const w = 1 + ((r() * 2) | 0), h = 3 + ((r() * 2) | 0); Q(x, y0 + (4 - h), book(), w, h); x += w; }
        } else {
          Q(3, y0 + 3, '#c8bc98', 3, 1); Q(4, y0 + 2, '#d8ccaa', 2, 1); Q(9, y0 + 3, '#b8ac88', 4, 1); Q(13, y0 + 1, th.detail[2], 1, 3);
          Q(7, y0 + 1, '#0a0604', 2, 1);   // 一点灰尘
        }
        Q(0, y0 + 4, '#1e140e', 16, 1);
      }
    },
    // 暗红房间：竖条纹壁纸 + 一个歪掉的画框 / 壁纸剥落露出砖头 + 一张红色符纸
    culture(Q, v, th) {
      if (v === 0) {
        for (let x = 1; x < 16; x += 3) Q(x, 6, '#3e1814', 1, 7);
        Q(5, 7, '#2a1a10', 6, 1); Q(4, 8, '#2a1a10', 7, 4); Q(5, 12, '#2a1a10', 6, 1);
        Q(5, 8, th.detail[1], 5, 3); Q(6, 9, th.detail[0], 2, 1); Q(10, 8, '#2a1a10', 1, 1);
        Q(7, 6, '#8a6a30', 1, 1);      // 挂钉
      } else {
        Q(2, 7, '#2a0e0c', 7, 5); Q(3, 8, '#5a3026', 2, 1); Q(6, 8, '#5a3026', 2, 1); Q(3, 10, '#5a3026', 3, 1); Q(7, 10, '#5a3026', 1, 1);   // 剥落处的砖
        Q(2, 7, '#6a2a22', 1, 1); Q(8, 11, '#6a2a22', 1, 1);
        Q(11, 6, '#b02020', 3, 7); Q(12, 7, '#e8c050', 1, 1); Q(12, 9, '#e8c050', 1, 2); Q(11, 12, '#7a1010', 3, 1);   // 符纸
      }
      Q(0, 13, '#2a0e0c', 16, 1);
    },
    // 审讯室：干净的瓷砖 + 几个弹孔 / 一大片血迹往下流
    hospital(Q, v) {
      for (let y = 7; y < 15; y += 4) Q(0, y, '#3d4547', 16, 1);
      if (v === 0) {
        [[3, 8], [9, 10], [12, 6], [6, 12]].forEach(([x, y]) => { Q(x - 1, y, '#606a6c', 3, 1); Q(x, y - 1, '#606a6c', 1, 3); Q(x, y, '#0a0c0c'); });
        Q(10, 11, '#2a2e30', 2, 1); Q(4, 9, '#2a2e30', 1, 2);   // 裂纹
      } else {
        Q(6, 6, '#5a1010', 5, 3); Q(5, 7, '#5a1010', 7, 1); Q(4, 6, '#4a0a0a'); Q(12, 7, '#4a0a0a'); Q(9, 5, '#4a0a0a');
        Q(7, 9, '#5a1010', 1, 4); Q(9, 9, '#4a0a0a', 1, 2); Q(10, 9, '#5a1010', 1, 5); Q(7, 13, '#3a0808'); Q(10, 14, '#3a0808');
        Q(7, 7, '#7a1a1a', 2, 1);
      }
    },
    // 实验室：两台亮着灯的机箱 / 一台裂掉的黑屏 + 没灯的机箱和垂下来的电线
    lab(Q, v) {
      if (v === 0) {
        for (const x0 of [2, 9]) { Q(x0, 6, '#0a0e12', 5, 9); Q(x0 + 1, 7, '#1a2430', 3, 7);
          for (let y = 8; y < 14; y += 2) Q(x0 + 1, y, '#0a0e12', 3, 1);
          Q(x0 + 1, 7, '#30d070'); Q(x0 + 3, 7, x0 === 2 ? '#a03a3a' : '#30d070'); Q(x0 + 2, 9, '#3a6aa0'); Q(x0 + 1, 11, '#e0b030'); }
      } else {
        Q(2, 7, '#0a0e12', 7, 5); Q(3, 8, '#05080a', 5, 3); Q(4, 8, '#3a4450', 1, 1); Q(5, 9, '#3a4450', 1, 1); Q(6, 9, '#3a4450', 1, 1); Q(5, 10, '#3a4450', 1, 1);   // 裂掉的黑屏
        Q(11, 6, '#0a0e12', 4, 8); Q(12, 7, '#1a2430', 2, 6); Q(12, 9, '#0a0e12', 2, 1); Q(12, 11, '#0a0e12', 2, 1);
        Q(9, 6, '#101418', 1, 6); Q(10, 11, '#101418', 1, 3); Q(9, 12, '#a03a3a', 1, 1);   // 垂下来的电线
      }
    },
    // 审判室：一个发光的大眼睛符号 / 歪歪扭扭的符文 + 透出紫光的裂缝
    void(Q, v, th) {
      if (v === 0) {
        Q(4, 9, th.detail[0], 8, 1); Q(5, 8, th.detail[0], 6, 1); Q(5, 10, th.detail[0], 6, 1); Q(6, 7, th.detail[1], 4, 1); Q(6, 11, th.detail[1], 4, 1);
        Q(7, 8, '#1a0a20', 2, 3); Q(7, 9, '#c060c0', 2, 1); Q(3, 9, th.detail[2]); Q(12, 9, th.detail[2]);
        Q(8, 12, th.detail[1], 1, 2); Q(8, 5, th.detail[1], 1, 1);
      } else {
        [[2, 7], [6, 8], [12, 7]].forEach(([x, y], i) => { const c = th.detail[i % 3]; Q(x, y, c, 1, 4); Q(x + 1, y + (i % 2 ? 0 : 3), c, 1, 1); Q(x - 1, y + 1 + i % 2, c, 1, 1); });
        Q(9, 6, '#000', 1, 2); Q(10, 8, '#000', 1, 2); Q(9, 10, '#000', 1, 2); Q(10, 12, '#000', 1, 2);
        Q(9, 7, '#a050d0', 1, 1); Q(10, 9, '#a050d0', 1, 1); Q(9, 11, '#a050d0', 1, 1);
      }
    },
  };

  // 破洞里的红眼睛：shut 闭着 / half 半睁 / c 看中间 / l 看左 / r 看右
  function makeHoleEyes(scene) {
    if (scene.textures.exists('hole_eyes')) return;
    sheet(scene, 'hole_eyes', ['shut', 'half', 'c', 'l', 'r'], 16, 16, (ctx, ox, f) => NW.eyes((x, y, c, w = 1, h = 1) => P(ctx, ox, 0, x, y, c, w, h), f));
  }

  // 新墙面的画法（蜘蛛网、破洞、碎石、眼睛），16x16 像素格
  const NW = {
  // 蜘蛛网用 32px 的细线画（比墙的像素细一半），看起来才像丝
  cobweb(P, th, g) {
    const O = [0, 10], R = [0, 22, 45, 68, 90].map(d => d * Math.PI / 180);
    const at = (a, r) => [O[0] + Math.cos(a) * r * 0.52, O[1] + Math.sin(a) * r * 0.78];   // 只占左边半格
    g.save(); g.beginPath(); g.rect(0, 10, 32, 22); g.clip();
    g.fillStyle = 'rgba(220,220,230,0.08)'; g.beginPath(); g.moveTo(0, 10); g.lineTo(15, 10); g.quadraticCurveTo(9, 18, 0, 32); g.fill();
    g.strokeStyle = 'rgba(230,230,238,0.8)'; g.lineWidth = 1;
    R.forEach(a => { const [x, y] = at(a, 30); g.beginPath(); g.moveTo(0.5, 10.5); g.lineTo(x, y); g.stroke(); });
    g.strokeStyle = 'rgba(220,220,230,0.6)';
    [7, 14, 21, 27].forEach(r => { g.beginPath(); for (let i = 0; i < R.length; i++) { const [x, y] = at(R[i], r); if (!i) g.moveTo(x, y); else { const [px, py] = at(R[i - 1], r), mx = (px + x) / 2 - 1.5, my = (py + y) / 2 - 1; g.quadraticCurveTo(mx, my, x, y); } } g.stroke(); });
    // 右上角也挂一小块破网
    // 垂下来的小蜘蛛
    g.strokeStyle = 'rgba(220,220,230,0.6)'; g.beginPath(); g.moveTo(9.5, 10); g.lineTo(9.5, 16); g.stroke();
    g.fillStyle = '#050404'; g.fillRect(8, 16, 4, 4); g.fillRect(7, 17, 6, 2); [[5, 15], [5, 20], [13, 15], [13, 20], [6, 16], [12, 16], [6, 19], [12, 19]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    g.fillStyle = '#d02020'; g.fillRect(9, 17, 2, 1);
    g.restore();
  },
  // 横跨两格的蜘蛛网：几条像悬链线一样往下垂的丝，中间用细丝连起来（画在 64x32 上，再切成左右两格）
  cobweb2(g) {
    const cat = (x0, x1, y0, sag, a) => { const pts = []; const L = x1 - x0, c = Math.cosh(1); for (let i = 0; i <= 24; i++) { const k = i / 24, u = (k - 0.5) * 2, y = y0 + sag * (c - Math.cosh(u)) / (c - 1); pts.push([x0 + L * k, y]); } g.strokeStyle = 'rgba(228,228,236,' + a + ')'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); return pts; };
    g.save(); g.beginPath(); g.rect(0, 10, 64, 22); g.clip(); g.lineWidth = 1;
    // 白纱
    g.fillStyle = 'rgba(220,220,230,0.07)'; g.beginPath(); g.moveTo(0, 10); g.lineTo(64, 10); for (let i = 24; i >= 0; i--) { const k = i / 24, u = (k - 0.5) * 2; g.lineTo(64 * k, 10 + 17 * (Math.cosh(1) - Math.cosh(u)) / (Math.cosh(1) - 1)); } g.fill();
    // 几条悬链线：越下面垂得越深
    const lines = [[10.5, 5, 0.85], [10.5, 9, 0.75], [10.5, 13, 0.7], [10.5, 17, 0.6]].map(([y, sag, a]) => cat(0.5, 63.5, y, sag, a));
    // 把每条线连起来的竖丝（像网的骨架）
    g.strokeStyle = 'rgba(225,225,232,0.55)';
    [3, 6, 9, 12, 15, 18, 21].forEach(i => { g.beginPath(); g.moveTo(lines[0][i][0], lines[0][i][1]); for (let j = 1; j < lines.length; j++) g.lineTo(lines[j][i][0] + (i < 12 ? -0.5 : 0.5), lines[j][i][1]); g.stroke(); });
    // 断掉往下垂的几根丝
    g.strokeStyle = 'rgba(220,220,230,0.45)'; [[22, 27, 4], [44, 26, 5], [33, 27.5, 3]].forEach(([x, y, h]) => { g.beginPath(); g.moveTo(x + 0.5, y); g.lineTo(x + 0.5 + 0.5, y + h); g.stroke(); });
    // 挂在中间的蜘蛛
    g.strokeStyle = 'rgba(220,220,230,0.6)'; g.beginPath(); g.moveTo(40.5, 21); g.lineTo(40.5, 25); g.stroke();
    g.fillStyle = '#050404'; g.fillRect(39, 25, 4, 4); g.fillRect(38, 26, 6, 2); [[36, 24], [36, 29], [44, 24], [44, 29], [37, 25], [43, 25], [37, 28], [43, 28]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    g.fillStyle = '#d02020'; g.fillRect(40, 26, 2, 1);
    g.restore();
  },
  hole(P, th, eyes) {
    // 墙面上一个参差不齐的破洞
    const rows = { 6: [5, 10], 7: [3, 12], 8: [2, 13], 9: [2, 13], 10: [1, 14], 11: [2, 13], 12: [2, 13], 13: [3, 12], 14: [4, 11] };
    Object.entries(rows).forEach(([y, [a, b]]) => { P(a - 1, +y, '#120c08', 1, 1); P(b + 1, +y, '#120c08', 1, 1); for (let x = a; x <= b; x++) P(x, +y, +y <= 7 ? '#0c0806' : '#000'); });
    // 破口边缘的砖块碎边和裂缝
    [[5, 5], [10, 5], [2, 9], [14, 11], [13, 7], [4, 15], [12, 15]].forEach(([x, y]) => P(x, y, '#0c0806'));
    [[1, 7], [0, 6], [14, 6], [15, 5], [15, 13]].forEach(([x, y]) => P(x, y, '#000'));
    P(6, 6, th.wallFace); P(11, 14, th.wallFace); P(3, 10, th.wallFace);   // 断开的砖头角
    if (eyes) NW.eyes(P, eyes);
  },
  // f: shut 闭着 / half 半睁 / c 看中间 / l 看左 / r 看右 / blink 眨眼
  eyes(P, f) {
    if (f === 'shut') return;
    const ex = [3, 9], y = 9;
    if (f === 'half' || f === 'blink') { ex.forEach(x => { P(x, y + 1, '#9a0c0c', 4, 1); P(x + 1, y + 1, '#300', 2, 1); }); return; }
    const off = f === 'l' ? -1 : f === 'r' ? 1 : 0;
    ex.forEach(x => {
      P(x, y, '#c01414', 4, 3); P(x, y, '#ff4a3a', 4, 1); P(x, y + 2, '#7a0808', 4, 1);   // 红色发光的眼睛
      P(x + 1 + off, y, '#000', 2, 3);                                                   // 黑色眼珠，跟着玩家左右看
      P(x + 1 + off, y, '#ffb0a0', 1, 1);                                                // 眼珠上的反光
    });
  },
  rubble(P, th) {
    const r = (() => { let s = 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })();
    const stone = [th.wallFace, '#5a4a40', '#2a2420', '#6a5a50'];
    for (let i = 0; i < 7; i++) { const x = (r() * 13) | 0, y = (r() * 12) | 0, w = 1 + ((r() * 3) | 0), h = 1 + ((r() * 2) | 0); P(x + 1, y + 1, 'rgba(0,0,0,0.5)', w, h); P(x, y, stone[i % 4], w, h); P(x, y, 'rgba(255,255,255,0.12)', w, 1); }
    for (let i = 0; i < 14; i++) P((r() * 16) | 0, (r() * 16) | 0, stone[(r() * 4) | 0]);
    for (let i = 0; i < 10; i++) P((r() * 16) | 0, (r() * 6) | 0, 'rgba(120,110,100,0.35)');   // 灰尘
  },
};

  function sheet(scene, key, frames, w, h, drawFn) {
    const tex = canvasTex(scene, key, w * S * frames.length, h * S);
    frames.forEach((name, i) => { drawFn(tex.context, i * w, name, i); });
    tex.refresh();
    frames.forEach((name, i) => tex.add(name, 0, i * w * S, 0, w * S, h * S));
  }

  // ---------- 主角（g: 'm' 男 / 'f' 女） ----------
  function drawPlayer(ctx, ox, f, g) {
    const fem = g === 'f';
    const O = '#0b0909';
    const hair = fem ? '#3a1e12' : '#1b1410', hairH = fem ? '#6a3a22' : '#3a2c22';
    const skin = '#e2bb9a', skinS = '#b88a6a';
    const coat = fem ? '#6e2a3c' : '#34465a', coatD = fem ? '#4a1826' : '#243242', coatH = fem ? '#8e3e52' : '#4a6480';
    const pants = fem ? '#1c1418' : '#22222a', shoe = '#0f0f12';
    const scarf = fem ? '#d8c8a0' : '#8a2a2a', scarfD = fem ? '#a8987a' : '#5a1a1a';
    const dir = f[0], step = f[1] === '1';
    const p = (x, y, c, w, h) => P(ctx, ox, 0, x, y, c, w, h);
    p(3, 15, 'rgba(0,0,0,0.5)', 10, 1);
    // 腿
    const L1 = step ? 2 : 3, L2 = step ? 3 : 2;
    p(5, 12, O, 2, L1 + 1); p(9, 12, O, 2, L2 + 1);
    p(5, 12, pants, 2, L1); p(9, 12, pants, 2, L2);
    p(5, 12 + L1, shoe, 2, 1); p(9, 12 + L2, shoe, 2, 1);
    // 头（带描边）
    p(4, 0, O, 8, 7);
    if (dir === 'd') {
      p(5, 1, hair, 6, 2); p(6, 1, hairH, 2, 1); p(5, 3, skin, 6, 3); p(5, 5, skinS, 6, 1);
      p(6, 3, hair, 1, 1); p(6, 4, '#111', 1, 1); p(9, 4, '#111', 1, 1); p(7, 5, '#c07070', 2, 1);
      if (fem) { p(3, 1, O, 10, 6); p(4, 2, hair, 1, 4); p(11, 2, hair, 1, 4); p(5, 1, hair, 6, 2); p(6, 1, hairH, 2, 1); p(5, 3, skin, 6, 3); p(5, 5, skinS, 6, 1); p(5, 3, hair, 2, 1); p(6, 4, '#111', 1, 1); p(9, 4, '#111', 1, 1); p(7, 5, '#c05060', 2, 1); p(10, 1, '#c03040', 1, 1); }
      else { p(4, 2, hair, 1, 2); p(11, 2, hair, 1, 2); }
    } else if (dir === 'u') {
      p(5, 1, hair, 6, 5); p(6, 1, hairH, 3, 1);
      if (fem) { p(3, 1, O, 10, 6); p(4, 2, hair, 8, 4); p(5, 2, hairH, 2, 1); p(10, 1, '#c03040', 1, 1); }
      else { p(4, 2, hair, 1, 3); p(11, 2, hair, 1, 3); }
    } else {
      p(5, 1, hair, 6, 2); p(6, 1, hairH, 2, 1); p(5, 3, hair, 2, 3); p(7, 3, skin, 4, 3); p(7, 5, skinS, 4, 1); p(9, 4, '#111', 1, 1); p(4, 2, hair, 1, 3);
      if (fem) { p(2, 2, O, 4, 5); p(3, 3, hair, 2, 3); p(4, 2, hair, 2, 2); p(6, 1, '#c03040', 1, 1); }
    }
    // 身体（带描边）
    p(3, 6, O, 10, 7);
    p(4, 7, coat, 8, 5); p(4, 11, coatD, 8, 1); p(5, 7, coatH, 1, 4);
    if (fem) { p(3, 10, O, 10, 3); p(4, 10, coat, 8, 2); p(4, 11, coatD, 8, 1); p(4, 9, '#2a0e16', 8, 1); }
    p(5, 6, scarf, 6, 2); p(5, 7, scarfD, 6, 1);
    if (dir === 'd') { p(8, 8, coatD, 1, 3); if (!fem) p(6, 8, scarf, 1, 3); }
    // 手臂 + 手电
    if (dir === 'd') { p(2, 7, O, 2, 5); p(12, 7, O, 2, 5); p(3, 8, coatD, 1, 3); p(12, 8, coatD, 1, 3); p(3, 11, skin, 1, 1); p(12, 11, '#8a8a90', 1, 2); p(12, 13, '#ffe080', 1, 1); }
    else if (dir === 'u') { p(2, 7, O, 2, 5); p(12, 7, O, 2, 5); p(3, 8, coatD, 1, 3); p(12, 8, coatD, 1, 3); }
    else { p(7, 8, coatD, 2, 3); p(9, 9, skin, 1, 1); p(10, 9, '#8a8a90', 2, 1); p(12, 9, '#ffe080', 1, 1); }
    // 女生长发垂到肩上（画在身体之后）
    if (fem) {
      if (dir === 'd') { p(3, 6, O, 2, 4); p(11, 6, O, 2, 4); p(4, 6, hair, 1, 3); p(11, 6, hair, 1, 3); }
      else if (dir === 'u') { p(3, 6, O, 10, 5); p(4, 6, hair, 8, 4); p(5, 6, hairH, 1, 3); }
      else { p(2, 6, O, 4, 4); p(3, 6, hair, 2, 3); }
    }
  }

  // ---------- 标题画面用的大图（32x32，更多细节） ----------
  function drawHero(c, g, fr) {
    const fem = g === 'f';
    const px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const O = '#0b0909';
    const hair = fem ? '#3a1e12' : '#1e1612', hairM = fem ? '#55301c' : '#2e2420', hairH = fem ? '#7a4a2a' : '#4a3a30';
    const skin = '#e8c2a0', skinS = '#c4947a', skinD = '#a07060';
    const coat = fem ? '#6e2a3c' : '#34465a', coatD = fem ? '#4a1826' : '#22303e', coatH = fem ? '#9a4a5e' : '#52708e';
    const scarf = fem ? '#e0d0a8' : '#8e2a2a', scarfD = fem ? '#b0a080' : '#5e1a1a';
    const pants = fem ? '#241a20' : '#262630', boot = '#141012', bootH = '#3a3034';
    const b = fr === 'idle1' ? 1 : 0;   // 呼吸起伏
    // 影子
    px(7, 30, 'rgba(0,0,0,0.45)', 18, 2);
    // 腿和靴子
    px(11, 23, O, 4, 7); px(17, 23, O, 4, 7);
    px(12, 23, fem ? '#2a1e24' : pants, 2, 4); px(18, 23, fem ? '#2a1e24' : pants, 2, 4);
    px(11, 26, O, 5, 4); px(16, 26, O, 5, 4); px(12, 27, boot, 3, 2); px(17, 27, boot, 3, 2); px(12, 27, bootH, 1, 1); px(17, 27, bootH, 1, 1);
    // 外套
    px(8, 12 + b, O, 16, 13 - b);
    px(9, 13 + b, coat, 14, 11 - b);
    px(9, 13 + b, coatH, 2, 9 - b); px(21, 13 + b, coatD, 2, 11 - b);
    px(15, 15 + b, coatD, 1, 9 - b);                     // 中缝
    px(13, 17, '#c8b080'); px(13, 20, '#c8b080');         // 扣子
    px(10, 19, coatD, 3, 1); px(19, 19, coatD, 3, 1);     // 口袋
    px(9, 23, coatD, 14, 1);
    if (fem) { px(7, 20, O, 18, 6); px(8, 20, coat, 16, 5); px(8, 24, coatD, 16, 1); px(8, 20, coatH, 2, 4); for (let x = 10; x < 23; x += 3) px(x, 21, coatD, 1, 3); px(9, 19, '#2a0e16', 14, 1); }
    // 围巾
    px(10, 11 + b, O, 12, 4); px(11, 12 + b, scarf, 10, 2); px(11, 13 + b, scarfD, 10, 1);
    px(17, 14 + b, O, 4, 6); px(18, 14 + b, scarf, 2, 4); px(18, 17 + b, scarfD, 2, 1);
    // 手臂
    px(5, 13 + b, O, 4, 10); px(6, 14 + b, coat, 2, 7); px(6, 14 + b, coatH, 1, 6); px(6, 21, skin, 2, 2); px(6, 22, skinS, 2, 1);
    px(23, 13 + b, O, 4, 10); px(24, 14 + b, coat, 2, 7); px(25, 14 + b, coatD, 1, 7); px(24, 21, skin, 2, 2);
    // 手电筒 + 光
    px(24, 22, O, 4, 6); px(25, 23, '#8a8a92', 2, 4); px(25, 23, '#b0b0b8', 1, 3); px(24, 27, '#ffe080', 4, 1);
    c.fillStyle = 'rgba(255,230,150,0.10)'; c.beginPath(); c.moveTo(24, 28); c.lineTo(31, 32); c.lineTo(19, 32); c.closePath(); c.fill();
    // 头
    px(10, 1, O, 12, 12);
    px(11, 4, skin, 10, 7); px(11, 10, skinS, 10, 1); px(12, 11, skinD, 8, 1);
    px(10, 6, skin, 1, 3); px(21, 6, skin, 1, 3); px(10, 8, skinS, 1, 1); px(21, 8, skinS, 1, 1);  // 耳朵
    // 眼睛
    if (fr === 'blink') { px(13, 7, '#3a2420', 3, 1); px(17, 7, '#3a2420', 3, 1); }
    else { px(13, 6, '#f4ece0', 3, 2); px(17, 6, '#f4ece0', 3, 2); px(14, 6, '#1a1210', 2, 2); px(17, 6, '#1a1210', 2, 2); px(14, 6, '#ffffff'); px(17, 6, '#ffffff'); }
    px(13, 5, hair, 3, 1); px(17, 5, hair, 3, 1);       // 眉毛
    px(16, 8, skinS, 1, 1);                              // 鼻子
    px(15, 10, '#a05050', 3, 1);                         // 嘴
    if (fem) { px(12, 8, '#e89090', 2, 1); px(19, 8, '#e89090', 2, 1); }
    // 头发
    px(11, 1, hair, 10, 3); px(12, 1, hairH, 4, 1); px(17, 2, hairM, 3, 1);
    if (fem) {
      px(8, 2, O, 4, 16); px(20, 2, O, 4, 16); px(9, 3, hair, 2, 14); px(21, 3, hair, 2, 14); px(9, 4, hairM, 1, 10); px(22, 5, hairM, 1, 9);
      px(11, 3, hair, 7, 2); px(11, 4, hair, 2, 2); px(16, 4, hair, 1, 1);  // 刘海
      px(19, 2, '#c03040', 2, 2); px(19, 2, '#ff6070');                     // 发夹
    } else {
      px(11, 3, hair, 10, 2); px(11, 4, hair, 2, 2); px(14, 4, hair, 1, 1); px(18, 4, hair, 3, 1); px(20, 5, hair, 1, 1);
      px(10, 2, hair, 1, 4); px(21, 2, hair, 1, 4); px(13, 0, O, 3, 1); px(14, 0, hair, 1, 1);  // 一撮翘起
    }
  }

  // 给 HTML 角色预览用：画到任意 canvas 上（放大）
  function drawPlayerPreview(canvas, g, frame) {
    const c = canvas.getContext('2d');
    if (!drawPlayerPreview.buf) { drawPlayerPreview.buf = document.createElement('canvas'); drawPlayerPreview.buf.width = 32; drawPlayerPreview.buf.height = 32; }
    const b = drawPlayerPreview.buf, bc = b.getContext('2d');
    bc.clearRect(0, 0, 32, 32);
    const skin = g !== 'm' && g !== 'f' && window.SKINS && SKINS.get(g);
    if (skin && skin.id === 'king_moose' && (frame.startsWith('idle') || frame === 'blink')) {   // 麋鹿：头上多留一点位置给浮着的金色光球
      if (!drawPlayerPreview.big) { drawPlayerPreview.big = document.createElement('canvas'); drawPlayerPreview.big.width = 42; drawPlayerPreview.big.height = 42; }
      const B = drawPlayerPreview.big, x = B.getContext('2d'); x.clearRect(0, 0, 42, 42);
      x.save(); x.translate(5, 10); SKINS.drawBig(x, g, frame); x.restore();
      const oy = frame === 'idle1' ? 5 : 4, P2 = (px, py, col, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(px + 1, py, w, h); };
      P2(17, oy - 4, 'rgba(255,220,110,0.22)', 6, 10); P2(15, oy - 2, 'rgba(255,220,110,0.22)', 10, 6); P2(16, oy - 3, 'rgba(255,220,110,0.22)', 8, 8);
      P2(18, oy - 3, '#5a3a00', 4, 8); P2(17, oy - 2, '#5a3a00', 6, 6); P2(16, oy - 1, '#5a3a00', 8, 4);
      P2(18, oy - 2, '#e8a820', 4, 6); P2(17, oy - 1, '#e8a820', 6, 4); P2(18, oy - 1, '#ffcc30', 4, 4); P2(18, oy - 1, '#ffe680', 2, 2); P2(18, oy - 1, '#ffffff');
      P2(20, oy - 6, '#fff6c0'); P2(20, oy + 5, '#fff6c0'); P2(14, oy, '#fff6c0'); P2(25, oy + 1, '#fff6c0');
      c.clearRect(0, 0, canvas.width, canvas.height); c.imageSmoothingEnabled = false; c.drawImage(B, 0, 0, 42, 42, 0, 0, canvas.width, canvas.height); return;
    }
    if (frame.startsWith('idle') || frame === 'blink') { if (skin) SKINS.drawBig(bc, g, frame); else drawHero(bc, g, frame); }
    else { const t = document.createElement('canvas'); t.width = 16 * S; t.height = 16 * S; if (skin) SKINS.drawSmall(t.getContext('2d'), 0, frame, g); else drawPlayer(t.getContext('2d'), 0, frame, g); bc.imageSmoothingEnabled = false; bc.drawImage(t, 0, 0, 32, 32); }
    c.clearRect(0, 0, canvas.width, canvas.height); c.imageSmoothingEnabled = false;
    c.drawImage(b, 0, 0, 32, 32, 0, 0, canvas.width, canvas.height);
  }

  // ---------- 怪物 ----------
  function drawMonster(ctx, ox, type, fr) {
    const p = (x, y, c, w, h) => P(ctx, ox, 0, x, y, c, w, h);
    p(3, 15, 'rgba(0,0,0,0.55)', 10, 1);
    if (type === 'stalker') {
      const b = '#050507', e = '#ff2020';
      p(6, 1, b, 4, 4); p(5, 5, b, 6, 6); p(4, 6, b, 1, 7 + fr); p(11, 6, b, 1, 7 + (1 - fr)); p(3, 12 + fr, b, 1, 2); p(12, 13 - fr, b, 1, 2);
      p(6, 11, b, 1, 4); p(9, 11, b, 1, 4); p(5, 14, b, 1 + fr, 1); p(9, 14, b, 2 - fr, 1);
      p(7, 2, e, 1, 1); p(9, 2, e, 1, 1);
      if (fr) { p(5, 0, b, 1, 2); p(10, 0, b, 1, 1); }
    } else if (type === 'wanderer') {
      const b = '#232a1e', d = '#141a10', e = '#e0c040';
      p(3, 6 + fr, b, 10, 8 - fr); p(4, 5 + fr, b, 8, 1); p(5, 4 + fr, d, 6, 1);
      p(2, 9, d, 1, 5); p(13, 9, d, 1, 5); p(4, 14, d, 2, 1); p(10, 14, d, 2, 1);
      p(5, 8 + fr, e, 1, 1); p(8, 7 + fr, e, 1, 1); p(10, 9 + fr, e, 1, 1); p(6, 11, '#3a1010', 4, 1);
    } else if (type === 'shade') {
      // 谧影：细长的黑影，边缘像烟一样，只有两点白色的眼睛
      const b = '#030305', s2 = '#0c0c12';
      p(6, 1, b, 4, 4); p(7, 0, b, 2, 1); p(5, 5, b, 6, 3); p(6, 8, b, 4, 3); p(6, 11, s2, 4, 2); p(7, 13, s2, 2, 2);
      p(4, 6, b, 1, 4 + fr); p(11, 6, b, 1, 4 + (1 - fr)); p(3, 9 + fr, s2, 1, 3); p(12, 10 - fr, s2, 1, 3);
      if (fr) { p(5, 12, s2, 1, 1); p(10, 13, s2, 1, 1); p(8, 15, s2, 1, 1); } else { p(10, 12, s2, 1, 1); p(5, 14, s2, 1, 1); }
      p(7, 2, '#e8e8f0', 1, 1); p(9, 2, '#e8e8f0', 1, 1);
    } else {
      const w = '#c8c4b8', d = '#8a867a', e = '#000000';
      p(5, 1, w, 6, 6); p(5, 6, d, 6, 1); p(6, 3, e, 1, 2); p(9, 3, e, 1, 2); p(7, 5, e, 2, 1);
      p(4, 7, '#2a2626', 8, 7); p(3, 8, '#2a2626', 1, 5); p(12, 8, '#2a2626', 1, 5);
      p(5, 14, '#1a1616', 2, 1); p(9, 14, '#1a1616', 2, 1);
      if (fr) { p(6, 4, '#600', 1, 1); p(9, 4, '#600', 1, 1); }
    }
  }

  function radial(scene, key, size, stops) {
    if (scene.textures.exists(key)) return;
    const t = scene.textures.createCanvas(key, size, size);
    const g = t.context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    t.context.fillStyle = g; t.context.fillRect(0, 0, size, size); t.refresh();
  }

  function makeCommon(scene) {
    sheet(scene, 'player_m', ['d0', 'd1', 'u0', 'u1', 's0', 's1'], 16, 16, (ctx, ox, f) => drawPlayer(ctx, ox, f, 'm'));
    sheet(scene, 'player_f', ['d0', 'd1', 'u0', 'u1', 's0', 's1'], 16, 16, (ctx, ox, f) => drawPlayer(ctx, ox, f, 'f'));
    if (window.SKINS) { sheet(scene, 'qy_wand', ['lit', 'dim', 'dead'], 16, 16, (ctx, ox, f) => SKINS.drawWand(ctx, ox, f)); sheet(scene, 'food', ['star', 'burger'], 16, 16, (ctx, ox, f) => SKINS.drawFood(ctx, ox, f)); }
    if (window.SKINS) { sheet(scene, 'dip_torch', ['lit0', 'lit1', 'lit2', 'dim', 'dead'], 16, 16, (ctx, ox, f) => SKINS.drawTorch(ctx, ox, f));
      sheet(scene, 'moose_orb', ['lit', 'dim', 'dead'], 16, 16, (ctx, ox, f) => SKINS.drawOrb(ctx, ox, f));
      sheet(scene, 'moose_cape', ['s0', 's1', 's2', 'd0', 'd1', 'd2', 'u0', 'u1', 'u2'], 16, 16, (ctx, ox, f) => SKINS.drawCape(ctx, ox, f)); }
    if (window.SKINS) sheet(scene, 'apple_prop', ['0', '1', '2', '3'], 16, 4, (ctx, ox, f) => SKINS.drawAppleSmall(ctx, ox, +f));
    if (window.SKINS) SKINS.list.forEach(sk => { for (let st = 0; st < (sk.stages || 1); st++) { const id = sk.id + (st ? '~' + st : ''); sheet(scene, 'player_' + id, ['d0', 'd1', 'u0', 'u1', 's0', 's1'], 16, 16, (ctx, ox, f) => SKINS.drawSmall(ctx, ox, f, id)); } });

    // 地面摆设
    sheet(scene, 'props', ['desk', 'chair', 'cabinet', 'candle', 'books', 'crate', 'skull', 'pc', 'bed', 'plant', 'chairfall', 'files'], 16, 16, (ctx, ox, f) => {
      const p = (x, y, c, w, h) => P(ctx, ox, 0, x, y, c, w, h);
      const O = '#0a0806';
      if (f === 'desk' || f === 'pc') { p(1, 5, O, 14, 9); p(2, 6, '#5a3e28', 12, 5); p(2, 6, '#6e4c30', 12, 1); p(2, 11, '#3a2818', 12, 1); p(2, 12, '#2a1c10', 1, 2); p(13, 12, '#2a1c10', 1, 2);
        if (f === 'desk') { p(4, 7, '#d8ccaa', 4, 3); p(5, 8, '#8a7a5a', 2, 1); p(10, 7, '#2a2a30', 2, 2); }
        else { p(5, 1, O, 6, 6); p(6, 2, '#1a1e24', 4, 3); p(6, 2, '#3aa080', 4, 1); p(6, 4, '#2a7060', 2, 1); p(7, 5, '#2a2a30', 2, 1); p(5, 8, '#3a3a40', 6, 1); } }
      if (f === 'chair') { p(4, 3, O, 8, 11); p(5, 4, '#4a3020', 6, 3); p(5, 8, '#5a3a24', 6, 2); p(5, 10, '#3a2414', 1, 3); p(10, 10, '#3a2414', 1, 3); }
      if (f === 'chairfall') { p(2, 8, O, 12, 6); p(3, 9, '#4a3020', 6, 2); p(9, 9, '#5a3a24', 3, 4); p(3, 11, '#3a2414', 1, 2); }
      if (f === 'cabinet') { p(3, 0, O, 10, 15); p(4, 1, '#4a4e52', 8, 13); for (let y = 2; y < 13; y += 4) { p(4, y + 3, '#2a2e32', 8, 1); p(7, y + 1, '#8a8e92', 2, 1); } p(11, 6, '#d8ccaa', 2, 2); }
      if (f === 'candle') { p(6, 7, '#d8d0b8', 2, 6); p(6, 13, '#8a8070', 3, 1); p(8, 10, '#d8d0b8', 1, 3); p(9, 12, '#d8d0b8', 2, 2); p(6, 5, '#ffb040', 2, 2); p(7, 4, '#fff0a0', 1, 1); p(10, 11, '#ffb040', 1, 1); }
      if (f === 'books') { p(2, 9, O, 12, 6); p(3, 10, '#6a2a22', 5, 2); p(3, 12, '#2a4a3a', 6, 2); p(8, 10, '#3a3a6a', 5, 2); p(9, 12, '#7a6a3a', 4, 2); p(4, 8, '#d8ccaa', 3, 1); }
      if (f === 'crate') { p(2, 3, O, 12, 12); p(3, 4, '#5a4228', 10, 10); p(3, 4, '#6e5230', 10, 1); p(3, 8, '#3a2a18', 10, 1); p(7, 4, '#3a2a18', 1, 10); }
      if (f === 'skull') { p(5, 8, O, 6, 6); p(6, 9, '#c8c0a8', 4, 3); p(6, 12, '#a8a088', 4, 1); p(6, 10, '#000', 1, 1); p(9, 10, '#000', 1, 1); p(10, 13, '#c8c0a8', 3, 1); p(3, 12, '#3a0808', 2, 1); }
      if (f === 'bed') { p(1, 2, O, 14, 13); p(2, 3, '#8a8e92', 12, 11); p(3, 4, '#c8c8c0', 10, 3); p(3, 7, '#8a9aa8', 10, 6); p(6, 9, '#5a1414', 4, 3); p(2, 13, '#4a4e52', 1, 2); p(13, 13, '#4a4e52', 1, 2); }
      if (f === 'plant') { p(5, 10, O, 6, 5); p(6, 11, '#5a3a2a', 4, 3); p(7, 4, '#3a3020', 1, 7); p(5, 5, '#3a3020', 2, 1); p(9, 6, '#3a3020', 2, 1); p(4, 4, '#4a4020', 1, 1); p(11, 5, '#4a4020', 1, 1); }
      if (f === 'files') { p(2, 6, '#8a7a50', 7, 5); p(3, 7, '#d8ccaa', 5, 3); p(7, 9, '#a08a60', 7, 5); p(8, 10, '#d8ccaa', 5, 3); p(9, 11, '#c03030', 3, 1); p(4, 8, '#6a5a3a', 3, 1); }
    });

    ['stalker', 'wanderer', 'statue', 'shade'].forEach(t => sheet(scene, 'mon_' + t, ['0', '1'], 16, 16, (ctx, ox, f, i) => drawMonster(ctx, ox, t, i)));

    sheet(scene, 'items', ['page', 'battery', 'medkit', 'note', 'door', 'door_open', 'key', 'heart', 'heart_empty', 'eyes', 'heart_half'], 16, 16, (ctx, ox, f) => {
      const p = (x, y, c, w, h) => P(ctx, ox, 0, x, y, c, w, h);
      if (f === 'page') { p(3, 2, '#c9b98a', 10, 12); p(3, 2, '#e8dcb0', 10, 1); for (let y = 5; y < 13; y += 2) p(5, y, '#6a5a3a', 6 - (y % 4 ? 2 : 0), 1); p(12, 12, '#8a3a2a', 1, 2); p(3, 13, '#9a8a5a', 10, 1); }
      if (f === 'battery') { p(6, 3, '#bbb', 4, 1); p(5, 4, '#2a6a3a', 6, 9); p(5, 4, '#3a9a4a', 2, 9); p(6, 7, '#e8d040', 4, 2); p(5, 13, '#111', 6, 1); }
      if (f === 'medkit') { p(3, 5, '#ddd', 10, 8); p(3, 12, '#999', 10, 1); p(7, 6, '#c02020', 2, 6); p(5, 8, '#c02020', 6, 2); p(6, 4, '#777', 4, 1); }
      if (f === 'note') {   // 发黄的旧卷轴，带血迹
        p(4, 5, '#c9a46a', 8, 7); p(4, 5, '#a8824c', 8, 1); p(4, 11, '#8a6436', 8, 1);
        p(5, 7, '#7a5a34', 5, 1); p(5, 9, '#7a5a34', 4, 1); p(9, 9, '#7a5a34', 1, 1);
        p(2, 4, '#8a6034', 2, 9); p(3, 4, '#d8b47a', 1, 9); p(2, 4, '#5a3a1a', 2, 1); p(2, 12, '#5a3a1a', 2, 1);
        p(12, 4, '#8a6034', 2, 9); p(12, 4, '#d8b47a', 1, 9); p(12, 4, '#5a3a1a', 2, 1); p(12, 12, '#5a3a1a', 2, 1);
        p(9, 6, '#6a0c08', 2, 2); p(10, 8, '#6a0c08', 1, 2); p(8, 7, '#7a1410', 1, 1); p(6, 10, '#5a0a06', 1, 1);
      }
      if (f === 'door') { p(1, 0, '#1a1410', 14, 16); p(2, 1, '#4a3020', 12, 15); p(2, 1, '#5a3a26', 12, 1); for (let x = 4; x < 14; x += 3) p(x, 2, '#3a2418', 1, 14); p(7, 8, '#c0a040', 2, 3); p(7, 8, '#806010', 2, 1); }
      if (f === 'door_open') { p(1, 0, '#1a1410', 14, 16); p(2, 1, '#000', 12, 15); p(2, 1, '#2a3a2a', 12, 15); p(4, 3, '#4a8a5a', 8, 13); p(5, 4, '#8ad0a0', 6, 12); }
      if (f === 'key') { p(2, 6, '#e0c050', 5, 5); p(3, 7, '#000', 3, 3); p(7, 8, '#e0c050', 7, 1); p(11, 9, '#e0c050', 1, 2); p(13, 9, '#e0c050', 1, 2); }
      if (f === 'heart' || f === 'heart_empty') { const c = f === 'heart' ? '#d02030' : '#3a2a2a'; p(3, 4, c, 4, 3); p(9, 4, c, 4, 3); p(2, 5, c, 12, 3); p(3, 8, c, 10, 2); p(5, 10, c, 6, 2); p(7, 12, c, 2, 1); if (f === 'heart') p(4, 5, '#ff8090', 2, 1); }
      if (f === 'heart_half') { const c = '#3a2a2a', r = '#d02030'; p(3, 4, c, 4, 3); p(9, 4, c, 4, 3); p(2, 5, c, 12, 3); p(3, 8, c, 10, 2); p(5, 10, c, 6, 2); p(7, 12, c, 2, 1); p(3, 4, r, 4, 3); p(2, 5, r, 6, 3); p(3, 8, r, 5, 2); p(5, 10, r, 3, 2); p(7, 12, r, 1, 1); p(4, 5, '#ff8090', 2, 1); }
      if (f === 'eyes') { p(4, 7, '#ffffff', 2, 2); p(10, 7, '#ffffff', 2, 2); }
    });

    sheet(scene, 'decals', ['blood', 'paper', 'crack', 'bones', 'drop', 'steps', 'smear', 'pool'], 16, 16, (ctx, ox, f) => {
      const p = (x, y, c, w, h) => P(ctx, ox, 0, x, y, c, w, h);
      if (f === 'blood') { p(5, 6, '#3a0808', 5, 4); p(4, 7, '#3a0808', 7, 2); p(10, 4, '#3a0808', 2, 2); p(3, 11, '#3a0808', 1, 1); p(6, 7, '#4a0c0c', 2, 1); }
      if (f === 'paper') { p(4, 5, '#6a6450', 6, 5); p(5, 6, '#3a3628', 4, 1); p(5, 8, '#3a3628', 3, 1); p(9, 9, '#5a5440', 3, 3); }
      if (f === 'crack') { p(3, 4, '#000', 1, 1); p(4, 5, '#000', 2, 1); p(6, 6, '#000', 1, 2); p(7, 8, '#000', 3, 1); p(10, 9, '#000', 1, 2); p(6, 7, '#000', 1, 1); p(3, 10, '#000', 2, 1); }
      if (f === 'drop') { p(7, 7, '#4a0a0a', 2, 2); p(10, 10, '#3a0808', 1, 1); p(5, 10, '#3a0808', 1, 1); }
      if (f === 'steps') { p(4, 2, '#1a1008', 2, 3); p(9, 6, '#1a1008', 2, 3); p(4, 10, '#1a1008', 2, 3); p(9, 13, '#1a1008', 2, 2); }
      if (f === 'smear') { p(2, 7, '#3a0808', 12, 2); p(4, 6, '#3a0808', 6, 1); p(11, 9, '#3a0808', 3, 1); p(1, 8, '#2a0606', 1, 1); }
      if (f === 'pool') { p(3, 5, '#3a0606', 10, 7); p(2, 6, '#3a0606', 12, 5); p(5, 4, '#3a0606', 5, 1); p(5, 6, '#5a0c0c', 4, 2); p(12, 12, '#3a0606', 2, 2); }
      if (f === 'bones') { p(4, 8, '#8a8270', 8, 1); p(3, 7, '#8a8270', 2, 1); p(3, 9, '#8a8270', 2, 1); p(11, 7, '#8a8270', 2, 1); p(11, 9, '#8a8270', 2, 1); p(6, 4, '#8a8270', 3, 3); p(6, 5, '#000', 1, 1); p(8, 5, '#000', 1, 1); }
    });

    radial(scene, 'glow', 64, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']]);
    radial(scene, 'mote', 8, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
  }

  function makeVignette(scene, w, h) {
    const key = 'vignette';
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, w, h);
    const g = t.context.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)');
    t.context.fillStyle = g; t.context.fillRect(0, 0, w, h); t.refresh();
    const k2 = 'redvignette';
    if (scene.textures.exists(k2)) scene.textures.remove(k2);
    const t2 = scene.textures.createCanvas(k2, w, h);
    const g2 = t2.context.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.6);
    g2.addColorStop(0, 'rgba(120,0,0,0)'); g2.addColorStop(1, 'rgba(150,0,0,0.9)');
    t2.context.fillStyle = g2; t2.context.fillRect(0, 0, w, h); t2.refresh();
  }

  // ---------- 结局闪过的怪物上半身（48×48 精细像素画）----------
  function drawPortrait(type, seed) {
    const N = 48, c = document.createElement('canvas'); c.width = N; c.height = N;
    const ctx = c.getContext('2d'), G = []; for (let y = 0; y < N; y++) G.push(new Array(N).fill(null));
    const r = mulberry(seed || type.length * 131 + 7);
    const px = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) G[y][x] = col; };
    const rect = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col); };
    const ell = (cx, cy, rx, ry, col, shade) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1) px(x, y, shade && (x - cx) / rx + (y - cy) / ry > 0.7 ? shade : col); } };
    const line = (x0, y0, x1, y1, col, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; rect(Math.round(x), Math.round(y), w || 1, w || 1, col); } };
    let outline = '#000000', rim = null;
    if (type === 'stalker') {         // 失语者：嘴被缝住、眼睛发红的瘦长黑影，细长的手指举在脸边
      const b = '#0b0b10', h = '#1c1c26', d = '#050507';
      ell(24, 42, 18, 10, b, d); rect(21, 24, 6, 8, b);
      ell(24, 15, 8, 11, b, d); ell(24, 22, 6, 4, b, d);
      for (const s of [-1, 1]) {
        line(24 + s * 15, 47, 24 + s * 13, 30, b, 2); line(24 + s * 13, 30, 24 + s * 11, 22, b, 2);
        for (let f = 0; f < 4; f++) line(24 + s * 11, 22, 24 + s * (9 + f * 1.3), 10 + f * 2.2, d, 1);
      }
      for (let y = 6; y < 26; y++) px(17 + (y > 18 ? 1 : 0), y, h);   // 左侧轮廓光
      line(9, 47, 11, 32, h); line(30, 34, 40, 38, h);
      rect(19, 12, 3, 2, '#ff2020'); rect(27, 12, 3, 2, '#ff2020'); px(20, 12, '#ffc0c0'); px(28, 12, '#ffc0c0');
      [[18, 12], [22, 13], [26, 12], [30, 13], [20, 14], [28, 14]].forEach(([x, y]) => px(x, y, '#701010'));
      line(19, 21, 29, 21, '#2a2a30');
      for (let x = 19; x <= 29; x += 2) { px(x, 20, '#b8b0a0'); px(x, 22, '#b8b0a0'); px(x + 1, 21, '#8a8478'); }
      rect(23, 22, 1, 4, '#7a0a0a'); px(26, 23, '#7a0a0a'); px(23, 26, '#4a0606');
      for (let i = 0; i < 18; i++) px(14 + r() * 20, 30 + r() * 16, '#16161e');
      rim = '#2a0a0a';
    } else if (type === 'wanderer') { // 误译体：鼓胀的一团，长满黄色眼睛，身上贴着写错字的纸片
      const b = '#232a1e', d = '#141a10', h = '#323c2a';
      ell(24, 31, 21, 17, b, d); ell(17, 16, 8, 6, b); ell(31, 15, 9, 7, b); ell(24, 12, 7, 5, b);
      for (let i = 0; i < 40; i++) px(6 + r() * 36, 16 + r() * 28, r() < 0.5 ? h : d);
      for (let x = 10; x < 38; x++) px(x, 14 + Math.round(Math.sin(x / 3) * 1.5), h);
      [[15, 18, 2], [30, 16, 3], [23, 24, 2], [36, 26, 2], [11, 28, 2], [20, 12, 1], [33, 33, 1]].forEach(([x, y, s]) => {
        ell(x, y, s + 1, s * 0.7 + 0.8, '#0a0c08'); ell(x, y, s, s * 0.55 + 0.4, '#e0c040'); px(x, y, '#000'); px(x - 1, y - 1, '#fff2a0');
      });
      ell(24, 38, 9, 3, '#2a0808'); for (let x = 16; x <= 32; x += 2) { px(x, 36, '#c8c0a0'); px(x + 1, 40, '#c8c0a0'); }
      line(26, 41, 26, 46, '#3a4a2a'); px(26, 47, '#3a4a2a');
      [[6, 20, 7, 5], [34, 37, 8, 6], [13, 34, 6, 5]].forEach(([x, y, w, hh]) => {
        rect(x, y, w, hh, '#c8c0a8'); rect(x, y + hh - 1, w, 1, '#8a8270');
        for (let j = 1; j < hh - 1; j += 2) for (let i = 1; i < w - 1; i++) if (r() < 0.6) px(x + i, y + j, '#2a2420');
        px(x + 1, y + 1, '#a02020');
      });
      rim = '#1a2a10';
    } else if (type === 'statue') {   // 凝视者：裂开的石头面具，空洞的眼睛里一点红光，披着暗色兜帽
      const w = '#c8c4b8', s = '#a8a498', d = '#8a867a', hood = '#2a2626';
      ell(24, 42, 20, 10, hood, '#1a1616'); ell(24, 18, 13, 15, hood, '#1a1616');
      ell(24, 17, 9, 12, w, s); for (let y = 17; y < 29; y++) for (let x = 15; x < 34; x++) if (G[y][x] === w && y > 24) G[y][x] = s;
      for (let y = 5; y < 29; y++) for (let x = 28; x < 34; x++) if (G[y][x] === w || G[y][x] === s) G[y][x] = d;
      rect(19, 13, 3, 4, '#000'); rect(27, 13, 3, 4, '#000'); px(20, 15, '#c01010'); px(28, 15, '#c01010');
      line(24, 15, 24, 20, d); px(23, 20, d); px(25, 20, d); line(21, 24, 27, 24, '#3a3630');
      line(22, 5, 21, 9, '#5a564e'); line(21, 9, 23, 12, '#5a564e'); line(29, 18, 31, 24, '#5a564e'); line(18, 19, 17, 23, '#5a564e');
      for (let i = 0; i < 25; i++) { const x = 15 + r() * 18, y = 6 + r() * 22; if (G[y | 0][x | 0] === w || G[y | 0][x | 0] === s) px(x, y, r() < 0.5 ? '#b8b4a8' : '#d8d4c8'); }
      [[16, 24], [17, 25], [31, 9], [32, 10]].forEach(([x, y]) => px(x, y, '#4a5a3a'));   // 苔痕
      rect(23, 17, 1, 1, '#000'); line(20, 17, 19, 22, '#6a1010'); line(28, 17, 29, 21, '#6a1010');   // 从眼睛流下的痕
      rim = '#3a1010';
    } else if (type === 'peeper') {   // 窥洞者：躲在墙上破洞里的一团黑影，只露出一对圆圆的红眼睛和小黑手
      const br = '#3a2a20', brd = '#24180f', brl = '#4a3828';
      ell(24, 24, 23, 22, br, brd);
      for (let y = 2; y < 47; y += 4) for (let x = 0; x < 48; x++) if (G[y][x]) px(x, y, brd);
      for (let y = 2; y < 47; y += 4) for (let x = ((y / 4) % 2) * 5; x < 48; x += 10) for (let j = 1; j < 4; j++) if (G[y + j] && G[y + j][x]) px(x, y + j, brd);
      for (let i = 0; i < 30; i++) { const x = r() * 48, y = r() * 48; if (G[y | 0][x | 0]) px(x, y, brl); }
      // 参差不齐的破口
      for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = ((x - 24) / 16) ** 2 + ((y - 25) / 15) ** 2, j = Math.sin(x * 1.7 + y) * 0.12 + Math.sin(y * 2.3) * 0.1; if (d < 1 + j) px(x, y, '#000'); else if (d < 1.12 + j && G[y][x]) px(x, y, '#120a06'); }
      // 洞里只露出一团黑影：一对圆圆的红眼睛在偷看，两只小黑手扒着洞口下沿
      const sh = '#0e0a0a', shl = '#1c1414';
      ell(24, 31, 12, 11, sh); ell(24, 40, 15, 6, sh);
      for (let y = 21; y < 30; y++) px(13 + (y - 21) * 0.2, y, shl);       // 头顶一点点轮廓光
      ell(19, 28, 4, 4, '#300606'); ell(29, 28, 4, 4, '#300606');           // 眼睛周围的红晕
      ell(19, 28, 3, 3, '#e02a1a'); ell(29, 28, 3, 3, '#e02a1a');
      rect(17, 26, 4, 1, '#ff6a50'); rect(27, 26, 4, 1, '#ff6a50');
      rect(20, 27, 2, 3, '#000'); rect(30, 27, 2, 3, '#000');               // 眼珠往右边偷看
      px(20, 27, '#ffd8c8'); px(30, 27, '#ffd8c8');
      for (const hx of [15, 33]) {                                          // 小手扒在洞口下沿
        ell(hx, 40, 3, 2, '#2a201e');
        for (let k = 0; k < 3; k++) { const fx = hx - 2 + k * 2; rect(fx, 41, 1, 3, '#2a201e'); px(fx, 44, '#463834'); px(fx, 40, '#3a2e2a'); }
      }
      rim = '#2a0a0a';
        } else {                          // 谧影：几乎全黑的细长剪影，边缘像烟雾，两点白色的眼睛
      const b = '#040406', s = '#0e0e14';
      ell(24, 12, 6, 8, b); ell(24, 30, 9, 13, b); ell(24, 45, 15, 6, b);
      for (const k of [-1, 1]) { line(24 + k * 8, 22, 24 + k * 16, 40, b, 2); line(24 + k * 16, 40, 24 + k * 18, 47, s, 1); }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (G[y][x]) { if (r() < 0.06) G[y][x] = null; }
        else { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => G[y + dy] && G[y + dy][x + dx] && G[y + dy][x + dx] !== 'smoke'); if (nb && r() < 0.35) G[y][x] = 'smoke'; }
      }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (G[y][x] === 'smoke') G[y][x] = 'rgba(14,14,20,0.55)';
      px(22, 11, '#f0f0ff'); px(26, 11, '#f0f0ff'); px(22, 10, 'rgba(240,240,255,0.35)'); px(26, 10, 'rgba(240,240,255,0.35)');
      outline = null; rim = null;
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (G[y][x]) { ctx.fillStyle = G[y][x]; ctx.fillRect(x, y, 1, 1); }
      else if (outline) {
        const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => G[y + dy] && G[y + dy][x + dx]);
        if (nb) { ctx.fillStyle = rim && y < 30 && x < 24 ? rim : outline; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return c;
  }

  window.ART = { makeHoleEyes, THEMES, drawPortrait, makeTileset, makeCommon, makeVignette, mulberry, drawPlayerPreview };
})();
