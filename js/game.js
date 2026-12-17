/* THE LAST TRANSLATION —— 游戏主逻辑（Phaser 3） */
(function () {
  const D = window.GAME_DATA;
  const T = 32;                 // 每格 32px
  const VIEW_H = 360;           // 画面高度（宽度按手机比例自动算）
  const params = new URLSearchParams(location.search);
  const GOD = params.has('god');
  const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
  // 凝视者参数：detect 进入多近开始追你；lose 拉开多远才甩掉；speed 手电开着（但没照到它）时的速度；speedDark 手电关着/没电时的速度
  const STATUE = Object.assign({ detect: 300, lose: 520, speed: 52, speedDark: 60 }, D.monsters.statue);
  const INVULN = D.settings.invulnSeconds || 3;
  const m0Tint = t => t === 'wanderer' ? 0xffd040 : 0xff2020;
  const EASY = () => G.difficulty === 'easy';
  const BGM_BASE = [36.7, 34.6, 32.7, 30.9, 29.1];

  // ---------------- 存档 ----------------
  const G = { nickname: '', gender: 'm', difficulty: 'hard', level: 0, stats: { time: 0, wrong: 0, deaths: 0, notes: 0 }, clues: [], answers: [], notesFound: {} };
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // 这一局的题目顺序和密码字母（存进存档，继续游戏/重试都不变）
  function ensureRun() {
    const n = D.levels.length;
    const all = []; D.levels.forEach((L, l) => L.questions.forEach((_, q) => all.push([l, q])));
    if (!Array.isArray(G.qorder) || G.qorder.length !== all.length) G.qorder = D.shuffleQuestions === false ? all : shuffle(all);
    if (!Array.isArray(G.letters) || G.letters.length !== n) G.letters = shuffle(D.truth.word.split(''));
  }
  function levelQuestions(i) {
    ensureRun();
    return G.qorder.slice(i * 3, i * 3 + 3).map(([l, q], k) => Object.assign({}, D.levels[l].questions[q], { task: 'Question ' + (i * 3 + k + 1), _hints: D.levels[l].hints }));
  }
  // 记录每道题第一次作答是否答对（重试关卡不会重复计算）
  function markFirst(key, ok) { G.qFirst = G.qFirst || {}; if (!(key in G.qFirst)) G.qFirst[key] = !!ok; }
  function accuracy() { const total = D.levels.reduce((n, L) => n + L.questions.length, 0) + D.finalMission.questions.length; const ok = Object.values(G.qFirst || {}).filter(Boolean).length; return Math.round(ok / total * 100); }
  function persist() { try { localStorage.setItem('tlt_save', JSON.stringify(G)); } catch (e) { } }
  function loadSave() { try { return JSON.parse(localStorage.getItem('tlt_save') || 'null'); } catch (e) { return null; } }
  function resetG(nick, gender, difficulty) { [...D.levels.flatMap(L => L.questions), ...D.finalMission.questions].forEach(q => { if (q._order) q._order = null; });   // 新的一局：ABCD 重新打乱
  Object.assign(G, { nickname: nick, gender: gender || G.gender || 'm', difficulty: difficulty || 'hard', level: 0, hp: D.settings.maxHp, stats: { time: 0, wrong: 0, deaths: 0, notes: 0 }, clues: [], answers: [], notesFound: {}, qorder: null, letters: null, batEnd: null, batFor: null, batStart: null, qFirst: {}, testRun: false }); ensureRun(); }
  const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return String((s / 60) | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  // ---------------- 迷宫生成 ----------------
  // 每个迷宫格 = 3×3 地板 + 1 格墙（道路宽 3 格，方便绕开怪物）
  const CS = 4, FL = CS - 1;
  function genMaze(cw, ch, braid) {
    const W = cw * CS + 1, H = ch * CS + 1;
    const grid = []; for (let y = 0; y < H; y++) grid.push(new Array(W).fill(1));
    const adj = []; for (let i = 0; i < cw * ch; i++) adj.push([]);
    const id = (x, y) => y * cw + x;
    const carveCell = (cx, cy) => { for (let dy = 1; dy <= FL; dy++) for (let dx = 1; dx <= FL; dx++) grid[cy * CS + dy][cx * CS + dx] = 0; };
    const link = (ax, ay, bx, by) => {
      adj[id(ax, ay)].push(id(bx, by)); adj[id(bx, by)].push(id(ax, ay));
      if (bx !== ax) { const wx = Math.max(ax, bx) * CS; for (let dy = 1; dy <= FL; dy++) grid[ay * CS + dy][wx] = 0; }
      else { const wy = Math.max(ay, by) * CS; for (let dx = 1; dx <= FL; dx++) grid[wy][ax * CS + dx] = 0; }
    };
    const seen = new Array(cw * ch).fill(false);
    const stack = [[0, 0]]; seen[0] = true; carveCell(0, 0);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const opts = dirs.map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cw && ny < ch && !seen[id(nx, ny)]);
      if (!opts.length) { stack.pop(); continue; }
      const [nx, ny] = opts[(Math.random() * opts.length) | 0];
      seen[id(nx, ny)] = true; carveCell(nx, ny); link(x, y, nx, ny); stack.push([nx, ny]);
    }
    // 打通部分死路，制造环路，方便躲怪
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (adj[id(x, y)].length === 1 && Math.random() < braid) {
        const opts = dirs.map(([dx, dy]) => [x + dx, y + dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cw && ny < ch && !adj[id(x, y)].includes(id(nx, ny)));
        if (opts.length) { const [nx, ny] = opts[(Math.random() * opts.length) | 0]; link(x, y, nx, ny); }
      }
    }
    // 格子间 BFS 距离
    const dist = new Array(cw * ch).fill(-1); dist[0] = 0; const q = [0];
    while (q.length) { const c = q.shift(); for (const n of adj[c]) if (dist[n] < 0) { dist[n] = dist[c] + 1; q.push(n); } }
    return { grid, W, H, cw, ch, adj, dist };
  }

  // ---------------- 场景：启动 ----------------
  // 三种怪物的血脚印（白色像素图，用时染成血色）
  const MON_PRINT = {
    stalker: { gap: 30, side: 6, trail: 6, scale: 1.5 },   // 失语者：细长的手印，长指和尖爪
    wanderer: { gap: 17, side: 5, trail: 5, scale: 1.3 },   // 误译体：鼓胀的一团，周围溅着小点，方向乱七八糟
    statue: { gap: 9, side: 0, trail: 6, scale: 1.4 },      // 凝视者：没有脚，石座在地上拖出来的刮痕
  };
  function makeMonsterPrints(scene) {
    const pix = (key, rows) => {
      if (scene.textures.exists(key)) return;
      const h = rows.length, w = rows[0].length, t = scene.textures.createCanvas(key, w, h), c = t.context;
      c.fillStyle = '#fff';
      rows.forEach((r, y) => { for (let x = 0; x < w; x++) if (r[x] === '#') c.fillRect(x, y, 1, 1); else if (r[x] === '+') { c.globalAlpha = 0.55; c.fillRect(x, y, 1, 1); c.globalAlpha = 1; } });
      t.refresh();
    };
    pix('fp_stalker', [
      '..+.....+....',
      '..#.....#....',
      '..#..+..#..+.',
      '..#..#..#..#.',
      '..#..#..#..#.',
      '..#..#..#..#.',
      '..#..#..#..#.',
      '..#..#..#..#.',
      '..#..#..#..#.',
      '..#..#..#.#..',
      '..##.#..#.#..',
      '+..#.##.#.#..',
      '#..#..#.#.#..',
      '.#.##.####...',
      '.#..######...',
      '..#.######...',
      '..########...',
      '...######....',
      '....#####....',
      '....+###+....',
      '.....+.+.....',
    ]);
    pix('fp_statue', [
      '..+.....+..+..',
      '#######+.####.',
      '.+..+..........',
      '..............',
      '.+...+...+....',
      '..............',
      '.+..+.....+...',
      '####.#######+.',
      '..+....+......',
    ].map(r => r.padEnd(14, '.').slice(0, 14)));
    if (!scene.textures.exists('fp_wanderer')) {
      const t = scene.textures.createCanvas('fp_wanderer', 16 * 3, 16), c = t.context;
      for (let v = 0; v < 3; v++) {
        const ox = v * 16, cx = ox + 8 + (Math.random() - 0.5) * 2, cy = 8 + (Math.random() - 0.5) * 2, r0 = 3.6 + Math.random();
        const bumps = []; for (let i = 0; i < 4; i++) bumps.push([Math.random() * Math.PI * 2, 1 + Math.random() * 1.6]);
        c.fillStyle = '#fff';
        for (let y = 0; y < 16; y++) for (let x = ox; x < ox + 16; x++) {
          const ang = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy);
          let r = r0; bumps.forEach(([ba, bs]) => { r += bs * Math.max(0, Math.cos(ang - ba)) ** 6; });
          if (d < r) { c.globalAlpha = d > r - 1.2 ? 0.6 : 1; c.fillRect(x, y, 1, 1); }
        }
        c.globalAlpha = 1;
        for (let i = 0; i < 5 + Math.random() * 3; i++) {   // 周围溅出来的小点
          const ang = Math.random() * Math.PI * 2, d = r0 + 2.5 + Math.random() * 3;
          const x = Math.round(cx + Math.cos(ang) * d), y = Math.round(cy + Math.sin(ang) * d);
          if (x >= ox && x < ox + 16 && y >= 0 && y < 16) c.fillRect(x, y, Math.random() < 0.3 ? 2 : 1, 1);
        }
        t.add(String(v), 0, ox, 0, 16, 16);
      }
      t.refresh();
    }
  }

  class Boot extends Phaser.Scene {
    constructor() { super('Boot'); }
    create() {
      ART.makeCommon(this);
      ART.makeVignette(this, this.scale.width, this.scale.height);
      Flow.boot(this.game);
    }
  }

  // ---------------- 场景：标题背景 ----------------
  class Menu extends Phaser.Scene {
    constructor() { super('Menu'); }
    create() {
      const W = this.scale.width, H = this.scale.height;
      this.cameras.main.setBackgroundColor('#050304');
      for (let i = 0; i < 40; i++) {
        const m = this.add.image(Math.random() * W, Math.random() * H, 'mote').setAlpha(0.1 + Math.random() * 0.3).setScale(0.5 + Math.random()).setTint(0xc08060);
        this.tweens.add({ targets: m, y: m.y - 40 - Math.random() * 60, x: m.x + (Math.random() - 0.5) * 40, alpha: 0, duration: 4000 + Math.random() * 5000, repeat: -1, delay: Math.random() * 3000 });
      }
      this.eyes = this.add.image(W * 0.8, H * 0.7, 'items', 'eyes').setScale(1.5).setAlpha(0).setTint(0xff2020);
      this.time.addEvent({ delay: 3500, loop: true, callback: () => {
        this.eyes.setPosition(W * (0.1 + Math.random() * 0.8), H * (0.15 + Math.random() * 0.7)).setScale(1 + Math.random());
        this.tweens.add({ targets: this.eyes, alpha: { from: 0, to: 0.7 }, yoyo: true, duration: 600, hold: 500 });
      } });
      this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H);
    }
  }

  // ---------------- 场景：关卡 ----------------
  class Level extends Phaser.Scene {
    constructor() { super('Level'); }
    init(data) { this.decalAt = {}; this.retry = !!data.retry; this.index = data.index || 0; this.L = D.levels[this.index]; this.Qs = levelQuestions(this.index); }

    create() {
      const L = this.L, S = D.settings;
      const W = this.scale.width, H = this.scale.height;
      this.paused = true; this.ending = false;
      this.apple = this.wand = this.wandGlow = this.appleHop = this.torch = this.torchGlow = this.scepter = this.scepterGlow = this.cape = null; this.capeK = 0; this.capeT = 0; this.skinSt = 0; this.tearT = this.steamT = this.emberT = 0;   // 同一个场景换关时会重用，旧的小图已经被销毁
      this.cameras.main.setBackgroundColor('#000');
      this.events.once('shutdown', () => { this.events.off('postupdate', this.lateUpdate, this); SFX.stopDread(); });

      // --- 地图 ---
      const mz = genMaze(L.mazeW, L.mazeH, D.mazeBraid != null ? D.mazeBraid : 0.18);
      this.mz = mz; this.grid = mz.grid; this.MW = mz.W; this.MH = mz.H;
      const data = mz.grid.map((row, y) => row.map((v, x) => {
        if (v) return (y + 1 < mz.H && !mz.grid[y + 1][x]) ? (Math.random() < 0.8 ? 4 : 5 + ((Math.random() * 3) | 0)) : 3;
        const r = Math.random(); return r < 0.72 ? 0 : r < 0.92 ? 1 : 2;
      }));
      // 新墙面：一格蜘蛛网(10)、两格悬链线蜘蛛网(11+12)、破洞墙(13，下面那格地板变碎石 14，照样能走)
      this.webTiles = new Map(); this.wallHoles = [];
      const isFace = (x, y) => data[y] && data[y][x] === 4;
      const holeMax = 2 + Math.floor(mz.W * mz.H / 260);
      for (let y = 1; y < mz.H - 1; y++) for (let x = 1; x < mz.W - 1; x++) {
        if (!isFace(x, y)) continue;
        const r = Math.random();
        if (r < 0.045 && isFace(x + 1, y)) { data[y][x] = 11; data[y][x + 1] = 12; this.webTiles.set(y * mz.W + x, 1); this.webTiles.set(y * mz.W + x + 1, 1); }
        else if (r < 0.085) { data[y][x] = 10; this.webTiles.set(y * mz.W + x, 0.55); }   // 一格款只占左边半格
        else if (r < 0.105 && this.wallHoles.length < holeMax && !this.wallHoles.some(h => Math.abs(h.x - x) + Math.abs(h.y - y) < 8)) { data[y][x] = 13; data[y + 1][x] = 14; this.wallHoles.push({ x, y, t: 0, open: 0, look: 'c', blinkT: 2 + Math.random() * 3 }); }
      }
      // 普通墙面再随机换成两种变体（15、16），让同一关的墙更有变化
      for (let y = 0; y < mz.H; y++) for (let x = 0; x < mz.W; x++) if (data[y][x] === 4) { const r = Math.random(); if (r < 0.32) data[y][x] = 15; else if (r < 0.64) data[y][x] = 16; }
      // 同一排墙面最多连续 3 格一样，第 4 格换成别的样式
      const FACES = [4, 15, 16];
      for (let y = 0; y < mz.H; y++) { let run = 0;
        for (let x = 0; x < mz.W; x++) {
          const t = data[y][x], prev = x > 0 ? data[y][x - 1] : -1;
          if ([4, 5, 6, 7, 15, 16].includes(t) && t === prev) run++; else run = 1;
          if (run > 3) { const next = data[y][x + 1], opts = FACES.filter(f => f !== t && f !== next); data[y][x] = opts[(Math.random() * opts.length) | 0]; run = 1; }
        }
      }
      const tileKey = ART.makeTileset(this, L.theme); ART.makeHoleEyes(this);
      const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
      const ts = map.addTilesetImage('t', tileKey, T, T, 0, 0);
      this.layer = map.createLayer(0, ts, 0, 0).setDepth(0);
      this.layer.setCollision([3, 4, 5, 6, 7, 10, 11, 12, 13, 15, 16]);
      this.physics.world.setBounds(0, 0, mz.W * T, mz.H * T);

      // 地面装饰
      const decal = ['paper', 'crack', 'steps', 'blood', 'smear', 'bones', 'pool'];
      for (let y = 1; y < mz.H - 1; y++) for (let x = 1; x < mz.W - 1; x++) {
        if (!mz.grid[y][x] && Math.random() < 0.07) (this.decalAt || (this.decalAt = {}))[y * mz.W + x] = this.add.image(x * T + 16, y * T + 16, 'decals', decal[(Math.random() * (Math.random() < 0.5 ? 2 : 4)) | 0]).setAlpha(0.55).setTint(0x9a9090).setDepth(1).setFlipX(Math.random() < 0.5);
      }

      // --- 放置物品 ---
      const cellXY = c => ({ x: ((c % mz.cw) * CS + 1 + FL / 2) * T, y: (((c / mz.cw) | 0) * CS + 1 + FL / 2) * T });
      const cells = mz.adj.map((_, i) => i);
      const exitCell = cells.reduce((a, b) => mz.dist[b] > mz.dist[a] ? b : a, 0);
      const used = new Set([0, exitCell]);
      const cd = (a, b) => Math.abs(a % mz.cw - b % mz.cw) + Math.abs(((a / mz.cw) | 0) - ((b / mz.cw) | 0));
      const pickSpread = (n, pool) => {
        const out = [];
        for (let k = 0; k < n; k++) {
          let best = -1, bestS = -1;
          for (const c of pool) {
            if (used.has(c)) continue;
            const s = Math.min(...[...used, ...out].map(u => cd(c, u))) + (mz.adj[c].length === 1 ? 1.5 : 0) + Math.random();
            if (s > bestS) { bestS = s; best = c; }
          }
          if (best < 0) break; out.push(best); used.add(best);
        }
        return out;
      };
      const pageCells = pickSpread(3, cells.filter(c => mz.dist[c] >= 2));
      const randomFree = () => { const free = cells.filter(c => !used.has(c)); const c = free[(Math.random() * free.length) | 0]; if (c != null) used.add(c); return c; };

      this.pages = pageCells.map(c => {
        const p = cellXY(c);
        const img = this.add.image(p.x, p.y, 'items', 'page').setDepth(2);
        this.tweens.add({ targets: img, y: p.y - 3, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' });
        const glow = this.add.image(p.x, p.y, 'glow').setTint(0xffc070).setBlendMode('ADD').setDepth(101).setScale(1.2);
        this.tweens.add({ targets: glow, alpha: { from: 0.12, to: 0.32 }, yoyo: true, repeat: -1, duration: 1100 });
        return { kind: 'page', x: p.x, y: p.y, img, glow, done: false, cell: c };
      });
      // 答错后：译稿飞到地图另一个地方（远离玩家的空格子）
      this.pageSpot = (pg) => {
        const pl = this.player, free = cells.filter(c => !used.has(c) && mz.dist[c] >= 1);
        if (!free.length) return null;
        const far = free.map(c => { const q = cellXY(c); return { c, q, d: Math.hypot(q.x - pl.x, q.y - pl.y) }; }).sort((a, b) => b.d - a.d);
        const pick = far[(Math.random() * Math.max(1, Math.ceil(far.length * 0.4))) | 0];
        used.delete(pg.cell); used.add(pick.c); pg.cell = pick.c;
        return pick.q;
      };

      const ex = cellXY(exitCell);
      this.door = this.physics.add.staticImage(ex.x, ex.y, 'items', 'door').setDepth(2);
      this.door.body.setSize(28, 28);
      this.doorGlow = this.add.image(ex.x, ex.y, 'glow').setTint(0x60ff90).setBlendMode('ADD').setDepth(101).setAlpha(0).setScale(1.6);
      this.doorOpen = false;

      // 彩蛋信封
      this.notes = [];
      D.easterEggs.filter(e => e.level === this.index + 1).forEach(e => {
        const dead = cells.filter(c => !used.has(c) && mz.adj[c].length === 1);
        const c = dead.length ? dead[(Math.random() * dead.length) | 0] : randomFree();
        if (c == null) return; used.add(c);
        const p = cellXY(c); p.x += 12; p.y += 10;
        const img = this.add.image(p.x, p.y, 'items', 'note').setDepth(2);
        const glow = this.add.image(p.x, p.y, 'glow').setTint(0xd8a050).setBlendMode('ADD').setDepth(101).setAlpha(0.12).setScale(0.8);
        this.notes.push({ kind: 'note', x: p.x, y: p.y, img, glow, data: e });
      });

      // 道具
      this.items = [];
      const addItem = (frame, n) => { for (let i = 0; i < n; i++) { const c = randomFree(); if (c == null) return; const p = cellXY(c); p.x += (Math.random() - 0.5) * 24; p.y += (Math.random() - 0.5) * 24; const food = this.foodSkin(); this.items.push({ frame, img: (food ? this.add.image(p.x, p.y, 'food', food[frame]) : this.add.image(p.x, p.y, 'items', frame)).setDepth(2), x: p.x, y: p.y }); } };
      addItem('battery', (L.items && L.items.battery) || 0);
      addItem('medkit', (L.items && L.items.medkit) || 0);

      // --- 地板空洞 / 碎裂地板 ---
      // 只放在没有题目、道具、家具的格子里；不放在格子正中；每格最多 2 块；每条通道口至少留 2 格宽；放完检查整张图仍然连通
      const holeCells = new Set();
      {
        const HOLES = (D.floorHoles && D.floorHoles.holes || [3, 4, 5, 7, 10])[this.index] || 0;
        const CRACKS = EASY() ? 0 : ((D.floorHoles && D.floorHoles.cracked || [0, 0, 4, 8, 14])[this.index] || 0);
        const grid = mz.grid, MW = mz.W, MH = mz.H;
        const startT = [Math.floor(cellXY(0).x / T), Math.floor(cellXY(0).y / T)];
        const connected = this._connected = () => {
          const seen = new Uint8Array(MW * MH), q = [startT[1] * MW + startT[0]]; seen[q[0]] = 1; let n = 0;
          while (q.length) { const c = q.pop(); n++; const x = c % MW, y = (c / MW) | 0;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * MW + nx; if (!seen[k] && grid[ny][nx] === 0) { seen[k] = 1; q.push(k); } } }
          let tot = 0; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (grid[y][x] === 0) tot++;
          return n === tot;
        };
        const edgesOk = c => {
          const bx = (c % mz.cw) * CS + 1, by = ((c / mz.cw) | 0) * CS + 1;
          for (const nb of mz.adj[c]) {
            const dx = (nb % mz.cw) - (c % mz.cw), dy = ((nb / mz.cw) | 0) - ((c / mz.cw) | 0);
            let open = 0;
            for (let i = 0; i < FL; i++) {
              const x = dx > 0 ? bx + FL - 1 : dx < 0 ? bx : bx + i, y = dy > 0 ? by + FL - 1 : dy < 0 ? by : by + i;
              if (grid[y][x] === 0) open++;
            }
            if (open < 2) return false;
          }
          return true;
        };
        const place = (val, size) => {
          const pool = cells.filter(c => c !== 0 && c !== exitCell && !used.has(c) && !holeCells.has(c));
          for (let tries = 0; tries < 40 && pool.length; tries++) {
            const c = pool[(Math.random() * pool.length) | 0];
            const bx = (c % mz.cw) * CS + 1, by = ((c / mz.cw) | 0) * CS + 1, mid = [bx + 1, by + 1];
            const isMid = (x, y) => x === mid[0] && y === mid[1];
            let x0, y0; do { x0 = bx + ((Math.random() * FL) | 0); y0 = by + ((Math.random() * FL) | 0); } while (isMid(x0, y0));
            const tiles = [[x0, y0]];
            if (size === 2) {
              const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x0 + dx, y0 + dy]).filter(([x, y]) => x >= bx && x < bx + FL && y >= by && y < by + FL && !isMid(x, y));
              if (nb.length) tiles.push(nb[(Math.random() * nb.length) | 0]);
            }
            tiles.forEach(([x, y]) => grid[y][x] = 2);   // 连通检查时碎裂地板也当成空洞（塌了以后也要走得通）
            if (edgesOk(c) && connected()) { tiles.forEach(([x, y]) => grid[y][x] = val); holeCells.add(c); return tiles.length; }
            tiles.forEach(([x, y]) => grid[y][x] = 0);
          }
          return 0;
        };
        for (let i = 0; i < HOLES; i++) place(2, Math.random() < 0.5 ? 1 : 2);
        // 分散的碎裂地板：也会出现在路中间（包括格子中心和通道里），尽量不贴墙，彼此不挤在一起
        const blockedNear = (x, y, own) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = grid[y + dy] && grid[y + dy][x + dx]; if ((v === 2 || v === 3) && !own.some(([ox, oy]) => ox === x + dx && oy === y + dy)) return true; } return false; };
        const nearWall = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grid[y + dy][x + dx] === 1);
        const cellOfTile = (x, y) => { const cx = Math.floor((x - 0.5) / CS), cy = Math.floor((y - 0.5) / CS); return cy * mz.cw + cx; };
        const forbidden = new Set([0, exitCell, ...used]);
        const floorTiles = []; for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (grid[y][x] === 0 && !forbidden.has(cellOfTile(x, y))) floorTiles.push([x, y]);
        const placeCrack = size => {
          for (let tries = 0; tries < 60; tries++) {
            const [x0, y0] = floorTiles[(Math.random() * floorTiles.length) | 0];
            if (grid[y0][x0] !== 0 || (nearWall(x0, y0) && Math.random() < 0.75)) continue;
            const tiles = [[x0, y0]];
            if (size === 2) { const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x0 + dx, y0 + dy]).filter(([x, y]) => grid[y][x] === 0 && !forbidden.has(cellOfTile(x, y))); if (nb.length) tiles.push(nb[(Math.random() * nb.length) | 0]); }
            if (tiles.some(([x, y]) => blockedNear(x, y, tiles))) continue;
            tiles.forEach(([x, y]) => grid[y][x] = 3);
            if (connected()) { tiles.forEach(([x, y]) => holeCells.add(cellOfTile(x, y))); return tiles.length; }
            tiles.forEach(([x, y]) => grid[y][x] = 0);
          }
          return 0;
        };
        for (let left = CRACKS, guard = 0; left > 0 && guard < 40; guard++) left -= placeCrack(left >= 2 && Math.random() < 0.5 ? 2 : 1);
        // 密集区：在一格及相邻通道/格子里尽量多放（最多 9 格），每放一块都检查仍有路可走，自然形成弯弯曲曲的小路
        const ZONES = EASY() ? 0 : ((D.crackZones || [0, 0, 1, 1, 2])[this.index] || 0);
        for (let z = 0; z < ZONES; z++) {
          const pool = cells.filter(c => !forbidden.has(c) && !holeCells.has(c) && mz.adj[c].some(n => !forbidden.has(n) && !holeCells.has(n)));
          if (!pool.length) break;
          const c = pool[(Math.random() * pool.length) | 0], n2 = mz.adj[c].filter(n => !forbidden.has(n) && !holeCells.has(n))[0];
          const zone = [];
          [c, n2].forEach(cc => { const bx = (cc % mz.cw) * CS + 1, by = ((cc / mz.cw) | 0) * CS + 1; for (let y = by; y < by + FL; y++) for (let x = bx; x < bx + FL; x++) zone.push([x, y]); });
          const ax = c % mz.cw, ay = (c / mz.cw) | 0, bx2 = n2 % mz.cw, by2 = (n2 / mz.cw) | 0;
          for (let i = 0; i < FL; i++) zone.push(ax !== bx2 ? [Math.max(ax, bx2) * CS, ay * CS + 1 + i] : [ax * CS + 1 + i, Math.max(ay, by2) * CS]);
          Phaser.Utils.Array.Shuffle(zone);
          let n = 0;
          for (const [x, y] of zone) { if (n >= 9) break; if (grid[y][x] !== 0) continue; grid[y][x] = 3; if (connected()) n++; else grid[y][x] = 0; }
          holeCells.add(c); holeCells.add(n2);
        }
        for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
          if (grid[y][x] === 2 || grid[y][x] === 3) {
            const tl = this.layer.putTileAt(grid[y][x] === 2 ? 8 : 9, x, y); tl.rotation = ((Math.random() * 4) | 0) * Math.PI / 2; tl.flipX = Math.random() < 0.5;
            const dcl = this.decalAt[y * MW + x]; if (dcl) { dcl.destroy(); delete this.decalAt[y * MW + x]; }
          }
        }
        this.layer.setCollision([3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16]);
        this.crackTile = null; this.crackPending = [];
      }

      // --- 小水潭 / 小血潭（纯装饰，1×2 或 2×2 格）---
      this.puddles = [];
      {
        const PD = D.puddles || { water: [2, 2, 3, 3, 3], blood: [1, 2, 2, 3, 4] };
        const grid = mz.grid;
        const make = (kind, w, h) => {
          const key = `pud_${kind}_${w}_${h}_${(Math.random() * 3) | 0}`;
          if (!this.textures.exists(key)) {
            const px = 2, W2 = w * T / px, H2 = h * T / px, tex = this.textures.createCanvas(key, w * T, h * T), c = tex.context;
            const blobs = []; for (let i = 0; i < 3 + w * h; i++) blobs.push([W2 * (0.2 + Math.random() * 0.6), H2 * (0.2 + Math.random() * 0.6), Math.min(W2, H2) * (0.18 + Math.random() * 0.2)]);
            const base = kind === 'water' ? ['#1c2a32', '#2a3c46', '#5a7a88'] : ['#3a0606', '#5a0c0a', '#8a2a22'];
            for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
              let v = 0; blobs.forEach(([bx, by, r]) => { const dd = ((x - bx) ** 2 + (y - by) ** 2) / (r * r); v += Math.max(0, 1 - dd); });
              if (v > 0.35) { c.fillStyle = v > 0.9 ? base[1] : base[0]; c.fillRect(x * px, y * px, px, px); }
              else if (v > 0.25 && Math.random() < 0.5) { c.fillStyle = base[0]; c.fillRect(x * px, y * px, px, px); }
            }
            for (let i = 0; i < 4; i++) { const [bx, by] = blobs[i]; c.fillStyle = base[2]; c.fillRect(Math.round(bx) * px, Math.round(by - 1) * px, px * 2, px); }   // 反光
            tex.refresh();
          }
          return key;
        };
        const tryPlace = kind => {
          for (let t = 0; t < 40; t++) {
            const w = Math.random() < 0.5 ? 1 : 2, h = 2, flip = Math.random() < 0.5, ww = flip ? h : w, hh = flip ? w : h;
            const x = 1 + ((Math.random() * (mz.W - 2 - ww)) | 0), y = 1 + ((Math.random() * (mz.H - 2 - hh)) | 0);
            let ok = true;
            for (let yy = y; yy < y + hh && ok; yy++) for (let xx = x; xx < x + ww; xx++) if (grid[yy][xx] !== 0) { ok = false; break; }
            if (!ok || Phaser.Math.Distance.Between((x + ww / 2) * T, (y + hh / 2) * T, cellXY(0).x, cellXY(0).y) < 64) continue;
            if (this.puddles.some(p => x < p.x + p.w && x + ww > p.x && y < p.y + p.h && y + hh > p.y)) continue;
            const img = this.add.image(x * T, y * T, make(kind, ww, hh)).setOrigin(0).setDepth(1.1).setAlpha(kind === 'water' ? 0.75 : 0.85);
            this.puddles.push({ kind, x, y, w: ww, h: hh, img, rect: new Phaser.Geom.Rectangle(x * T + 4, y * T + 4, ww * T - 8, hh * T - 8) });
            return;
          }
        };
        for (let i = 0; i < (PD.water[this.index] || 0); i++) tryPlace('water');
        for (let i = 0; i < (PD.blood[this.index] || 0); i++) tryPlace('blood');
        if (!this.textures.exists('footprint')) { const ft = this.textures.createCanvas('footprint', 6, 10), fc = ft.context; fc.fillStyle = '#fff'; fc.fillRect(1, 0, 4, 5); fc.fillRect(0, 1, 6, 3); fc.fillRect(1, 6, 4, 4); ft.refresh(); }
        this.wet = null; this.footDist = 0; this.footSide = 1; this.footprints = [];
        makeMonsterPrints(this);
        this.monPrints = [];
      }

      // 地面摆设（不挡路，只是装饰）
      const PROPS = { library: ['books', 'desk', 'chair', 'candle', 'cabinet', 'files', 'books'], culture: ['candle', 'crate', 'skull', 'chair', 'desk', 'candle', 'plant'], hospital: ['bed', 'chair', 'cabinet', 'chairfall', 'files', 'bed'], lab: ['pc', 'pc', 'chair', 'cabinet', 'files', 'crate'], school: ['desk', 'chair', 'chairfall', 'books', 'plant'], forest: ['skull', 'crate', 'candle', 'plant'], void: ['candle', 'skull', 'books', 'files', 'candle', 'chairfall'] }[L.theme] || ['crate', 'chair'];
      this.candles = [];
      this.propBodies = this.physics.add.staticGroup();
      // 简单模式画面亮 30%：整体黑暗变淡，光照也更亮
      this.darkA = EASY() ? 0.93 : 0.985; this.lightK = EASY() ? 1.3 : 1;
      const SOLID = { desk: [26, 10, 3], pc: [26, 10, 3], cabinet: [18, 10, 8], bed: [24, 14, 4], crate: [20, 12, 6], books: [18, 6, 10] };
      cells.forEach(c => {
        if (c === 0 || holeCells.has(c) || Math.random() > 0.7) return;
        const n = Math.random() < 0.3 ? 2 : 1;
        let cellSolid = false;
        for (let k = 0; k < n; k++) {
          const cp = cellXY(c), cx = cp.x + (Math.random() < 0.5 ? -1 : 1) * 18, cy = cp.y + (Math.random() < 0.5 ? -1 : 1) * 16;
          const f = PROPS[(Math.random() * PROPS.length) | 0];
          const solid = SOLID[f] && !used.has(c) && !cellSolid && (!EASY() || Math.random() < 0.4);   // 简单模式：挡路家具减少约六成
          if (SOLID[f] && !solid) continue;
          if (solid) {
            // 挡路家具：不能贴着空洞/碎裂地板，放下后整张图（把碎裂地板当成已经塌掉）必须仍然走得通
            const [bw, bh, oy] = SOLID[f], zx0 = Math.floor((cx - bw / 2) / T), zx1 = Math.floor((cx + bw / 2 - 1) / T), zy0 = Math.floor((cy + oy - bh / 2) / T), zy1 = Math.floor((cy + oy + bh / 2 - 1) / T);
            const tl = []; let bad = false;
            for (let ty = zy0; ty <= zy1; ty++) for (let tx = zx0; tx <= zx1; tx++) {
              tl.push([tx, ty]);
              for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = mz.grid[ty + dy] && mz.grid[ty + dy][tx + dx]; if (v === 2 || v === 3) bad = true; }
            }
            if (bad) continue;
            const prev = tl.map(([tx, ty]) => mz.grid[ty][tx]); tl.forEach(([tx, ty]) => { if (mz.grid[ty][tx] === 0) mz.grid[ty][tx] = 1; });
            const ok = this._connected(); tl.forEach(([tx, ty], i) => mz.grid[ty][tx] = prev[i]);
            if (!ok) continue;
          }
          if (solid) cellSolid = true;   // 每格最多一件挡路家具，保证一定走得过去   // 有题目/道具的格子不放会挡路的大家具
          this.add.image(cx, cy, 'props', f).setDepth(1.5).setFlipX(Math.random() < 0.5).setTint(f === 'candle' ? 0xffffff : 0x8a8480);
          if (solid) { const [bw, bh, oy] = SOLID[f]; const z = this.add.zone(cx, cy + oy, bw, bh); this.propBodies.add(z); }
          if (f === 'candle') { const gl = this.add.image(cx, cy - 4, 'glow').setTint(0xffa040).setBlendMode('ADD').setDepth(101).setAlpha(0.2).setScale(0.9); this.candles.push(gl); }
        }
      });
      this.time.addEvent({ delay: 90, loop: true, callback: () => this.candles.forEach(g => g.setAlpha(0.14 + Math.random() * 0.1)) });

      // --- 主角 ---
      const st = cellXY(0); this.spawnXY = { x: st.x, y: st.y }; this.falling = false;
      this.pkey = 'player_' + (G.gender === 'f' ? 'f' : G.gender && this.textures.exists('player_' + G.gender) ? G.gender : 'm');
      this.player = this.physics.add.sprite(st.x, st.y, this.pkey, 'd0').setDepth(5);
      this.player.body.setSize(14, 12).setOffset(9, 19);
      this.player.setCollideWorldBounds(true);
      this.physics.add.collider(this.player, this.layer, null, (pl, tile) => tile.index !== 8);   // 空洞不挡主角：走进去会掉下去
      this.physics.add.collider(this.player, this.door);
      this.physics.add.collider(this.player, this.propBodies);
      ['d', 'u', 's'].forEach(d => { const k = this.pkey + d; if (!this.anims.exists(k)) this.anims.create({ key: k, frames: [{ key: this.pkey, frame: d + '0' }, { key: this.pkey, frame: d + '1' }], frameRate: 7, repeat: -1 }); });

      this.sprintMode = false; this.hp = Phaser.Math.Clamp(G.hp || S.maxHp, this.retry ? 3 : 1, S.maxHp); this.battery = this.startBattery(); this.stamina = 100; this.exhausted = false; this.lightOn = !this.sys.game.device.input.touch; this.aim = null; this.breathT = 1;
      this.facing = Math.PI / 2; this.timeLeft = L.timeLimit || 240; this.solved = 0; this.wrong = [0, 0, 0];
      this.cryTypes = [...new Set((this.L.monsters || []).map(m => m.type))]; this.cryT = 4 + Math.random() * 6; this.flickT = 0;
      this.invuln = 0; this.knock = null; this.stepT = 0; this.heartT = 0; this.grace = 4; this.alertT = 0;

      // --- 怪物 ---
      this.monsters = []; this.monsterCells = [];
      const far = cells.filter(c => !used.has(c) && mz.dist[c] >= Math.max(3, Math.floor(mz.dist[exitCell] * 0.45)));
      (L.monsters || []).forEach(spec => {
        for (let i = 0; i < (spec.count || 1); i++) {
          const pool = far.length ? far : cells.filter(c => c !== 0);
          // 尽量分散：选离其他怪物和起点最远的格子
          let bi = 0, bs = -1;
          pool.forEach((cc, i) => { const sc = Math.min(cd(cc, 0) * 0.7, ...this.monsterCells.map(u => cd(cc, u))) + Math.random() * 2; if (sc > bs) { bs = sc; bi = i; } });
          const c = pool.splice(bi, 1)[0]; this.monsterCells.push(c);
          const p = cellXY(c);
          const def = D.monsters[spec.type] || D.monsters.stalker;
          const type = def.behavior || spec.type;
          const key = 'mon_' + type;
          if (!this.anims.exists('m_' + type)) this.anims.create({ key: 'm_' + type, frames: [{ key, frame: '0' }, { key, frame: '1' }], frameRate: type === 'stalker' ? 6 : 3, repeat: -1 });
          const m = this.physics.add.sprite(p.x, p.y, key, '0').setDepth(4);
          m.body.setSize(14, 12).setOffset(9, 18);
          m.play('m_' + type);
          this.physics.add.collider(m, this.layer);
          const eyeGlow = this.add.image(p.x, p.y, 'glow').setTint(m0Tint(type)).setBlendMode('ADD').setDepth(101.5).setAlpha(0).setScale(0.55, 0.3);
          const eyes = this.add.image(p.x, p.y, 'items', 'eyes').setDepth(102).setAlpha(0).setBlendMode('ADD').setTint(m0Tint(type)).setScale(1, 0.75);
          Object.assign(m, { eyeGlow, type, def, state: 'wander', path: [], repath: 0, stun: 0, lostT: 0, target: null, eyes, lit: false });
          this.monsters.push(m);
        }
      });

      // --- 谧影：不伤人、不靠近，只在手电光里一闪而过 ---
      {
        const SH = D.shade || {};
        this.shadeOn = ((EASY() ? SH.easy : SH.hard) || []).includes(this.index + 1);
        this.darkSec = SH.darkSeconds || 10;
        this.darkTime = 0; this.shadeT = 8 + Math.random() * 6; this.creepT = 10 + Math.random() * 8; this.flickShadeCD = 0; this.shadeAnim = null; this.shadeOcc = null; this.shadeWet = 0; this.footN = 0;
        if (this.shadeOn) {
          if (!this.anims.exists('m_shade')) this.anims.create({ key: 'm_shade', frames: [{ key: 'mon_shade', frame: '0' }, { key: 'mon_shade', frame: '1' }], frameRate: 12, repeat: -1 });
          this.shade = this.add.sprite(0, 0, 'mon_shade', '0').setDepth(4.5).setVisible(false).setScale(1.15); this.shade.play('m_shade');
        }
      }
      this.physics.add.overlap(this.player, this.monsters, (pl, m) => this.touchMonster(m));

      // --- 黑暗与光 ---
      this.dark = this.add.renderTexture(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(100);
      this.lightG = this.make.graphics({ x: 0, y: 0 }, false);
      this.vig = this.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(150).setDisplaySize(W, H);
      this.redV = this.add.image(0, 0, 'redvignette').setOrigin(0).setScrollFactor(0).setDepth(151).setAlpha(0).setDisplaySize(W, H);
      this.flash = this.add.rectangle(0, 0, W, H, 0x900000).setOrigin(0).setScrollFactor(0).setDepth(152).setAlpha(0);
      this.guideG = this.add.graphics().setDepth(103);
      this.prompt = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: (this.sys.game.device.input.touch ? 16 : 12) + 'px', color: '#ffe0a0', stroke: '#000', strokeThickness: 3 }).setOrigin(0.5, 1).setDepth(104).setVisible(false);
      this.buildGuide();

      { const before = new Set(this.children.list); this.buildHud(); this.hudObjs = this.children.list.filter(o => !before.has(o)); }
      // 小地图（设置里开关）：只显示走过的地方
      this.seen = new Uint8Array(this.MW * this.MH);
      this.mini = this.add.graphics().setScrollFactor(0).setDepth(205);
      this.miniT = 0;
      this.buildControls();

      { const c0 = this.camTarget(); this.cameras.main.scrollX = c0.x; this.cameras.main.scrollY = c0.y; }
      this.events.on('postupdate', this.lateUpdate, this);
      this.lateUpdate();
      this.cameras.main.fadeIn(800);

      SFX.startBgm(BGM_BASE[this.index % BGM_BASE.length]);

      // 关卡标题 + 开场剧情
      const card = this.add.text(W / 2, H / 2 - 20, L.name + '\n' + (L.room || ''), { fontFamily: FONT, fontSize: '20px', color: '#e8d8c0', align: 'center', stroke: '#000', strokeThickness: 4, lineSpacing: 8 }).setOrigin(0.5).setScrollFactor(0).setDepth(300).setAlpha(0);
      this.tweens.add({ targets: card, alpha: 1, duration: 700, hold: 1300, yoyo: true, onComplete: async () => {
        card.destroy();
        if (!this.retry) await UI.dialog(L.intro, { scenes: L.introScenes, card: true });
        this.time.delayedCall(50, () => this.setPaused(false));
      } });
    }

    // ---------------- HUD ----------------
    buildHud() {
      const W = this.scale.width, D2 = 200;
      const k = this.sys.game.device.input.touch ? 1.25 : 1;   // 手机上 HUD 稍大
      this.hudK = k;
      const txt = (x, y, s, size, color) => this.add.text(x, y, s, { fontFamily: FONT, fontSize: Math.round((size || 13) * (size >= 18 ? Math.min(k, 1.3) : k)) + 'px', color: color || '#e0d4c0', stroke: '#000', strokeThickness: 3 }).setScrollFactor(0).setDepth(D2);
      this.add.rectangle(3, 3, 96 * k, 45 * k, 0x140e0c, 0.72).setOrigin(0).setStrokeStyle(1, 0x6a4a30, 0.8).setScrollFactor(0).setDepth(D2 - 1);
      this.hearts = [];
      for (let i = 0; i < D.settings.maxHp; i++) this.hearts.push(this.add.image((14 + i * 18) * k, 14 * k, 'items', 'heart').setScale(0.6 * k).setScrollFactor(0).setDepth(D2));
      (this.foodSkin() ? this.add.image(12 * k, 34 * k, 'food', this.foodSkin().battery) : this.add.image(12 * k, 34 * k, 'items', 'battery')).setScale(0.5 * k).setScrollFactor(0).setDepth(D2);
      this.barW = 62 * k;
      this.batBg = this.add.rectangle(22 * k, 31 * k, this.barW + 2, 6 * k, 0x000000, 0.7).setOrigin(0).setScrollFactor(0).setDepth(D2).setStrokeStyle(1, 0x555555);
      this.batBar = this.add.rectangle(22 * k + 1, 31 * k + 1, this.barW, 6 * k - 2, 0xe8d040).setOrigin(0).setScrollFactor(0).setDepth(D2);
      this.staBar = this.add.rectangle(22 * k + 1, 39 * k, this.barW, 2.5 * k, 0x70a0d0).setOrigin(0).setScrollFactor(0).setDepth(D2);
      this.timerTxt = txt(W / 2, 6, '', 18).setOrigin(0.5, 0);
      txt(W / 2, 28 * Math.min(k, 1.3), this.L.name, 10, '#a08a70').setOrigin(0.5, 0);
      txt(5, 50 * k, (EASY() ? '简单模式' : '困难模式') + (D.settings.devMode ? ' · 测试模式' : ''), 7, EASY() ? '#80c0ff' : '#ff8080');
      this.add.image(W - 92 * k, 16 * k, 'items', 'key').setScale(0.75 * k).setScrollFactor(0).setDepth(D2);
      this.keyTxt = txt(W - 78 * k, 7 * k, '0/3', 14);
      const pb = txt(W - 26 * k, 4, '≡', 22).setPadding(6, 0, 6, 4).setInteractive({ useHandCursor: true });
      pb.on('pointerdown', (p, lx, ly, e) => { e && e.stopPropagation && e.stopPropagation(); this.openPause(); });
      this.pauseBtn = pb;
    }

    // 屏幕比例改变（旋转手机、Safari 工具栏出现/消失）后重新排版
    relayout() {
      const W = this.scale.width, H = this.scale.height;
      // RenderTexture.resize 在 WebGL 下投影不更新，直接重建
      this.dark.destroy();
      this.dark = this.add.renderTexture(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(100);
      this.vig.setDisplaySize(W, H); this.redV.setDisplaySize(W, H); this.flash.setSize(W, H);
      (this.hudObjs || []).forEach(o => o.destroy());
      { const before = new Set(this.children.list); this.buildHud(); this.hudObjs = this.children.list.filter(o => !before.has(o)); }
      if (this.touch) {
        [this.joyBase, this.joyKnob, this.aimKnob, this.iconG].forEach(o => o && o.destroy());
        Object.values(this.btns || {}).forEach(b => { b.c.destroy(); b.t && b.t.destroy(); });
        this.aim = null; this.resetJoy && (this.joy.id = null);
        this.buildTouchUI();
      } else if (this.pcHint) this.pcHint.setPosition(W / 2, H - 6);
    }

    foodSkin() { const sk = window.SKINS && SKINS.get(G.gender); return sk && sk.foodItems && this.textures.exists('food') ? sk.foodItems : null; }   // 皮肤专属道具：{ battery, medkit, batText, medText }

    // 破洞墙里的红眼睛：玩家在洞前 6 格内待满 3 秒才睁开，眼珠跟着玩家左右看，离开后才闭上
    updateWallEyes(dt) {
      if (!this.wallHoles || !this.wallHoles.length) return;
      const pc = this.player.body.center;
      this.wallHoles.forEach(h => {
        const cx = h.x * T + T / 2, cy = h.y * T + T / 2;
        if (!h.img) h.img = this.add.image(cx, cy, 'hole_eyes', 'shut').setDepth(102).setVisible(false);
        const near = pc.y > cy && Phaser.Math.Distance.Between(pc.x, pc.y, cx, cy) <= 6 * T;
        if (near) h.t += dt; else { h.t = 0; }
        const want = near && h.t >= 3;
        if (want && !h.open) { h.open = 1; h.openT = 0; SFX.play('breath'); }
        if (!want && h.open) { h.open = 0; h.closeT = 0.18; }
        let f = 'shut';
        // 贴着破洞待满 8 秒：洞里的东西会抓你一下，扣半格血
        const stick = Math.abs(pc.x - cx) < T * 1.1 && pc.y > cy && pc.y - (h.y + 1) * T < T * 1.0;
        h.stick = stick ? (h.stick || 0) + dt : 0;
        if (h.stick > 5 && !h.warned) { h.warned = true; SFX.play('peeper'); }
        if (h.stick >= 8) { h.stick = 0; h.warned = false; if (!(this.invuln > 0) && !GOD) this.hurt(0.5, '破洞里伸出来的手抓住了你'); }
        if (h.open) {
          h.openT += dt;
          const dx = pc.x - cx; h.look = dx < -T * 0.6 ? 'l' : dx > T * 0.6 ? 'r' : 'c';
          h.blinkT -= dt; if (h.blinkT < -0.14) h.blinkT = 2 + Math.random() * 3.5;
          f = h.openT < 0.35 || h.blinkT < 0 ? 'half' : h.look;
        } else if (h.closeT > 0) { h.closeT -= dt; f = 'half'; }
        h.img.setFrame(f).setVisible(f !== 'shut');
      });
    }

    // 外交官头上的苹果跟着血量变：满血完整，每少 1 格多咬一口，最后只剩苹果核、没有苹果
    skinStage() {
      const sk = window.SKINS && SKINS.get(G.gender);
      if (!sk || !sk.stages || !this.player) return;
      const st = Phaser.Math.Clamp(D.settings.maxHp - Math.ceil(this.hp), 0, sk.stages - 1);
      if (sk.hopProp) {   // 苹果是单独的小图：人物本身用“没有苹果”的图
        if (!this.apple) { this.apple = this.add.image(0, 0, 'apple_prop', '0').setOrigin(0.5, 0).setDepth(5.05); this.appleSt = st; this.appleDist = 0; }
        if (st > this.appleSt) this.appleHop = { t: 0, dur: 0.7, amp: 18, n: 1, spin: true };   // 受伤：苹果跳起来再落回头上（补血不跳）
        this.appleSt = st; this.skinSt = st;
        if (st < 4) this.apple.setFrame(String(st));
      }
      this.skinSt = st;
      const key = 'player_' + sk.id + (sk.hopProp ? '~4' : st ? '~' + st : '');
      if (key === this.pkey || !this.textures.exists(key)) return;
      this.pkey = key;
      ['d', 'u', 's'].forEach(d => { const k = key + d; if (!this.anims.exists(k)) this.anims.create({ key: k, frames: [{ key, frame: d + '0' }, { key, frame: d + '1' }], frameRate: 7, repeat: -1 }); });
      const fr = this.player.frame ? this.player.frame.name : 'd0', playing = this.player.anims.isPlaying;
      this.player.setTexture(key, fr);
      if (playing) this.player.anims.play(key + (this.lastDir || 'd'), true);
    }

    // 皮肤小特效：苹果跟着头颠、受伤跳起；麋鹿 2 格喷气、1 格冒火星
    updateSkinFx(dt) {
      const pl = this.player;
      this.skinStage();
      if (this.apple) {
        if (this.appleSt >= 4) { this.apple.setVisible(false); }
        else {
          const v = pl.body ? Math.hypot(pl.body.velocity.x, pl.body.velocity.y) : 0;
          this.appleDist += v * dt;
          if (this.appleDist > 3 * T && !this.appleHop) { this.appleDist = 0; this.appleHop = { t: 0, dur: 0.5, amp: 4, n: 3 }; }   // 走一段路颠几下
          let oy = 0, ang = 0;
          const h = this.appleHop;
          if (h) { h.t += dt; const k = Math.min(1, h.t / h.dur); oy = -h.amp * Math.abs(Math.sin(Math.PI * h.n * k)) * (h.n > 1 ? 1 - 0.6 * k : 1); if (h.spin) ang = 360 * k; if (k >= 1) this.appleHop = null; }
          const sc = pl.scaleY, r = pl.rotation, top = -16 * sc + oy * sc;
          this.apple.setVisible(pl.visible).setAlpha(pl.alpha).setScale(pl.scaleX, sc).setFlipX(pl.flipX)
            .setPosition(pl.x - Math.sin(r) * top, pl.y + Math.cos(r) * top).setAngle(pl.angle + ang);
          if (h && h.spin) this.apple.setOrigin(0.5, 0.5).setPosition(this.apple.x, this.apple.y + 4 * sc); else this.apple.setOrigin(0.5, 0);
        }
      }
      if (G.gender === 'qianying' && this.textures.exists('qy_wand')) {   // 星星魔杖 = 手电：照明时往前指着发光，没电就不亮
        if (!this.wand) { this.wand = this.add.image(0, 0, 'qy_wand', 'dim').setOrigin(1.5 / 16, 8.5 / 16); this.wandGlow = this.add.image(0, 0, 'glow').setTint(0xffe890).setBlendMode('ADD').setDepth(101).setScale(0.35); this.wandA = -1.3; }
        const beam = this.lightOn && this.battery > 0, dir = this.lastDir || 'd', sx = pl.flipX ? -1 : 1, sc = pl.scaleY;
        const th = 1 - 0.06 * (this.skinSt || 0), hx = (dir === 's' ? (beam ? sx * 10 : -sx * 10) : dir === 'u' ? -11 : 11) * th, hy = 5;   // 手在身体外侧，魔杖不会挡住脸
        const want = beam ? this.facing : dir === 's' ? (sx > 0 ? -1.94 : -1.2) : dir === 'u' ? -1.9 : -1.25;
        this.wandA = Phaser.Math.Angle.RotateTo(this.wandA, want, 14 * dt);
        this.wand.setFrame(beam ? 'lit' : this.battery <= 0 ? 'dead' : 'dim').setPosition(pl.x + hx * sc, pl.y + hy * sc).setRotation(this.wandA)
          .setScale(0.65 * Math.abs(pl.scaleX), 0.65 * sc).setVisible(pl.visible).setAlpha(pl.alpha).setDepth(dir === 'u' && !beam ? 4.95 : 5.06);
        const tip = 11 * 0.65 * sc;
        this.wandGlow.setVisible(beam && pl.visible).setPosition(this.wand.x + Math.cos(this.wandA) * tip, this.wand.y + Math.sin(this.wandA) * tip).setAlpha((0.35 + 0.12 * Math.sin(this.time.now / 120)) * pl.alpha);
        // 3 格以下：眼泪一颗颗飞出来
        if (this.skinSt >= 2 && pl.visible && pl.alpha > 0.5 && dir !== 'u') {
          this.tearT = (this.tearT || 0) - dt;
          while (this.tearT <= 0) {
            this.tearT += this.skinSt >= 4 ? 0.09 : this.skinSt >= 3 ? 0.22 : 0.6;
            const side = dir === 's' ? sx : Math.random() < 0.5 ? -1 : 1, ex = dir === 's' ? sx * 4 : side * 3;
            const d = this.add.rectangle(pl.x + ex, pl.y - 5, 2, 2, Math.random() < 0.3 ? 0xc8ecff : 0x6ab8f0).setDepth(5.2);
            const fly = (this.skinSt >= 4 ? 10 + Math.random() * 10 : 3 + Math.random() * 5) * side;
            this.tweens.add({ targets: d, x: d.x + fly, duration: 450, ease: 'Quad.easeOut' });
            this.tweens.add({ targets: d, y: d.y + 10 + Math.random() * 6, alpha: 0, duration: 450, ease: 'Quad.easeIn', onComplete: () => d.destroy() });
          }
        }
      }
      const beamOn = this.lightOn && this.battery > 0, dir0 = this.lastDir || 'd', sx0 = pl.flipX ? -1 : 1, sc0 = pl.scaleY;
      const walking = !!(pl.body && Math.hypot(pl.body.velocity.x, pl.body.velocity.y) > 8);
      if (G.gender.startsWith('diplomat') && this.textures.exists('dip_torch')) {   // 外交官：中世纪火烛 = 手电
        if (!this.torch) { this.torch = this.add.image(0, 0, 'dip_torch', 'dim').setOrigin(7.5 / 16, 12 / 16); this.torchGlow = this.add.image(0, 0, 'glow').setTint(0xff9a30).setBlendMode('ADD').setDepth(101).setScale(0.5); this.torchA = 0; this.smokeT = 0; }
        const hx = dir0 === 's' ? 9 * sx0 : dir0 === 'u' ? -12 : 13, hy = dir0 === 's' ? 6 : 8;   // 手伸在身体外侧，火烛不会挡住脸
        const want = (beamOn ? 0.45 * Math.cos(this.facing) : 0) + (walking ? Math.sin(this.time.now / 140) * 0.08 : 0);   // 火焰永远朝上，只往照的方向稍微倾斜
        this.torchA = Phaser.Math.Angle.RotateTo(this.torchA, want, 8 * dt);
        const fr = beamOn ? 'lit' + (Math.floor(this.time.now / 110) % 3) : this.battery <= 0 ? 'dead' : 'dim';
        this.torch.setFrame(fr).setPosition(pl.x + hx * sc0, pl.y + hy * sc0).setRotation(this.torchA).setScale(0.62 * Math.abs(pl.scaleX), 0.62 * sc0)
          .setVisible(pl.visible).setAlpha(pl.alpha).setDepth(dir0 === 'u' ? 4.95 : 5.06);
        const tip = 10 * 0.62 * sc0;
        this.torchGlow.setVisible(pl.visible && this.battery > 0).setPosition(this.torch.x + Math.sin(this.torchA) * tip, this.torch.y - Math.cos(this.torchA) * tip)
          .setScale(beamOn ? 0.5 + 0.05 * Math.sin(this.time.now / 70) : 0.22).setAlpha((beamOn ? 0.5 + 0.12 * Math.sin(this.time.now / 53) : 0.3) * pl.alpha);
        if (pl.visible && this.battery > 0 && beamOn) {   // 火星往上飘
          this.smokeT -= dt;
          if (this.smokeT <= 0) { this.smokeT = 0.18 + Math.random() * 0.2; const e = this.add.rectangle(this.torchGlow.x + (Math.random() - 0.5) * 4, this.torchGlow.y - 2, 2, 2, Math.random() < 0.5 ? 0xffb030 : 0xff6a20).setDepth(5.2);
            this.tweens.add({ targets: e, y: e.y - 10 - Math.random() * 8, x: e.x + (Math.random() - 0.5) * 6, alpha: 0, duration: 600, onComplete: () => e.destroy() }); }
        } else if (pl.visible && this.battery <= 0) {   // 熄灭了：冒一缕烟
          this.smokeT -= dt;
          if (this.smokeT <= 0) { this.smokeT = 0.5 + Math.random() * 0.4; const e = this.add.rectangle(this.torchGlow.x, this.torchGlow.y + 2, 3, 3, 0x8a8a8a).setDepth(5.2).setAlpha(0.6);
            this.tweens.add({ targets: e, y: e.y - 14, x: e.x + (Math.random() - 0.5) * 8, scaleX: 2, scaleY: 2, alpha: 0, duration: 1100, onComplete: () => e.destroy() }); }
        }
      }
      if (G.gender === 'king_moose' && this.textures.exists('moose_scepter')) {
        // 国王权杖 = 手电：照明时杖头跟着光的方向转、红宝石发光；关灯时竖着拿；没电宝石变暗
        if (!this.scepter) { this.scepter = this.add.image(0, 0, 'moose_scepter', 'dim').setOrigin(4 / 16, 8.5 / 16); this.scepterGlow = this.add.image(0, 0, 'glow').setTint(0xff4060).setBlendMode('ADD').setDepth(101).setScale(0.35); this.scepterA = -1.4; }
        const hx = dir0 === 's' ? (beamOn ? 6 : -4) * sx0 : dir0 === 'u' ? -10 : 10, hy = dir0 === 's' ? 4 : 5;
        const want = beamOn ? this.facing : dir0 === 's' ? (sx0 > 0 ? -1.75 : -1.39) : -1.5;
        this.scepterA = Phaser.Math.Angle.RotateTo(this.scepterA, want, 12 * dt);
        this.scepter.setFrame(beamOn ? 'lit' : this.battery <= 0 ? 'dead' : 'dim').setPosition(pl.x + hx * sc0, pl.y + hy * sc0).setRotation(this.scepterA)
          .setScale(0.7 * Math.abs(pl.scaleX), 0.7 * sc0).setVisible(pl.visible).setAlpha(pl.alpha).setDepth(dir0 === 'u' && !beamOn ? 4.95 : 5.06);
        const tip = 9.5 * 0.7 * 2 * sc0;
        this.scepterGlow.setVisible(beamOn && pl.visible).setPosition(this.scepter.x + Math.cos(this.scepterA) * tip, this.scepter.y + Math.sin(this.scepterA) * tip)
          .setAlpha((0.45 + 0.12 * Math.sin(this.time.now / 110)) * pl.alpha);
        // 走路时披风飘起来（越快飘得越快）
        if (!this.cape) this.cape = this.add.image(0, 0, 'moose_cape', 's0');
        this.capeK = Phaser.Math.Clamp(this.capeK + (walking ? 4 : -3) * dt, 0, 1);
        if (walking) this.capeT += dt * (this.sprinting ? 13 : 8);
        const fd = (pl.frame && pl.frame.name || dir0)[0], cf = fd + (Math.floor(this.capeT) % 3);   // 跟着人物当前显示的方向，不会错位
        this.cape.setFrame(cf).setPosition(pl.x, pl.y).setScale(pl.scaleX, pl.scaleY).setFlipX(pl.flipX)
          .setVisible(pl.visible && this.capeK > 0.05).setAlpha(pl.alpha * this.capeK).setDepth(fd === 'u' ? 5.04 : 4.96);
      }
      if (G.gender === 'king_moose' && this.skinSt >= 3 && pl.visible && pl.alpha > 0.5) {
        const dir = this.lastDir || 'd', sx = pl.flipX ? -1 : 1;
        this.steamT = (this.steamT || 0) - dt;
        if (this.steamT <= 0 && dir !== 'u') {
          this.steamT = 1.1 + Math.random() * 0.5;
          const puffs = dir === 's' ? [[sx * 12, -4, sx]] : [[-5, -3, -1], [5, -3, 1]];
          puffs.forEach(([ox, oy, dx]) => { const s = this.add.rectangle(pl.x + ox, pl.y + oy, 3, 3, 0xe8e8e8).setDepth(5.2).setAlpha(0.9);
            this.tweens.add({ targets: s, x: s.x + dx * 12, y: s.y - 5, scaleX: 2.6, scaleY: 2.6, alpha: 0, duration: 650, ease: 'Quad.easeOut', onComplete: () => s.destroy() }); });
        }
        if (this.skinSt >= 4) {
          this.emberT = (this.emberT || 0) - dt;
          while (this.emberT <= 0) {
            this.emberT += 0.08;
            const cols = [0xff5a20, 0xffb030, 0xffd848], e = this.add.rectangle(pl.x + (Math.random() - 0.5) * 26, pl.y + 4 + Math.random() * 12, 2, 2, cols[(Math.random() * 3) | 0]).setDepth(5.2);
            this.tweens.add({ targets: e, y: e.y - 18 - Math.random() * 14, x: e.x + (Math.random() - 0.5) * 8, alpha: 0, duration: 700 + Math.random() * 300, onComplete: () => e.destroy() });
          }
        }
      }
    }

    updateHud() {
      this.skinStage();
      this.hearts.forEach((h, i) => h.setFrame(this.hp >= i + 1 ? 'heart' : this.hp > i ? 'heart_half' : 'heart_empty'));
      this.batBar.width = this.barW * Phaser.Math.Clamp(this.battery / 100, 0, 1);
      this.batBar.fillColor = this.battery < 25 ? 0xd04030 : 0xe8d040;
      this.staBar.width = this.barW * Phaser.Math.Clamp(this.stamina / 100, 0, 1);
      this.timerTxt.setText(fmtTime(this.timeLeft));
      this.timerTxt.setColor(this.timeLeft < 30 && (this.time.now % 1000) < 500 ? '#ff4040' : '#e0d4c0');
      this.keyTxt.setText(this.solved + '/3');
    }

    // ---------------- 操控 ----------------
    buildControls() {
      const W = this.scale.width, H = this.scale.height;
      this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,SHIFT,F,ESC,P');
      this.input.keyboard.on('keydown-E', () => this.interact());
      this.input.keyboard.on('keydown-SPACE', () => this.interact());
      this.input.keyboard.on('keydown-F', () => this.toggleLight());
      this.input.keyboard.on('keydown-ESC', () => this.openPause());
      this.input.keyboard.on('keydown-P', () => this.openPause());
      this.touch = this.sys.game.device.input.touch;
      this.joy = { id: null, x: 0, y: 0, vx: 0, vy: 0 };
      this.sprintHeld = null;
      if (!this.touch) {
        this.input.on('pointermove', () => { this.mouseAim = true; });
        this.pcHint = this.add.text(W / 2, H - 6, 'WASD 移动 · 鼠标 控制手电方向 · E/空格 互动 · Shift 冲刺 · F 开关手电 · Esc/P 暂停', { fontFamily: FONT, fontSize: '10px', color: '#6a6058' }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(200);
        return;
      }
      this.input.addPointer(3);
      this.buildTouchUI();
      this.bindTouch();
    }
    buildTouchUI() {
      const W = this.scale.width, H = this.scale.height;
      const D3 = 300;
      // Soul Knight 式摇杆：固定在左下角，手指按在屏幕左半边任意位置都能控制
      this.joy.x = 80; this.joy.y = H - 80; this.joy.R = 50;
      this.joyBase = this.add.circle(this.joy.x, this.joy.y, this.joy.R, 0x000000, 0.35).setStrokeStyle(2, 0xffffff, 0.22).setScrollFactor(0).setDepth(D3);
      this.joyKnob = this.add.circle(this.joy.x, this.joy.y, 20, 0xd8d8d8, 0.55).setScrollFactor(0).setDepth(D3);
      const mk = (x, y, r, label, color) => {
        const c = this.add.circle(x, y, r, 0x000000, 0.35).setStrokeStyle(2, color, 0.55).setScrollFactor(0).setDepth(D3);
        const t = label ? this.add.text(x, y, label, { fontFamily: FONT, fontSize: (r > 30 ? 13 : 11) + 'px', color: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(D3).setAlpha(0.75) : null;
        return { x, y, r, c, t, color };
      };
      // 右手：手电（按住开灯 + 拖动瞄准，松手关灯）、互动、冲刺（点一下锁定，再点解除）
      this.btns = {
        light: mk(W - 116, H - 74, 46, '', 0xffd070),
        act: mk(W - 40, H - 136, 22, '互动', 0xff8080),
        run: mk(W - 36, H - 44, 20, '', 0x80b0ff),
      };
      const ig = this.iconG = this.add.graphics().setScrollFactor(0).setDepth(D3 + 1);
      { const b = this.btns.light; ig.fillStyle(0xffe0a0, 0.75); ig.fillRect(b.x - 14, b.y - 4, 12, 8); ig.fillStyle(0xffe0a0, 0.3); ig.fillTriangle(b.x - 2, b.y - 5, b.x + 16, b.y - 13, b.x + 16, b.y + 13); ig.fillTriangle(b.x - 2, b.y - 5, b.x + 16, b.y + 13, b.x - 2, b.y + 5); }
      { const b = this.btns.run; ig.fillStyle(0xbcd4ff, 0.85); ig.fillPoints([{ x: b.x + 3, y: b.y - 11 }, { x: b.x - 6, y: b.y + 2 }, { x: b.x, y: b.y + 2 }, { x: b.x - 3, y: b.y + 11 }, { x: b.x + 6, y: b.y - 2 }, { x: b.x, y: b.y - 2 }], true); }
      this.aimKnob = this.add.circle(this.btns.light.x, this.btns.light.y, 18, 0xffe0a0, 0.4).setScrollFactor(0).setDepth(301).setVisible(false);
      if (this.sprintMode) this.btns.run.c.setFillStyle(0x3060c0, 0.6);
    }
    bindTouch() {
      const W = () => this.scale.width;
      this.input.on('pointerdown', p => {
        if (this.paused) return;
        for (const k in this.btns) {
          const b = this.btns[k];
          if (Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) <= b.r + 10) {
            if (k === 'act') { b.c.setFillStyle(0x000000, 0.6); this.time.delayedCall(120, () => b.c.setFillStyle(0x000000, 0.35)); this.interact(); }
            if (k === 'light') this.startAim(p);
            if (k === 'run') this.toggleSprint();
            return;
          }
        }
        if (p.x < W() * 0.5 && this.joy.id === null) {
          this.joy.id = p.id; this.joyMove(p);
        }
      });
      this.input.on('pointermove', p => { if (p.id === this.joy.id) this.joyMove(p); if (this.aim && p.id === this.aim.id) this.moveAim(p); });
      const up = p => {
        if (this.aim && p.id === this.aim.id) this.endAim();
        if (p.id === this.joy.id) this.resetJoy();
      };
      this.input.on('pointerup', up); this.input.on('pointerupoutside', up);
    }
    toggleSprint() {
      this.sprintMode = !this.sprintMode; SFX.play('click');
      const b = this.btns.run; b.c.setFillStyle(this.sprintMode ? 0x3060c0 : 0x000000, this.sprintMode ? 0.6 : 0.35);
      UI.toast(this.sprintMode ? '冲刺模式：开' : '冲刺模式：关', 900);
    }
    joyMove(p) {
      let dx = p.x - this.joy.x, dy = p.y - this.joy.y; const d = Math.hypot(dx, dy), R = this.joy.R;
      if (d > R) { dx *= R / d; dy *= R / d; }
      this.joyKnob.setPosition(this.joy.x + dx, this.joy.y + dy);
      const m = d < 6 ? 0 : Math.min(1, 0.6 + d / 25);
      this.joy.vx = d ? dx / Math.hypot(dx, dy) * m : 0; this.joy.vy = d ? dy / Math.hypot(dx, dy) * m : 0;
    }
    startAim(p) {
      if (this.battery <= 0) { UI.toast('手电没电了…找找电池'); return; }
      this.aim = { id: p.id, angle: null }; this.lightOn = true; SFX.play('click');
      this.aimKnob.setVisible(true); this.moveAim(p);
    }
    moveAim(p) {
      const b = this.btns.light; let dx = p.x - b.x, dy = p.y - b.y; const d = Math.hypot(dx, dy), R = 46;
      if (d > R) { dx *= R / d; dy *= R / d; }
      this.aimKnob.setPosition(b.x + dx, b.y + dy);
      this.aim.angle = d > 10 ? Math.atan2(dy, dx) : null;
    }
    endAim() {
      if (!this.aim) return;
      this.aim = null; if (this.lightOn) SFX.play('click'); this.lightOn = false;
      if (this.aimKnob) this.aimKnob.setVisible(false).setPosition(this.btns.light.x, this.btns.light.y);
    }
    resetJoy() { this.joy.id = null; this.joy.vx = this.joy.vy = 0; if (this.joyKnob) this.joyKnob.setPosition(this.joy.x, this.joy.y); }

    setPaused(p) {
      this.paused = p;
      // 暂停（答题/对话）时让键盘可以正常打字，不被游戏的 WASD/空格 拦截
      if (this.input.keyboard) { if (p) this.input.keyboard.disableGlobalCapture(); else this.input.keyboard.enableGlobalCapture(); }
      if (p) { this.physics.pause(); this.resetJoy(); if (this.aimKnob) this.endAim(); this.sprintHeld = null; this.player.anims.stop(); }
      else this.physics.resume();
    }

    async openPause() {
      if (this.paused || this.ending) return;
      this.setPaused(true);
      const r = await UI.settings(true);
      if (r === 'quit') { persist(); Flow.toTitle(); return; }
      this.setPaused(false);
    }

    toggleLight() {
      if (this.paused) return;
      if (!this.lightOn && this.battery <= 0) { UI.toast('手电没电了…找找电池'); return; }
      this.lightOn = !this.lightOn; SFX.play('click');
    }

    // ---------------- 主循环 ----------------
    update(time, delta) {
      this.updateSkinFx(Math.min(delta, 50) / 1000);   // 暂停（对话/答题）时苹果也要留在头上
      if (this.paused) { this.player.setVelocity(0, 0); this.monsters.forEach(m => m.setVelocity(0, 0)); return; }
      const dt = Math.min(delta, 50) / 1000;
      this.timeLeft -= dt; G.stats.time += dt; this.grace -= dt; this.invuln -= dt; this.alertT -= dt;
      if (this.timeLeft <= 0) { this.die('系统锁定：时间耗尽'); return; }

      // 输入
      const k = this.keys;
      let vx = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
      let vy = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
      if (vx || vy) { const l = Math.hypot(vx, vy); vx /= l; vy /= l; } else { vx = this.joy.vx; vy = this.joy.vy; }
      if (this.falling) { vx = 0; vy = 0; this.knock = null; }
      const moving = Math.hypot(vx, vy) > 0.05;
      const wantRun = (k.SHIFT.isDown || this.sprintMode) && moving;
      if (this.stamina <= 0) this.exhausted = true;
      if (this.exhausted && this.stamina >= 40) this.exhausted = false;   // 体力耗尽后要回到 40% 才能再冲刺
      this.sprinting = wantRun && !this.exhausted;
      this.stamina = Phaser.Math.Clamp(this.stamina + (this.sprinting ? (EASY() ? -16 : -32) : 16) * dt, 0, 100);
      const speed = this.sprinting ? 165 : 108;
      // 贴着蜘蛛网墙走：被丝黏住，慢下来
      { const pc = this.player.body.center, tx = Math.floor(pc.x / T), ty = Math.floor(pc.y / T), wv = this.webTiles && this.webTiles.get((ty - 1) * this.MW + tx), inWeb = !!wv && pc.y - ty * T < T * 0.75 && pc.x - tx * T < T * wv + 4;
        if (inWeb && !this.inWeb) { this.inWeb = true; if (!this.webToast) { this.webToast = true; UI.toast('被蜘蛛网黏住了…'); } } else if (!inWeb) this.inWeb = false; }
      const webK = this.inWeb ? 0.55 : 1;
      let bx = vx * speed * webK, by = vy * speed * webK;
      if (this.knock) { bx += this.knock.x; by += this.knock.y; this.knock.x *= 0.85; this.knock.y *= 0.85; if (Math.hypot(this.knock.x, this.knock.y) < 5) this.knock = null; }
      this.player.setVelocity(bx, by);
      if (!this.falling) { const pc = this.player.body.center, gt = this.grid[Math.floor(pc.y / T)]; if (gt && gt[Math.floor(pc.x / T)] === 2) this.fallIntoHole(); }

      let aimAngle = null;
      if (this.aim && this.aim.angle !== null) aimAngle = this.aim.angle;
      else if (!this.touch && this.mouseAim) { const mp = this.input.activePointer, e = this.eye(), c = this.cameras.main; aimAngle = Math.atan2(mp.y - (e.y - c.scrollY), mp.x - (e.x - c.scrollX)); }
      if (aimAngle !== null) this.facing = Phaser.Math.Angle.RotateTo(this.facing, aimAngle, 18 * dt);
      else if (moving) this.facing = Phaser.Math.Angle.RotateTo(this.facing, Math.atan2(vy, vx), 10 * dt);
      if (moving) {
        const ax = Math.abs(vx), ay = Math.abs(vy);
        const dir = ay > ax ? (vy > 0 ? 'd' : 'u') : 's';
        if (dir === 's') this.player.setFlipX(vx < 0);
        this.player.anims.play(this.pkey + dir, true); this.lastDir = dir;
        this.player.anims.timeScale = this.sprinting ? 1.6 : 1;
        if (this.hp <= 2) { this.dripT = (this.dripT || 0) - dt; if (this.dripT <= 0) { this.bleed(false); this.dripT = this.hp <= 1 ? 0.5 : 0.9; } }
        this.updateFootprints(dt);
        this.stepT -= dt;
        if (this.stepT <= 0) { SFX.play('step', this.sprinting ? 1.3 : 0.8); this.stepT = this.sprinting ? 0.24 : 0.36; }
      } else { this.player.anims.stop(); }

      this.updateShade(dt);
      this.updateWallEyes(dt);
      // 手电
      if (this.lightOn) { this.battery -= (EASY() ? D.settings.batteryDrainPerSec * 0.5 : 100 / (100 / D.settings.batteryDrainPerSec + 3)) * dt; if (this.battery <= 0) { this.battery = 0; this.lightOn = false; this.aim = null; if (this.aimKnob) this.aimKnob.setVisible(false); UI.toast('手电没电了！'); SFX.play('click'); } }

      // 物品拾取
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        if (Phaser.Math.Distance.Between(it.x, it.y, this.player.x, this.player.y + 6) < 20) {
          if (it.frame === 'battery') { this.battery = Math.min(100, this.battery + 45); UI.toast(this.foodSkin() ? this.foodSkin().batText : '电池 +45%'); }
          if (it.frame === 'medkit') { if (this.hp >= D.settings.maxHp) continue; this.hp = Math.min(D.settings.maxHp, this.hp + 1); UI.toast(this.foodSkin() ? this.foodSkin().medText : '血量 +1'); }
          SFX.play('pickup'); it.img.destroy(); this.items.splice(i, 1);
        }
      }

      this.updateCracks();

      // 怪物
      let nearest = 9999;
      this.monsters.forEach(m => { this.updateMonster(m, dt); this.monsterPrints(m); nearest = Math.min(nearest, Phaser.Math.Distance.Between(m.x, m.y, this.player.x, this.player.y)); });
      // 心跳：血量越低越快越响；怪物越近也越快。取两者中更紧张的那个
      const HB = { 5: [1.5, 0.22], 4: [1.2, 0.35], 3: [0.85, 0.55], 2: [0.62, 0.75], 1: [0.42, 1.0] }[Math.max(1, Math.min(5, Math.ceil(this.hp)))];
      let hbInt = HB[0], hbVol = HB[1];
      if (nearest < 320) { const f = 1 - nearest / 320; hbInt = Math.min(hbInt, 1.3 - f * 0.9); hbVol = Math.max(hbVol, 0.4 + f * f * 1.8 + f * 0.6); }
      // 怪物叫声：本关有哪种怪物就随机放哪种的叫声；一次只叫一种，叫完全部要等一段时间
      this.cryT -= dt;
      if (this.cryT <= 0 && this.cryTypes.length && !this.ending) {
        const k = this.cryTypes[(Math.random() * this.cryTypes.length) | 0];
        SFX.cry(k, 0.45 + Math.random() * 0.35, Math.random() * 1.6 - 0.8);
        this.cryT = D.settings.monsterCryGap[0] + Math.random() * (D.settings.monsterCryGap[1] - D.settings.monsterCryGap[0]);
      }
      this.heartT -= dt;
      if (this.heartT <= 0) { SFX.play('heart', hbVol); this.heartT = hbInt; }
      // 喘气：4 格血开始
      this.breathT -= dt;
      if (this.hp <= 4 && this.breathT <= 0) { const lv = 5 - Math.max(1, Math.ceil(this.hp)); SFX.play('breath', 0.4 + lv * 0.18); this.breathT = [0, 3.2, 2.4, 1.7, 1.15][lv] * (this.sprinting ? 0.7 : 1); }
      // 1 格血：恐怖音效
      if (this.hp <= 1) SFX.startDread(); else SFX.stopDread();
      this.redV.setAlpha(Math.max(this.hp <= 1 ? 0.35 + Math.sin(time / 200) * 0.15 : 0, nearest < 200 ? (1 - nearest / 200) * 0.45 : 0));

      // 出口
      if (this.doorOpen && Phaser.Math.Distance.Between(this.door.x, this.door.y, this.player.x, this.player.y) < 30) this.clearLevel();
    }

    // ---------------- 视线与光照 ----------------
    // 谧影：①开着手电时偶尔从光的最远处或手电前面极快地闪过（从前面闪过会挡住光）
    //       ②很久没开手电（没开或没电）后，再亮起的一瞬间，它就站在光的中间，然后一下子闪走
    updateShade(dt) {
      if (!this.shadeOn) return;
      const beam = this.lightOn && this.battery > 0;
      const A = this.shadeAnim;
      if (A) {
        A.t += dt;
        if (A.creep) {   // 摸黑时：慢慢靠近到身边微光的最外圈；玩家不动它就一直站着看，玩家一动（以为被发现了）或开灯就极快闪走
          const pl = this.player, ang = A.ang, moved = Math.hypot(pl.body.velocity.x, pl.body.velocity.y) > 5;
          if (A.t < A.inT) {
            const dist = 120 - (120 - 58) * (A.t / A.inT);
            A.x = pl.x + Math.cos(ang) * dist; A.y = pl.y + Math.sin(ang) * dist;
          }
          const watching = A.t >= A.inT;
          if (beam || (watching && moved) || (!watching && moved && A.t > A.inT * 0.6)) {
            this.shade.setVisible(false); this.shadeAnim = null;
            if (A.t > A.inT * 0.5) { this.dropShadePrints(A.x, A.y, A.away); SFX.play('whoosh', 0.7); }
            return this.updateShadeTail(dt, beam);
          }
          this.shade.setPosition(A.x, A.y).setVisible(true).setFlipX(pl.x > A.x);
          return this.updateShadeTail(dt, beam);
        }
        const k = A.t < A.hold ? 0 : Math.min(1, (A.t - A.hold) / A.dur);
        const x = A.from.x + (A.to.x - A.from.x) * k, y = A.from.y + (A.to.y - A.from.y) * k;
        this.shade.setPosition(x, y).setVisible(true).setFlipX(A.to.x < A.from.x);
        this.shadeOcc = A.occ ? { x, y: y - 4, r: 9 } : null;
        if (A.vanish) { if (A.t > A.dur) { this.shade.setVisible(false); this.shadeAnim = null; this.shadeOcc = null; } }
        else if (k >= 1) { this.shade.setVisible(false); this.shadeAnim = null; this.shadeOcc = null; if (A.prints !== false) this.dropShadePrints(A.to.x, A.to.y, Math.atan2(A.to.y - A.from.y, A.to.x - A.from.x)); }
      }
      return this.updateShadeTail(dt, beam);
    }
    updateShadeTail(dt, beam) {
      if (!beam) {
        this.darkTime += dt;
        this.creepT -= dt;
        if (this.creepT <= 0 && !this.shadeAnim && this.darkTime > 3) {
          this.creepT = 14 + Math.random() * 10;
          const pl = this.player; let ang = 0, best = -1;
          for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, d = this.castRay(pl.x, pl.y, a, 130, 0); if (d > best) { best = d; ang = a; } }
          if (best >= 100) this.shadeAnim = { t: 0, creep: true, ang, inT: 2.6, away: ang + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2 };
        }
        return;
      }
      const e = this.eye(), a = this.facing, R = this.lightRange(), ray = this.castRay(e.x, e.y, a, R, 0);
      const at = d => ({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d + 4 });
      const perp = (p, s) => ({ x: p.x + Math.cos(a + Math.PI / 2) * s, y: p.y + Math.sin(a + Math.PI / 2) * s });
      if (this.darkTime >= this.darkSec && !this.shadeAnim && ray > 60) {
        const c = at(Math.min(R * 0.65, ray * 0.8)), side = Math.random() < 0.5 ? -1 : 1;
        this.shadeAnim = { t: 0, hold: 0.3, dur: 0.14, from: c, to: perp(c, 110 * side), occ: true };
        SFX.play('whoosh', 1);
      }
      this.darkTime = 0;
      this.flickShadeCD -= dt;
      this.shadeT -= dt;
      if (this.shadeT <= 0 && !this.shadeAnim) {
        this.shadeT = 12 + Math.random() * 6;
        const far = Math.random() < 0.6, dist = far ? Math.min(R * 0.85, ray * 0.9) : 40 + Math.random() * 25;
        if (dist < 34) return;
        const c = at(dist), half = far ? 70 : 45, side = Math.random() < 0.5 ? -1 : 1;
        this.shadeAnim = { t: 0, hold: 0, dur: far ? 0.2 : 0.16, from: perp(c, -half * side), to: perp(c, half * side), occ: !far };
        SFX.play('whoosh', far ? 0.4 : 0.8);
      }
    }

    // 谧影逃跑后留下 4 个脚印，3 秒内慢慢消失
    dropShadePrints(x, y, ang) {
      for (let i = 0; i < 4; i++) {
        const d = -i * 14, side = (i % 2 ? 1 : -1) * 4;
        const fx = x + Math.cos(ang) * d + Math.cos(ang + Math.PI / 2) * side, fy = y + 6 + Math.sin(ang) * d + Math.sin(ang + Math.PI / 2) * side;
        if (this.solid(Math.floor(fx / T), Math.floor(fy / T))) continue;
        const f = this.add.image(fx, fy, 'footprint').setDepth(1.15).setRotation(ang + Math.PI / 2).setTint(0x0a0a10).setAlpha(0.85 - i * 0.15).setScale(1.4, 1.6);
        this.tweens.add({ targets: f, alpha: 0, duration: 3000, onComplete: () => f.destroy() });
      }
    }
    // 谧影突然出现在主角旁边，然后跑掉（答对题后 12.5% 机会）
    shadeBeside() {
      if (!this.shadeOn || this.shadeAnim) return;
      const pl = this.player; let ang = 0, best = -1;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, d = this.castRay(pl.x, pl.y, a, 60, 0); if (d > best && !this.solid(Math.floor((pl.x + Math.cos(a) * 30) / T), Math.floor((pl.y + Math.sin(a) * 30) / T))) { best = d; ang = a; } }
      const c = { x: pl.x + Math.cos(ang) * 30, y: pl.y + Math.sin(ang) * 30 };
      this.shadeAnim = { t: 0, hold: 0.45, dur: 0.18, from: c, to: { x: c.x + Math.cos(ang) * 140, y: c.y + Math.sin(ang) * 140 }, occ: false };
      SFX.play('whoosh', 1);
    }
    // 手电闪烁的一瞬间：谧影出现在光里，然后原地消失（不跑）
    shadeFlicker() {
      if (!this.shadeOn || this.shadeAnim || this.flickShadeCD > 0 || Math.random() > 0.35) return;
      this.flickShadeCD = 6;
      const e = this.eye(), a = this.facing, R = this.lightRange(), ray = this.castRay(e.x, e.y, a, R, 0);
      if (ray < 60) return;
      const d = Math.min(R * 0.6, ray * 0.75), c = { x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d + 4 };
      this.shadeAnim = { t: 0, vanish: true, dur: (this.flickT || 0.1) + 0.12, hold: 99, from: c, to: c, occ: false };
    }

    // 走进空洞：往下掉、慢慢消失，画面变黑，回到起点
    fallIntoHole() {
      this.falling = true; this.player.setVelocity(0, 0); this.player.body.enable = false; this.player.anims.stop();
      SFX.play('fall');
      const pc = this.player.body.center, hx = Math.floor(pc.x / T) * T + 16, hy = Math.floor(pc.y / T) * T + 16;
      this.tweens.add({ targets: this.player, x: hx, y: hy - 6, scale: 0.15, alpha: 0, angle: 200, duration: 900, ease: 'Quad.easeIn' });
      this.time.delayedCall(700, () => {
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          const st = this.spawnXY;
          this.player.setPosition(st.x, st.y).setScale(1).setAlpha(1).setAngle(0);
          this.player.body.enable = true; this.player.body.reset(st.x, st.y);
          this.wet = null; this.crackTile = null;
          this.invuln = Math.max(this.invuln, 1.5);
          this.cameras.main.scrollX = st.x - this.scale.width / 2; this.cameras.main.scrollY = st.y - this.scale.height / 2;
          this.cameras.main.fadeIn(600, 0, 0, 0);
          this.falling = false;
          UI.toast('你掉进了空洞……回到了起点', 2000);
        });
      });
    }

    // 踩过水潭/血潭后留下 4~5 格逐渐变淡的脚印
    updateFootprints(dt) {
      if (!this.puddles) return;
      const pc = this.player.body.center;
      const inP = this.puddles.find(p => p.rect.contains(pc.x, pc.y));
      if (inP) {
        this.wet = { kind: inP.kind, left: (4 + Math.random()) * T, total: 4.5 * T };
        if (this.shadeOn && this.darkTime >= this.darkSec && !this.shadeWet) this.shadeWet = 4;   // 一直摸黑走：谧影也跟着踩了过去
      }
      if (!this.wet) return;
      const v = this.player.body.velocity, sp = Math.hypot(v.x, v.y);
      this.footDist += sp * dt;
      if (this.footDist < 13) return;
      this.footDist = 0;
      if (!inP) { this.wet.left -= 13; if (this.wet.left <= 0) { this.wet = null; return; } }
      const a = Math.atan2(v.y, v.x), side = (this.footSide = -this.footSide) * 3;
      const fx = pc.x + Math.cos(a + Math.PI / 2) * side, fy = pc.y + 4 + Math.sin(a + Math.PI / 2) * side;
      const k = inP ? 1 : this.wet.left / this.wet.total;
      const f = this.add.image(fx, fy, 'footprint').setDepth(1.15).setRotation(a + Math.PI / 2).setTint(this.wet.kind === 'water' ? 0x4a6a78 : 0x9a1812).setAlpha(0.15 + 0.75 * k).setScale(1.15);
      this.footprints.push(f);
      if (this.footprints.length > 160) this.footprints.shift().destroy();
      // 谧影的脚印：比主角少（最多 4 个）、更大、更快变淡，在主角脚印旁边稍后的位置
      this.footN++;
      if (this.shadeWet > 0 && this.footN % 2 === 0) {
        const side2 = (this.shadeWet % 2 ? 1 : -1) * 13, back = -10;
        const sx = pc.x + Math.cos(a) * back + Math.cos(a + Math.PI / 2) * side2, sy = pc.y + 4 + Math.sin(a) * back + Math.sin(a + Math.PI / 2) * side2;
        const sf = this.add.image(sx, sy, 'footprint').setDepth(1.15).setRotation(a + Math.PI / 2 + (Math.random() - 0.5) * 0.4).setTint(this.wet.kind === 'water' ? 0x1a2a30 : 0x4a0604).setAlpha(0.7 * this.shadeWet / 4).setScale(1.5, 1.7);
        this.tweens.add({ targets: sf, alpha: 0, duration: 9000, ease: 'Quad.easeIn', onComplete: () => sf.destroy() });
        this.shadeWet--;
      }
    }

    // 怪物踩过血潭（包括主角受伤留下的血）后留下各自的血脚印；水潭不会。谧影另有自己的脚印
    monsterPrints(m) {
      if (!this.puddles || !this.textures.exists('fp_' + m.type)) return;
      const P = MON_PRINT[m.type];
      if (!m.fpLast) m.fpLast = { x: m.x, y: m.y, d: 0, side: 1 };
      const L = m.fpLast, dx = m.x - L.x, dy = m.y - L.y, step = Math.hypot(dx, dy);
      if (this.puddles.some(p => p.kind === 'blood' && p.rect.contains(m.x, m.y + 4))) m.wet = { left: P.trail * T, total: P.trail * T, inP: true };
      else if (m.wet) m.wet.inP = false;
      if (step > 40) { L.x = m.x; L.y = m.y; return; }   // 传送/重生，不算走路
      if (!m.wet || step < 0.01) return;
      L.d += step; L.x = m.x; L.y = m.y;
      if (L.d < P.gap) return;
      L.d = 0;
      if (!m.wet.inP) { m.wet.left -= P.gap; if (m.wet.left <= 0) { m.wet = null; return; } }
      const a = Math.atan2(dy, dx), k = m.wet.inP ? 1 : m.wet.left / m.wet.total;
      const side = P.side ? (L.side = -L.side) * P.side : 0;
      let rot = a + Math.PI / 2, ox = 0;
      if (m.type === 'wanderer') { rot += (Math.random() - 0.5) * 2.4; ox = (Math.random() - 0.5) * 6; }   // 误译体：每一步都歪向不同方向
      if (m.type === 'statue') rot = a;
      const fx = m.x + Math.cos(a + Math.PI / 2) * (side + ox), fy = m.y + 6 + Math.sin(a + Math.PI / 2) * (side + ox);
      const flip = P.side && L.side < 0 ? -1 : 1;
      const f = this.add.image(fx, fy, 'fp_' + m.type, m.type === 'wanderer' ? String((Math.random() * 3) | 0) : undefined)
        .setDepth(1.15).setRotation(rot).setTint(0x8a1410).setAlpha(0.2 + 0.7 * k).setScale(P.scale * flip, P.scale);
      this.monPrints.push(f);
      if (this.monPrints.length > 220) this.monPrints.shift().destroy();
    }

    // 碎裂地板：主角踩上去会咔嚓响，离开后（主角和怪物都不在上面时）塌成空洞。怪物踩不会塌
    updateCracks() {
      if (!this.crackPending) return;
      const MW = this.MW, pc = this.player.body.center, tx = Math.floor(pc.x / T), ty = Math.floor(pc.y / T), pk = ty * MW + tx;
      if (this.crackTile != null && this.crackTile !== pk) { this.crackPending.push(this.crackTile); this.crackTile = null; }
      if (this.grid[ty] && this.grid[ty][tx] === 3 && this.crackTile !== pk && !this.crackPending.includes(pk)) {
        this.crackTile = pk; SFX.play('crack'); this.cameras.main.shake(120, 0.004);
      }
      if (!this.crackPending.length) return;
      const bodies = [this.player.body, ...this.monsters.map(m => m.body)];
      this.crackPending = this.crackPending.filter(k => {
        const x = k % MW, y = (k / MW) | 0, x0 = x * T, y0 = y * T;
        if (bodies.some(b => b.right > x0 && b.x < x0 + T && b.bottom > y0 && b.y < y0 + T)) return true;
        this.grid[y][x] = 2; const tl = this.layer.putTileAt(8, x, y); tl.rotation = ((Math.random() * 4) | 0) * Math.PI / 2;
        SFX.play('crumble');
        for (let i = 0; i < 4; i++) { const d = this.add.image(x0 + 16 + (Math.random() - 0.5) * 20, y0 + 16 + (Math.random() - 0.5) * 20, 'decals', 'crack').setDepth(1.4).setTint(0x6a5a48).setScale(0.5); this.tweens.add({ targets: d, alpha: 0, scale: 0.1, y: d.y + 6, duration: 600, onComplete: () => d.destroy() }); }
        this.buildGuide();
        this.monsters.forEach(m => { m.path = []; m.repath = 0; });
        return false;
      });
    }

    // 1 = 墙，2 = 空洞（挡人挡怪，但不挡光），3 = 碎裂地板（能走）
    solid(tx, ty) { if (tx < 0 || ty < 0 || tx >= this.MW || ty >= this.MH) return true; const v = this.grid[ty][tx]; return v === 1 || v === 2; }
    wall(tx, ty) { return tx < 0 || ty < 0 || tx >= this.MW || ty >= this.MH || this.grid[ty][tx] === 1; }
    castRay(ox, oy, ang, maxR, ext) {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      let mx = Math.floor(ox / T), my = Math.floor(oy / T);
      const px = ox / T, py = oy / T;
      const ddx = dx === 0 ? 1e9 : Math.abs(1 / dx), ddy = dy === 0 ? 1e9 : Math.abs(1 / dy);
      const sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
      let sdx = dx < 0 ? (px - mx) * ddx : (mx + 1 - px) * ddx;
      let sdy = dy < 0 ? (py - my) * ddy : (my + 1 - py) * ddy;
      const maxT = maxR / T;
      this.rayHit = null;
      for (let i = 0; i < 64; i++) {
        let d;
        let ySide = false;
        if (sdx < sdy) { d = sdx; sdx += ddx; mx += sx; } else { d = sdy; sdy += ddy; my += sy; ySide = true; }
        if (d > maxT) return maxR;
        if (this.wall(mx, my)) {
          // 从下往上照到的墙（墙的正面）：记下来，之后整块墙一起照亮，不用斜斜的三角形影子
          const up = ySide && sy < 0 && !this.wall(mx, my + 1);
          this.rayHit = up ? { tx: mx, ty: my, d: d * T } : null;
          return Math.min(maxR, up ? d * T : d * T + (ext || 0));
        }
      }
      return maxR;
    }
    // 两点之间直线上没有墙和空洞（怪物才能直接冲过来）
    walkLine(ax, ay, bx, by) { const n = Math.ceil(Phaser.Math.Distance.Between(ax, ay, bx, by) / 8); for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (this.solid(Math.floor(x / T), Math.floor(y / T))) return false; } return true; }
    hasLOS(ax, ay, bx, by) { const d = Phaser.Math.Distance.Between(ax, ay, bx, by); return this.castRay(ax, ay, Math.atan2(by - ay, bx - ax), d, 0) >= d - 1; }
    // 困难：每关开始电量 = 上一关剩下的 + 45%（重试本关用同样的起始电量）。简单：每关 100%
    startBattery() {
      if (EASY() || this.index === 0) return 100;
      if (G.batFor !== this.index) { G.batFor = this.index; G.batStart = Math.min(100, (G.batEnd != null ? G.batEnd : 55) + 45); persist(); }
      return G.batStart;
    }
    // 手电范围：困难随电量一路缩小；简单只轻微变小
    lightRange() { const b = Phaser.Math.Clamp(this.battery / 100, 0, 1); return 215 * (EASY() ? 0.9 + 0.1 * b : 0.4 + 0.6 * b); }
    eye() { const c = this.player.body.center; return { x: c.x, y: c.y - 4 }; }
    isLit(m, ignoreFlicker) {
      if (!this.lightOn) return false;
      if (!ignoreFlicker && this.flickT > 0) return false;   // 闪烁暗下去的一瞬间，凝视者会动一下
      const { x: px, y: py } = this.eye();
      const mc = m.body.center; const ang = Math.atan2(mc.y - py, mc.x - px);
      if (Math.abs(Phaser.Math.Angle.Wrap(ang - this.facing)) > 0.55) return false;
      const d = Phaser.Math.Distance.Between(px, py, mc.x, mc.y);
      return d < this.castRay(px, py, ang, this.lightRange(), 0) + 10;
    }

        camTarget() {
      // 像 Soul Knight 一样：镜头永远以主角为中心（地图外是黑的），角色走到角落也不会被按钮挡住
      return { x: this.player.x - this.scale.width / 2, y: this.player.y - this.scale.height / 2 };
    }

    lateUpdate() {
      if (!this.player || !this.player.active) return;
      const cam = this.cameras.main, W = this.scale.width, H = this.scale.height;
      // 摄像机跟随（手动，保证光照不抖）
      const { x: tx, y: ty } = this.camTarget();
      cam.scrollX = Math.round(cam.scrollX + (tx - cam.scrollX) * 0.2);
      cam.scrollY = Math.round(cam.scrollY + (ty - cam.scrollY) * 0.2);
      const sx = cam.scrollX, sy = cam.scrollY;
      const { x: px, y: py } = this.eye();
      const o = { x: px - sx, y: py - sy };

      const g = this.lightG; g.clear();
      const fan = (a0, a1, n, R, layers, ext, occ) => {
        const ds = [], as = [];
        const oc = occ ? this.shadeOcc : null;
        const upWalls = this._upWalls || (this._upWalls = new Map());
        for (let i = 0; i <= n; i++) {
          const a = a0 + (a1 - a0) * i / n; as.push(a); let dd = this.castRay(px, py, a, R, ext);
          if (this.rayHit) { const h = this.rayHit, k = h.tx + ',' + h.ty; if (!upWalls.has(k) || upWalls.get(k).d > h.d) upWalls.set(k, h); }
          if (oc) { const vx = oc.x - px, vy = oc.y - py, t = vx * Math.cos(a) + vy * Math.sin(a), p2 = vx * vx + vy * vy - t * t; if (t > 0 && p2 < oc.r * oc.r) dd = Math.min(dd, Math.max(0, t - Math.sqrt(oc.r * oc.r - p2))); }
          ds.push(dd);
        }
        layers.forEach(([f, alpha]) => {
          const pts = [o];
          for (let i = 0; i <= n; i++) { const d = Math.min(ds[i], R * f); pts.push({ x: o.x + Math.cos(as[i]) * d, y: o.y + Math.sin(as[i]) * d }); }
          g.fillStyle(0xffffff, Math.min(1, alpha * this.lightK)); g.fillPoints(pts, true);
        });
        // 照到的上方墙壁：整块墙按距离的亮度一起亮
        upWalls.forEach(h => { let keep = 1; layers.forEach(([f, alpha]) => { if (h.d <= R * f + 2) keep *= 1 - Math.min(1, alpha * this.lightK); }); if (keep < 1) { g.fillStyle(0xffffff, 1 - keep); g.fillRect(h.tx * T - sx, h.ty * T - sy, T, T); } });
        upWalls.clear();
      };
      // 身边一小圈微光
      fan(0, Math.PI * 2, 40, 64, [[1, 0.2], [0.8, 0.2], [0.6, 0.22], [0.4, 0.25]], 4);
      if (this.lightOn) {
        let R = this.lightRange();
        // 低电量闪烁：困难 60% 以下、简单 15% 以下开始，电越少闪得越频繁
        const th = EASY() ? 15 : 60;
        const fdt = this.game.loop.delta / 1000;
        if (this.flickT > 0) this.flickT -= fdt;
        else if (this.battery < th) {
          const f = 1 - this.battery / th;                 // 0（刚到门槛）→ 1（快没电）
          const perSec = EASY() ? 0.04 + 0.5 * f * f : 0.1 + 1.2 * Math.pow(f, 1.5);   // 困难：60% 时约 10 秒一次，20% 时约 1.3 秒一次
          if (Math.random() < perSec * fdt) { this.flickT = 0.07 + Math.random() * (0.08 + f * 0.15); this.shadeFlicker(); }
        }
        if (this.flickT > 0) R *= 0.05;
        const half = 0.52;
        fan(this.facing - half, this.facing + half, 44, R, [[0.2, 0.3], [0.35, 0.3], [0.5, 0.28], [0.65, 0.26], [0.8, 0.24], [0.92, 0.2], [1, 0.16]], 8, true);
      }
      this.dark.clear();
      this.dark.fill(0x000000, this.darkA);
      this.dark.erase(g);

      // 怪物眼睛
      this.monsters.forEach(m => {
        const d = Phaser.Math.Distance.Between(m.x, m.y, px, py);
        const ea = m.type === 'statue' ? 0 : Phaser.Math.Clamp((340 - d) / 200, 0, 1) * (0.8 + Math.random() * 0.2);
        m.eyes.setPosition(m.x, m.y - 9).setAlpha(ea);
        m.eyeGlow.setPosition(m.x, m.y - 9).setAlpha(ea * 0.55);
      });

      // 互动提示
      const t = this.nearestInteract();
      if (t && !this.paused) {
        this.prompt.setText(t.kind === 'page' ? '【互动】修复译稿' : t.kind === 'note' ? '【互动】展开旧纸卷' : '出口（需要 3 把钥匙碎片）').setPosition(t.x, t.y - 16).setVisible(true);
      } else this.prompt.setVisible(false);

      this.drawGuide();
      this.updateHud();
      this.updateMinimap();
    }

    // ---------------- 小地图 ----------------
    updateMinimap() {
      const bc = this.player.body.center, tx = Math.floor(bc.x / T), ty = Math.floor(bc.y / T);
      for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) if (x >= 0 && y >= 0 && x < this.MW && y < this.MH) this.seen[y * this.MW + x] = 1;
      const g = this.mini; g.clear();
      if (!SFX.settings.map || this.paused && this.ending) return;
      const k = this.hudK || 1, cs = Math.max(2, Math.floor(Math.min(4 * k, 150 * k / this.MW))), ox = 4, oy = Math.round(62 * k) + 6;
      g.fillStyle(0x000000, 0.55); g.fillRect(ox - 2, oy - 2, this.MW * cs + 4, this.MH * cs + 4);
      g.lineStyle(1, 0x6a4a30, 0.8); g.strokeRect(ox - 2, oy - 2, this.MW * cs + 4, this.MH * cs + 4);
      for (let y = 0; y < this.MH; y++) for (let x = 0; x < this.MW; x++) {
        if (!this.seen[y * this.MW + x]) continue;
        const gv = this.grid[y][x];
        g.fillStyle(gv === 1 ? 0x4a3a30 : gv === 2 ? 0x000000 : gv === 3 ? 0x8a5a48 : 0x8a8478, gv === 1 || gv === 2 ? 0.9 : 0.55);
        g.fillRect(ox + x * cs, oy + y * cs, cs, cs);
      }
      const mark = (wx, wy, col, r) => { const x = Math.floor(wx / T), y = Math.floor(wy / T); if (this.seen[y * this.MW + x]) { g.fillStyle(col, 1); g.fillCircle(ox + (wx / T) * cs, oy + (wy / T) * cs, r); } };
      this.pages.forEach(p => { if (!p.done) mark(p.x, p.y, 0xffc070, Math.max(1.5, cs * 0.7)); });
      mark(this.door.x, this.door.y, this.doorOpen ? 0x60ff90 : 0xa06030, Math.max(1.5, cs * 0.8));
      g.fillStyle(0xff3030, 1); g.fillCircle(ox + (bc.x / T) * cs, oy + (bc.y / T) * cs, Math.max(2, cs * 0.7));
    }

    // ---------------- 指引箭头 ----------------
    buildGuide() {
      if (!this.L.guide) { this.field = null; return; }
      const targets = this.doorOpen ? [this.door] : this.pages.filter(p => !p.done);
      const f = new Int32Array(this.MW * this.MH).fill(-1); const q = [];
      targets.forEach(t => { const i = Math.floor(t.y / T) * this.MW + Math.floor(t.x / T); f[i] = 0; q.push(i); });
      while (q.length) {
        const c = q.shift(), x = c % this.MW, y = (c / this.MW) | 0;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (this.solid(nx, ny)) return; const n = ny * this.MW + nx; if (f[n] < 0) { f[n] = f[c] + 1; q.push(n); } });
      }
      this.field = f;
    }
    drawGuide() {
      const g = this.guideG; g.clear();
      if (!this.field || this.paused || SFX.settings.guide === false) return;
      const bc = this.player.body.center; let x = Math.floor(bc.x / T), y = Math.floor(bc.y / T);
      if (this.field[y * this.MW + x] <= 0) return;
      for (let s = 0; s < 3; s++) {
        let best = null, bv = this.field[y * this.MW + x];
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nx = x + dx, ny = y + dy; if (this.solid(nx, ny)) return; const v = this.field[ny * this.MW + nx]; if (v >= 0 && v < bv) { bv = v; best = [nx, ny]; } });
        if (!best) break; [x, y] = best;
      }
      const a = Math.atan2(y * T + 16 - bc.y, x * T + 16 - bc.x);
      const cx = this.player.x + Math.cos(a) * 26, cy = this.player.y + 2 + Math.sin(a) * 26;
      const pt = (r, da) => ({ x: cx + Math.cos(a + da) * r, y: cy + Math.sin(a + da) * r });
      g.fillStyle(this.doorOpen ? 0x80ffa0 : 0xffd080, 0.45 + Math.sin(this.time.now / 250) * 0.15);
      g.fillPoints([pt(7, 0), pt(6, 2.4), pt(2, Math.PI), pt(6, -2.4)], true);
    }

    // ---------------- 怪物 AI ----------------
    tileOf(x, y) { return [Math.floor(x / T), Math.floor(y / T)]; }
    findPath(ax, ay, bx, by) {
      const W = this.MW, start = ay * W + ax, goal = by * W + bx;
      if (start === goal || this.solid(bx, by)) return [];
      const prev = new Int32Array(W * this.MH).fill(-1); prev[start] = start; const q = [start];
      while (q.length) {
        const c = q.shift(); if (c === goal) break;
        const x = c % W, y = (c / W) | 0;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (this.solid(nx, ny)) continue; const n = ny * W + nx; if (prev[n] < 0) { prev[n] = c; q.push(n); } }
      }
      if (prev[goal] < 0) return [];
      const path = []; let c = goal; while (c !== start) { path.push({ x: (c % W) * T + 16, y: ((c / W) | 0) * T + 16 }); c = prev[c]; }
      return path.reverse();
    }
    randomFloorNear(m, r) {
      for (let i = 0; i < 30; i++) {
        const x = Math.floor(m.x / T) + Phaser.Math.Between(-r, r), y = Math.floor(m.y / T) + Phaser.Math.Between(-r, r);
        if (!this.solid(x, y)) return { x: x * T + 16, y: y * T + 16 };
      }
      return { x: m.x, y: m.y };
    }

    updateMonster(m, dt) {
      const pl = this.player;
      m.eyes.visible = true;
      if (m.stun > 0) { m.stun -= dt; m.setVelocity(0, 0); m.setAlpha(0.6); return; }
      m.setAlpha(1);
      const d = Phaser.Math.Distance.Between(m.x, m.y, pl.x, pl.y);
      m.lit = this.isLit(m);
      const e = this.eye(), mc = m.body.center;
      const los = d < 420 && this.hasLOS(mc.x, mc.y, e.x, e.y);
      if (m.lit || (los && d < 220)) m.met = true;   // 玩家已经见过这只怪
      let sense;
      if (m.type === 'stalker') sense = this.lightOn ? 270 : 150;
      else if (m.type === 'wanderer') sense = this.sprinting ? 260 : 110;
      else sense = 340;
      const canChase = this.grace <= 0;
      let spotted = canChase && ((los && d < sense) || d < 46 || (m.type === 'wanderer' && this.sprinting && d < 220));
      if (m.type === 'statue') spotted = canChase && (d < STATUE.detect || (m.state === 'chase' && d < STATUE.lose));
      if (spotted) {
        if (m.state !== 'chase') { SFX.play('growl', Phaser.Math.Clamp(1.2 - d / 400, 0.3, 1)); }
        m.state = 'chase'; m.target = { x: pl.x, y: pl.y }; m.lostT = 0;
      } else if (m.state === 'chase') {
        m.lostT += dt;
        if (this.alertT > 0) m.target = { x: pl.x, y: pl.y };
        if ((m.lostT > 3.5 || m.type === 'statue') && this.alertT <= 0) { m.state = 'wander'; m.target = null; m.path = []; }
      }

      // 凝视者：被照到就不动
      if (m.type === 'statue' && m.lit) { m.setVelocity(0, 0); m.anims.pause(); return; }
      m.anims.resume();

      const lv = this.index * 2;
      const speed = m.state === 'chase'
        ? (m.type === 'stalker' ? (m.def.speed || 66) + lv : m.type === 'wanderer' ? (m.def.speed || 72) + lv : (this.lightOn ? STATUE.speed : STATUE.speedDark) + lv)
        : (m.type === 'statue' ? 0 : m.type === 'wanderer' ? 34 : 45);
      if (speed === 0) { m.setVelocity(0, 0); return; }

      let goal;
      if (m.state === 'chase' && los && d < 160 && this.walkLine(m.x, m.y, pl.x, pl.y)) {
        goal = { x: pl.x, y: pl.y }; m.path = [];
      } else {
        m.repath -= dt;
        if (m.repath <= 0 || !m.path.length) {
          m.repath = m.state === 'chase' ? 0.4 : 3;
          if (m.state !== 'chase' && (!m.target || !m.path.length)) m.target = this.randomFloorNear(m, 7);
          const [ax, ay] = this.tileOf(m.x, m.y), [bx, by] = this.tileOf(m.target.x, m.target.y);
          m.path = this.findPath(ax, ay, bx, by);
          if (!m.path.length && m.state !== 'chase') m.target = null;
        }
        goal = m.path[0];
        if (goal && Phaser.Math.Distance.Between(m.x, m.y, goal.x, goal.y) < 6) { m.path.shift(); goal = m.path[0]; }
      }
      if (!goal) { m.setVelocity(0, 0); return; }
      const a = Math.atan2(goal.y - m.y, goal.x - m.x);
      m.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
      m.setFlipX(Math.cos(a) < 0);
    }

    touchMonster(m) {
      if (this.paused || this.invuln > 0 || m.stun > 0 || GOD) return;
      // 凝视者：手电开着并照着它（或贴在一起）就不会受伤；只有没电/没照到它才会受伤
      if (m.type === 'statue' && this.lightOn && (this.isLit(m, true) || Phaser.Math.Distance.Between(m.x, m.y, this.player.x, this.player.y) < 40)) return;
      m.stun = 1.6; m.state = 'wander'; m.path = []; m.target = null;
      const a = Math.atan2(this.player.y - m.y, this.player.x - m.x);
      this.knock = { x: Math.cos(a) * 260, y: Math.sin(a) * 260 };
      this.hurt(EASY() && m.type !== 'statue' ? D.settings.monsterDamage / 2 : D.settings.monsterDamage, '你被 “' + (m.def.name || '怪物') + '” 抓住了');
    }

    hurt(n, reason) {
      this.hp -= n;
      this.invuln = INVULN;   // 受伤后 3 秒无敌
      this.bleed(true);
      SFX.play('hurt');
      this.cameras.main.shake(250, 0.012);
      this.flash.setAlpha(0.45); this.tweens.add({ targets: this.flash, alpha: 0, duration: 450 });
      if (this.blink) this.blink.stop(); this.blink = this.tweens.add({ targets: this.player, alpha: 0.15, yoyo: true, repeat: Math.round(INVULN / 0.24) - 1, duration: 120, onComplete: () => this.player.setAlpha(1) });
      if (this.hp <= 0) this.die(reason);
    }

    // 惊吓：怪物突然出现在主角身边（放在手电照不到的一侧）
    jumpscare(m) {
      const W = this.scale.width, H = this.scale.height;
      const back = this.facing + Math.PI;
      let px = this.player.x, py = this.player.y;
      for (const off of [0, 0.8, -0.8, 1.6, -1.6, Math.PI]) {
        const a = back + off, d = this.castRay(px, py, a, 40, 0);
        if (d >= 36 && !this.solid(Math.floor((px + Math.cos(a) * 34) / T), Math.floor((py + Math.sin(a) * 34) / T))) { px += Math.cos(a) * 34; py += Math.sin(a) * 34; break; }
      }
      m.body.reset(px, py); m.state = 'chase'; m.met = true; m.stun = 0.9; m.path = []; m.target = { x: this.player.x, y: this.player.y };
      this.invuln = Math.max(this.invuln, 1.5);
      SFX.play('sting'); SFX.play('hurt'); SFX.play('growl', 1);
      this.cameras.main.shake(400, 0.025);
      const face = this.add.image(W / 2, H / 2 + 20, 'mon_statue', '1').setScrollFactor(0).setDepth(400).setScale(14).setAlpha(0.95);
      const fl = this.add.rectangle(0, 0, W, H, 0xffffff).setOrigin(0).setScrollFactor(0).setDepth(399).setAlpha(0.8);
      this.tweens.add({ targets: fl, alpha: 0, duration: 250 });
      this.tweens.add({ targets: face, scale: 17, duration: 450, ease: 'Quad.out', onComplete: () => this.tweens.add({ targets: face, alpha: 0, duration: 200, onComplete: () => face.destroy() }) });
    }

    // 地上留下血渍
    bleed(big) {
      const x = this.player.x + (Math.random() - 0.5) * 8, y = this.player.y + 10 + (Math.random() - 0.5) * 6;
      this.add.image(x, y, 'decals', big ? (Math.random() < 0.5 ? 'pool' : 'blood') : 'drop').setDepth(1.2).setAngle(Math.random() * 360).setScale(big ? 1 + Math.random() * 0.4 : 0.8 + Math.random() * 0.4).setAlpha(0.9);
      if (big && this.puddles) this.puddles.push({ kind: 'blood', fresh: true, rect: new Phaser.Geom.Rectangle(x - 13, y - 11, 26, 22) });   // 受伤的血潭：主角和怪物踩到都会留脚印
      if (big) for (let i = 0; i < 3; i++) this.add.image(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 24, 'decals', 'drop').setDepth(1.2).setScale(0.6 + Math.random() * 0.5).setAlpha(0.85);
    }

    // ---------------- 互动 ----------------
    nearestInteract() {
      const p = this.player; let best = null, bd = 46;
      const cand = [...this.pages.filter(x => !x.done && !x.moving), ...this.notes];
      if (!this.doorOpen) cand.push({ kind: 'door', x: this.door.x, y: this.door.y });
      cand.forEach(c => { const d = Phaser.Math.Distance.Between(c.x, c.y, p.x, p.y); if (d < bd) { bd = d; best = c; } });
      return best;
    }

    async interact() {
      if (this.paused || this.ending) return;
      const t = this.nearestInteract();
      if (!t) return;
      if (t.kind === 'door') { UI.toast(`门锁着。还需要 ${3 - this.solved} 把钥匙碎片`); SFX.play('click'); return; }
      if (t.kind === 'note') {
        this.setPaused(true); SFX.play('page');
        if (!G.notesFound[t.data.title]) { G.notesFound[t.data.title] = 1; G.stats.notes++; }
        await UI.note(t.data.title, t.data.text);
        t.glow.setAlpha(0);
        this.setPaused(false); return;
      }
      // 译稿
      this.setPaused(true); SFX.play('page');
      const qi = this.solved, q = this.Qs[qi];
      const r = await UI.question(q, { header: `${this.L.name} · 文件 ${qi + 1}/3`, hints: q._hints || this.L.hints, wrongCount: this.wrong[qi] });
      const qkey = 'L' + this.index + '_' + qi;
      if (r.result === 'correct' || r.result === 'wrong') markFirst(qkey, r.result === 'correct');
      if (r.result === 'correct') {
        this.solved++; t.done = true;
        if (Math.random() < 0.125) this.time.delayedCall(250, () => this.shadeBeside());
        this.tweens.add({ targets: [t.img, t.glow], alpha: 0, scale: 2, duration: 500, onComplete: () => { t.img.destroy(); t.glow.destroy(); } });
        if (q.secret) {   // 文件里藏着的秘密（彩蛋）
          SFX.play('glitch'); await UI.note(q.secret.title, q.secret.text);
          if (!G.notesFound[q.secret.title]) { G.notesFound[q.secret.title] = 1; G.stats.notes++; }
        }
        if (q.type !== 'choice') G.answers.push({ q: `${this.L.name} ${q.task || ''}`, a: r.answer });
        if (this.solved >= 3) this.unlockDoor();
        else UI.toast(`获得钥匙碎片 ${this.solved}/3`);
        this.buildGuide();
        this.setPaused(false);
        const js = this.L.jumpscare;
        if (js && this.solved === (js.afterQuestion || 1) && this.hp >= (js.minHp || 3)) {
          const ms = this.monsters.filter(m => m.type === (js.monster || 'statue'));
          if (ms.length && !ms.some(m => m.met)) this.jumpscare(ms[0]);
        }
      } else if (r.result === 'wrong') {
        this.wrong[qi]++; G.stats.wrong++;
        this.setPaused(false);
        if (D.settings.wrongAnswerAlertsMonsters) { this.alertT = 6; this.monsters.forEach(m => { if (m.stun <= 0) { m.state = 'chase'; m.target = { x: this.player.x, y: this.player.y }; m.path = []; m.repath = 0; m.lostT = 0; } }); SFX.play('growl', 0.8); }
        if (!GOD) this.hurt(D.settings.wrongAnswerDamage, '错误的翻译吞噬了你');
        if (this.hp > 0) this.movePage(t);
      } else {
        this.setPaused(false);
      }
      persist();
    }

    // 答错：纸张打着旋被卷走，在地图另一处重新出现
    movePage(pg) {
      const to = this.pageSpot && this.pageSpot(pg);
      if (!to) return;
      SFX.play('paperfly');
      UI.toast('译稿被一阵阴风卷走了……\n它落到了别的地方', 2400);
      pg.moving = true;
      [pg.img, pg.glow].forEach(o => this.tweens.killTweensOf(o));
      this.tweens.add({ targets: pg.img, y: pg.y - 26, angle: 540, scale: 0.2, alpha: 0, duration: 700, ease: 'Quad.in' });
      this.tweens.add({ targets: pg.glow, alpha: 0, scale: 0.3, duration: 500 });
      for (let i = 0; i < 6; i++) {   // 几片碎纸屑飞散
        const s = this.add.rectangle(pg.x, pg.y, 3, 2, 0xe8dcb8).setDepth(3).setAngle(Math.random() * 360);
        this.tweens.add({ targets: s, x: pg.x + (Math.random() - 0.5) * 60, y: pg.y - 10 - Math.random() * 36, angle: '+=' + (200 + Math.random() * 300), alpha: 0, duration: 600 + Math.random() * 400, onComplete: () => s.destroy() });
      }
      this.time.delayedCall(900, () => {
        if (pg.done || !pg.img.active) return;
        pg.x = to.x; pg.y = to.y;
        pg.img.setPosition(to.x, to.y - 30).setAngle(-200).setScale(0.4).setAlpha(0);
        pg.glow.setPosition(to.x, to.y).setScale(0.3).setAlpha(0);
        this.tweens.add({ targets: pg.img, y: to.y, angle: 0, scale: 1, alpha: 1, duration: 650, ease: 'Quad.out', onComplete: () => {
          pg.moving = false;
          this.tweens.add({ targets: pg.img, y: to.y - 3, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' });
        } });
        this.tweens.add({ targets: pg.glow, scale: 1.2, alpha: 0.32, duration: 650, onComplete: () => this.tweens.add({ targets: pg.glow, alpha: { from: 0.12, to: 0.32 }, yoyo: true, repeat: -1, duration: 1100 }) });
        this.buildGuide();
      });
    }

    unlockDoor() {
      this.doorOpen = true;
      this.door.setFrame('door_open');
      this.door.body.enable = false;
      this.tweens.add({ targets: this.doorGlow, alpha: { from: 0.2, to: 0.5 }, yoyo: true, repeat: -1, duration: 700 });
      SFX.play('door');
      UI.toast('钥匙拼好了！\n出口的门打开了', 2600);
    }

    clearLevel() {
      if (this.ending) return;
      this.ending = true; this.setPaused(true);
      SFX.play('unlock');
      this.cameras.main.fadeOut(900, 0, 0, 0);
      G.hp = Math.min(D.settings.maxHp, this.hp + 1);   // 过关回复 1 格命
      G.batEnd = this.battery;
      this.cameras.main.once('camerafadeoutcomplete', () => Flow.levelCleared(this.index));
    }

    die(reason) {
      if (this.ending) return;
      this.ending = true; this.hp = Math.max(0, this.hp); this.setPaused(true); this.updateHud();
      G.stats.deaths++; persist(); SFX.stopDread();
      SFX.play('sting');
      this.cameras.main.shake(500, 0.02);
      this.flash.setAlpha(0.7);
      this.cameras.main.fadeOut(1200, 60, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', async () => {
        const r = await UI.gameOver(reason);
        if (r === 'retry') Flow.startLevel(this.index, true); else Flow.toTitle();
      });
    }
  }

  // ---------------- 流程控制 ----------------
  const Flow = {
    game: null,
    boot(game) {
      this.game = game;
      const lv = parseInt(params.get('level'), 10);
      if (lv >= 1 && lv <= D.levels.length) { resetG('测试', 'm', params.has('easy') ? 'easy' : 'hard'); this.startLevel(lv - 1); return; }
      if (params.has('final')) { resetG('测试', 'm', params.get('skin') === 'easy' ? 'easy' : 'hard'); this.finalMission(); return; }
      if (params.has('truth')) { resetG('测试'); G.clues = G.letters.slice(); this.game.scene.start('Menu'); UI.truthPuzzle(G.clues.slice(), D.truth).then(() => this.finalMission()); return; }
      this.toTitle();
    },
    stopAll() { ['Level', 'Menu'].forEach(k => { if (this.game.scene.isActive(k) || this.game.scene.isPaused(k)) this.game.scene.stop(k); }); },
    async toTitle(prev) {
      UI.clear(); SFX.stopBgm();
      this.stopAll(); this.game.scene.start('Menu');
      const save = loadSave();
      const canContinue = !!(save && save.nickname && save.level > 0 && save.level < D.levels.length);
      const r = await UI.title({ nickname: (prev && prev.nickname) || (save && save.nickname), gender: (prev && prev.gender) || (save && save.gender) || 'm', canContinue, continueLabel: canContinue ? 'Station ' + (save.level + 1) : '' });
      SFX.unlock(); tryFullscreen();
      if (r.mode === 'continue') { Object.assign(G, save); G.nickname = r.nickname; G.gender = r.gender; this.startLevel(save.level); return; }
      const diff = await UI.difficulty();
      if (diff === 'back') return this.toTitle(r);
      SFX.settings.map = diff === 'easy'; SFX.apply();   // 简单模式默认开小地图
      resetG(r.nickname, r.gender, diff); persist();
      SFX.startBgm(41.2);
      SFX.play('sting');
      await UI.email(D.email);
      await UI.dialog(D.intro, { scenes: D.introScenes });
      this.startLevel(0);
    },
    startLevel(i, retry) {
      if (D.settings.devMode) G.testRun = true;   // 用测试模式玩过的这一局不上排行榜
      UI.clear();
      G.level = i; persist();
      this.stopAll();
      this.game.scene.start('Level', { index: i, retry: !!retry });
    },
    async levelCleared(i) {
      const L = D.levels[i];
      ensureRun();
      G.clues[i] = G.letters[i]; G.level = i + 1; persist();
      await UI.dialog(L.outro, { scenes: L.outroScenes, card: true });
      await UI.clue(G.letters[i], D.levels.map((_, k) => G.clues[k] || null), i);
      if (i + 1 < D.levels.length) { this.startLevel(i + 1); UI.toast('过关奖励：生命 +1', 2200); }
      else {
        this.stopAll(); this.game.scene.start('Menu');
        await UI.truthPuzzle(G.clues.slice(), D.truth);
        this.finalMission();
      }
    },
    async finalMission() {
      if (D.settings.devMode) G.testRun = true;
      const F = D.finalMission;
      this.stopAll(); this.game.scene.start('Menu');
      SFX.startBgm(27.5);
      await UI.dialog(F.intro, { scenes: F.introScenes, card: true });
      const hints = F.hints || D.levels[D.levels.length - 1].hints || [];
      for (let i = 0; i < F.questions.length; i++) {
        const q = F.questions[i]; let wrong = 0;
        for (;;) {
          const r = await UI.question(q, { header: `FINAL MISSION · Advanced Translation Theory · ${i + 1}/${F.questions.length}`, hints, wrongCount: wrong, noLeave: true });
          if (r.result === 'correct' || r.result === 'wrong') markFirst('F' + i, r.result === 'correct');
          if (r.result === 'correct') { if (q.type !== 'choice') G.answers.push({ q: 'Final Mission ' + (q.task || ''), a: r.answer }); break; }
          if (r.result === 'wrong') { wrong++; G.stats.wrong++; }
        }
      }
      persist();
      SFX.stopBgm(); SFX.play('sting');
      await UI.dialog(D.ending, { scenes: D.endingScenes, nick: G.nickname });
      // 上传排行榜（测试网址 ?level / ?final 开始的不上传）
      let rank = null;
      if (D.leaderboardUrl && !G.testRun && !params.has('level') && !params.has('final') && !params.has('truth')) {
        rank = await UI.submitScore(D.leaderboardUrl, { diff: G.difficulty, name: G.nickname, secs: Math.round(G.stats.time), acc: accuracy(), deaths: G.stats.deaths, eggs: G.stats.notes, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) });
      }
      // 第一次通关这个难度：展示新皮肤（测试网址开始的不算；?skin=easy / ?skin=hard 可以直接看这个画面）
      const testSkin = params.get('skin') === G.difficulty;   // 测试网址也真的解锁，方便自己试穿
      if ((!params.has('level') && !params.has('final') && !params.has('truth') && SKINS.unlock(G.difficulty)) || (testSkin && (SKINS.unlock(G.difficulty) || true))) await UI.skinUnlock(SKINS.forDiff(G.difficulty));
      SFX.play('glitch');
      await UI.finalScreen(D.finalScreen, { rank, diff: G.difficulty, acc: accuracy(), nickname: G.nickname, time: fmtTime(G.stats.time), wrong: G.stats.wrong, deaths: G.stats.deaths, notes: G.stats.notes, clues: D.truth.word.split(''), answers: G.answers });
      try { localStorage.removeItem('tlt_save'); } catch (e) { }
      this.toTitle();
    },
  };

  function tryFullscreen() {
    try {
      const touch = 'ontouchstart' in window;
      if (!touch || document.fullscreenElement) return;
      const el = document.documentElement;
      const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
      if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { });
    } catch (e) { }
  }

  // ---------------- 启动 ----------------
  // 画面宽度按手机横屏比例计算（iPhone Safari 有工具栏时比例会很宽）
  const calcW = () => { const vw = Math.max(innerWidth, innerHeight), vh = Math.min(innerWidth, innerHeight); return Math.round(VIEW_H * Phaser.Math.Clamp(vw / vh, 1.34, 3.0) / 2) * 2; };
  const VIEW_W = calcW();
  window.GAME = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: VIEW_W, height: VIEW_H,
    backgroundColor: '#000000',
    pixelArt: true,
    roundPixels: true,
    physics: { default: 'arcade', arcade: { debug: params.has('debug') } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    scene: [Boot, Menu, Level],
  });
  window.FLOW = Flow; window.G = G;
  let rzT = null;
  const onResize = () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      const g = window.GAME, nw = calcW();
      if (!g || !g.isBooted || Math.abs(nw - g.scale.width) < 8) return;
      g.scale.setGameSize(nw, VIEW_H);
      const lv = g.scene.getScene('Level'); if (lv && g.scene.isActive('Level')) lv.relayout();
      if (g.scene.isActive('Menu')) g.scene.getScene('Menu').scene.restart();
    }, 250);
  };
  addEventListener('resize', onResize); addEventListener('orientationchange', onResize);
})();
