(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rub = (n, d) => n.toLocaleString('ru-RU', { maximumFractionDigits: d || 0, minimumFractionDigits: 0 }) + ' ₽';
  const num = (n) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const short = (u) => ({ 'ведро': 'вед.', 'рулон': 'рул.', 'мешок': 'меш.', 'лист': 'лист.' }[u] || u);
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);

  /* ---------- шапка и меню: само меню открывает CSS, здесь только закрытие ---------- */
  const head = $('.head'), menu = $('#m');
  $$('.head nav a').forEach((a) => a.addEventListener('click', () => { menu.checked = false; }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.checked = false; });
  document.addEventListener('pointerdown', (e) => { if (menu.checked && !head.contains(e.target)) menu.checked = false; });

  /* ---------- движение: всё ведёт один цикл кадров, одинаково в любом телефоне ---------- */
  const hero = $('.hero'), wraps = $$('.sol-wrap'), sols = wraps.map((w) => $('.sol', w));
  const vh = () => $('.hero-pin').offsetHeight || innerHeight;
  let acts = null, now = -1, last = 0, moving = false;
  const play = (p) => {
    if (!acts) acts = $$('.t', hero).flatMap((el) => (el.getAnimations ? el.getAnimations() : [])).filter((a) => String(a.animationName).startsWith('k-'));
    acts.forEach((a) => { a.currentTime = p * 999.9; });
  };
  const decks = () => {
    const h = vh();
    wraps.forEach((w, i) => {
      const top = w.getBoundingClientRect().top; if (top < h * 0.6) sols[i].classList.add('in');
      if (calm) return;
      sols[i].style.setProperty('--zoom', (1 + 0.22 * clamp(top / h, 0, 1)).toFixed(4));
      const next = wraps[i + 1]; if (!next) return;
      const q = clamp(1 - next.getBoundingClientRect().top / h, 0, 1);
      sols[i].style.setProperty('--back', (1 - 0.07 * q).toFixed(4)); sols[i].style.setProperty('--dim', (0.55 * q).toFixed(3));
    });
  };
  const frame = (t) => {
    const r = hero.getBoundingClientRect(), goal = clamp(-r.top / (r.height - vh()), 0, 1);
    const dt = Math.min(64, t - last || 16); last = t;
    now = now < 0 || calm ? goal : now + (goal - now) * (1 - Math.exp(-dt / 110));   // догоняем палец плавно
    if (Math.abs(goal - now) < 0.0004) now = goal;
    play(now); decks();
    if (now !== goal) requestAnimationFrame(frame); else moving = false;
  };
  const ask = () => { if (!moving) { moving = true; last = performance.now(); requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('pageshow', ask); ask();

  /* ---------- появление блоков: ряд карточек выходит вместе, по очереди ---------- */
  const shows = new Map();
  $$('.rise').forEach((el) => { const row = el.tagName === 'LI' ? el.parentElement : el; if (!shows.has(row)) shows.set(row, []); el.style.setProperty('--n', Math.min(shows.get(row).length, 5)); shows.get(row).push(el); });
  shows.set($('.ba-foot'), [$('.ba-foot')]);
  const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.top < 0) { shows.get(e.target).forEach((x) => x.classList.add('in')); reveal.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  shows.forEach((_, row) => reveal.observe(row));

  /* ---------- было и стало: сначала ручка проходит сама, потом её тянут ---------- */
  const ba = $('.ba'), cmp = $('.cmp'), rs = $('.rs');
  let x = calm ? 50 : 92, baRun = 0;
  const wipe = (v) => { x = v; cmp.style.setProperty('--x', v.toFixed(2) + '%'); rs.value = v; };
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const glide = (stops) => {                    // [[куда, за сколько мс], …]
    const id = ++baRun; if (calm) { wipe(stops[stops.length - 1][0]); return; }
    let from = x, i = 0, t0 = performance.now();
    (function step(t) { if (id !== baRun) return; const [to, ms] = stops[i], k = clamp((t - t0) / ms, 0, 1); wipe(from + (to - from) * ease(k)); if (k === 1) { i += 1; from = to; t0 = t; } if (i < stops.length) requestAnimationFrame(step); })(t0);
  };
  const free = () => { baRun += 1; auto.disconnect(); $$('.seg input', ba).forEach((i) => { i.checked = false; }); };
  const auto = new IntersectionObserver(([e]) => { if (e.isIntersecting) { auto.disconnect(); glide([[8, 1900], [50, 1100]]); } }, { threshold: 0.45 });
  wipe(x); if (!calm) auto.observe(cmp);
  let drag = false;
  const at = (e) => { const r = cmp.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width * 100, 0, 100); };
  rs.addEventListener('pointerdown', (e) => { drag = true; free(); wipe(at(e)); });
  addEventListener('pointermove', (e) => { if (drag) wipe(at(e)); }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { drag = false; }));
  rs.addEventListener('input', () => { if (!drag) { free(); wipe(+rs.value); } });
  $$('.seg input', ba).forEach((i) => i.addEventListener('change', () => { auto.disconnect(); glide([[i.id === 'ba0' ? 100 : 0, 900]]); }));

  /* ---------- тепловизор: сам осматривает дом, пока его не взяли пальцем ---------- */
  const lens = $('.lens'), view = $('.lens-view'), heat = $('#heat');
  const wide = () => view.clientWidth > view.clientHeight * 1.4;
  const L = { x: 70, y: 46, r: 0, tx: 70, ty: 46, tr: 0, held: false, on: false, t: 0 };
  const scan = (t) => {
    if (!L.on) return;
    const dt = Math.min(64, t - L.t); L.t = t;
    if (heat.checked) { L.tx = 60; L.ty = 46; L.tr = 150; }
    else { L.tr = wide() ? 17 : 24; if (!L.held) { const s = calm ? 0 : t / 1000; L.tx = (wide() ? 68 : 52) + (wide() ? 20 : 30) * Math.sin(s * 0.7); L.ty = 48 + 16 * Math.sin(s * 1.1); } }
    const k = calm ? 1 : 1 - Math.exp(-dt / (L.held && !heat.checked ? 70 : 260));
    L.x += (L.tx - L.x) * k; L.y += (L.ty - L.y) * k; L.r += (L.tr - L.r) * k;
    lens.style.setProperty('--lx', L.x.toFixed(2) + '%'); lens.style.setProperty('--ly', L.y.toFixed(2) + '%'); lens.style.setProperty('--rad', L.r.toFixed(2) + '%');
    requestAnimationFrame(scan);
  };
  new IntersectionObserver(([e]) => { const was = L.on; L.on = e.isIntersecting; if (L.on && !was) { L.t = performance.now(); requestAnimationFrame(scan); } }, { threshold: 0.15 }).observe(view);
  const look = (e) => {
    if (heat.checked) return;
    const r = view.getBoundingClientRect(); L.held = true;
    L.tx = clamp((e.clientX - r.left) / r.width * 100, 0, 100); L.ty = clamp((e.clientY - r.top) / r.height * 100, 0, 100);
  };
  view.addEventListener('pointermove', look); view.addEventListener('pointerdown', look);
  heat.addEventListener('change', () => { if (!heat.checked) L.held = false; });

  /* ---------- калькулятор ---------- */
  const S = {
    tab: 'roof',
    roof: { len: 12, wid: 10, parapet: 0.5, cover: 'pvcClassic', ins: 'xps', thick: 100, film: true, drains: 2, auto: true },
    facade: { walls: 220, open: 30, ins: 'wool', thick: 100, mesh: true },
    base: { per: 44, depth: 2.5, hydro: 'tehno', ins: '50', stud: '400' },
    work: true, ship: false
  };
  const range = (k, label, min, max, step, unit) => ({ t: 'range', k, label, min, max, step, unit });
  const pick = (k, label, opts) => ({ t: 'pick', k, label, opts });
  const flag = (k, label) => ({ t: 'flag', k, label });
  const FORM = {
    roof: () => [
      range('len', 'Длина', 3, 100, 0.5, 'м'), range('wid', 'Ширина', 3, 60, 0.5, 'м'),
      pick('parapet', 'Высота парапета', [[0, 'Нет'], [0.3, '0,3 м'], [0.5, '0,5 м'], [1, '1 м']]),
      pick('cover', 'Покрытие', [['pvcClassic', 'ПВХ Classic'], ['pvcPolar', 'ПВХ Polar'], ['pvcArt', 'ПВХ Art'], ['tehno', 'Техноэласт'], ['uni', 'Унифлекс']]),
      pick('ins', 'Утеплитель', [['xps', 'Пеноплэкс'], ['wool', 'Каменная вата'], ['none', 'Без утепления']]),
      S.roof.ins !== 'none' && pick('thick', 'Толщина утеплителя', [[50, '50 мм'], [100, '100 мм'], [150, '150 мм']]),
      { t: 'step', k: 'drains', label: 'Воронки', min: 0, max: 60 }, flag('film', 'Пароизоляция')],
    facade: () => [
      range('walls', 'Площадь стен', 20, 3000, 5, 'м²'), range('open', 'Окна и двери', 0, 600, 1, 'м²'),
      pick('ins', 'Утеплитель', [['wool', 'Каменная вата'], ['xps', 'Пеноплэкс']]),
      S.facade.ins === 'wool' && pick('thick', 'Толщина утеплителя', [[50, '50 мм'], [100, '100 мм']]), flag('mesh', 'Армирующая сетка')],
    base: () => [
      range('per', 'Периметр', 10, 400, 1, 'м'), range('depth', 'Глубина', 0.5, 6, 0.1, 'м'),
      pick('hydro', 'Гидроизоляция', [['tehno', 'Техноэласт'], ['uni', 'Унифлекс'], ['mastic', 'Мастика']]),
      pick('ins', 'Утепление', [['none', 'Нет'], ['50', '50 мм'], ['100', '100 мм']]),
      pick('stud', 'Защитная мембрана', [['none', 'Нет'], ['400', 'Изостуд 400'], ['geo', 'Изостуд Гео']])]
  };
  const box = $('#calc-fields'), bill = $('#bill'), stack = $('#stack');
  let result = null, shown = 0, lastKey = '';

  function field(f) {
    const v = S[S.tab][f.k], id = `f-${S.tab}-${f.k}`;
    if (f.t === 'range') return `<div class="f range"><label for="${id}">${f.label}</label><span class="num"><input id="${id}" inputmode="decimal" data-num="${f.k}" data-min="${f.min}" data-max="${f.max}" value="${String(v).replace('.', ',')}"><i>${f.unit}</i></span><input type="range" aria-label="${f.label}" data-range="${f.k}" min="${f.min}" max="${f.max}" step="${f.step}" value="${v}" style="--k:${(v - f.min) / (f.max - f.min) * 100}%"></div>`;
    if (f.t === 'pick') return `<fieldset class="f"><legend>${f.label}</legend><div class="chips">${f.opts.map(([o, n]) => `<label><input type="radio" name="${id}" data-pick="${f.k}" value="${o}" ${String(o) === String(v) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>`;
    if (f.t === 'step') return `<div class="f stepper"><span>${f.label}</span><div><button type="button" data-step="${f.k}" data-d="-1" aria-label="Убрать воронку">−</button><output>${v}</output><button type="button" data-step="${f.k}" data-d="1" aria-label="Добавить воронку">+</button></div></div>`;
    return `<label class="f switch"><span>${f.label}</span><input type="checkbox" data-flag="${f.k}" ${v ? 'checked' : ''}><i></i></label>`;
  }
  function fields() { box.innerHTML = FORM[S.tab]().filter(Boolean).map(field).join(''); }
  function autoDrains() { const r = S.roof; if (r.auto) r.drains = Math.max(2, Math.ceil(r.len * r.wid / SITE.norm.drainPerM2)); }

  const COLORS = { concrete: ['#b9c1c8', '#8b959e', '#a1abb4'], block: ['#e3e8ea', '#b6bfc5', '#cdd5d9'], film: ['#5db4ef', '#2c86c6', '#3f9bdb'], xps: ['#ff8a42', '#dd5c10', '#f46f20'], wool: ['#d9bf6d', '#a88a35', '#c3a44d'], fleece: ['#e2e7ea', '#a7b2bb', '#c5ced5'], pvc: ['#ffffff', '#c3ced8', '#dfe6ec'], bitumen: ['#39465a', '#141d2b', '#232f42'], stud: ['#2b3646', '#0f1722', '#1b2533'] };
  let cur = [];
  function drawStack(L) {                       // изометрический срез из тех же слоёв, что в смете
    const want = L.map(([n, h, c]) => ({ n, h, c }));
    const from = want.map((w, i) => (cur[i] && cur[i].c === w.c ? cur[i].h : 0)), t0 = performance.now();
    cancelAnimationFrame(drawStack.id);
    const paint = (t) => {
      const k = calm ? 1 : clamp((t - t0) / 420, 0, 1), e = 1 - Math.pow(1 - k, 3);
      const slim = stack.clientWidth < 520, W = slim ? 166 : 200, H = W / 2, cx = W + (slim ? 8 : 22), gap = 15; stack.classList.toggle('slim', slim);
      let y = 300, out = '';
      want.forEach((l, i) => {
        const h = from[i] + (l.h - from[i]) * e, [top, left, right] = COLORS[l.c], yy = y - h;
        const f = 1 - i * 0.035, w = W * f, d = H * f;
        out += `<g><path fill="${left}" d="M${cx - w} ${yy}L${cx} ${yy + d}V${yy + d + h}L${cx - w} ${yy + h}Z"/><path fill="${right}" d="M${cx + w} ${yy}L${cx} ${yy + d}V${yy + d + h}L${cx + w} ${yy + h}Z"/><path fill="${top}" d="M${cx} ${yy - d}L${cx + w} ${yy}L${cx} ${yy + d}L${cx - w} ${yy}Z"/><path class="tie" d="M${cx + w} ${yy + h / 2}H${cx + W + (slim ? 8 : 22)}"/><text x="${cx + W + (slim ? 14 : 28)}" y="${yy + h / 2 + (slim ? 8 : 5)}">${esc(l.n)}</text></g>`;
        y = yy - gap * e;
      });
      stack.innerHTML = out;
      if (k < 1) drawStack.id = requestAnimationFrame(paint);
    };
    paint(t0); drawStack.id = requestAnimationFrame(paint);
    cur = want;
  }

  function roll(to) {
    const el = $('#total'), a = shown, t0 = performance.now(); shown = to;
    cancelAnimationFrame(roll.id);
    if (calm) { el.textContent = rub(to); return; }
    clearTimeout(roll.end); roll.end = setTimeout(() => { cancelAnimationFrame(roll.id); el.textContent = rub(to); }, 520);   // итог верный, даже если браузер остановил анимацию
    (function step(t) { const k = clamp((t - t0) / 450, 0, 1); el.textContent = rub(Math.round(a + (to - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) roll.id = requestAnimationFrame(step); })(t0);
  }

  function update() {
    autoDrains();
    const out = $('.stepper output', box); if (out) out.textContent = S.roof.drains;
    result = CALC[S.tab](S[S.tab]);
    $('#bill-name').textContent = `${result.title}, ${num(result.area)} м²`;
    bill.innerHTML = result.rows.map((r) => `<li><span>${esc(r.name)}<small>${num(r.qty)} ${short(r.unit)} × ${rub(r.price, 2)}</small></span><b>${rub(r.sum)}</b></li>`).join('')
      + (S.work ? `<li class="soft"><span>Монтаж</span><b>${result.work ? rub(result.work) : 'рассчитает инженер'}</b></li>` : '')
      + (S.ship ? '<li class="soft"><span>Доставка на объект</span><b>рассчитает менеджер</b></li>' : '');
    $('#bill-notes').textContent = result.notes.join(' ');
    $('#total-label').textContent = result.work && S.work ? 'Материалы и монтаж' : 'Материалы';
    roll(S.work ? result.total : result.mat);
    $('#per').textContent = `≈ ${rub(result.perM2)} за м² материалов`;
    const key = JSON.stringify(result.layers); if (key !== lastKey) { lastKey = key; drawStack(result.layers); }
    $('#live-l').textContent = $('#total-label').textContent; $('#live-v').textContent = rub(S.work ? result.total : result.mat);
    if (attached) preview();
  }
  const setNum = (k, v, el) => { S[S.tab][k] = v; if (el !== 'range') { const r = $(`[data-range="${k}"]`, box); r.value = v; } const r = $(`[data-range="${k}"]`, box); r.style.setProperty('--k', (v - r.min) / (r.max - r.min) * 100 + '%'); if (el !== 'num') $(`[data-num="${k}"]`, box).value = String(v).replace('.', ','); update(); };
  box.addEventListener('input', (e) => {
    const d = e.target.dataset;
    if (d.range) setNum(d.range, +e.target.value, 'range');
    if (d.num) { const v = parseFloat(e.target.value.replace(',', '.')); if (v >= +d.min && v <= +d.max) setNum(d.num, v, 'num'); }
  });
  box.addEventListener('change', (e) => {
    const d = e.target.dataset, o = S[S.tab];
    if (d.num) { const v = parseFloat(e.target.value.replace(',', '.')); setNum(d.num, clamp(isNaN(v) ? o[d.num] : v, +d.min, +d.max)); }
    if (d.pick) {
      const v = e.target.value; o[d.pick] = ['thick', 'parapet'].includes(d.pick) ? +v : v;
      if (d.pick === 'ins' && S.tab !== 'base') { const n = e.target.name; fields(); const again = $(`[name="${n}"]:checked`, box); again && again.focus({ preventScroll: true }); }
      update();
    }
    if (d.flag) { o[d.flag] = e.target.checked; update(); }
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    S.roof.auto = false; S.roof.drains = clamp(S.roof.drains + +b.dataset.d, 0, 60); update();
  });
  const tabs = $$('.calc-tabs button');
  function tab(t) { S.tab = t; tabs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === t)); fields(); update(); }
  tabs.forEach((b) => b.addEventListener('click', () => tab(b.dataset.tab)));
  $('#need-work').addEventListener('change', (e) => { S.work = e.target.checked; update(); });
  $('#need-ship').addEventListener('change', (e) => { S.ship = e.target.checked; update(); });
  $$('[data-calc]').forEach((a) => a.addEventListener('click', () => tab(a.dataset.calc)));

  /* ---------- каталог ---------- */
  const CATS = [['all', 'Все'], ['gidro', 'Гидроизоляция'], ['teplo', 'Теплоизоляция'], ['voron', 'Воронки и аэраторы'], ['krepezh', 'Крепёж'], ['geo', 'Сетки и геоматериалы'], ['kley', 'Клей и герметик'], ['kompl', 'Комплектующие'], ['gazo', 'Газоблок'], ['terra', 'Потолки']];
  const cart = new Map();
  let cat = 'all', q = '', lim = 12;
  const IMG = {}, pics = $$('#goods img');
  CATALOG.filter((p) => p.f).forEach((p, n) => { IMG[p.f] = pics[n].getAttribute('src'); });
  const list = $('#goods'), more = $('#more'), byId = new Map(CATALOG.map((p) => [p.i, p]));
  $('#cats').innerHTML = CATS.map(([k, n]) => `<button type="button" data-cat="${k}" aria-pressed="${k === cat}">${n}</button>`).join('');
  const MIX = { teplo: 0, gidro: 1, voron: 2, krepezh: 3, gazo: 4, geo: 5, kompl: 6, kley: 7, terra: 8 };
  const seen = {}; CATALOG.forEach((p) => { seen[p.c] = (seen[p.c] || 0) + 1; p.o = seen[p.c] * 10 + MIX[p.c]; });
  const mixed = [...CATALOG].sort((a, b) => a.o - b.o);
  const price = (p) => (p.p ? `<b>${rub(p.p, 2)}</b> <span>за ${p.u}</span>` : '<b>Цена по запросу</b>');
  function goods() {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const L = (cat === 'all' ? mixed : CATALOG.filter((p) => p.c === cat)).filter((p) => words.every((w) => p.n.toLowerCase().includes(w)));
    list.innerHTML = L.slice(0, lim).map((p) => {
      const n = cart.get(p.i) || 0;
      return `<li data-id="${p.i}">${p.f ? `<img src="${IMG[p.f]}" alt="" loading="lazy" width="180" height="180">` : '<div class="noimg"></div>'}<h3>${esc(p.n)}</h3><p>${price(p)}</p>${n ? qty(n) : '<button type="button" class="add" data-add>В заявку</button>'}</li>`;
    }).join('');
    $('#none').hidden = L.length > 0;
    more.hidden = L.length <= lim; more.textContent = `Показать ещё ${Math.min(12, L.length - lim)} из ${L.length - lim}`;
  }
  const qty = (n) => `<div class="qty"><button type="button" data-q="-1" aria-label="Меньше">−</button><input inputmode="numeric" aria-label="Количество" value="${n}"><button type="button" data-q="1" aria-label="Больше">+</button></div>`;
  function put(id, n) {
    n > 0 ? cart.set(id, Math.min(n, 99999)) : cart.delete(id);
    const li = $(`li[data-id="${id}"]`, list);
    if (li) { const old = $('.qty,.add', li), t = document.createElement('div'); t.innerHTML = n > 0 ? qty(cart.get(id)) : '<button type="button" class="add" data-add>В заявку</button>'; old.replaceWith(t.firstChild); }
    preview();
  }
  list.addEventListener('click', (e) => {
    const li = e.target.closest('li'); if (!li) return; const id = +li.dataset.id;
    if (e.target.closest('[data-add]')) { put(id, 1); const b = $('[data-q="1"]', li); b && b.focus({ preventScroll: true }); }
    const b = e.target.closest('[data-q]'); if (b) { const d = b.dataset.q; put(id, (cart.get(id) || 0) + +d); const f = $(`[data-q="${d}"],.add`, li); f && f.focus({ preventScroll: true }); }
  });
  list.addEventListener('change', (e) => { if (e.target.matches('.qty input')) put(+e.target.closest('li').dataset.id, Math.max(0, parseInt(e.target.value, 10) || 0)); });
  $('#cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; lim = 12; $$('#cats button').forEach((x) => x.setAttribute('aria-pressed', x === b)); goods(); });
  $('#find').addEventListener('input', (e) => { q = e.target.value; lim = 12; goods(); });
  more.addEventListener('click', () => { lim += 12; goods(); });

  /* ---------- заявка ---------- */
  let attached = false;
  const form = $('#form'), bar = $('.bar'), topic = $('#topic');
  function preview() {
    const items = [...cart].map(([id, n]) => ({ p: byId.get(id), n }));
    const sum = items.reduce((a, { p, n }) => a + p.p * n, 0);
    let h = '';
    if (attached && result) h += `<li><span>${esc(result.title)}, ${num(result.area)} м²<small>${esc(result.size)}</small></span><b>≈ ${rub(S.work ? result.total : result.mat)}</b><button type="button" data-drop="calc" aria-label="Убрать расчёт">×</button></li>`;
    h += items.map(({ p, n }) => `<li><span>${esc(p.n)}<small>${n} ${short(p.u)}</small></span><b>${p.p ? rub(p.p * n) : 'по запросу'}</b><button type="button" data-drop="${p.i}" aria-label="Убрать товар">×</button></li>`).join('');
    $('#pack').innerHTML = h; $('.pack').hidden = !h;
    const n = items.length + (attached ? 1 : 0), all = sum + (attached && result ? (S.work ? result.total : result.mat) : 0);
    bar.classList.toggle('on', n > 0);
    $('#bar-text').textContent = `В заявке ${n} ${plural(n, 'позиция', 'позиции', 'позиций')}` + (all ? `, ≈\u00a0${rub(all)}` : '');
  }
  $('#pack').addEventListener('click', (e) => { const b = e.target.closest('[data-drop]'); if (!b) return; if (b.dataset.drop === 'calc') { attached = false; preview(); } else put(+b.dataset.drop, 0); });
  $('#attach').addEventListener('click', () => { attached = true; topic.value = S.work ? 'Материалы и монтаж под ключ' : 'Материалы'; preview(); go('#zayavka'); });
  const go = (s) => $(s).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  $$('[data-topic]').forEach((b) => b.addEventListener('click', () => { topic.value = b.dataset.topic; go('#zayavka'); }));

  function text() {
    const f = new FormData(form), L = ['Здравствуйте! Заявка с сайта ЦСР Перспектива.'];
    if (f.get('name')) L.push('Имя: ' + f.get('name'));
    if (f.get('phone')) L.push('Телефон: ' + f.get('phone'));
    L.push('Что нужно: ' + topic.value);
    if (attached && result) {
      L.push('', `Расчёт: ${result.title}, ${num(result.area)} м² (${result.size})`);
      result.rows.forEach((r) => L.push(`• ${r.name}: ${num(r.qty)} ${short(r.unit)}`));
      L.push(`Материалы ≈ ${rub(result.mat)}`);
      if (S.work) L.push(result.work ? `Монтаж ≈ ${rub(result.work)}` : 'Нужен монтаж'); if (S.ship) L.push('Нужна доставка');
    }
    if (cart.size) { L.push('', 'Товары:'); cart.forEach((n, id) => { const p = byId.get(id); L.push(`• ${p.n}: ${n} ${short(p.u)}`); }); }
    if (f.get('note')) L.push('', 'Комментарий: ' + f.get('note'));
    return L.join('\n');
  }
  const phone = $('#phone');
  phone.addEventListener('input', () => {
    if (phone.selectionStart !== phone.value.length) return;
    let d = phone.value.replace(/\D/g, ''); if (!d) { phone.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    phone.value = '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? '-' + d.slice(7, 9) : '') + (d.length > 9 ? '-' + d.slice(9, 11) : '');
  });
  const state = $('#state');
  const say = (t, ok) => { state.textContent = t; state.className = 'state ' + (ok ? 'ok' : 'bad'); state.hidden = false; };
  const bad = (el, t) => { el.setAttribute('aria-invalid', 'true'); say(t); el.focus(); return false; };
  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); });
  function valid() {
    if (form.elements.name.value.trim().length < 2) return bad(form.elements.name, 'Напишите, как к вам обращаться.');
    if (phone.value.replace(/\D/g, '').length !== 11) return bad(phone, 'Проверьте телефон: нужно 11 цифр.');
    if (!form.elements.agree.checked) return bad(form.elements.agree, 'Отметьте согласие на обработку данных.');
    return true;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!valid()) return;
    if (location.protocol === 'file:' || window.MOCK) { say('Это макет. На рабочем сайте заявка уйдёт менеджеру, а сейчас её можно отправить в WhatsApp или на почту.', true); return; }
    const btn = $('#send'); btn.disabled = true; btn.textContent = 'Отправляем…';
    const body = new FormData(form); body.append('text', text());
    try {
      const r = await fetch(SITE.endpoint, { method: 'POST', body }), j = await r.json();
      if (!r.ok || !j.ok) throw 0;
      say('Заявка у менеджера. Перезвоним в рабочее время: пн–пт с 9:00 до 18:00.', true);
      form.reset(); attached = false; [...cart.keys()].forEach((id) => put(id, 0)); preview();
    } catch (_) { say('Заявка не ушла: нет связи с сервером. Отправьте её в WhatsApp или на почту, текст уже готов.'); }
    btn.disabled = false; btn.textContent = 'Отправить заявку';
  });
  $('#to-wa').addEventListener('click', (e) => { e.currentTarget.href = `https://wa.me/${SITE.whatsapp}?text=` + encodeURIComponent(text()); });
  $('#to-mail').addEventListener('click', (e) => { e.currentTarget.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Заявка с сайта: ' + topic.value)}&body=${encodeURIComponent(text())}`; });
  $('#to-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text()); say('Текст заявки скопирован, вставьте его в любой мессенджер.', true); }
    catch (_) { say('Браузер не дал скопировать. Отправьте заявку в WhatsApp или на почту.'); }
  });

  const formSeen = new IntersectionObserver(([e]) => bar.classList.toggle('near', e.isIntersecting)); formSeen.observe($('#zayavka'));
  // итог всегда под рукой, пока крутят ползунки на телефоне
  let inForm = false, inBill = false;
  const live = () => { const on = inForm && !inBill; $('.live').classList.toggle('on', on); document.body.classList.toggle('calc-on', on); };
  new IntersectionObserver(([e]) => { inForm = e.isIntersecting; live(); }, { rootMargin: '-30% 0px -30% 0px' }).observe($('.calc-left'));
  new IntersectionObserver(([e]) => { inBill = e.isIntersecting; live(); }, { rootMargin: '0px 0px -140px 0px' }).observe($('.sum'));

  // первый экран уже на месте: заранее берём остальные большие фото, чтобы при быстрой прокрутке не было пустот
  const early = () => $$('.cmp img, .sol-bg img, .lens img, .serv img').forEach((i) => { i.loading = 'eager'; });
  if (document.readyState === 'complete') early(); else addEventListener('load', early);

  fields(); update(); goods(); preview();
})();
