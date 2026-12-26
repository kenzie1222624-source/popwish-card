(() => {
  'use strict';

  const DEFAULTS = {
    from: 'Kenzie',
    to: '親愛的朋友',
    poem: '今天先把煩惱放在一旁，\n蛋糕切大塊一點，笑聲留久一點。\n願你新的一歲，\n想去的地方都有路，\n想見的人都在身邊。\n生日快樂！'
  };
  const SAVED_KEY = 'popwish-saved';
  const $ = (id) => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // 五種緞帶主題色（與 styles.css 的 :root[data-ribbon] 對應）
  const RIBBONS = {
    tomato: { name: '番茄紅', color: '#eb5e43', deep: '#b83a25', soft: '#f6a595', ink: '#fff7e6' },
    sky: { name: '晴空藍', color: '#3f9fd4', deep: '#1f6f9e', soft: '#a8d8f0', ink: '#fff7e6' },
    mustard: { name: '芥末黃', color: '#ffd45e', deep: '#96660a', soft: '#ffe7a6', ink: '#1f3a57' },
    mint: { name: '薄荷綠', color: '#5fc2b0', deep: '#1f8272', soft: '#b5e6dd', ink: '#1f3a57' },
    pink: { name: '粉紅', color: '#f7a8b8', deep: '#b34a68', soft: '#fcd3db', ink: '#1f3a57' }
  };
  const STAMPS = ['好運 +1', '快樂限定', '壽星專用', '願望成真', '好事發生', '閃閃發光', '今日最棒', '宇宙寵兒'];

  function clean(v) { return String(v || '').replace(/[ \t]+/g, ' ').trim(); }
  function cleanTo(v) {
    const s = clean(v).replace(/^給\s*/, '').trim();
    return s || DEFAULTS.to;
  }
  function cleanMsg(v) {
    const s = String(v || '').replace(/\r\n?/g, '\n').split('\n')
      .map((l) => l.trim()).filter(Boolean).slice(0, 8).join('\n');
    return s || DEFAULTS.poem;
  }
  function clip(s, n) { return Array.from(s).slice(0, n).join(''); }

  const params = new URLSearchParams(location.search);
  const state = { from: '', to: '', poem: '', sign: '', ribbon: 'tomato' };
  state.from = clip(clean(params.get('from')) || DEFAULTS.from, 16);
  state.to = clip(cleanTo(params.get('to')), 24);
  state.poem = clip(cleanMsg(params.get('msg')), 220);
  state.sign = clip(clean(params.get('sign')) || state.from, 16);
  const paramRibbon = clean(params.get('ribbon')).toLowerCase();
  state.ribbon = RIBBONS[paramRibbon] ? paramRibbon : 'tomato';

  // 網址有帶卡片參數 = 朋友收到一份祝福；否則首頁只顯示「寫一張給朋友」
  let greeting = ['from', 'to', 'msg', 'sign'].some((k) => (params.get(k) || '').trim() !== '') || Boolean(RIBBONS[paramRibbon]);

  function setTag(text) {
    const el = $('boxTag');
    el.textContent = text;
    const n = Array.from(text).length;
    const cjk = /[\u3400-\u9fff]/.test(text);
    const size = cjk ? (n <= 4 ? 27 : n <= 6 ? 21 : 16) : (n <= 6 ? 27 : 22);
    el.setAttribute('font-size', String(size));
  }

  function setBoxTitle(lines) {
    const el = $('boxTitle');
    el.textContent = '';
    el.append(document.createTextNode(lines[0]));
    el.append(document.createElement('br'));
    el.append(document.createTextNode(lines[1]));
  }

  function applyMode() {
    document.body.classList.toggle('create-mode', !greeting);
    const title = $('boxTitle');
    if (greeting) {
      title.classList.toggle('is-long', Array.from(state.from).length > 7 || Array.from(state.to).length > 12);
      setBoxTitle([`${state.from} 準備了一份`, '生日祝福']);
      $('boxKicker').textContent = 'A BIRTHDAY GIFT FOR YOU';
      $('boxSub').textContent = `給 ${state.to}`;
      $('openBtn').textContent = '拆開祝福';
      $('boxHint').textContent = '往上滑禮物盒，或按按鈕拆開';
      const rawTag = `給 ${state.to}`;
      setTag(Array.from(rawTag).length > 8 ? clip(rawTag, 7).trim() + '…' : rawTag);
    } else {
      title.classList.remove('is-long');
      setBoxTitle(['有一份祝福，', '想送到你手上。']);
      $('boxKicker').textContent = 'POPWISH · A LITTLE GIFT FOR YOU';
      $('boxSub').textContent = '把想說的話，裝進禮物裡。';
      $('openBtn').textContent = '寫一張給朋友';
      $('boxHint').textContent = '免登入 · 一分鐘完成 · 可分享到 LINE';
      setTag('FOR YOU');
    }
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function applyPostmark() {
    const seed = [state.from, state.to, state.poem, state.sign, state.ribbon].join('|');
    const h = hashStr(seed);
    const serial = String((h % 9999) + 1).padStart(4, '0');
    const label = STAMPS[Math.floor(h / 9973) % STAMPS.length];
    $('pmLabel').textContent = label;
    $('pmSerial').textContent = 'No. ' + serial;
    $('postmark').setAttribute('aria-label', `專屬郵戳：${label}，編號 No. ${serial}`);
  }

  function applyRibbon(key) {
    const k = RIBBONS[key] ? key : 'tomato';
    if (k === 'tomato') document.documentElement.removeAttribute('data-ribbon');
    else document.documentElement.setAttribute('data-ribbon', k);
    document.querySelectorAll('input[name="ribbon"]').forEach((r) => { r.checked = r.value === k; });
    return k;
  }

  function applyState() {
    $('cardTo').textContent = `給 ${state.to}`;
    $('cardPoem').textContent = state.poem;
    $('cardSign').textContent = `— ${state.sign}`;
    applyPostmark();

    const lines = state.poem.split('\n');
    const maxLen = Math.max(...lines.map((l) => Array.from(l).length));
    const box = $('cardMessage');
    box.classList.toggle('dense', lines.length > 6 || maxLen > 16);
    box.classList.toggle('x-dense', lines.length > 8 || maxLen > 22);

    if (greeting) {
      document.title = `${state.from} 準備了一份生日祝福｜PopWish 祝福盒`;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', `有一份生日祝福等你拆開：${state.from} 想對 ${state.to} 說的話。${lines[0]}`);
    }
  }

  /* ---------- 背景漂浮紙片、星星與小圓點 ---------- */
  function initAmbient() {
    const box = $('ambient');
    const frag = document.createDocumentFragment();
    const symbols = ['✦', '✧', '＋', '✧'];
    const palette = ['#eb5e43', '#ffd45e', '#fff7e6', '#f7a8b8', '#5fc2b0', '#fff7e6'];
    for (let i = 0; i < 42; i++) {
      const sp = document.createElement('span');
      sp.className = 'mote';
      const roll = Math.random();
      let dur;
      const x = (Math.random() * 104 - 2).toFixed(2) + '%';
      if (roll < 0.32) {
        sp.classList.add('dot');
        const size = 4 + Math.random() * 4;
        sp.style.width = size.toFixed(1) + 'px';
        sp.style.height = size.toFixed(1) + 'px';
        sp.style.background = ['#fff7e6', '#ffd45e', '#eb5e43', '#f7a8b8'][Math.floor(Math.random() * 4)];
        sp.style.opacity = (0.45 + Math.random() * 0.35).toFixed(2);
        dur = 17 + Math.random() * 15;
      } else if (roll < 0.56) {
        sp.classList.add('sym');
        sp.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        sp.style.fontSize = (10 + Math.random() * 9).toFixed(1) + 'px';
        sp.style.color = ['#fff7e6', '#ffd45e', '#1f3a57', '#fff7e6'][Math.floor(Math.random() * 4)];
        sp.style.opacity = (0.45 + Math.random() * 0.35).toFixed(2);
        dur = 16 + Math.random() * 14;
      } else {
        sp.classList.add('bar');
        sp.style.width = (6 + Math.random() * 4).toFixed(1) + 'px';
        sp.style.height = (9 + Math.random() * 7).toFixed(1) + 'px';
        sp.style.background = palette[Math.floor(Math.random() * palette.length)];
        sp.style.opacity = (0.7 + Math.random() * 0.25).toFixed(2);
        dur = 13 + Math.random() * 13;
      }
      sp.style.left = x;
      sp.style.setProperty('--drift', (Math.random() * 110 - 55).toFixed(0) + 'px');
      sp.style.setProperty('--spin', (Math.random() * 620 - 310).toFixed(0) + 'deg');
      sp.style.animationDuration = dur.toFixed(1) + 's';
      sp.style.animationDelay = (-Math.random() * 30).toFixed(1) + 's';
      frag.appendChild(sp);
    }
    box.appendChild(frag);
  }

  /* ---------- 拆禮物 ---------- */
  const boxView = $('boxView');
  const cardView = $('cardView');
  let opened = false;
  let opening = false;
  let openTimer = null;

  function spawnBurst() {
    const burst = $('burst');
    burst.textContent = '';
    const colors = ['#eb5e43', '#ffd45e', '#fff7e6', '#f7a8b8', '#5fc2b0', '#7cc6e7'];
    for (let i = 0; i < 30; i++) {
      const b = document.createElement('span');
      const round = i % 3 === 0;
      b.className = 'bit' + (round ? ' r' : '');
      const w = 7 + Math.random() * 6;
      b.style.width = w.toFixed(1) + 'px';
      b.style.height = (round ? w : 9 + Math.random() * 8).toFixed(1) + 'px';
      b.style.background = colors[i % colors.length];
      b.style.setProperty('--dx', (Math.random() * 320 - 160).toFixed(0) + 'px');
      b.style.setProperty('--dy', (-90 - Math.random() * 150).toFixed(0) + 'px');
      b.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      b.style.animationDelay = (Math.random() * 0.1).toFixed(2) + 's';
      burst.appendChild(b);
    }
  }

  /* 手勢拆禮物：在禮物盒上往上滑／拖，拉過門檻就拆開 */
  const giftWrap = $('giftWrap');
  const PULL_THRESHOLD = 78;
  let drag = null;

  function setPull(p) { boxView.style.setProperty('--pull', p.toFixed(3)); }
  function resetPull() {
    boxView.classList.remove('dragging', 'dragging-armed');
    setPull(0);
  }

  giftWrap.addEventListener('pointerdown', (e) => {
    if (!greeting || opened || opening) return;
    if (e.button !== undefined && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, max: 0, pull: 0, armed: false };
    try { giftWrap.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    boxView.classList.add('dragging');
    setPull(0);
  });

  giftWrap.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y;
    drag.max = Math.max(drag.max, Math.hypot(e.clientX - drag.x, dy));
    const p = Math.min(1, Math.max(0, -dy) / PULL_THRESHOLD);
    drag.pull = p;
    const armed = p >= 1;
    if (armed !== drag.armed) {
      drag.armed = armed;
      boxView.classList.toggle('dragging-armed', armed);
    }
    setPull(p);
    if (dy < 0) e.preventDefault();
  });

  function endDrag(e, cancelled) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    try { giftWrap.releasePointerCapture(d.id); } catch (err) { /* 忽略 */ }
    boxView.classList.remove('dragging-armed');
    if (!cancelled && d.pull >= 1) {
      boxView.classList.remove('dragging');
      setPull(0);
      openGift();
      return;
    }
    const isTap = !cancelled && d.max < 9;
    resetPull();
    if (isTap) openGift();
  }

  giftWrap.addEventListener('pointerup', (e) => endDrag(e, false));
  giftWrap.addEventListener('pointercancel', (e) => endDrag(e, true));
  giftWrap.addEventListener('lostpointercapture', (e) => { if (drag && drag.id === e.pointerId) endDrag(e, true); });

  function openGift() {
    if (!greeting) { openComposer(); return; }
    if (opened || opening) return;
    opening = true;
    drag = null;
    resetPull();
    boxView.classList.add('opening');
    spawnBurst();
    openTimer = setTimeout(() => {
      opening = false;
      opened = true;
      boxView.classList.remove('opening');
      boxView.hidden = true;
      $('burst').textContent = '';
      cardView.hidden = false;
      document.body.classList.add('card-mode');
      window.scrollTo(0, 0);
    }, 820);
  }

  function resetToBox() {
    clearTimeout(openTimer);
    opened = false;
    opening = false;
    drag = null;
    resetPull();
    resetCake();
    cardView.hidden = true;
    document.body.classList.remove('card-mode');
    boxView.classList.remove('opening');
    $('burst').textContent = '';
    boxView.hidden = false;
    window.scrollTo(0, 0);
  }

  $('openBtn').addEventListener('click', openGift);

  /* ---------- 賀卡互動：吹蠟燭許願、點蛋糕重燃、氣球與雛菊彩蛋 ---------- */
  const artSvg = document.querySelector('.card-art-svg');
  const flames = artSvg ? Array.from(artSvg.querySelectorAll('.flame')).sort((a, b) => Number(a.dataset.candle) - Number(b.dataset.candle)) : [];
  const CANDLE_X = [356, 378, 400, 422, 444];
  const CANDLE_TOP = 410;
  const candleLit = CANDLE_X.map(() => true);
  let wishTimer = null;
  let wishSeq = 0;

  function litCount() { return candleLit.filter(Boolean).length; }

  function updateArtHint() {
    const n = litCount();
    $('artHint').textContent = n === 0 ? '點蛋糕重新點燃' : `點蠟燭許願 · 剩 ${n} 支`;
  }

  function renderCandles() {
    flames.forEach((f, i) => {
      f.classList.toggle('out', !candleLit[i]);
      f.setAttribute('aria-label', candleLit[i] ? `吹熄第 ${i + 1} 支蠟燭` : `點燃第 ${i + 1} 支蠟燭`);
    });
    updateArtHint();
  }

  function clearSmoke() {
    if (!artSvg) return;
    artSvg.querySelectorAll('.smoke').forEach((g) => g.remove());
  }

  function hideWish() {
    clearTimeout(wishTimer);
    $('wishNote').classList.remove('show');
    $('wishFx').textContent = '';
  }

  function resetCake() {
    candleLit.fill(true);
    wishSeq++;
    clearSmoke();
    hideWish();
    if (flames.length) renderCandles();
    else $('artHint').textContent = '點蠟燭許願';
  }

  function spawnSmoke(cx, cy) {
    const cake = artSvg && artSvg.querySelector('#cake');
    if (!cake) return;
    const g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('class', 'smoke');
    g.setAttribute('transform', `translate(${cx} ${cy})`);
    [-8, 0, 8].forEach((sx, k) => {
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', String(k * 2 - 2));
      c.setAttribute('cy', '0');
      c.setAttribute('r', String(4 + k * 1.3));
      c.style.setProperty('--sx', sx + 'px');
      c.style.animationDelay = (k * 0.07).toFixed(2) + 's';
      g.appendChild(c);
    });
    cake.appendChild(g);
    setTimeout(() => g.remove(), 1300);
  }

  function showWish() {
    if (cardView.hidden || litCount() !== 0) return;
    hideWish();
    const fx = $('wishFx');
    const symbols = ['✦', '✧', '★', '✦', '✧', '★'];
    const colors = ['#ffd45e', '#fff7e6', '#f7a8b8', '#ffd45e', '#fff7e6'];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'wish-star';
      s.textContent = symbols[i % symbols.length];
      const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const dist = 70 + Math.random() * 95;
      s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist * 0.8 - 20).toFixed(0) + 'px');
      s.style.setProperty('--rot', (Math.random() * 260 - 130).toFixed(0) + 'deg');
      s.style.setProperty('--delay', (Math.random() * 0.12).toFixed(2) + 's');
      s.style.color = colors[i % colors.length];
      s.style.fontSize = (11 + Math.random() * 8).toFixed(1) + 'px';
      fx.appendChild(s);
    }
    $('wishNote').classList.add('show');
    clearTimeout(wishTimer);
    wishTimer = setTimeout(() => {
      $('wishNote').classList.remove('show');
      fx.textContent = '';
    }, 3600);
  }

  function extinguishCandle(i) {
    if (i < 0 || i >= CANDLE_X.length || !candleLit[i] || cardView.hidden) return;
    candleLit[i] = false;
    spawnSmoke(CANDLE_X[i], CANDLE_TOP - 34);
    renderCandles();
    if (litCount() === 0) {
      const seq = ++wishSeq;
      setTimeout(() => { if (seq === wishSeq && litCount() === 0) showWish(); }, 320);
    }
  }

  function relightCandle(i) {
    if (i < 0 || i >= CANDLE_X.length || candleLit[i]) return;
    candleLit[i] = true;
    wishSeq++;
    hideWish();
    renderCandles();
  }

  function relightAll() {
    wishSeq++;
    const hadOut = litCount() < CANDLE_X.length;
    candleLit.fill(true);
    hideWish();
    renderCandles();
    if (hadOut) toast('蠟燭重新點燃了，再許一次願吧 ✨');
    else toast('先吹熄五支蠟燭，再點蛋糕重新許願');
  }

  function bounceBalloon(idx) {
    const g = document.querySelectorAll('.art-wrap .balloon-egg')[idx];
    if (!g) return;
    g.classList.remove('boing');
    void g.getBoundingClientRect();
    g.classList.add('boing');
    clearTimeout(g._boingTimer);
    g._boingTimer = setTimeout(() => g.classList.remove('boing'), 680);
  }

  function winkDaisy() {
    const g = document.querySelector('.art-wrap .daisy-egg');
    if (!g) return;
    g.classList.remove('winking');
    void g.getBoundingClientRect();
    g.classList.add('winking');
    clearTimeout(g._winkTimer);
    g._winkTimer = setTimeout(() => g.classList.remove('winking'), 640);
  }

  function svgPoint(e) {
    if (!artSvg || !artSvg.getScreenCTM()) return null;
    const pt = artSvg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(artSvg.getScreenCTM().inverse());
  }

  function onArtClick(e) {
    if (cardView.hidden) return;
    const p = svgPoint(e);
    if (!p) return;
    const x = p.x, y = p.y;
    // 1. 蠟燭：整排依 x 座標對應到最近的一支，觸控比較好按
    if (y >= 320 && y <= 532 && x >= 296 && x <= 504) {
      const i = Math.max(0, Math.min(4, Math.round((x - 356) / 22)));
      if (candleLit[i]) extinguishCandle(i);
      else relightCandle(i);
      return;
    }
    // 2. 氣球彩蛋
    const balloons = [[96, 470, 62], [172, 566, 52], [58, 580, 48]];
    for (let i = 0; i < balloons.length; i++) {
      const [bx, by, br] = balloons[i];
      if ((x - bx) ** 2 + (y - by) ** 2 <= br * br) { bounceBalloon(i); return; }
    }
    // 3. 笑臉雛菊彩蛋
    if ((x - 674) ** 2 + (y - 512) ** 2 <= 92 * 92) { winkDaisy(); return; }
    // 4. 蛋糕：重新點燃所有蠟燭
    if (x >= 190 && x <= 610 && y >= 442 && y <= 756) relightAll();
  }

  if (artSvg) {
    artSvg.addEventListener('click', onArtClick);
    artSvg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const flame = e.target && e.target.closest ? e.target.closest('.flame') : null;
      if (!flame) return;
      e.preventDefault();
      const i = Number(flame.dataset.candle);
      if (candleLit[i]) extinguishCandle(i);
      else relightCandle(i);
    });
  }

  /* ---------- 空白處小彩紙與音符 ---------- */
  const sparkField = $('sparkField');
  const SPARK_COLORS = ['#eb5e43', '#ffd45e', '#fff7e6', '#f7a8b8', '#5fc2b0'];

  function spawnSparks(x, y) {
    if (!sparkField) return;
    const n = 4 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const note = Math.random() < 0.3;
      s.className = 'spark' + (note ? ' note' : ' dot');
      const ang = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 42;
      if (note) {
        s.textContent = Math.random() < 0.5 ? '♪' : '♫';
        s.style.fontSize = (12 + Math.random() * 5).toFixed(1) + 'px';
        s.style.color = Math.random() < 0.5 ? '#1f3a57' : '#fff7e6';
        s.style.textShadow = '0 1px 0 rgba(31, 58, 87, .25)';
      } else {
        const w = 5 + Math.random() * 4;
        s.style.width = w.toFixed(1) + 'px';
        s.style.height = (w + 2).toFixed(1) + 'px';
        s.style.background = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
        s.style.borderRadius = Math.random() < 0.3 ? '50%' : '2px';
      }
      s.style.left = (x + Math.random() * 14 - 7).toFixed(1) + 'px';
      s.style.top = (y + Math.random() * 14 - 7).toFixed(1) + 'px';
      s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist - 18).toFixed(0) + 'px');
      s.style.setProperty('--rot', (Math.random() * 240 - 120).toFixed(0) + 'deg');
      s.style.setProperty('--dur', (0.7 + Math.random() * 0.3).toFixed(2) + 's');
      sparkField.appendChild(s);
      setTimeout(() => s.remove(), 1100);
    }
  }

  document.addEventListener('click', (e) => {
    if (e.detail === 0 || !composer.hidden) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    const blank = t === document.body || t === document.documentElement || t.classList.contains('stage') || t.classList.contains('box-view') || t.classList.contains('card-view');
    if (!blank) return;
    spawnSparks(e.clientX, e.clientY);
  });

  /* ---------- 提示 ---------- */
  let toastTimer = null;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------- 收藏 ---------- */
  let saved = false;
  try { saved = localStorage.getItem(SAVED_KEY) === '1'; } catch (e) { /* 忽略 */ }
  function renderSaved() {
    const btn = $('collectBtn');
    btn.classList.toggle('saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
    btn.textContent = saved ? '已收藏祝福卡 ♥' : '收藏祝福卡';
  }
  $('collectBtn').addEventListener('click', () => {
    saved = !saved;
    try { localStorage.setItem(SAVED_KEY, saved ? '1' : '0'); } catch (e) { /* 忽略 */ }
    renderSaved();
    toast(saved ? '已收藏這張祝福卡 ♥' : '已取消收藏');
  });

  /* ---------- 分享到 LINE ---------- */
  $('shareBtn').addEventListener('click', async () => {
    if (location.protocol === 'file:') {
      toast('部署成網址後，就能分享到 LINE');
      return;
    }
    const url = location.href;
    const text = `${state.from} 準備了一份生日祝福 🎁`;
    try { await navigator.clipboard.writeText(url); } catch (e) { /* 忽略 */ }
    window.open('https://line.me/R/msg/text/?' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
    toast('已開啟 LINE 分享');
  });

  /* ---------- 寫祝福表單 ---------- */
  const composer = $('composer');

  function openComposer() {
    $('fFrom').value = '';
    $('fFrom').placeholder = state.from === DEFAULTS.from ? '例如：Kenzie' : `例如：${state.from}`;
    $('fTo').value = DEFAULTS.to;
    $('fMsg').value = DEFAULTS.poem;
    $('fSign').value = '';
    $('fSign').placeholder = 'Kenzie';
    applyRibbon(state.ribbon);
    composer.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(() => $('fFrom').focus({ preventScroll: true }), 60);
  }
  function closeComposer() {
    composer.hidden = true;
    document.body.classList.remove('modal-open');
    applyRibbon(state.ribbon);
  }

  $('againBtn').addEventListener('click', openComposer);
  $('closeComposer').addEventListener('click', closeComposer);
  $('cancelComposer').addEventListener('click', closeComposer);
  composer.addEventListener('click', (e) => { if (e.target === composer) closeComposer(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !composer.hidden) closeComposer();
  });
  $('fFrom').addEventListener('input', () => {
    if (!$('fSign').value.trim()) $('fSign').placeholder = $('fFrom').value.trim() || 'Kenzie';
  });
  $('composerForm').addEventListener('change', (e) => {
    if (e.target && e.target.name === 'ribbon' && RIBBONS[e.target.value]) applyRibbon(e.target.value);
  });

  $('composerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const from = clip(clean($('fFrom').value), 16);
    if (!from) { $('fFrom').focus(); return; }
    state.from = from;
    state.to = clip(cleanTo($('fTo').value), 24);
    state.poem = clip(cleanMsg($('fMsg').value), 220);
    state.sign = clip(clean($('fSign').value) || from, 16);
    const pick = document.querySelector('input[name="ribbon"]:checked');
    state.ribbon = RIBBONS[pick && pick.value] ? pick.value : 'tomato';

    const qs = new URLSearchParams();
    if (state.from !== DEFAULTS.from) qs.set('from', state.from);
    if (state.to !== DEFAULTS.to) qs.set('to', state.to);
    if (state.poem !== DEFAULTS.poem) qs.set('msg', state.poem);
    if (state.sign !== state.from) qs.set('sign', state.sign);
    if (state.ribbon !== 'tomato') qs.set('ribbon', state.ribbon);
    if (!qs.toString()) qs.set('from', state.from);
    const query = qs.toString();
    try {
      history.replaceState(null, '', location.pathname + '?' + query);
    } catch (err) { /* file:// 可能不允許改網址，忽略 */ }

    greeting = true;
    applyRibbon(state.ribbon);
    applyMode();
    applyState();
    closeComposer();
    resetToBox();
    toast('已裝進禮物盒，按「拆開祝福」看看吧');
  });

  /* ---------- 原創生日音樂（Web Audio 合成，無外部音檔） ---------- */
  const Music = (() => {
    const BEAT = 60 / 112;
    const LOOP_SEC = 32 * BEAT;
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, bus = null, out = null, timer = null, loopStart = null, noiseBuf = null, playing = false;

    // 原創 4/4 拍輕快小曲，C 大調（MIDI 音高）；主旋律
    const MELODY = [
      [0, 76, .75], [1, 79, .75], [2, 84, 1], [3, 79, .5], [3.5, 81, .5],
      [4, 81, 1], [5, 76, .75], [6, 74, .75], [7, 76, 1],
      [8, 77, .75], [9, 81, .75], [10, 84, 1], [11, 81, .5], [11.5, 79, .5],
      [12, 79, 1], [13, 74, .75], [14, 71, .75], [15, 74, 1],
      [16, 76, .5], [16.5, 79, .5], [17, 84, 1], [18, 86, .5], [18.5, 84, .5], [19, 79, 1],
      [20, 76, .75], [21, 79, .75], [22, 83, 1], [23, 79, .75], [23.5, 76, .5],
      [24, 77, .75], [25, 81, .75], [26, 84, 1], [27, 86, .75], [27.5, 88, .5],
      [28, 84, 1], [29, 79, .75], [30, 72, .75], [31, 76, 1]
    ];
    // 八小節伴奏（每小節八個八分音符）：C｜Am｜F｜G｜C｜Em｜G｜C
    const BARS = [
      [48, 55, 60, 64, 60, 55, 60, 55],
      [45, 52, 57, 60, 57, 52, 57, 52],
      [41, 48, 53, 57, 53, 48, 53, 48],
      [43, 50, 55, 59, 55, 50, 55, 50],
      [48, 52, 55, 60, 64, 60, 55, 52],
      [40, 47, 52, 55, 59, 55, 52, 47],
      [43, 50, 55, 59, 55, 50, 55, 59],
      [48, 55, 60, 64, 60, 55, 60, 55]
    ];
    const MEL_PARTIALS = [[1, 1], [2, 0.2], [3.01, 0.07], [4.1, 0.03]];
    const COMP_PARTIALS = [[1, 0.9], [3.92, 0.14]];
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function makeImpulse(c) {
      const rate = c.sampleRate;
      const len = Math.floor(rate * 1.3);
      const buf = c.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      }
      return buf;
    }

    function init() {
      ctx = new AC();
      bus = ctx.createGain();
      bus.gain.value = 1;
      out = ctx.createGain();
      out.gain.value = 0.0001;
      bus.connect(out);
      out.connect(ctx.destination);
      const conv = ctx.createConvolver();
      conv.buffer = makeImpulse(ctx);
      const wet = ctx.createGain();
      wet.gain.value = 0.14;
      bus.connect(conv);
      conv.connect(wet);
      wet.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.06), ctx.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
    }

    function tone(freq, when, dur, vol, partials) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      g.connect(bus);
      for (const [ratio, amp] of partials) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq * ratio;
        const pg = ctx.createGain();
        pg.gain.value = amp;
        o.connect(pg);
        pg.connect(g);
        o.start(when);
        o.stop(when + dur + 0.04);
      }
    }

    function shaker(when, vol) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.value = vol;
      src.connect(hp);
      hp.connect(g);
      g.connect(bus);
      src.start(when);
    }

    function scheduleLoop(t0) {
      for (const [beat, midi, beats] of MELODY) {
        const dur = Math.max(0.7, beats * BEAT * 2.1);
        tone(mtof(midi), t0 + beat * BEAT, dur, 0.1, MEL_PARTIALS);
      }
      BARS.forEach((notes, bar) => {
        const barStart = t0 + bar * 4 * BEAT;
        notes.forEach((midi, i) => {
          tone(mtof(midi), barStart + i * 0.5 * BEAT, 0.62, i === 0 ? 0.045 : 0.03, COMP_PARTIALS);
          if (i % 2 === 1) shaker(barStart + i * 0.5 * BEAT, 0.015);
        });
      });
    }

    function tick() {
      if (!ctx) return;
      const now = ctx.currentTime;
      if (loopStart === null) loopStart = now + 0.12;
      while (loopStart < now + 1.6) {
        scheduleLoop(loopStart);
        loopStart += LOOP_SEC;
      }
    }

    function fade(target, time) {
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(target, t, time);
    }

    function start() {
      if (!AC) return false;
      if (!ctx) init();
      if (ctx.state === 'suspended') ctx.resume();
      if (playing) return true;
      playing = true;
      if (loopStart === null || loopStart < ctx.currentTime - 0.3) loopStart = ctx.currentTime + 0.12;
      fade(0.62, 0.12);
      tick();
      timer = setInterval(tick, 400);
      return true;
    }

    function stop() {
      if (!playing) return;
      playing = false;
      if (ctx) fade(0, 0.08);
      if (timer) { clearInterval(timer); timer = null; }
    }

    return {
      toggle() { return playing ? (stop(), false) : start(); },
      isPlaying() { return playing; }
    };
  })();

  $('musicBtn').addEventListener('click', () => {
    const before = Music.isPlaying();
    const after = Music.toggle();
    if (after === before) { toast('此瀏覽器不支援音樂播放'); return; }
    $('musicBtn').classList.toggle('playing', after);
    $('musicBtn').setAttribute('aria-pressed', String(after));
    $('musicBtn').setAttribute('aria-label', after ? '靜音生日音樂' : '開啟生日音樂');
    $('musicLabel').textContent = after ? '音樂播放中 · 靜音' : '開啟生日音樂';
    toast(after ? '生日音樂播放中 ♪' : '已靜音');
  });

  /* ---------- 初始化 ---------- */
  initAmbient();
  applyRibbon(state.ribbon);
  applyState();
  applyMode();
  renderSaved();
  resetCake();
})();
