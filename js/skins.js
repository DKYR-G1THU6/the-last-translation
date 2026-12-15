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
    brain: '#c9a6e4', brainD: '#8e68b4', brainH: '#eedcff',
  };
  // ---------- 无法超越的存在（卡皮巴拉国王） ----------
  const PIG = {
    pink: '#b07a4e', pinkS: '#8a5c38', pinkH: '#cfa070', pinkD: '#6a4428',
    snout: '#d4a878', nose: '#2a180e', ear: '#5a3820', blushC: '#e09080',
    gold: '#f2c230', goldS: '#b8871a', goldH: '#fff09a', ruby: '#e0203a', sapph: '#3a6ae0',
    cape: '#b3141f', capeD: '#7a0a12', capeH: '#d83040',
    fur: '#f6f2ea', furS: '#c8c0b4', spot: '#16161a',
    brief: '#fbfbf7', briefS: '#c9c9c2', hoof: '#5a3040',
  };

  function drawSmall(ctx, ox, f, id) {
    const p = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect((ox + x) * S, y * S, w * S, h * S); };
    const dir = f[0], step = f[1] === '1';
    const L1 = step ? 2 : 3, L2 = step ? 3 : 2;
    p(3, 15, 'rgba(0,0,0,0.5)', 10, 1);
    if (id === 'diplomat') {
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
        p(3, 11, C.skin); p(12, 11, '#8a8a90', 1, 2); p(12, 13, '#ffe080');
      } else if (dir === 'u') {
        p(2, 8, O, 2, 4); p(12, 8, O, 2, 4); p(3, 9, C.suit, 1, 2); p(12, 9, C.suit, 1, 2);
        p(8, 10, C.suitD, 1, 2);                    // 燕尾缝
      } else {
        p(9, 9, C.shirt, 2, 1); p(10, 9, C.tie);
        p(6, 9, C.suitD, 2, 2); p(8, 10, C.skin); p(9, 10, '#8a8a90', 2, 1); p(11, 10, '#ffe080');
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
      // 头顶的脑子
      p(5, 0, O, 6, 1); p(4, 1, O, 8, 3);
      p(5, 1, C.brain, 6, 2); p(5, 1, C.brainH); p(6, 2, C.brainD); p(8, 1, C.brainD); p(9, 2, C.brainD); p(10, 1, C.brainH);
      if (dir !== 's') p(8, 1, C.brainD, 1, 2);
    } else {
      const C = PIG;
      // 腿（短短的猪腿）
      p(5, 12, O, 2, L1 + 1); p(9, 12, O, 2, L2 + 1);
      p(5, 12, C.pink, 2, L1); p(9, 12, C.pink, 2, L2);
      p(5, 12 + L1, C.hoof, 2, 1); p(9, 12 + L2, C.hoof, 2, 1);
      if (dir === 'u') {
        // 背面：整片红披风
        p(2, 7, O, 12, 8); p(3, 8, C.cape, 10, 6); p(3, 13, C.capeD, 10, 1); p(5, 8, C.capeH, 1, 5); p(10, 9, C.capeD, 1, 4);
        p(3, 7, C.fur, 10, 2); p(5, 7, C.spot); p(9, 8, C.spot); p(12, 7, C.spot);
      } else if (dir === 'd') {
        p(2, 8, O, 2, 7); p(12, 8, O, 2, 7); p(2, 9, C.cape, 1, 5); p(13, 9, C.capeD, 1, 5);   // 披风两边
        p(3, 7, O, 10, 6); p(4, 8, C.pink, 8, 4); p(5, 8, C.pinkH, 1, 2);                       // 肚子
        p(4, 10, C.brief, 8, 2); p(4, 10, C.briefS, 8, 1); p(4, 11, C.brief, 8, 1); p(7, 11, C.briefS, 2, 1);   // 白内裤
        p(3, 7, C.fur, 10, 1); p(5, 7, C.spot); p(10, 7, C.spot);                              // 白毛领
        p(3, 8, C.pink, 1, 2); p(12, 8, C.pink, 1, 2); p(3, 10, C.pinkD); p(12, 10, '#8a8a90', 1, 2); p(12, 12, '#ffe080');
      } else {
        p(2, 7, O, 4, 8); p(3, 8, C.cape, 2, 6); p(3, 13, C.capeD, 2, 1);                     // 身后披风
        p(4, 7, O, 9, 6); p(5, 8, C.pink, 7, 4); p(10, 8, C.pinkH, 1, 2);
        p(5, 10, C.brief, 7, 2); p(5, 10, C.briefS, 7, 1);
        p(4, 7, C.fur, 4, 1); p(5, 7, C.spot);
        p(8, 9, C.pinkD, 2, 1); p(10, 9, '#8a8a90', 2, 1); p(12, 9, '#ffe080');
      }
      // 头
      p(3, 2, O, 10, 6);
      p(4, 3, C.pink, 8, 4); p(4, 6, C.pinkS, 8, 1);
      if (dir === 'd') {
        p(3, 2, O, 2, 2); p(11, 2, O, 2, 2); p(4, 2, C.ear); p(11, 2, C.ear);                  // 小圆耳朵
        p(5, 4, '#111'); p(10, 4, '#111');                                                     // 小眼睛
        p(5, 5, C.snout, 6, 2); p(6, 5, C.nose); p(9, 5, C.nose); p(7, 6, C.nose, 2, 1);         // 大鼻头
        p(4, 5, C.blushC); p(11, 5, C.blushC);
      } else if (dir === 'u') {
        p(3, 2, O, 2, 2); p(11, 2, O, 2, 2); p(4, 2, C.ear); p(11, 2, C.ear);
        p(5, 3, C.pinkH, 2, 1);
      } else {
        p(5, 2, O, 2, 2); p(5, 2, C.ear);
        p(8, 4, '#111', 2, 1); p(7, 5, C.blushC);
        p(12, 3, O, 2, 5); p(10, 4, C.snout, 3, 3); p(12, 4, C.nose); p(11, 6, C.nose);         // 侧面长鼻子
      }
      // 皇冠
      p(5, 0, O, 6, 3); p(6, 1, C.gold, 4, 1); p(6, 2, C.goldS, 4, 1);
      p(5, 0, C.gold); p(7, 0, C.gold); p(8, 0, C.gold); p(10, 0, C.gold);
      p(7, 1, C.ruby, 2, 1);
    }
  }

  function drawBig(c, id, fr) {
    const px = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const b = fr === 'idle1' ? 1 : 0, blink = fr === 'blink';
    px(7, 30, 'rgba(0,0,0,0.45)', 18, 2);
    if (id === 'diplomat') {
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
      px(24, 25, O, 4, 5); px(25, 26, '#8a8a92', 2, 3); px(25, 26, '#b0b0b8', 1, 2); px(24, 29, '#ffe080', 4, 1);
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
      // 头顶的脑子
      px(11, 0, O, 10, 1); px(9, 1, O, 14, 7); px(8, 3, O, 16, 4);
      px(11, 1, C.brain, 10, 6); px(10, 2, C.brain, 12, 5); px(9, 4, C.brain, 14, 2);
      px(15, 1, C.brainD, 1, 6);                                          // 左右脑中缝
      [[11, 2, 2], [12, 4, 1], [10, 5, 2], [13, 3, 1], [17, 2, 2], [19, 4, 1], [20, 5, 2], [18, 3, 1], [12, 6, 2], [18, 6, 2]].forEach(([x, y, w]) => px(x, y, C.brainD, w, 1));   // 脑沟
      px(11, 1, C.brainH, 3, 1); px(10, 3, C.brainH); px(17, 1, C.brainH, 2, 1); px(21, 3, C.brainH);
      px(9, 7, C.brainD, 14, 1);
    } else {
      const C = PIG;
      // 披风（身后）
      px(4, 16 + b, O, 24, 14 - b); px(5, 17 + b, C.cape, 22, 12 - b); px(5, 17 + b, C.capeH, 2, 11 - b); px(25, 17 + b, C.capeD, 2, 12 - b);
      px(5, 28, C.capeD, 22, 1); px(8, 26, C.capeD, 1, 2); px(23, 26, C.capeD, 1, 2);
      // 猪腿 + 蹄子
      px(11, 25, O, 4, 5); px(17, 25, O, 4, 5); px(12, 25, C.pink, 2, 3); px(18, 25, C.pink, 2, 3);
      px(11, 28, O, 4, 2); px(17, 28, O, 4, 2); px(12, 28, C.hoof, 2, 1); px(18, 28, C.hoof, 2, 1); px(13, 28, '#2a1018'); px(19, 28, '#2a1018');
      // 圆肚子
      px(9, 17 + b, O, 14, 10 - b); px(10, 18 + b, C.pink, 12, 8 - b); px(11, 18 + b, C.pinkH, 3, 3); px(20, 19 + b, C.pinkS, 2, 6 - b);
      px(15, 20 + b, C.pinkD);                                            // 肚脐
      // 白色内裤
      px(9, 22 + b, O, 14, 5 - b); px(10, 22 + b, C.brief, 12, 4 - b); px(10, 22 + b, C.briefS, 12, 1); px(15, 24 + b, C.briefS, 2, 2 - b);
      px(11, 23 + b, '#ffffff', 2, 1);
      // 白毛领（黑点）
      px(7, 15 + b, O, 18, 4); px(8, 16 + b, C.fur, 16, 2); px(8, 17 + b, C.furS, 16, 1);
      [9, 13, 18, 22].forEach((x, i) => px(x, 16 + b + (i % 2), C.spot));
      px(14, 17 + b, C.gold, 4, 1); px(15, 17 + b, C.ruby, 2, 1);         // 披风扣
      // 手臂 + 手电
      px(6, 18 + b, O, 4, 8); px(7, 19 + b, C.pink, 2, 6); px(7, 19 + b, C.pinkH, 1, 4); px(7, 25, C.hoof, 2, 1);
      px(22, 18 + b, O, 4, 8); px(23, 19 + b, C.pink, 2, 6); px(24, 19 + b, C.pinkS, 1, 6); px(23, 25, C.hoof, 2, 1);
      px(23, 25, O, 4, 5); px(24, 26, '#8a8a92', 2, 3); px(24, 26, '#b0b0b8', 1, 2); px(23, 29, '#ffe080', 4, 1);
      // 大圆脑袋
      px(8, 5, O, 16, 12); px(7, 7, O, 18, 8);
      px(9, 6, C.pink, 14, 10); px(8, 8, C.pink, 16, 6); px(9, 15, C.pinkS, 14, 1); px(10, 6, C.pinkH, 4, 1);
      // 小圆耳朵
      px(7, 5, O, 4, 4); px(21, 5, O, 4, 4); px(8, 6, C.ear, 2, 2); px(22, 6, C.ear, 2, 2);
      // 眯眯眼（卡皮巴拉的淡定表情）
      if (blink) { px(10, 10, '#1a1010', 4, 1); px(18, 10, '#1a1010', 4, 1); }
      else { px(11, 9, '#1a1010', 2, 2); px(19, 9, '#1a1010', 2, 2); px(11, 9, '#fff'); px(19, 9, '#fff'); }
      px(8, 12, C.blushC, 2, 1); px(22, 12, C.blushC, 2, 1);
      // 方方的大鼻头
      px(10, 11, O, 12, 6); px(11, 11, C.snout, 10, 5); px(12, 11, '#e8c498', 4, 1);
      px(13, 12, C.nose, 2, 1); px(17, 12, C.nose, 2, 1);
      px(15, 14, C.nose, 2, 1); px(13, 15, C.nose, 2, 1); px(17, 15, C.nose, 2, 1);   // 嘴
      // 皇冠
      px(9, 0, O, 14, 6);
      px(10, 2, C.gold, 12, 3); px(10, 4, C.goldS, 12, 1); px(10, 2, C.goldH, 12, 1);
      px(10, 0, C.gold, 2, 2); px(15, 0, C.gold, 2, 2); px(20, 0, C.gold, 2, 2); px(10, 0, C.goldH); px(15, 0, C.goldH); px(20, 0, C.goldH);
      px(12, 3, C.sapph); px(15, 3, C.ruby, 2, 1); px(19, 3, C.sapph);
    }
  }

  window.SKINS = {
    list: [
      { id: 'diplomat', name: '外交官', unlock: '简单模式首次通关' },
      { id: 'pigking', name: '无法超越的存在', unlock: '困难模式首次通关' },
    ],
    drawSmall, drawBig,
  };
})();
