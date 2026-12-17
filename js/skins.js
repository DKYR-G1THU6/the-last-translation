/* 通关奖励皮肤：外交官（简单模式首通）、无法超越的存在（困难模式首通）。
   drawSkinSmall：游戏内 16×16 小人（d 前 / u 后 / s 侧面朝右，左边由游戏翻转）
   drawSkinBig：主页 32×32 大图（idle0 / idle1 / blink） */
(function () {
  const S = 2;
  const O = '#0b0909';

  // ---------- 外交官 ----------
  const DIP = {
    hat: '#15141a', hatH: '#3a3846', band: '#8a1c22',
    skin: '#f0c8a4', skinS: '#cf9c80', blush: '#f08a8a',
    hair: '#6a5a50', mus: '#3a2216', musH: '#5a3a26',
    suit: '#1e2332', suitD: '#121520', suitH: '#323a52',
    shirt: '#f2ede2', tie: '#c4242c', tieD: '#8a1018',
    pants: '#1a1c26', shoe: '#08080a', shoeH: '#5a5a66', gold: '#e8c050',
    note: '#9cc88a', noteD: '#1a5226', noteH: '#c0e0aa', noteL: '#e4f2d4', noteS: '#7aa86a', coin: '#cfd4da', coinD: '#8a9098', coinH: '#eef2f6',
    apple: '#d8242c', appleD: '#9a1018', appleH: '#ff6a60', stemB: '#5a3a1a', flesh: '#f6eab8', fleshD: '#d8c488', leaf: '#5ab040', leafD: '#2e7a2a',
    duck: '#ffd83a', duckD: '#e0a820', duckH: '#fff4a0', beak: '#f07818',
    ban: '#f6d23a', banS: '#d4a820', banH: '#fff4a0', tip: '#4a3010', stem: '#8a7a2a',
  };

  // ---------- 无法超越的存在：动物国王（白内裤 + 皇冠 + 红披风），动物可换 ----------
  const KING = { cape: '#b3141f', capeD: '#7a0a12', capeH: '#d83040', fur: '#f6f2ea', furS: '#c8c0b4', spot: '#16161a',
    brief: '#fbfbf7', briefS: '#c9c9c2', gold: '#f2c230', goldS: '#b8871a', goldH: '#fff09a', ruby: '#e0203a', sapph: '#3a6ae0' };
  const ANIMALS = {
    tapir: { name: '马来貘', head: '#26242c', headS: '#16151a', headH: '#3e3c48', limb: '#26242c', limbH: '#3e3c48', belly: '#ecebe6', bellyH: '#ffffff', foot: '#0e0d10' },
    cat:   { name: '橘猫', head: '#ec9a42', headS: '#c87a2a', headH: '#ffbe70', limb: '#ec9a42', limbH: '#ffbe70', belly: '#fff0d8', bellyH: '#ffffff', foot: '#fff0d8' },
    panda: { name: '熊猫', head: '#f6f4f0', headS: '#d6d2ca', headH: '#ffffff', limb: '#1c1c22', limbH: '#34343c', belly: '#f6f4f0', bellyH: '#ffffff', foot: '#0e0e12' },
    snowman: { name: '雪人', head: '#f4f6fa', headS: '#c8d0dc', headH: '#ffffff', limb: '#e6eaf0', limbH: '#ffffff', belly: '#f4f6fa', bellyH: '#ffffff', foot: '#b8c2d0' },
    alien: { name: '灰色外星人', head: '#9aa0aa', headS: '#747a86', headH: '#c0c6d0', limb: '#9aa0aa', limbH: '#c0c6d0', belly: '#b8bec8', bellyH: '#d8dce4', foot: '#646a76' },
    moose: { name: '麋鹿', head: '#6e4c30', headS: '#4e341e', headH: '#8e6a48', limb: '#6e4c30', limbH: '#8e6a48', belly: '#a08060', bellyH: '#bca080', foot: '#2a1a10' },
    shiba: { name: '柴犬', head: '#e2914a', headS: '#bc7032', headH: '#f4b070', limb: '#e2914a', limbH: '#f4b070', belly: '#fbe8cc', bellyH: '#ffffff', foot: '#fbe8cc' },
  };
  const animalOf = id => (id && id.startsWith('king_') && ANIMALS[id.slice(5)]) ? id.slice(5) : 'moose';

  function drawKingSmall(p, dir, L1, L2, an, stage) {
    const A = ANIMALS[an], K = KING;
    p(5, 12, O, 2, L1 + 1); p(9, 12, O, 2, L2 + 1);
    p(5, 12, A.limb, 2, L1); p(9, 12, A.limb, 2, L2);
    p(5, 12 + L1, A.foot, 2, 1); p(9, 12 + L2, A.foot, 2, 1);
    if (dir === 'u') {
      p(2, 7, O, 12, 8); p(3, 8, K.cape, 10, 6); p(3, 13, K.capeD, 10, 1); p(5, 8, K.capeH, 1, 5); p(10, 9, K.capeD, 1, 4);
      p(3, 7, K.fur, 10, 2); p(5, 7, K.spot); p(9, 8, K.spot); p(12, 7, K.spot);
    } else if (dir === 'd') {
      p(2, 8, O, 2, 7); p(12, 8, O, 2, 7); p(2, 9, K.cape, 1, 5); p(13, 9, K.capeD, 1, 5);
      p(3, 7, O, 10, 6); p(4, 8, A.belly, 8, 4); p(5, 8, A.bellyH, 1, 2);
      p(4, 10, K.brief, 8, 2); p(4, 10, K.briefS, 8, 1); p(7, 11, K.briefS, 2, 1);
      p(3, 7, K.fur, 10, 1); p(5, 7, K.spot); p(10, 7, K.spot);
      p(3, 8, A.limb, 1, 2); p(12, 8, A.limb, 1, 2); p(3, 10, A.foot); p(12, 10, A.foot);   // 不拿手电：光球浮在鹿角中间
    } else {
      p(2, 7, O, 4, 8); p(3, 8, K.cape, 2, 6); p(3, 13, K.capeD, 2, 1);
      p(4, 7, O, 9, 6); p(5, 8, A.belly, 7, 4); p(10, 8, A.bellyH, 1, 2);
      p(5, 10, K.brief, 7, 2); p(5, 10, K.briefS, 7, 1);
      p(4, 7, K.fur, 4, 1); p(5, 7, K.spot);
      p(8, 9, A.limb, 2, 1); p(10, 9, A.foot);
    }
    // 头
    p(3, 2, O, 10, 6); p(4, 3, A.head, 8, 4); p(4, 6, A.headS, 8, 1);
    const pinkC = '#f09098';
    if (an === 'tapir') {
      if (dir === 'd') { p(3, 1, O, 2, 2); p(11, 1, O, 2, 2); p(3, 1, '#e8e8e8'); p(12, 1, '#e8e8e8'); p(5, 4, '#e8e8f0'); p(10, 4, '#e8e8f0'); p(7, 4, O, 2, 5); p(7, 5, A.headH, 2, 3); p(7, 8, A.headS, 2, 1); }
      else if (dir === 'u') { p(3, 1, O, 2, 2); p(11, 1, O, 2, 2); p(3, 1, '#e8e8e8'); p(12, 1, '#e8e8e8'); p(5, 3, A.headH, 2, 1); }
      else { p(5, 1, O, 2, 2); p(5, 1, '#e8e8e8'); p(9, 4, '#e8e8f0'); p(12, 4, O, 2, 5); p(11, 5, A.headH, 2, 2); p(12, 7, A.headH, 1, 1); p(13, 8, O); }
    } else if (an === 'cat') {
      if (dir === 'd') { p(3, 0, O, 3, 3); p(10, 0, O, 3, 3); p(4, 1, A.head, 1, 2); p(11, 1, A.head, 1, 2); p(6, 3, A.headS); p(8, 3, A.headS); p(9, 3, A.headS); p(5, 4, '#2a6a20'); p(10, 4, '#2a6a20'); p(6, 5, '#fff4e4', 4, 2); p(7, 5, '#e07080', 2, 1); }
      else if (dir === 'u') { p(3, 0, O, 3, 3); p(10, 0, O, 3, 3); p(4, 1, A.head, 1, 2); p(11, 1, A.head, 1, 2); p(5, 3, A.headS, 1, 3); p(7, 3, A.headS, 1, 3); p(10, 3, A.headS, 1, 3); }
      else { p(5, 0, O, 3, 3); p(6, 1, A.head, 1, 2); p(5, 3, A.headS); p(7, 3, A.headS); p(9, 4, '#2a6a20'); p(10, 5, '#fff4e4', 2, 2); p(11, 5, '#e07080'); }
    } else if (an === 'panda') {
      if (dir === 'd') { p(3, 1, O, 3, 3); p(10, 1, O, 3, 3); p(5, 4, '#16161a', 2, 2); p(9, 4, '#16161a', 2, 2); p(5, 4, '#fff'); p(10, 4, '#fff'); p(7, 5, '#16161a', 2, 1); p(4, 6, pinkC); p(11, 6, pinkC); }
      else if (dir === 'u') { p(3, 1, O, 3, 3); p(10, 1, O, 3, 3); }
      else { p(5, 1, O, 3, 3); p(9, 4, '#16161a', 2, 2); p(10, 4, '#fff'); p(12, 5, O, 1, 1); p(8, 6, pinkC); }
    } else if (an === 'snowman') {
      if (dir === 'd') { p(5, 4, '#111'); p(10, 4, '#111'); p(7, 5, '#f08020', 2, 1); p(6, 6, '#333'); p(9, 6, '#333'); p(4, 5, pinkC); p(11, 5, pinkC); }
      else if (dir === 'u') { p(5, 3, A.headH, 2, 1); }
      else { p(9, 4, '#111'); p(11, 5, '#f08020', 2, 1); p(13, 5, '#f08020'); p(9, 6, '#333'); }
    } else if (an === 'alien') {
      if (dir === 'd') { p(4, 4, '#0a0a10', 3, 2); p(9, 4, '#0a0a10', 3, 2); p(5, 4, '#fff'); p(10, 4, '#fff'); p(7, 6, A.headS, 2, 1); }
      else if (dir === 'u') { p(5, 3, A.headH, 2, 1); }
      else { p(9, 4, '#0a0a10', 3, 2); p(10, 4, '#fff'); p(11, 6, A.headS); }
    } else if (an === 'moose') {
      const AN = '#dcc8a0';
      const ant = () => { p(0, 0, O, 4, 3); p(12, 0, O, 4, 3); p(1, 1, AN, 3, 1); p(1, 0, AN); p(3, 0, AN); p(12, 1, AN, 3, 1); p(12, 0, AN); p(14, 0, AN); };
      if (dir === 'd') { ant(); p(5, 4, '#111'); p(10, 4, '#111'); p(5, 5, '#9a7656', 6, 2); p(6, 6, '#2a1a10'); p(9, 6, '#2a1a10'); }
      else if (dir === 'u') { ant(); p(5, 3, A.headH, 2, 1); }
      else { p(3, 0, O, 5, 3); p(4, 1, AN, 3, 1); p(4, 0, AN); p(6, 0, AN); p(8, 4, '#111'); p(12, 4, O, 2, 4); p(10, 5, '#9a7656', 3, 2); p(12, 6, '#2a1a10'); }
    } else {
      if (dir === 'd') { p(3, 0, O, 3, 3); p(10, 0, O, 3, 3); p(4, 1, '#fbe8cc', 1, 2); p(11, 1, '#fbe8cc', 1, 2); p(5, 3, '#fbe8cc'); p(10, 3, '#fbe8cc'); p(5, 4, '#111'); p(10, 4, '#111'); p(4, 5, '#fbe8cc', 8, 2); p(7, 5, '#111', 2, 1); }
      else if (dir === 'u') { p(3, 0, O, 3, 3); p(10, 0, O, 3, 3); p(4, 1, A.headS, 1, 2); p(11, 1, A.headS, 1, 2); p(4, 6, '#fbe8cc', 8, 1); }
      else { p(5, 0, O, 3, 3); p(6, 1, '#fbe8cc', 1, 2); p(9, 4, '#111'); p(8, 5, '#fbe8cc', 4, 2); p(12, 4, O, 1, 2); p(12, 4, '#111'); }
    }
    // 皇冠
    p(5, 0, O, 6, 3); p(6, 1, K.gold, 4, 1); p(6, 2, K.goldS, 4, 1);
    p(5, 0, K.gold); p(7, 0, K.gold); p(8, 0, K.gold); p(10, 0, K.gold); p(7, 1, K.ruby, 2, 1);
    if (an === 'moose' && stage) mooseSmall(p, dir, A, stage);
  }

  // 麋鹿：血越少越强壮（1 皱眉 → 2 肌肉 → 3 红眼喷气 → 4 金角 + 怒气）
  function mooseSmall(p, dir, A, st) {
    const D = '#2a1a10', M = '#5a3a22', RED = '#ff3a2a', STEAM = '#d8d8d8', FIRE = ['#ff5a20', '#ffb030'];
    if (st >= 4) { const G = KING.gold;
      if (dir === 's') { p(4, 1, G, 3, 1); p(4, 0, G); p(6, 0, G); } else { p(1, 1, G, 3, 1); p(1, 0, G); p(3, 0, G); p(12, 1, G, 3, 1); p(12, 0, G); p(14, 0, G); } }
    if (dir === 'd') {
      if (st >= 1) { p(5, 3, D, 2, 1); p(9, 3, D, 2, 1); }
      if (st >= 2) { p(1, 8, O, 2, 4); p(13, 8, O, 2, 4); p(2, 8, A.limb, 1, 3); p(13, 8, A.limb, 1, 3); p(2, 8, A.limbH); p(13, 8, A.limbH);
        p(4, 9, M, 3, 1); p(9, 9, M, 3, 1); p(7, 8, M, 2, 1); }
      if (st >= 3) { p(5, 4, RED); p(10, 4, RED); }
    } else if (dir === 's') {
      if (st >= 1) p(8, 3, D, 2, 1);
      if (st >= 2) { p(7, 8, O, 4, 3); p(8, 9, A.limb, 2, 1); p(8, 8, A.limbH, 2, 1); }
      if (st >= 3) p(8, 4, RED);
    } else if (st >= 2) { p(1, 8, O, 2, 4); p(13, 8, O, 2, 4); p(2, 8, A.limb, 1, 3); p(13, 8, A.limb, 1, 3); }
  }

  function drawKingBig(px, b, blink, an, stage) {
    const A = ANIMALS[an], K = KING;
    // 披风
    px(4, 16 + b, O, 24, 14 - b); px(5, 17 + b, K.cape, 22, 12 - b); px(5, 17 + b, K.capeH, 2, 11 - b); px(25, 17 + b, K.capeD, 2, 12 - b);
    px(5, 28, K.capeD, 22, 1); px(8, 26, K.capeD, 1, 2); px(23, 26, K.capeD, 1, 2);
    // 腿
    px(11, 25, O, 4, 5); px(17, 25, O, 4, 5); px(12, 25, A.limb, 2, 3); px(18, 25, A.limb, 2, 3);
    px(11, 28, O, 4, 2); px(17, 28, O, 4, 2); px(12, 28, A.foot, 2, 1); px(18, 28, A.foot, 2, 1);
    // 圆肚子
    px(9, 17 + b, O, 14, 10 - b); px(10, 18 + b, A.belly, 12, 8 - b); px(11, 18 + b, A.bellyH, 3, 3);
    // 白内裤
    px(9, 22 + b, O, 14, 5 - b); px(10, 22 + b, K.brief, 12, 4 - b); px(10, 22 + b, K.briefS, 12, 1); px(15, 24 + b, K.briefS, 2, 2 - b); px(11, 23 + b, '#ffffff', 2, 1);
    // 白毛领
    px(7, 15 + b, O, 18, 4); px(8, 16 + b, K.fur, 16, 2); px(8, 17 + b, K.furS, 16, 1);
    [9, 13, 18, 22].forEach((x, i) => px(x, 16 + b + (i % 2), K.spot));
    px(14, 17 + b, K.gold, 4, 1); px(15, 17 + b, K.ruby, 2, 1);
    // 手臂 + 手电
    px(6, 18 + b, O, 4, 8); px(7, 19 + b, A.limb, 2, 6); px(7, 19 + b, A.limbH, 1, 4); px(7, 25, A.foot, 2, 1);
    px(22, 18 + b, O, 4, 8); px(23, 19 + b, A.limb, 2, 6); px(23, 25, A.foot, 2, 1);
    // 耳朵（画在头后面）
    const tri = (x, y, inner) => { px(x + 1, y, O, 2, 1); px(x, y + 1, O, 4, 4); px(x + 1, y + 1, A.head, 2, 3); if (inner) px(x + 1, y + 2, inner, 2, 2); };
    if (an === 'tapir') { px(7, 4, O, 5, 5); px(20, 4, O, 5, 5); px(8, 5, A.head, 3, 3); px(21, 5, A.head, 3, 3); px(8, 5, '#e8e8e8', 3, 1); px(21, 5, '#e8e8e8', 3, 1); }
    if (an === 'cat') { tri(8, 2, '#f0a0a8'); tri(20, 2, '#f0a0a8'); }
    if (an === 'shiba') { tri(8, 2, '#fbe8cc'); tri(20, 2, '#fbe8cc'); }
    if (an === 'moose') {
      const AN = '#dcc8a0', AS = '#b8a078';
      const side = (m) => { const X = (x, w) => m ? 32 - x - w : x;
        px(X(0, 9), 0, O, 9, 8); px(X(1, 7), 3, AN, 7, 3); px(X(1, 1), 1, AN, 1, 2); px(X(3, 1), 1, AN, 1, 2); px(X(5, 1), 1, AN, 1, 2); px(X(1, 7), 5, AS, 7, 1); px(X(6, 2), 6, AN, 2, 1); };
      side(false); side(true);
      px(7, 7, O, 3, 3); px(22, 7, O, 3, 3); px(8, 8, A.head); px(23, 8, A.head);
    }
    if (an === 'snowman') { px(11, 4, O, 10, 3); px(12, 5, '#c8d0dc', 8, 1); }
    if (an === 'panda') { px(7, 3, O, 6, 6); px(19, 3, O, 6, 6); px(8, 4, '#16161a', 4, 4); px(20, 4, '#16161a', 4, 4); px(8, 4, '#34343c'); px(20, 4, '#34343c'); }
    // 大圆脑袋
    px(8, 5, O, 16, 12); px(7, 7, O, 18, 8);
    px(9, 6, A.head, 14, 10); px(8, 8, A.head, 16, 6); px(9, 15, A.headS, 14, 1); px(10, 6, A.headH, 4, 1);
    const eyes = (x1, x2, y, col) => { if (blink) { px(x1, y + 1, col, 3, 1); px(x2, y + 1, col, 3, 1); } else { px(x1, y, col, 2, 2); px(x2 + 1, y, col, 2, 2); px(x1, y, '#fff'); px(x2 + 1, y, '#fff'); } };
    const blush = (y, col) => { px(9, y, col || '#f09098', 2, 1); px(21, y, col || '#f09098', 2, 1); };
    if (an === 'tapir') {
      eyes(11, 18, 9, '#0a0a0c');
      blush(12, '#c0606a');
      px(13, 11, O, 6, 8); px(14, 11, '#34323c', 4, 7); px(14, 11, A.headH, 1, 6); px(14, 17, '#4a4856', 4, 1);   // 垂下来的长鼻子
    } else if (an === 'cat') {
      px(13, 6, A.headS, 1, 3); px(15, 6, A.headS, 2, 2); px(18, 6, A.headS, 1, 3); px(8, 11, A.headS, 2, 1); px(22, 11, A.headS, 2, 1);
      if (blink) { px(11, 10, '#3a2010', 3, 1); px(18, 10, '#3a2010', 3, 1); } else { px(11, 9, '#7ac050', 3, 2); px(18, 9, '#7ac050', 3, 2); px(12, 9, '#111', 1, 2); px(19, 9, '#111', 1, 2); px(11, 9, '#fff'); px(18, 9, '#fff'); }
      px(13, 12, '#fff4e4', 6, 3); px(15, 12, '#e07080', 2, 1); px(14, 14, '#6a3a20'); px(17, 14, '#6a3a20'); px(15, 13, '#6a3a20', 2, 1);
      px(8, 13, '#fff4e4', 4, 1); px(20, 13, '#fff4e4', 4, 1);   // 胡须
      blush(12);
    } else if (an === 'panda') {
      px(10, 9, '#16161a', 4, 3); px(18, 9, '#16161a', 4, 3); px(11, 8, '#16161a', 2, 1); px(19, 8, '#16161a', 2, 1);   // 黑眼圈
      if (blink) { px(11, 10, '#fff', 2, 1); px(19, 10, '#fff', 2, 1); } else { px(12, 9, '#fff', 1, 2); px(19, 9, '#fff', 1, 2); }
      px(15, 12, '#16161a', 2, 2); px(14, 14, '#16161a'); px(17, 14, '#16161a');
      blush(13);
    } else if (an === 'snowman') {
      eyes(11, 18, 9, '#1a1a1e');
      px(14, 11, O, 6, 3); px(15, 12, '#f08020', 3, 1); px(18, 12, '#e06010', 1, 1); px(15, 11, '#ffa040', 2, 1);   // 胡萝卜鼻子
      [12, 14, 17, 19].forEach((x, k) => px(x, 14 + (k === 1 || k === 2 ? 1 : 0), '#2a2a30'));   // 煤块笑脸
      blush(12);
    } else if (an === 'alien') {
      if (blink) { px(10, 10, '#0a0a10', 4, 1); px(18, 10, '#0a0a10', 4, 1); }
      else { px(10, 8, '#0a0a10', 4, 3); px(11, 11, '#0a0a10', 3, 1); px(9, 9, '#0a0a10', 1, 1); px(18, 8, '#0a0a10', 4, 3); px(18, 11, '#0a0a10', 3, 1); px(22, 9, '#0a0a10'); px(11, 8, '#fff'); px(19, 8, '#fff'); px(12, 9, '#3a3a50'); px(20, 9, '#3a3a50'); }
      px(15, 12, A.headS); px(16, 12, A.headS); px(15, 14, '#5a5e68', 2, 1);
    } else if (an === 'moose') {
      eyes(10, 19, 9, '#111');
      px(11, 11, O, 10, 6); px(12, 11, '#9a7656', 8, 5); px(12, 11, '#b08a68', 8, 1);   // 大鼻子
      px(13, 13, '#2a1a10', 2, 1); px(17, 13, '#2a1a10', 2, 1); px(15, 15, '#4a2a18', 2, 1);
      blush(12);
    } else {
      px(9, 12, '#fbe8cc', 14, 4); px(11, 11, '#fbe8cc', 10, 1); px(11, 8, '#fbe8cc', 2, 1); px(19, 8, '#fbe8cc', 2, 1);   // 白脸颊 + 豆豆眉
      eyes(11, 18, 9, '#111');
      px(15, 12, '#111', 2, 1); px(14, 14, '#111'); px(17, 14, '#111'); px(15, 15, '#c04050', 2, 1);
      blush(13);
    }
    // 皇冠
    px(9, 0, O, 14, 6);
    px(10, 2, K.gold, 12, 3); px(10, 4, K.goldS, 12, 1); px(10, 2, K.goldH, 12, 1);
    px(10, 0, K.gold, 2, 2); px(15, 0, K.gold, 2, 2); px(20, 0, K.gold, 2, 2); px(10, 0, K.goldH); px(15, 0, K.goldH); px(20, 0, K.goldH);
    px(12, 3, K.sapph); px(15, 3, K.ruby, 2, 1); px(19, 3, K.sapph);
    if (an === 'moose' && stage) mooseBig(px, b, blink, A, stage);
    if (an === 'moose') {   // 国王权杖（右手握着）
      const G = K.gold, GS = K.goldS, GH = K.goldH;
      px(23, 12 + b, O, 4, 17); px(24, 13 + b, G, 2, 15); px(24, 13 + b, GH, 1, 9); px(23, 17 + b, O, 4, 2); px(24, 17 + b, GS, 2, 1);
      px(21, 9 + b, O, 8, 5); px(22, 10 + b, G, 6, 3); px(22, 10 + b, GH, 6, 1);
      px(22, 4 + b, O, 6, 8); px(21, 5 + b, O, 8, 6);
      px(23, 5 + b, '#c0102a', 4, 6); px(22, 6 + b, '#c0102a', 6, 4); px(23, 6 + b, '#ff3050', 3, 3); px(23, 6 + b, '#ffc0c8', 1, 1);
      px(24, 2 + b, O, 2, 3); px(24, 3 + b, GH, 2, 1);
      if (!blink) { px(20, 4 + b, '#ffb0c0'); px(29, 8 + b, '#ffb0c0'); }
      px(23, 24, O, 4, 4); px(24, 25, A.limb, 2, 2);   // 握住权杖的手
    }
  }

  function mooseBig(px, b, blink, A, st) {
    const D = '#2a1a10', M = '#5a3a22', RED = '#ff3a2a', STEAM = '#e0e0e0';
    if (st >= 4) {   // 金色鹿角 + 身边冒出怒火
      const G = KING.gold, GH = KING.goldH;
      [false, true].forEach(m => { const X = (x, w) => m ? 32 - x - w : x; px(X(1, 7), 3, G, 7, 3); px(X(1, 1), 1, G, 1, 2); px(X(3, 1), 1, G, 1, 2); px(X(5, 1), 1, G, 1, 2); px(X(1, 7), 3, GH, 7, 1); px(X(6, 2), 6, G, 2, 1); });
      [[1, 22, 3], [2, 18, 2], [29, 21, 3], [28, 17, 2], [3, 26, 2], [27, 26, 2]].forEach(([x, y, h], i) => { px(x, y, '#ff5a20', 2, h); px(x, y, '#ffd040', 1, 1); });
    }
    if (st >= 2) {   // 肌肉：手臂变粗、胸肌、腹肌
      px(4, 18 + b, O, 6, 8); px(5, 19 + b, A.limb, 4, 6); px(5, 19 + b, A.limbH, 2, 3);
      px(22, 18 + b, O, 6, 8); px(23, 19 + b, A.limb, 4, 6); px(25, 19 + b, A.limbH, 2, 3);
      px(11, 19 + b, M, 4, 1); px(17, 19 + b, M, 4, 1); px(15, 18 + b, M, 2, 4);
      px(13, 21, M, 2, 1); px(17, 21, M, 2, 1);
      }
    if (st >= 1) { px(9, 7, D, 3, 1); px(11, 8, D, 2, 1); px(20, 7, D, 3, 1); px(19, 8, D, 2, 1); }   // 皱眉
    if (st >= 3) {
      if (!blink) { px(10, 9, RED, 2, 2); px(20, 9, RED, 2, 2); px(10, 9, '#ffd0a0'); px(20, 9, '#ffd0a0'); }
      px(10, 17, STEAM, 2, 1); px(8, 16, STEAM, 2, 1); px(7, 15, STEAM); px(20, 17, STEAM, 2, 1); px(22, 16, STEAM, 2, 1); px(24, 15, STEAM);
    }
  }

  // 斜 45° 带波浪的钞票：沿钞票的长(u)宽(v)取样，再转到屏幕上
  function wavyNote(dot, cx, cy, L, W, amp, C, emblemR) {
    const d = [0.7071, -0.7071], n = [0.7071, 0.7071];
    const at = (u, v) => { const vw = v + amp * Math.sin(u * 0.9); return [Math.round(cx + (u - L / 2) * d[0] + (vw - W / 2) * n[0]), Math.round(cy + (u - L / 2) * d[1] + (vw - W / 2) * n[1])]; };
    for (let u = -0.9; u <= L + 0.9; u += 0.2) for (let v = -0.9; v <= W + 0.9; v += 0.2) { const [x, y] = at(u, v); dot(x, y, O); }
    for (let u = 0; u <= L; u += 0.2) for (let v = 0; v <= W; v += 0.2) {
      const [x, y] = at(u, v), edge = u < 0.5 || u > L - 0.5 || v < 0.45 || v > W - 0.45;
      const dd = Math.hypot(u - L / 2, v - W / 2);
      const shade = Math.sin(u * 0.9 + 0.8) > 0.55 ? C.noteH : Math.sin(u * 0.9 + 0.8) < -0.6 ? C.noteS : C.note;
      dot(x, y, edge ? C.noteD : dd < emblemR ? C.noteL : shade);
    }
  }

  // ---------- 芊颖专属：流口水的白猫猫，歪掉的皇冠，粉色蓬蓬裙，星星魔杖 ----------
  const QY = { fur: '#f7f3ec', furS: '#dcd4c8', furH: '#ffffff', pink: '#f6a8c4', pinkD: '#d87498', pinkH: '#ffd6e6', nose: '#f08aa8',
    drool: '#9fd6f2', droolH: '#e4f6ff', tear: '#6ab8f0', tearH: '#c8ecff', star: '#ffd84a', starD: '#e0a820', stick: '#c89a60', blush: '#ffb0c4' };
  function qySmall(p, dir, L1, L2, st) {
    st = st || 0;
    const C = QY, K = KING;
    // 小脚
    p(5, 12, O, 2, L1 + 1); p(9, 12, O, 2, L2 + 1); p(5, 12, C.fur, 2, L1); p(9, 12, C.fur, 2, L2);
    // 圆锥形的白身体
    p(5, 2, O, 6, 1); p(4, 3, O, 8, 3); p(3, 5, O, 10, 6); p(2, 8, O, 12, 3);
    p(5, 3, C.fur, 6, 2); p(4, 5, C.fur, 8, 3); p(3, 8, C.fur, 10, 2); p(4, 9, C.furS, 8, 1);
    // 猫耳
    p(4, 1, O, 2, 2); p(10, 1, O, 2, 2); p(4, 2, C.fur); p(11, 2, C.fur);
    if (dir === 'd') {
      p(6, 5, '#111'); p(9, 5, '#111');                    // 眼睛
      p(7, 6, C.nose, 2, 1);                               // 粉鼻子
      p(5, 6, C.blush); p(10, 6, C.blush);
      p(8, 7, C.drool); p(8, 8, C.droolH);                 // 口水
    } else if (dir === 's') {
      // 侧面（3/4 脸朝右）：两只眼睛、鼻子都看得到，不会像背影
      p(7, 5, '#111'); p(10, 5, '#111'); p(10, 4, '#fff'); p(9, 6, C.nose, 2, 1); p(6, 6, C.blush); p(11, 6, C.blush); p(10, 7, C.drool); p(10, 8, C.droolH);
    } else { p(5, 4, C.furH, 2, 1); }
    // 粉色蓬蓬裙（下摆一波一波）
    p(2, 9, O, 12, 3); p(3, 9, C.pink, 10, 2); p(3, 9, C.pinkH, 10, 1);
    for (let x = 3; x < 13; x += 2) p(x, 11, C.pinkD);
    // 星星魔杖在游戏里是单独的小图（qy_wand），会跟着手电方向转
    // 哭哭：生命越少哭得越厉害
    const T1 = C.tear, T2 = C.tearH;
    if (dir === 'd' && st >= 1) {
      p(6, 6, T2); p(9, 6, T2);                                         // 眼泪汪汪
      if (st >= 2) { p(6, 7, T1); p(9, 7, T1); }
      if (st >= 3) { p(6, 5, '#111', 1, 1); p(9, 5, '#111', 1, 1); p(5, 7, T1, 1, 2); p(10, 7, T1, 1, 2); p(7, 7, '#7a5058', 2, 1); }   // 大哭张嘴
      if (st >= 4) { p(5, 4, '#111'); p(10, 4, '#111'); p(4, 7, T1, 1, 5); p(11, 7, T1, 1, 5); p(4, 8, T2); p(11, 8, T2); p(3, 11, T1); p(12, 11, T1); }
    } else if (dir === 's' && st >= 1) {
      p(7, 6, T2); p(10, 6, T2);
      if (st >= 2) { p(7, 7, T1); p(10, 7, T1); }
      if (st >= 3) { p(6, 7, T1, 1, 2); p(11, 7, T1, 1, 2); p(8, 7, '#7a5058', 2, 1); }
      if (st >= 4) { p(7, 4, '#111'); p(10, 4, '#111'); p(5, 7, T1, 1, 5); p(11, 7, T1, 1, 5); p(4, 11, T1); }
    }
    // 歪掉的皇冠（掉在左边耳朵上）
    p(4, 0, O, 5, 2); p(3, 1, O, 2, 2); p(4, 1, K.gold, 4, 1); p(4, 0, K.gold); p(6, 0, K.gold); p(3, 2, K.goldS); p(5, 1, K.ruby);
  }
  function qyBig(px, b, blink, wand = true, st = 0) {
    const C = QY, K = KING;
    // 小脚
    px(10, 26, O, 5, 4); px(17, 26, O, 5, 4); px(11, 27, C.fur, 3, 2); px(18, 27, C.fur, 3, 2);
    // 圆锥形身体（像软软的饭团）
    const rows = [[13, 6], [12, 8], [11, 10], [10, 12], [9, 14], [9, 14], [8, 16], [8, 16], [7, 18], [7, 18], [6, 20], [6, 20], [6, 20], [5, 22], [5, 22], [5, 22], [5, 22], [6, 20]];
    rows.forEach(([x, w], i) => { const y = 6 + i + (i > 9 ? b : 0); px(x - 1, y, O, w + 2, 1); });
    px(12, 5, O, 8, 1);
    if (b) { const [x, w] = rows[9]; px(x - 1, 16, O, w + 2, 1); }   // 呼吸时身体往下移一格，中间补一行，不然会裂开
    rows.forEach(([x, w], i) => { const y = 6 + i + (i > 9 ? b : 0); px(x, y, C.fur, w, 1); px(x + w - 2, y, C.furS, 2, 1); });
    if (b) { const [x, w] = rows[9]; px(x, 16, C.fur, w, 1); px(x + w - 2, 16, C.furS, 2, 1); }
    px(13, 7, C.furH, 3, 1); px(12, 8, C.furH, 2, 1);
    // 猫耳
    px(10, 4, O, 4, 5); px(19, 3, O, 4, 5); px(11, 5, C.fur, 2, 3); px(20, 4, C.fur, 2, 3); px(11, 6, C.pinkH, 1, 2); px(21, 5, C.pinkH, 1, 2);
    // 脸：小黑眼、粉鼻子、ω 嘴、一大滴口水
    if (blink) { px(11, 13, '#1a1214', 3, 1); px(18, 13, '#1a1214', 3, 1); }
    else { px(12, 12, '#1a1214', 2, 2); px(19, 12, '#1a1214', 2, 2); px(12, 12, '#fff'); px(19, 12, '#fff'); }
    px(10, 15, C.blush, 2, 1); px(21, 15, C.blush, 2, 1);
    px(15, 14, C.nose, 3, 1); px(16, 15, C.nose);
    px(14, 16, '#7a5058'); px(15, 17, '#7a5058'); px(16, 16, '#7a5058'); px(17, 17, '#7a5058'); px(18, 16, '#7a5058');
    px(17, 18, O, 3, 4); px(18, 18, C.drool, 1, 3); px(18, 18, C.droolH); px(17, 21, C.drool, 3, 1);   // 口水
    // 粉色蓬蓬裙
    px(3, 20 + b, O, 26, 6); px(4, 21 + b, C.pink, 24, 4); px(4, 21 + b, C.pinkH, 24, 1);
    for (let x = 4; x < 28; x += 3) { px(x, 25 + b, O, 3, 1); px(x + 1, 25 + b, C.pink, 1, 1); px(x, 23 + b, C.pinkD, 1, 2); }
    px(4, 20 + b, C.pinkH, 24, 1);
    // 小手 + 星星魔杖
    px(5, 17 + b, O, 3, 3); px(6, 18 + b, C.fur);
    px(25, 16 + b, O, 3, 3); px(26, 17 + b, C.fur);
    if (wand) {
    px(26, 8, O, 3, 13); px(27, 9, C.stick, 1, 11); px(27, 9, '#e8c890', 1, 4);
    const star = [[3, 0], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [4, 5], [5, 5], [1, 6], [5, 6]];
    star.forEach(([x, y]) => px(24 + x - 1, 2 + y - 1, O, 3, 3));
    star.forEach(([x, y]) => px(24 + x, 2 + y, (x + y) % 3 ? C.star : C.starD));
    px(27, 3, '#fffbe0'); px(26, 4, '#fffbe0');
    }
    // 哭哭阶段（预览用）
    if (st >= 1) { px(12, 14, C.tearH, 2, 1); px(19, 14, C.tearH, 2, 1); }
    if (st >= 2) { px(12, 15, C.tear, 1, 2); px(20, 15, C.tear, 1, 2); }
    if (st >= 3) { px(11, 15, C.tear, 1, 5); px(21, 15, C.tear, 1, 5); px(15, 16, '#7a5058', 3, 2); }
    if (st >= 4) { px(9, 14, C.tear, 2, 8); px(22, 14, C.tear, 2, 8); px(7, 20, C.tear, 2, 2); px(24, 20, C.tear, 2, 2); px(9, 15, C.tearH, 1, 3); px(22, 15, C.tearH, 1, 3); }
    // 歪掉的皇冠：往左边斜着挂在耳朵旁
    const crown = [[0, 3, 7], [1, 2, 7], [2, 1, 7], [3, 0, 7]];   // [行偏移, x 起点, 宽]，越上面越往右，看起来是斜的
    [[6, 5], [8, 4], [10, 3], [12, 2]].forEach(([x, y], i) => { px(x - 1, y - 1, O, 3, 4); });
    [[6, 5], [8, 4], [10, 3], [12, 2]].forEach(([x, y], i) => { px(x, y, K.gold, 2, 2); px(x, y + 2, K.goldS, 2, 1); px(x, y, K.goldH); });
    px(5, 2, O, 3, 3); px(6, 3, K.gold); px(9, 1, O, 3, 3); px(10, 2, K.gold); px(13, 0, O, 3, 3); px(14, 1, K.gold);   // 皇冠的尖
    px(9, 5, K.ruby); px(11, 4, K.sapph);
  }

  // 芊颖专属：生命越少越瘦，左右往中间挤（k=1 正常）
  function thin(cx, k, draw) {
    return (x, y, c, w = 1, h = 1) => { const a = Math.round(cx + (x - cx) * k), b = Math.round(cx + (x + w - cx) * k); draw(a, y, c, Math.max(1, b - a), h); };
  }
  // 星星魔杖（游戏里单独一张图，原点在手上）：lit 发光 / dim 平常 / dead 没电
  function wandSmall(p, f) {
    const C = QY, lit = f === 'lit', dead = f === 'dead';
    p(0, 7, O, 9, 3); p(1, 8, C.stick, 7, 1); p(1, 8, '#e8c890', 3, 1);
    const sc = dead ? '#8a8270' : C.star, sd = dead ? '#5a5448' : C.starD;
    const star = [[3, 0], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [4, 5], [5, 5], [1, 6], [5, 6]];
    star.forEach(([x, y]) => p(8 + x - 1, 5 + y - 1, O, 3, 3));
    star.forEach(([x, y]) => p(8 + x, 5 + y, (x + y) % 3 ? sc : sd));
    if (lit) { p(11, 6, '#fffbe0', 1, 2); p(10, 7, '#fffbe0', 3, 1); p(15, 3, '#fffbe0'); p(15, 12, '#fff6c0'); p(7, 3, '#fffbe0'); }
  }


  // 外交官的中世纪火烛（= 手电）：木柄 + 带铆钉的铁杯 + 火焰。lit0~2 火焰跳动，dim 小火苗（手电关着），dead 熄灭
  function torchSmall(p, f) {
    const W = '#8a4a22', WD = '#5a2c12', WH = '#b06a34', M = '#9a9aa4', MD = '#5a5a66', MH = '#d8d8e0';
    p(6, 8, O, 3, 8); p(7, 8, W, 1, 7); p(7, 8, WH, 1, 3); p(7, 13, WD, 1, 2);            // 木柄
    p(4, 5, O, 7, 4); p(5, 6, M, 5, 2); p(5, 6, MH, 2, 1); p(9, 6, MD, 1, 2); p(6, 8, O, 3, 1); p(6, 8, MD, 3, 1);   // 铁杯
    p(5, 5, MH); p(7, 5, MH); p(9, 5, MH);                                                  // 铆钉
    if (f === 'dead') { p(5, 5, '#2a2420', 5, 1); p(6, 4, '#3a3430', 3, 1); return; }
    const Y = '#ffe24a', OR = '#ff9a2a', R = '#e8481a', WT = '#fff8c0';
    if (f === 'dim') { p(6, 3, O, 3, 3); p(7, 3, OR); p(6, 4, R, 3, 1); p(7, 4, Y); return; }
    const k = +f.slice(3) || 0, sw = [0, 1, -1][k];
    p(5, 1, O, 5, 5); p(6 + sw, 0, O, 3, 2); p(7 + sw, -1 + (k === 1 ? 1 : 0), O, 2, 2);
    p(5, 3, R, 5, 2); p(6, 2, OR, 3, 3); p(6 + sw, 1, OR, 2, 2); p(7 + sw, 0, Y, 1, 2); p(6, 3, Y, 3, 2); p(7, 3, WT, 1, 2);
    p(5 + (k === 2 ? 4 : 0), 2, R); if (k === 1) p(9, 1, Y);
  }
  // 麋鹿的国王权杖（= 手电）：横着画，左边握柄，右边红宝石杖头。lit 宝石发光，dim 手电关着，dead 没电变暗
  function scepterSmall(p, f) {
    const G = KING.gold, GS = KING.goldS, GH = KING.goldH;
    p(0, 7, O, 11, 3); p(1, 8, G, 9, 1); p(1, 8, GH, 4, 1); p(9, 8, GS, 1, 1);         // 杖身
    p(3, 7, O, 2, 3); p(3, 8, GS, 2, 1); p(7, 7, O, 1, 3); p(7, 8, GH);                 // 握把上的环
    p(10, 5, O, 3, 7); p(11, 6, G, 1, 5); p(11, 6, GH); p(12, 6, GS, 1, 5);             // 托住宝石的金爪
    const gem = f === 'dead' ? ['#4a2a2a', '#6a4040', '#8a6060'] : f === 'dim' ? ['#7a1020', '#b01830', '#e04a5a'] : ['#c0102a', '#ff3050', '#ffc0c8'];
    p(12, 5, O, 4, 7); p(13, 4, O, 2, 9);
    p(13, 6, gem[0], 2, 5); p(12, 7, gem[0], 3, 3); p(13, 6, gem[1], 2, 3); p(13, 6, gem[2]);
    p(15, 8, GH);                                                                       // 顶端的金尖
    if (f === 'lit') { p(14, 2, '#ffe0e6'); p(14, 14, '#ffe0e6'); p(11, 3, '#ffb0c0'); p(11, 13, '#ffb0c0'); }
  }
  // 麋鹿走路时飘起来的红披风：s 侧面（往身后飘）/ d 正面（两边往外飘）/ u 背面（下摆波浪），每种 3 格动画
  function capeSmall(p, f) {
    const K = KING, dir = f[0], ph = +f[1] * 2.1;
    const row = (y, x0, x1, c) => { if (x1 >= x0) p(x0, y, c, x1 - x0 + 1, 1); };
    if (dir === 's') {
      for (let y = 7; y <= 14; y++) {
        const t = y - 7, l = Math.round(3 - t * 0.55 - Math.sin(t * 0.9 + ph) * 1.2 - (t > 4 ? 0.6 : 0));
        if (y === 14 && Math.sin(ph) < 0) continue;
        row(y, l - 1, 5, O);
      }
      for (let y = 8; y <= 13; y++) {
        const t = y - 7, l = Math.round(3 - t * 0.55 - Math.sin(t * 0.9 + ph) * 1.2 - (t > 4 ? 0.6 : 0));
        row(y, l, 4, y === 13 ? K.capeD : K.cape); p(l + 1, y, (y + f[1]) % 3 ? K.capeH : K.cape);
      }
    } else if (dir === 'd') {
      for (const side of [-1, 1]) for (let y = 8; y <= 14; y++) {
        const t = y - 8, out = Math.round(t * 0.45 + 0.6 + Math.sin(t * 0.8 + ph + (side > 0 ? 1.3 : 0)) * 0.9);
        if (y === 14 && t * 0.45 + Math.sin(ph) < 2.5) continue;
        if (side < 0) { row(y, 2 - out - 1, 3, O); if (y < 14) row(y, 2 - out, 2, y === 13 ? K.capeD : K.cape); }
        else { row(y, 12, 13 + out, O); if (y < 14) row(y, 13, 13 + out - 0, y === 13 ? K.capeD : K.cape); }
      }
    } else {
      for (let x = 1; x <= 14; x++) {
        const edge = x <= 1 || x >= 14, top = edge ? 10 : 8, bot = Math.round(12.6 + Math.sin(x * 0.85 + ph) * 0.9);
        p(x, top, O, 1, bot - top + 2);
        if (!edge) p(x, top, x === 2 || x === 13 ? K.capeD : (x + f[1]) % 4 === 0 ? K.capeH : K.cape, 1, bot - top + 1);
        p(x, bot + 1, O);
      }
    }
  }

  function appleSmall(p, stage) {
    const C = DIP;
    if (stage <= 2) {
      p(5, 0, O, 6, 4); p(6, 1, C.apple, 4, 2); p(7, 3, C.appleD, 2, 1); p(6, 1, C.appleH); p(7, 0, C.stemB); p(8, 0, C.leaf, 2, 1);
      if (stage >= 1) { p(10, 1, O, 1, 2); p(9, 1, C.flesh, 1, 2); }
      if (stage >= 2) { p(5, 1, O, 1, 2); p(6, 1, C.flesh, 1, 2); }
    } else if (stage === 3) {
      p(6, 0, O, 4, 4); p(7, 1, C.flesh, 2, 2); p(7, 3, C.appleD, 2, 1); p(7, 0, C.stemB); p(8, 2, '#3a2010');
    }
  }

  // id 可以带“~阶段”，例如 diplomat_apple~2 = 苹果被咬了两口（跟血量变化）
  function drawSmall(ctx, ox, f, id) {
    const stage = +(id.split('~')[1] || 0); id = id.split('~')[0];
    if (id === 'qianying') { const L1 = f[1] === '1' ? 2 : 3, L2 = f[1] === '1' ? 3 : 2; const pp = thin(8, 1 - 0.06 * stage, (x, y, cc, w, h) => { ctx.fillStyle = cc; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); }); pp(3, 15, 'rgba(0,0,0,0.5)', 10, 1); return qySmall(pp, f[0], L1, L2, stage); }
    const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); };
    const dir = f[0], step = f[1] === '1';
    const L1 = step ? 2 : 3, L2 = step ? 3 : 2;
    p(3, 15, 'rgba(0,0,0,0.5)', 10, 1);
    if (id.startsWith('diplomat')) {
      const prop = id.split('_')[1] || 'banana';
      const C = DIP;
      // 腿
      p(5, 12, O, 2, L1 + 1); p(9, 12, O, 2, L2 + 1);
      p(5, 12, C.pants, 2, L1); p(9, 12, C.pants, 2, L2);
      p(5, 12 + L1, C.shoe, 2, 1); p(9, 12 + L2, C.shoe, 2, 1);
      // 身体
      p(3, 8, O, 10, 5);
      p(4, 9, C.suit, 8, 3); p(4, 11, C.suitD, 8, 1); p(4, 9, C.suitH, 1, 2);
      if (dir === 'd') {
        p(7, 9, C.shirt, 2, 2); p(7, 11, C.suitD, 2, 1);
        p(6, 9, C.tie, 1, 1); p(9, 9, C.tie, 1, 1); p(7, 9, C.tieD, 2, 1);
        p(2, 8, O, 2, 4); p(12, 8, O, 2, 4); p(3, 9, C.suit, 1, 2); p(12, 9, C.suit, 1, 2);
        p(3, 11, C.skin); p(12, 11, C.skin);   // 右手握着火烛（火烛是单独的小图）
      } else if (dir === 'u') {
        p(2, 8, O, 2, 4); p(12, 8, O, 2, 4); p(3, 9, C.suit, 1, 2); p(12, 9, C.suit, 1, 2);
        p(8, 10, C.suitD, 1, 2);                    // 燕尾缝
      } else {
        p(9, 9, C.shirt, 2, 1); p(10, 9, C.tie);
        p(6, 9, C.suitD, 2, 2); p(8, 10, C.skin);
        p(3, 11, C.suit, 1, 2); p(3, 12, O);        // 燕尾
      }
      // 头（大脑袋）
      p(3, 3, O, 10, 6);
      p(4, 4, C.skin, 8, 4); p(4, 7, C.skinS, 8, 1);
      if (dir === 'd') {
        p(4, 4, C.hair, 1, 2); p(11, 4, C.hair, 1, 2);
        p(6, 5, '#111'); p(9, 5, '#111');
        p(5, 6, C.blush); p(10, 6, C.blush);
        p(6, 6, C.mus, 4, 1); p(5, 7, C.mus); p(10, 7, C.mus); p(4, 6, C.mus); p(11, 6, C.mus);   // 卷胡子
        p(9, 5, C.gold); p(9, 5, '#111');           // 单片眼镜
        p(10, 4, C.gold); p(10, 5, C.gold); p(10, 6, C.gold);
      } else if (dir === 'u') {
        p(4, 4, C.hair, 8, 3); p(5, 4, '#8a7a70', 3, 1);
      } else {
        p(4, 4, C.hair, 3, 3); p(10, 5, '#111'); p(12, 5, O, 1, 2); p(11, 5, C.skin, 1, 2);   // 鼻子
        p(9, 6, C.mus, 3, 1); p(12, 6, C.mus); p(13, 5, C.mus);                               // 翘起来的胡子
        p(8, 6, C.blush);
      }
      // 头顶上的小道具：香蕉 / 绿色钞票 / 银色硬币
      if (prop === 'banana') {
        p(4, 1, O, 8, 3); p(9, 0, O, 3, 2);
        p(5, 2, C.ban, 5, 1); p(9, 1, C.ban, 2, 1); p(6, 2, C.banH, 2, 1);
        p(5, 2, C.tip); p(10, 1, C.tip);
      } else if (prop === 'note') {
        wavyNote((x, y, col) => { if (y >= 0 && y < 4) p(x, y, col); }, 8, 1.3, 7, 2.6, 0.5, C, 0.9); p(8, 1, C.noteD);
      } else if (prop === 'apple') {
        appleSmall(p, stage);
      } else if (prop === 'duck') {
        p(4, 0, O, 8, 4); p(5, 2, C.duck, 5, 1); p(7, 1, C.duck, 3, 1); p(10, 1, C.beak); p(8, 1, '#111'); p(6, 2, C.duckD, 2, 1);
      } else {
        p(6, 0, O, 4, 4); p(5, 1, O, 6, 2); p(6, 1, C.coin, 4, 2); p(7, 0, C.coin, 2, 1); p(7, 3, C.coinD, 2, 1); p(6, 1, '#ffffff'); p(8, 2, C.coinD);
      }
    } else {
      drawKingSmall(p, dir, L1, L2, animalOf(id), stage);
    }
  }

  function drawBig(c, id, fr) {
    const stage = +(id.split('~')[1] || 0); id = id.split('~')[0];
    if (id === 'qianying') { const px = thin(16, 1 - 0.06 * stage, (x, y, col, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }); px(7, 30, 'rgba(0,0,0,0.45)', 18, 2); return qyBig(px, fr === 'idle1' ? 1 : 0, fr === 'blink', true, stage); }
    const px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const b = fr === 'idle1' ? 1 : 0, blink = fr === 'blink';
    px(7, 30, 'rgba(0,0,0,0.45)', 18, 2);
    if (id.startsWith('diplomat')) {
      const prop = id.split('_')[1] || 'banana';
      const C = DIP;
      // 腿 + 皮鞋
      px(11, 25, O, 4, 5); px(17, 25, O, 4, 5); px(12, 25, C.pants, 2, 3); px(18, 25, C.pants, 2, 3);
      px(10, 27, O, 6, 3); px(16, 27, O, 6, 3); px(11, 28, C.shoe, 4, 1); px(17, 28, C.shoe, 4, 1); px(11, 28, C.shoeH); px(17, 28, C.shoeH);
      // 西装
      px(8, 17 + b, O, 16, 10 - b);
      px(9, 18 + b, C.suit, 14, 8 - b); px(9, 18 + b, C.suitH, 2, 7 - b); px(21, 18 + b, C.suitD, 2, 8 - b);
      px(13, 18 + b, C.shirt, 6, 5); px(14, 23, C.shirt, 4, 1);          // 白衬衫 V 领
      px(12, 18 + b, C.suitH, 1, 5); px(19, 18 + b, C.suitD, 1, 5);       // 西装翻领
      px(15, 20 + b, '#2a2a30'); px(15, 22, '#2a2a30');                   // 衬衫扣
      px(12, 25, '#c8b080'); px(19, 25, '#c8b080');
      px(10, 20 + b, C.shirt, 2, 1); px(10, 21 + b, C.tie, 2, 1);         // 胸前口袋巾
      // 领结
      px(12, 17 + b, O, 8, 3); px(13, 17 + b, C.tie, 2, 2); px(17, 17 + b, C.tie, 2, 2); px(15, 17 + b, C.tieD, 2, 2); px(13, 17 + b, '#e04048');
      // 手臂 + 白手套 + 手电
      px(5, 18 + b, O, 4, 9); px(6, 19 + b, C.suit, 2, 6); px(6, 19 + b, C.suitH, 1, 5); px(6, 25, '#f4f2ec', 2, 2);
      px(23, 18 + b, O, 4, 9); px(24, 19 + b, C.suit, 2, 6); px(25, 19 + b, C.suitD, 1, 6); px(24, 25, '#f4f2ec', 2, 2);
      // 中世纪火烛（握在白手套里）
      px(23, 13, O, 4, 17); px(24, 14, '#8a4a22', 2, 15); px(24, 14, '#b06a34', 1, 8); px(25, 24, '#5a2c12', 1, 5);
      px(21, 10, O, 8, 5); px(22, 11, '#9a9aa4', 6, 3); px(22, 11, '#d8d8e0', 3, 1); px(27, 11, '#5a5a66', 1, 3); px(22, 10, '#d8d8e0'); px(25, 10, '#d8d8e0'); px(28, 10, '#d8d8e0');
      { const k = blink ? 2 : b, sw = [0, 1, -1][k];
        px(21, 5, O, 8, 6); px(23 + sw, 2, O, 4, 4); px(24 + sw, 0 + (k === 1 ? 1 : 0), O, 2, 3);
        px(22, 7, '#e8481a', 6, 3); px(23, 5, '#ff9a2a', 4, 5); px(24 + sw, 3, '#ff9a2a', 2, 3); px(24 + sw, 1 + (k === 1 ? 1 : 0), '#ffe24a', 1, 3); px(23, 7, '#ffe24a', 4, 3); px(24, 8, '#fff8c0', 2, 2); }
      px(23, 25, O, 4, 3); px(24, 25, '#f4f2ec', 2, 2);   // 握住火烛的手
      // 大脑袋
      px(8, 7, O, 16, 11);
      px(9, 8, C.skin, 14, 9); px(9, 16, C.skinS, 14, 1);
      px(9, 8, C.hair, 2, 4); px(21, 8, C.hair, 2, 4); px(9, 8, '#8a7a70'); px(22, 8, '#8a7a70');   // 灰白鬓角
      px(7, 11, O, 2, 3); px(23, 11, O, 2, 3); px(8, 12, C.skin); px(23, 12, C.skin);              // 耳朵
      // 眼睛 + 单片眼镜
      if (blink) { px(12, 11, '#3a2420', 3, 1); px(18, 11, '#3a2420', 3, 1); }
      else { px(12, 10, '#1a1210', 2, 2); px(19, 10, '#1a1210', 2, 2); px(12, 10, '#fff'); px(19, 10, '#fff'); }
      px(11, 9, C.mus, 3, 1); px(18, 9, C.mus, 3, 1);                     // 眉毛
      px(17, 8, C.gold, 5, 1); px(17, 12, C.gold, 5, 1); px(17, 9, C.gold, 1, 3); px(21, 9, C.gold, 1, 3);   // 单片眼镜
      px(21, 13, C.gold, 1, 3);                                           // 眼镜链
      px(10, 13, C.blush, 2, 1); px(20, 13, C.blush, 2, 1);
      px(15, 12, C.skinS, 2, 1);                                          // 鼻子
      // 法式卷胡子
      px(12, 13, C.mus, 8, 2); px(13, 13, C.musH, 2, 1); px(17, 13, C.musH, 2, 1);
      px(10, 14, C.mus, 2, 1); px(20, 14, C.mus, 2, 1); px(9, 13, C.mus, 1, 1); px(22, 13, C.mus, 1, 1); px(9, 12, C.mus); px(22, 12, C.mus);
      px(15, 15, '#a04848', 2, 1);                                        // 小嘴
      // 头顶上的小道具：香蕉 / 绿色钞票 / 银色硬币
      px(9, 8, C.hair, 14, 1); px(10, 8, '#8a7a70', 3, 1);
      if (prop === 'banana') {
        // 每根香蕉 = 一条弯弯的粗曲线（二次贝塞尔），先画黑边再填黄色
        const curve = (a, c1, z, r, col) => { for (let t = 0; t <= 1.0001; t += 0.02) { const u = 1 - t, x = u * u * a[0] + 2 * u * t * c1[0] + t * t * z[0], y = u * u * a[1] + 2 * u * t * c1[1] + t * t * z[1], rr = r * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15))); px(Math.round(x - rr), Math.round(y - rr), col, Math.max(1, Math.round(rr * 2)), Math.max(1, Math.round(rr * 2))); } };
        const nanas = [[[12, 7], [20, 8], [21, 1]]];   // 一根弯弯的香蕉
        nanas.forEach(([a, c1, z]) => curve(a, c1, z, 2.1, O));
        nanas.forEach(([a, c1, z]) => { curve(a, c1, z, 1.3, C.ban); curve([a[0] + 0.6, a[1]], [c1[0] + 0.6, c1[1]], [z[0] + 0.6, z[1]], 0.5, C.banS); px(Math.round(z[0]), Math.max(0, Math.round(z[1])), C.tip); });
        px(10, 6, O, 3, 3); px(11, 7, C.tip);
      } else if (prop === 'note') {
        // 一张绿色钞票，斜 45° 带波浪，插在头顶
        wavyNote((x, y, col) => { if (y >= 0) px(x, y, col); }, 16, 4.4, 8.5, 5.2, 0.45, C, 2.6);
        ['.#.', '##.', '.#.', '.##', '.#.'].forEach((r, y) => { for (let x = 0; x < 3; x++) if (r[x] === '#') px(15 + x, 2 + y, '#0e3a18'); });   // $
      } else if (prop === 'apple') {
        // 一颗红苹果：血越少，被咬得越多（完整 → 右边一口 → 左右各一口 → 苹果核 → 没了）
        const bites = stage >= 2 ? [[11.2, 4.2], [-0.2, 3.6]] : stage === 1 ? [[11.2, 4.2]] : [];
        if (stage <= 2) {
          for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) {
            const dx = (x - 5) / 5.2, dy = (y - 4.4) / 4.4, d = dx * dx + dy * dy - (y < 2 && Math.abs(x - 5) < 1.2 ? 0.5 : 0);
            if (d > 1.25) continue;
            const bd = Math.min(99, ...bites.map(([bx, by]) => Math.hypot(x - bx, (y - by) * 0.9)));
            if (bd < 2.9) continue;                                          // 被咬掉的部分
            px(11 + x, y, bd < 3.9 ? (bd < 3.3 ? C.flesh : C.fleshD) : d > 0.9 ? O : (x > 6 && y > 4) || y > 6 ? C.appleD : C.apple);
          }
          px(13, 2, C.appleH, 2, 1); px(13, 3, C.appleH); if (stage < 2) px(14, 4, '#ff8a80');
          px(16, 0, O, 2, 2); px(16, 0, C.stemB, 1, 2); px(17, 0, O, 4, 2); px(18, 0, C.leaf, 2, 1); px(17, 1, C.leafD, 2, 1);
        } else if (stage === 3) {
          // 苹果核：上下两小块红皮，中间细细的果肉和籽
          px(13, 0, O, 7, 3); px(14, 1, C.apple, 5, 1); px(15, 0, C.stemB, 1, 1);
          px(14, 2, O, 5, 5); px(15, 3, C.flesh, 3, 3); px(15, 3, C.fleshD, 1, 3); px(16, 4, '#3a2010'); px(17, 3, '#3a2010');
          px(13, 6, O, 7, 3); px(14, 7, C.appleD, 5, 1); px(15, 6, C.flesh, 3, 1);
        }
      } else if (prop === 'duck') {
        // 黄色洗澡小鸭（朝右）
        const blob = (cx, cy, rx, ry, col, out) => { for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) { const d = (x / (rx + 0.5)) ** 2 + (y / (ry + 0.5)) ** 2; if (d <= (out ? 1.45 : 1)) px(cx + x, cy + y, col); } };
        blob(15, 6, 5, 2, O, true); blob(19, 2, 2, 2, O, true);
        blob(15, 6, 5, 2, C.duck); blob(19, 2, 2, 2, C.duck);
        px(10, 4, O, 2, 2); px(10, 4, C.duck);                          // 小尾巴
        px(22, 2, O, 3, 3); px(22, 3, C.beak, 2, 1); px(22, 2, '#ff9a40', 2, 1);
        px(19, 1, '#111'); px(20, 1, '#ffffff');
        px(13, 6, C.duckD, 4, 1); px(14, 5, C.duckD, 2, 1);              // 翅膀
        px(12, 4, C.duckH, 3, 1); px(18, 0, C.duckH);
      } else {
        // 一枚银色硬币立在头顶
        for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); const X = 16 + x, Y = 1 + 4 + y * 0.8 | 0; if (d <= 5.6) px(16 + x, 4 + Math.round(y * 0.7), d > 4.6 ? O : d > 3.8 ? C.coinD : C.coin); }
        px(14, 2, '#ffffff', 2, 1); px(13, 3, '#ffffff'); px(15, 2, C.coinH);
        px(16, 3, C.coinD, 1, 4); px(15, 3, C.coinD); px(15, 6, C.coinD, 3, 1);   // 硬币上的“1”
      }
    } else {
      drawKingBig(px, b, blink, animalOf(id), stage);
    }
  }

  // 解锁记录存在本机：{ easy: true, hard: true }。按难度记，以后换头顶道具也不用重新解锁
  const KEY = 'tlt_skins';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  window.SKINS = {
    has: diff => !!load()[diff],
    // 专属兑换码（只存哈希，公开的代码里看不到原文）
    redeem: code => { let x = 0x811c9dc5; for (const ch of String(code).trim().toLowerCase()) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } const sk = window.SKINS.list.find(s => s.codeHash === x.toString(36)); return sk || null; },
    keyOf: sk => sk.diff || sk.id,
    unlock: diff => { const u = load(); if (u[diff]) return false; u[diff] = true; try { localStorage.setItem(KEY, JSON.stringify(u)); } catch (e) { } return true; },
    forDiff: diff => window.SKINS.list.find(s => s.diff === diff),
    // 游戏里的苹果是单独的小图（才能跳起来）：16×4 格，阶段 0~3
    drawWand: (ctx, ox, f) => { const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); }; wandSmall(p, f); },
    // 芊颖专属上场时：电池 → 星星，急救包 → 汉堡包
    drawFood: (ctx, ox, f) => { const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); };
      if (f === 'star') {
        const st = [[5, 0], [4, 1], [5, 1], [6, 1], [4, 2], [5, 2], [6, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [10, 3], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [2, 8], [3, 8], [4, 8], [6, 8], [7, 8], [8, 8], [1, 9], [2, 9], [3, 9], [7, 9], [8, 9], [9, 9], [1, 10], [9, 10]];
        st.forEach(([x, y]) => p(2 + x, 2 + y, '#3a2a10')); st.forEach(([x, y]) => p(3 + x - 1, 2 + y, '#3a2a10'));
        st.forEach(([x, y]) => p(2 + x, 2 + y, (x + y) % 4 ? QY.star : QY.starD));
        p(7, 4, '#fffbe0'); p(6, 6, '#fffbe0', 2, 1); p(5, 7, '#6a4a10'); p(9, 7, '#6a4a10'); p(7, 9, '#c87028', 1, 1);
      }
      // 麋鹿的道具都斜 45° 画：沿物品的长(u)宽(v)取样，再转到屏幕上；外面一圈自动描边
      const tilt = (shape, edge) => {
        const inside = (x, y) => { const u = ((x + 0.5 - 8) + (8 - y - 0.5)) / Math.SQRT2, v = ((x + 0.5 - 8) - (8 - y - 0.5)) / Math.SQRT2; return shape(u, v); };
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
          const c = inside(x, y);
          if (c) p(x, y, c);
          else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inside(x + dx, y + dy))) p(x, y, edge);
        }
      };
      if (f === 'ruby') {   // 麋鹿的电池：细长的红水晶，两头尖
        tilt((u, v) => {
          const L = 6.6, half = u >= 0 ? 2.6 * Math.min(1, (L - u) / 2.4) : 2.6 * Math.min(1, (L + u) / 2.4);
          if (Math.abs(u) > L || Math.abs(v) > half) return null;
          if (Math.abs(v) < 0.7 && u > -4 && u < 3) return u > -1 && u < 1.2 ? '#ffffff' : '#ffb0bc';   // 中间的高光棱
          if (v < 0) return Math.abs(u) > L - 2.4 ? '#ff5068' : '#ff3050';                              // 亮面
          return Math.abs(u) > L - 2.4 ? '#8a0818' : '#c0102a';                                          // 暗面
        }, '#2a0408');
        p(12, 2, '#ffe0e6'); p(2, 12, '#ffc0c8');
      }
      if (f === 'hay') {   // 麋鹿的急救包：中间绳子扎住、两头散开的一束草
        tilt((u, v) => {
          const au = Math.abs(u), half = 2.2 + Math.max(0, au - 1.3) * 0.55;
          const n = Math.floor((v + 8) / 1.42), len = 4.8 + (((n * 7 + (u > 0 ? 3 : 0)) % 3 + 3) % 3) * 0.55;   // 每根草长短不一，末端参差
          if (au > len || Math.abs(v) > half) return null;
          if (au < 1.1) return v < 0 ? '#a0582a' : '#6a3014';                                            // 绳子
          if (au > len - 0.9) return (n & 1) ? '#7ab040' : '#a8d868';                                    // 草尖带点绿
          if (v > half - 0.9) return '#9a7224';                                                           // 背光那一侧
          return (n & 1) ? '#c09030' : '#f0d878';                                                         // 一根根草秆
        }, '#2a2008');
      }
      if (f === 'burger') {
        const L = [[5, 3, 6, 1, '#d8903a'], [4, 4, 8, 1, '#d8903a'], [3, 5, 10, 2, '#d8903a'], [2, 7, 12, 1, '#58b040'], [3, 8, 10, 1, '#ffcc30'], [3, 9, 10, 2, '#6a3418'], [3, 11, 10, 1, '#d8903a'], [4, 12, 8, 1, '#b0702a']];
        L.forEach(([x, y, w, h]) => p(x - 1, y - 1, '#2a1608', w + 2, h + 2));
        L.forEach(([x, y, w, h, c]) => p(x, y, c, w, h));
        p(5, 4, '#f0b860', 3, 1); p(4, 5, '#f0b860', 1, 1); [[6, 5], [9, 4], [11, 6], [8, 6], [4, 6]].forEach(([x, y]) => p(x, y, '#fff0c0'));   // 芝麻
        p(3, 7, '#80d060', 2, 1); p(9, 7, '#80d060', 2, 1); p(12, 8, '#ffcc30', 1, 2); p(6, 8, '#ffcc30', 1, 2);   // 生菜、芝士垂下来
        p(3, 9, '#8a4a24', 10, 1);
      }
    },
    drawTorch: (ctx, ox, f) => { const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, (y + 1) * S, w * S, h * S); }; torchSmall(p, f); },
    drawScepter: (ctx, ox, f) => { const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); }; scepterSmall(p, f); },
    drawCape: (ctx, ox, f) => { const p = (x, y, c, w = 1, h = 1) => { if (x < 0) { w += x; x = 0; } if (x + w > 16) w = 16 - x; if (w <= 0) return; ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); }; capeSmall(p, f); },   // 裁在自己的格子里，不会画到隔壁那一格
    drawAppleSmall: (ctx, ox, stage) => { const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); }; appleSmall(p, stage); },
    get: id => window.SKINS.list.find(s => s.id === String(id).split('~')[0]),
    list: [
      { id: 'qianying', name: '芊颖专属', codeHash: 'cy5tk4', stages: 5, wand: true, foodItems: { battery: 'star', medkit: 'burger', batText: '星星能量 +45%', medText: '吃了汉堡包 血量 +1' }, secret: true, unlock: '输入专属兑换码解锁' },
      { id: 'diplomat_apple', name: '外交官', diff: 'easy', stages: 5, hopProp: true, unlock: '简单模式首次通关解锁' },   // 洗澡鸭版本：diplomat_duck
      { id: 'king_moose', name: '无法超越的存在', diff: 'hard', stages: 5, foodItems: { battery: 'ruby', medkit: 'hay', batText: '红宝石能量 +45%', medText: '吃了草捆 血量 +1' }, unlock: '困难模式首次通关解锁' },
    ],
    drawSmall, drawBig, ANIMALS,
  };
})();
