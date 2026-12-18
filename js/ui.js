/* HTML 界面：标题、对话、邮件、题目、设置、失败、结局。 */
(function () {
  const root = document.getElementById('ui');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function screen(cls, html) {
    const el = document.createElement('div');
    el.className = 'screen ' + (cls || '');
    el.innerHTML = html;
    root.appendChild(el);
    return el;
  }
  function close(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
  const $ = (el, sel) => el.querySelector(sel);
  const tap = (el, fn) => el.addEventListener('click', e => { e.stopPropagation(); SFX.unlock(); fn(e); });

  const UI = {};

  UI.toast = function (text, ms) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = text; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms || 1800);
  };

  UI.title = function (opts) {
    return new Promise(res => {
      // 可选外观：男、女 + 通关解锁的皮肤（没解锁的显示成黑影和解锁条件）
      // 专属皮肤（兑换码）没解锁前完全不显示
      const allLooks = () => ['m', 'f', ...(window.SKINS ? SKINS.list.map(s => s.id) : [])];
      const locked = g => { const sk = window.SKINS && SKINS.get(g); return !!sk && !SKINS.has(SKINS.keyOf(sk)); };
      let gender = allLooks().includes(opts.gender) && !locked(opts.gender) ? opts.gender : 'm';
      const el = screen('', `
        <div class="title-wrap">
          <div class="title-box">
            <h1>${esc(GAME_DATA.title)}</h1>
            <div class="sub">${esc(GAME_DATA.subtitle)}</div>
            <input class="field" id="nick" maxlength="12" placeholder="输入你的昵称" value="${esc(opts.nickname || '')}">
            <div class="row">
              <button class="btn primary" id="go">开始游戏</button>
              ${opts.canContinue ? `<button class="btn" id="cont">继续 · ${esc(opts.continueLabel)}</button>` : ''}
            </div>
            <div class="row"><button class="btn small" id="set">⚙ 设置</button></div>
            <div class="hint-line">建议戴耳机 · 横屏游玩${/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone ? '<br>iPhone 想要全屏：点 Safari 的「分享」→「添加到主屏幕」，再从桌面图标打开' : ''}</div>
          </div>
          <button class="lb-btn" id="lb"><span class="lb-ico">🏆</span><span>排行榜</span></button>
          <div class="char-box">
            <div class="char-name" id="cname"></div>
            <canvas id="cprev" width="256" height="256"></canvas>
            <div class="char-pick">
              <button class="btn small" id="cprev-l">◀</button>
              <span id="cgender"></span>
              <button class="btn small" id="cprev-r">▶</button>
            </div>
            <div class="credit">Josephine’s baobao</div>
          </div>
        </div>`);
      const nick = $(el, '#nick'), cv = $(el, '#cprev');
      const frames = ['idle0', 'idle0', 'idle1', 'idle1', 'idle0', 'idle0', 'idle1', 'idle1', 'blink', 'idle0', 'idle1', 'idle1'];
      let fi = 0;
      const paint = () => {
        const sk = window.SKINS && SKINS.get(gender), lk = locked(gender);
        $(el, '#cgender').textContent = gender === 'f' ? '女' : gender === 'm' ? '男' : lk ? '🔒 ' + sk.name : sk.name;
        $(el, '#cname').textContent = lk ? sk.unlock : (nick.value.trim() || '译者');
        $(el, '#cname').classList.toggle('locked', lk);
        ART.drawPlayerPreview(cv, gender, frames[fi % frames.length]);
        if (lk) { const c = cv.getContext('2d'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(8,6,8,0.92)'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; }
      };
      const anim = setInterval(() => { fi++; paint(); }, 380);
      paint();
      nick.addEventListener('input', paint);
      const step = d => () => { const looks = allLooks(); gender = looks[(looks.indexOf(gender) + d + looks.length) % looks.length]; SFX.play('click'); fi = 0; paint(); };
      const flip = step(1);
      tap($(el, '#lb'), () => { SFX.play('click'); UI.leaderboard(); });
      tap($(el, '#cprev-l'), step(-1)); tap($(el, '#cprev-r'), step(1)); tap(cv, flip);
      const done = mode => {
        const n = nick.value.trim();
        if (locked(gender)) { UI.toast(SKINS.get(gender).unlock + '，先选别的外观吧'); return; }
        if (!n) { nick.focus(); UI.toast('先输入一个昵称吧'); nick.classList.add('shake'); setTimeout(() => nick.classList.remove('shake'), 400); return; }
        clearInterval(anim); nick.blur(); close(el); res({ mode, nickname: n, gender });
      };
      tap($(el, '#go'), () => done('new'));
      if (opts.canContinue) tap($(el, '#cont'), () => done('continue'));
      tap($(el, '#set'), () => UI.settings(false).then(() => { if (UI.redeemed) { gender = UI.redeemed; UI.redeemed = null; fi = 0; paint(); } }));
      nick.addEventListener('keydown', e => { if (e.key === 'Enter') done(opts.canContinue ? 'continue' : 'new'); });
    });
  };

  UI.difficulty = function () {
    return new Promise(res => {
      const el = screen('dim', `<button class="backbtn">◀ 返回</button><div class="panel" style="width:min(620px,100%)"><h2>选择难度</h2>
        <div class="diffs">
          <button class="diff" data-d="easy"><b>简单</b><span>手电耗电减半（约 40 秒）<br>小地图默认开启<br>被怪物抓到只掉半格命（凝视者除外）<br>冲刺体力 ×2<br>画面更亮，障碍物更少</span></button>
          <button class="diff hard" data-d="hard"><b>困难</b><span>手电约 20 秒耗尽<br>小地图默认关闭<br>被抓到掉 1 格命<br>标准冲刺体力</span></button>
        </div></div>`);
      el.querySelectorAll('.diff').forEach(b => tap(b, () => { SFX.play('click'); close(el); res(b.dataset.d); }));
      tap($(el, '.backbtn'), () => { SFX.play('click'); close(el); res('back'); });
    });
  };

  // 测试版资格：只有在设置里输入测试兑换码的设备才有（只存哈希）
  const TEST_KEY = 'tlt_test';
  UI.isTestCode = code => { let x = 0x811c9dc5; for (const ch of String(code).trim().toLowerCase()) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36) === '8fuvqq'; };
  UI.testUnlocked = () => { try { return !!localStorage.getItem(TEST_KEY); } catch (e) { return false; } };
  UI.setTest = on => { GAME_DATA.settings.devMode = !!on; try { localStorage.setItem(TEST_KEY, on ? 'on' : 'off'); } catch (e) { } };
  try { if (localStorage.getItem(TEST_KEY) === 'on') GAME_DATA.settings.devMode = true; } catch (e) { }

  UI.settings = function (inGame) {
    return new Promise(res => {
      const s = SFX.settings;
      const el = screen('dim', `
        <div class="panel">
          <h2>设置</h2>
          <div class="toggle vol"><span>背景音乐</span><input type="range" min="0" max="100" step="1" id="bgm"><b id="bgmv"></b></div>
          <div class="toggle vol"><span>音效</span><input type="range" min="0" max="100" step="1" id="sfx"><b id="sfxv"></b></div>
          <div class="toggle"><span>小地图（显示走过的地方）</span><button class="btn small" id="map"></button></div>
          <div class="toggle"><span>指引箭头</span><button class="btn small" id="guide"></button></div>
          ${inGame ? '' : `<div class="toggle" id="testrow"${UI.testUnlocked() ? '' : ' style="display:none"'}><span>测试模式（任何答案都算对，不上排行榜）</span><button class="btn small" id="test"></button></div>`}
          ${inGame ? '' : '<div class="toggle redeem"><span>兑换码</span><input class="field" id="code" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入兑换码"><button class="btn small" id="redeem">兑换</button></div>'}
          <div class="row">
            <button class="btn primary" id="back">${inGame ? '继续游戏' : '返回'}</button>
            ${inGame ? '<button class="btn" id="quit">返回标题</button>' : ''}
          </div>
        </div>`);
      const fill = r => r.style.setProperty('--p', r.value + '%');
      const paint = () => { ['bgm', 'sfx'].forEach(k => { const r = $(el, '#' + k); r.value = s[k + 'Vol']; fill(r); $(el, '#' + k + 'v').textContent = s[k + 'Vol']; }); $(el, '#map').textContent = s.map ? '开' : '关'; $(el, '#guide').textContent = s.guide === false ? '关' : '开'; if ($(el, '#test')) $(el, '#test').textContent = GAME_DATA.settings.devMode ? '开' : '关'; };
      paint();
      if ($(el, '#redeem')) {
        const go = async () => {
          const inp = $(el, '#code');
          if (UI.isTestCode(inp.value)) {
            inp.blur(); inp.value = '';
            UI.setTest(true); SFX.play('correct'); UI.toast('已获得测试版资格：测试模式已开启');
            $(el, '#testrow').style.display = ''; paint(); return;
          }
          const sk = SKINS.redeem(inp.value);
          if (!sk) { SFX.play('wrong'); UI.toast('兑换码不正确'); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); return; }
          inp.blur(); inp.value = '';
          if (!SKINS.unlock(SKINS.keyOf(sk))) { UI.toast('「' + sk.name + '」已经解锁过了'); UI.redeemed = sk.id; return; }
          UI.redeemed = sk.id;
          await UI.skinUnlock(sk);
        };
        tap($(el, '#redeem'), go);
        $(el, '#code').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      }
      let lastClick = 0;
      ['bgm', 'sfx'].forEach(k => {
        const r = $(el, '#' + k);
        r.addEventListener('input', () => {
          s[k + 'Vol'] = +r.value; fill(r); $(el, '#' + k + 'v').textContent = r.value; SFX.apply();
          if (k === 'sfx' && performance.now() - lastClick > 120) { lastClick = performance.now(); SFX.play('click'); }
        });
        ['pointerdown', 'touchstart'].forEach(ev => r.addEventListener(ev, e => e.stopPropagation()));
      });
      tap($(el, '#guide'), () => { s.guide = s.guide === false; SFX.apply(); paint(); SFX.play('click'); });
      if ($(el, '#test')) tap($(el, '#test'), () => { UI.setTest(!GAME_DATA.settings.devMode); paint(); SFX.play('click'); UI.toast(GAME_DATA.settings.devMode ? '测试模式已开启' : '测试模式已关闭，现在是正式版'); });
      tap($(el, '#map'), () => { s.map = !s.map; SFX.apply(); paint(); SFX.play('click'); });
      tap($(el, '#back'), () => { close(el); res('resume'); });
      if (inGame) tap($(el, '#quit'), () => { close(el); res('quit'); });
    });
  };

  // 打字机对话。lines: 字符串 或 {speaker, text}
  UI.dialog = function (lines, opts) {
    lines = (lines || []).filter(Boolean);
    if (!lines.length) return Promise.resolve();
    return new Promise(res => {
      const el = screen(opts && opts.dim === false ? '' : 'dim', `<div class="dialog"><div class="speaker"></div><div class="text"></div><div class="more">▼ 点击继续</div><button class="btn small skip">跳过 ››</button></div>`);
      let i = -1, timer = null, full = '', shown = 0;
      const sp = $(el, '.speaker'), tx = $(el, '.text');
      const bg = opts && opts.scenes && window.STORY ? STORY.attach(el, opts.scenes, { nick: opts.nick, card: opts.card }) : null;   // 剧情像素背景 / 关卡转场插图
      if (bg && !opts.card) el.classList.add('story');
      const next = () => {
        if (timer) { clearInterval(timer); timer = null; tx.textContent = full; return; }
        i++;
        if (i >= lines.length) { close(el); res(); return; }
        if (bg) bg.show(i);
        const L = lines[i];
        const speaker = typeof L === 'string' ? '' : (L.speaker || '');
        full = typeof L === 'string' ? L : L.text;
        sp.textContent = speaker; sp.style.display = speaker ? '' : 'none';
        shown = 0; tx.textContent = '';
        timer = setInterval(() => {
          shown += 1; tx.textContent = full.slice(0, shown);
          if (shown % 3 === 0) SFX.play('type');
          if (shown >= full.length) { clearInterval(timer); timer = null; }
        }, 28);
      };
      tap(el, next);
      tap($(el, '.skip'), () => { clearInterval(timer); close(el); res(); });
      next();
    });
  };

  UI.email = function (mail) {
    return new Promise(res => {
      const el = screen('dim', `<div class="mail"><div class="head">FROM: ${esc(mail.from)}<br>SUBJECT: ${esc(mail.subject)}</div><div class="body"></div><div class="more" style="text-align:right;font-size:12px;margin-top:6px;opacity:.6">▼ 点击继续</div></div>`);
      const body = $(el, '.body');
      let li = 0, ci = 0, timer, p = null, done = false;
      const cursor = document.createElement('span'); cursor.className = 'cursor'; cursor.innerHTML = '&nbsp;';
      const finish = () => { clearInterval(timer); body.innerHTML = mail.body.map(l => `<p>${esc(l)}</p>`).join(''); body.appendChild(cursor); done = true; };
      timer = setInterval(() => {
        if (li >= mail.body.length) { clearInterval(timer); done = true; return; }
        if (!p) { p = document.createElement('p'); body.appendChild(p); }
        ci++; p.textContent = mail.body[li].slice(0, ci); p.appendChild(cursor);
        if (ci % 2 === 0) SFX.play('type');
        if (ci >= mail.body[li].length) { li++; ci = 0; p = null; }
      }, 32);
      tap(el, () => { if (!done) finish(); else { close(el); res(); } });
    });
  };

  const norm = s => String(s).toLowerCase().replace(/[\s　.,!?;:'"`~()\[\]{}<>，。！？；：、“”‘’（）【】《》…\-—_]/g, '');

  function check(q, value) {
    if (q.type === 'open') return norm(value).length >= (q.minLength || 1);
    const v = norm(value);
    if (!v) return false;
    if (q.answers && q.answers.some(a => norm(a) === v)) return true;
    if (q.keywords) {
      const hit = q.keywords.filter(k => v.includes(norm(k))).length;
      return hit >= (q.minKeywords || 1);
    }
    return false;
  }

  /* 题目弹窗。返回 Promise<{result: 'correct'|'wrong'|'leave', answer}> */
  // ABCD 选项每局随机换位置（同一局里同一题保持不变；data-i 还是原来的序号，所以对错判断不变）
  UI.optOrder = q => {
    if (!q._order || q._order.length !== q.options.length) {
      const o = q.options.map((_, i) => i);
      for (let i = o.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [o[i], o[j]] = [o[j], o[i]]; }
      Object.defineProperty(q, '_order', { value: o, writable: true, enumerable: false });
    }
    return q._order;
  };
  UI.question = function (q, meta) {
    return new Promise(res => {
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      const isChoice = q.type === 'choice';
      const hintsShown = (meta.hints || []).slice(0, meta.wrongCount || 0);
      const el = screen('dim', `
        <div class="qpanel">
          <div class="qhead"><span>${esc(meta.header)}</span><span>${esc(q.task || '')}</span></div>
          ${meta.wrongCount ? '<div class="stamp">ERROR</div>' : ''}
          <div class="qtext">${esc(q.question)}</div>
          ${isChoice
            ? `<div class="qopts">${UI.optOrder(q).map((i, pos) => `<button class="qopt" data-i="${i}"><b>${letters[pos]}</b>${esc(q.options[i])}</button>`).join('')}</div>`
            : `<div class="qinput"><textarea placeholder="${q.type === 'open' ? '写下你的答案…' : '输入你的翻译 / 答案…'}"></textarea></div>`}
          <div class="qfeedback">${hintsShown.map(h => `<span class="hint">Hint：${esc(h)}</span>`).join('')}</div>
          <div class="qfoot">
            ${meta.noLeave ? '<span></span>' : '<button class="btn small" id="leave">← 暂时离开</button>'}
            ${isChoice ? '' : '<button class="btn small primary" id="submit">提交</button>'}
          </div>
        </div>`);
      const panel = $(el, '.qpanel'), fb = $(el, '.qfeedback');
      let locked = false;
      const finish = (result, answer) => {
        locked = true;
        if (result === 'correct') {
          SFX.play('correct');
          const st = document.createElement('div'); st.className = 'stamp ok'; st.textContent = 'APPROVED';
          const old = $(panel, '.stamp'); if (old) old.remove(); panel.appendChild(st);
          fb.className = 'qfeedback good';
          fb.innerHTML = '✔ 翻译修复成功' + (q.explain ? '\n' + esc(q.explain) : '');
          const lv = $(el, '#leave'); if (lv) lv.style.visibility = 'hidden';
          setTimeout(() => { el.addEventListener('click', e => { e.stopPropagation(); close(el); res({ result, answer }); }, true); const m = document.createElement('div'); m.style.cssText = 'text-align:right;font-size:12px;opacity:.6'; m.textContent = '▼ 点击继续'; panel.appendChild(m); }, 350);
        } else {
          SFX.play('wrong');
          panel.classList.add('shake');
          const opts = meta.hints || [];
          const h = opts[Math.min(meta.wrongCount || 0, opts.length - 1)];
          fb.className = 'qfeedback bad';
          fb.innerHTML = '✘ 翻译错误！你听到黑暗里有什么东西在靠近……' + (q.hint ? `<span class="hint">Hint：${esc(q.hint)}</span>` : '') + (h ? `<span class="hint">Hint：${esc(h)}</span>` : '');
          setTimeout(() => { close(el); res({ result, answer }); }, 1600);
        }
      };
      if (isChoice) {
        el.querySelectorAll('.qopt').forEach(b => tap(b, () => {
          if (locked) return;
          const i = +b.dataset.i;
          if (i === q.answer || GAME_DATA.settings.devMode) { b.classList.add('good'); finish('correct', q.options[i]); }
          else { b.classList.add('bad'); finish('wrong', q.options[i]); }
        }));
      } else {
        const ta = $(el, 'textarea');
        const submit = () => {
          if (locked) return;
          const v = ta.value;
          if (!norm(v)) { UI.toast('先写下答案'); return; }
          ta.blur();
          if (GAME_DATA.settings.devMode) { finish('correct', v.trim()); return; }
          if (q.type === 'open' && !check(q, v)) { UI.toast(`再多写一点（至少 ${q.minLength} 个字）`); return; }
          finish(check(q, v) ? 'correct' : 'wrong', v.trim());
        };
        tap($(el, '#submit'), submit);
        ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
      }
      if ($(el, '#leave')) tap($(el, '#leave'), () => { if (locked) return; close(el); res({ result: 'leave' }); });
    });
  };

  UI.note = function (title, text) {
    return new Promise(res => {
      const body = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const el = screen('dim', `<div class="scroll"><div class="roll top"></div><div class="paper"><div class="ptitle">${esc(title)}</div><div class="ptext">${body}</div><div class="pclose">▼ 点击关闭</div></div><div class="roll bottom"></div></div>`);
      tap(el, () => { close(el); res(); });
    });
  };

  UI.clue = function (word, all, index) {
    return new Promise(res => {
      const el = screen('dim clue', `<div class="panel" style="width:min(640px,100%)"><h2>获得线索纸条</h2>
        <div class="slips">${all.map((w, i) => `<div class="slip ${w ? '' : 'empty'} ${i === index ? 'new' : ''}">${esc(w || '？？？')}</div>`).join('')}</div>
        <div style="font-size:13px;color:#a09080">${index + 1} / ${all.length} 张纸条</div>
        <div class="row"><button class="btn primary">继续</button></div></div>`);
      SFX.play('unlock');
      tap($(el, '.btn'), () => { close(el); res(); });
    });
  };

  // 第 5 关后：把五个字母排成 TRUTH，然后转成竖排并展开含义
  UI.truthPuzzle = function (letters, T) {
    return new Promise(res => {
      const el = screen('dim truth', `<div class="tp">
        <div class="tp-intro">${esc(T.intro)}</div><div class="tp-tip">按住纸条拖进上面的空格</div>
        <div class="tp-slots">${letters.map((_, i) => `<div class="tp-slot" data-s="${i}"></div>`).join('')}</div>
        <div class="tp-pool">${letters.map((w, i) => `<div class="slip tp-l" data-i="${i}">${esc(w)}</div>`).join('')}</div>
        <div class="tp-msg"></div>
        <div class="tp-acro"></div>
        <div class="row tp-done" style="display:none"><button class="btn primary">进入最终任务</button></div></div>`);
      const slots = [...el.querySelectorAll('.tp-slot')], pool = $(el, '.tp-pool'), msg = $(el, '.tp-msg');
      const placed = new Array(letters.length).fill(null);
      let wrong = 0, locked = false;
      const check = () => {
        if (placed.some(p => p == null)) return;
        const word = placed.map(i => letters[i]).join('');
        if (word === T.word) { locked = true; SFX.play('correct'); setTimeout(reveal, 500); return; }
        wrong++; SFX.play('wrong'); msg.textContent = wrong >= 2 ? T.hint : '顺序不对……';
        el.querySelector('.tp-slots').classList.add('shake');
        setTimeout(() => {
          el.querySelector('.tp-slots').classList.remove('shake');
          placed.forEach((li, s) => { pool.appendChild(el.querySelector(`.tp-l[data-i="${li}"]`)); placed[s] = null; });
        }, 600);
      };
      // 拖动纸条放进空格（手机和电脑都用拖动）
      const slotOf = b => slots.findIndex(s => s.contains(b));
      el.querySelectorAll('.tp-l').forEach(b => {
        b.addEventListener('pointerdown', e => {
          if (locked) return;
          e.preventDefault(); b.setPointerCapture(e.pointerId);
          const r = b.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
          b.classList.add('dragging'); b.style.width = r.width + 'px'; b.style.height = r.height + 'px';
          b.style.left = r.left + 'px'; b.style.top = r.top + 'px';
          SFX.play('click');
          const move = ev => { b.style.left = (ev.clientX - ox) + 'px'; b.style.top = (ev.clientY - oy) + 'px';
            slots.forEach(s => s.classList.toggle('hover', hit(s, ev))); };
          const hit = (s, ev) => { const q = s.getBoundingClientRect(), pad = 14; return ev.clientX > q.left - pad && ev.clientX < q.right + pad && ev.clientY > q.top - pad && ev.clientY < q.bottom + pad; };
          const up = ev => {
            b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
            b.classList.remove('dragging'); ['width', 'height', 'left', 'top'].forEach(k => b.style[k] = '');
            slots.forEach(s => s.classList.remove('hover'));
            const from = slotOf(b), to = slots.findIndex(s => hit(s, ev));
            if (from >= 0) placed[from] = null;
            if (to >= 0) {
              const other = placed[to];
              if (other != null) { const ob = el.querySelector(`.tp-l[data-i="${other}"]`); if (from >= 0) { slots[from].appendChild(ob); placed[from] = other; } else pool.appendChild(ob); }
              slots[to].appendChild(b); placed[to] = +b.dataset.i; SFX.play('page', 0.6); check();
            } else pool.appendChild(b);
          };
          b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
        });
      });
      function reveal() {
        msg.textContent = '';
        $(el, '.tp-intro').style.opacity = 0; pool.style.display = 'none';
        // 记下横排位置，切换成竖排，再用 transform 从旧位置慢慢移到新位置
        const box = $(el, '.tp-slots');
        const first = slots.map(s => s.getBoundingClientRect());
        box.classList.add('vertical');
        const last = slots.map(s => s.getBoundingClientRect());
        slots.forEach((s, i) => { s.style.transition = 'none'; s.style.transform = `translate(${first[i].left - last[i].left}px, ${first[i].top - last[i].top}px)`; });
        void box.offsetWidth;
        slots.forEach((s, i) => { s.style.transition = `transform 1.6s cubic-bezier(.6,0,.3,1) ${i * 0.15}s`; s.style.transform = 'none'; });
        SFX.play('glitch');
        setTimeout(() => {
          slots.forEach((s, i) => {
            const rest = document.createElement('span'); rest.className = 'tp-rest'; s.appendChild(rest);
            const full = T.meanings[i] || '', tail = full.slice(1);
            setTimeout(() => { let k = 0; const iv = setInterval(() => { rest.textContent = tail.slice(0, ++k); if (k % 2) SFX.play('type', 0.4); if (k >= tail.length) clearInterval(iv); }, 55); }, i * 900);
          });
          setTimeout(() => { $(el, '.tp-acro').textContent = T.outro; $(el, '.tp-done').style.display = ''; }, letters.length * 900 + 800);
        }, 1600 + letters.length * 150);
      }
      tap($(el, '.tp-done .btn'), () => { close(el); res(); });
    });
  };

  UI.gameOver = function (reason) {
    return new Promise(res => {
      const el = screen('dim over', `<div style="text-align:center"><h1>SYSTEM LOCKED</h1><div class="over-reason">${esc(reason)}</div>
        <button class="btn primary" id="retry">重试本关</button><button class="btn" id="title">返回标题</button></div>`);
      tap($(el, '#retry'), () => { close(el); res('retry'); });
      tap($(el, '#title'), () => { close(el); res('title'); });
    });
  };

  UI.finalScreen = function (text, info) {
    return new Promise(res => {
      const el = screen('final', `<div class="fportraits"></div><div class="fscroll"><div class="big"></div>
        <div class="stats">
          译者：<b>${esc(info.nickname)}</b><br>
          总用时：${esc(info.time)} ｜ 准确率：${info.acc != null ? info.acc + '%' : '-'} ｜ 倒下次数：${info.deaths} ｜ 找到彩蛋：${info.notes}
          ${info.rank ? `<div class="f-rank">${info.diff === 'easy' ? '简单' : '困难'}榜 第 <b>${info.rank.rank}</b> 名 / 共 ${info.rank.total} 人</div>` : ''}
        </div>
        <div class="slips">${info.clues.map(w => `<div class="slip">${esc(w)}</div>`).join('')}</div>
        ${info.answers.length ? `<div class="answers"><div style="color:#c04040">你的翻译记录</div>${info.answers.map(a => `<div><i>${esc(a.q)}</i><br>${esc(a.a)}</div>`).join('')}</div>` : ''}
        <div class="row"><button class="btn" id="again">重新开始</button></div>
        <div class="hint-line">可以截图留念</div></div>`);
      // 怪物的上半身在背景里一闪而过（和标题页的眼睛一样，但更清楚）
      const fp = $(el, '.fportraits'), urls = ['stalker', 'wanderer', 'statue', 'shade', 'peeper'].map(k => ART.drawPortrait(k).toDataURL());
      let ft = null, last = -1;
      const flash = () => {
        let k; do { k = (Math.random() * urls.length) | 0; } while (k === last); last = k;
        const img = document.createElement('img'); img.src = urls[k]; img.className = 'fport';
        const h = 45 + Math.random() * 25; img.style.height = h + 'vh';
        img.style.left = (Math.random() < 0.5 ? 2 + Math.random() * 18 : 62 + Math.random() * 18) + 'vw'; img.style.top = (Math.random() * (100 - h)) + 'vh';
        if (Math.random() < 0.5) img.style.transform = 'scaleX(-1)';
        fp.appendChild(img); SFX.play('glitch');
        setTimeout(() => img.remove(), 1400);
        ft = setTimeout(flash, 2500 + Math.random() * 3500);
      };
      ft = setTimeout(flash, 1800);
      const big = $(el, '.big'); let i = 0;
      const t = setInterval(() => { i++; big.textContent = text.slice(0, i); if (i % 2) SFX.play('glitch'); if (i >= text.length) clearInterval(t); }, 70);
      tap($(el, '#again'), () => { clearInterval(t); clearTimeout(ft); close(el); res(); });
    });
  };

  // ---------- 排行榜 ----------
  const fmtSecs = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  UI.submitScore = function (url, rec) {
    const timeout = new Promise(r => setTimeout(() => r(null), 8000));
    const req = fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec) })
      .then(r => r.json()).then(j => j && j.ok ? { rank: j.rank, total: j.total } : null).catch(() => null);
    return Promise.race([req, timeout]);
  };
  UI.leaderboard = function () {
    return new Promise(res => {
      const url = GAME_DATA.leaderboardUrl;
      const el = screen('dim lb', `<div class="panel lb-panel"><h2>排行榜</h2>
        <div class="lb-tabs"><button class="btn small" data-d="easy">简单</button><button class="btn small" data-d="hard">困难</button></div>
        <div class="lb-body"></div>
        <div class="row"><button class="btn" id="lbback">返回</button></div></div>`);
      const body = $(el, '.lb-body');
      const load = d => {
        el.querySelectorAll('.lb-tabs .btn').forEach(b => b.classList.toggle('primary', b.dataset.d === d));
        if (!url) { body.innerHTML = '<div class="lb-msg">排行榜还没有开启</div>'; return; }
        body.innerHTML = '<div class="lb-msg">读取中…</div>';
        fetch(url + '?d=' + d).then(r => r.json()).then(j => {
          if (!j || !j.ok) throw 0;
          if (!j.rows.length) { body.innerHTML = '<div class="lb-msg">还没有人通关，成为第一个吧</div>'; return; }
          body.innerHTML = `<table class="lb-table"><tr><th>排名</th><th>名字</th><th>通关时间</th><th>准确率</th><th>死亡</th><th>彩蛋</th></tr>${j.rows.map((r, i) => `<tr class="${i < 3 ? 'top' + (i + 1) : ''}"><td>${i + 1}</td><td>${esc(r.name)}</td><td>${fmtSecs(r.secs)}</td><td>${r.acc}%</td><td>${r.deaths}</td><td>${r.eggs}</td></tr>`).join('')}</table>${j.total > j.rows.length ? `<div class="lb-msg">共 ${j.total} 人，显示前 ${j.rows.length} 名</div>` : ''}`;
        }).catch(() => { body.innerHTML = '<div class="lb-msg">读取失败，请检查网络后再试</div>'; });
      };
      el.querySelectorAll('.lb-tabs .btn').forEach(b => tap(b, () => { SFX.play('click'); load(b.dataset.d); }));
      tap($(el, '#lbback'), () => { SFX.play('click'); close(el); res(); });
      load('hard');
    });
  };

  // 第一次通关某个难度：展示解锁的新皮肤（背后光芒顺时针转）
  UI.skinUnlock = function (sk) {
    return new Promise(res => {
      if (!sk) return res();
      const el = screen('dim skinup', `<div class="su-title">获得新皮肤</div><div class="su-name">${esc(sk.name)}</div>
        <div class="su-stage"><div class="su-rays"></div><div class="su-glow"></div><canvas width="256" height="256"></canvas></div>
        <div class="su-sub">${esc(sk.unlock.replace('解锁', ''))} · ${sk.secret ? '已经帮你换上了' : '主页角色框按 ◀ ▶ 就能换上'}</div>
        <button class="btn primary" id="suok">收下</button>`);
      const cv = $(el, 'canvas'), frames = ['idle0', 'idle0', 'idle1', 'idle1', 'idle0', 'blink', 'idle1', 'idle1'];
      let fi = 0; const paint = () => ART.drawPlayerPreview(cv, sk.id, frames[fi++ % frames.length]); paint();
      const t = setInterval(paint, 380);
      SFX.unlock(); SFX.play('reward');
      setTimeout(() => tap($(el, '#suok'), () => { clearInterval(t); SFX.play('click'); close(el); res(); }), 600);
    });
  };

  UI.clear = function () { root.innerHTML = ''; };

  UI.check = check;
  window.UI = UI;
})();
