(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;

  const enter = $('.enter'), fly = $('.stage__fly');
  if (enter && !calm) {
    const stage = $('.stage'), pic = $('.stage__out'), first = $('img', pic), ctx = fly.getContext('2d', { alpha: false });
    const snow = $('.stage__snow'), hero = $('.hero'), room = $('.room');
    const F = { x: .3176, y: .5994 }, W = { x: .335, y: .512, w: .205, h: .4 }, SNOW = '#edf3fa';
    const GLASS = [
      [207, 255, 590, 180, 578, 803, 193, 768], [636, 165, 778, 140, 928, 168, 920, 835, 620, 808],
      [970, 175, 1110, 200, 1245, 262, 1238, 862, 960, 842], [1285, 290, 1583, 448, 1580, 888, 1278, 872],
      [215, 918, 542, 940, 527, 1580, 197, 1578], [618, 922, 918, 937, 905, 1608, 603, 1606],
      [960, 940, 1237, 965, 1228, 1606, 948, 1608], [1295, 995, 1555, 1012, 1548, 1584, 1290, 1583],
    ].map((p) => p.map((v, i) => i % 2 ? (440 + v / 3) / 1438 : (560 + v / 3) / 2560));
    let house, inner, m, shown = false;

    const measure = () => {
      const w = fly.clientWidth, h = fly.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
      const css = getComputedStyle(stage), part = matchMedia('(max-width: 500px)').matches;
      const box = pic.getBoundingClientRect(), at = stage.getBoundingClientRect();
      const W0 = part ? box.width / .58008 : box.width, l = box.left - at.left - (part ? W0 * .1 : 0);
      const H0 = W0 * 1438 / 2560;
      m = { w, h, d, W0, H0, part, fx: l + F.x * W0, fy: F.y * H0, max: Math.max(w / (W0 * .039), h / (H0 * .159)) * 1.15, run: enter.offsetHeight - parseFloat(css.height) };
      m.i0 = Math.min(1, Math.max(W.w * W0 / w, W.h * H0 / h) * 1.12);
      if (fly.width !== Math.round(w * d) || fly.height !== Math.round(h * d)) { fly.width = Math.round(w * d); fly.height = Math.round(h * d); }
    };
    const put = (img, x, y, w, h) => {
      const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(m.w, x + w), y1 = Math.min(m.h, y + h);
      if (x1 <= x0 || y1 <= y0) return;
      const kx = img.width / w, ky = img.height / h;
      ctx.drawImage(img, (x0 - x) * kx, (y0 - y) * ky, (x1 - x0) * kx, (y1 - y0) * ky, x0, y0, x1 - x0, y1 - y0);
    };
    const inside = (cx, cy, q) => {
      const bw = m.w * q, bh = m.h * q, k = Math.max(bw / inner.width, bh / inner.height), w = inner.width * k, h = inner.height * k;
      put(inner, cx - bw / 2 - (w - bw) * .62, cy - bh / 2 - (h - bh) * .22, w, h);
    };
    const paint = (p) => {
      const z = clamp((p - .06) / .7, 0, inner ? 1 : .3), ez = z * z * (3 - 2 * z), s = Math.pow(m.max, ez);
      const gx = mix(m.fx, m.w / 2, step(.1, .8, z)), gy = mix(m.fy, m.h / 2, step(.1, .8, z));
      const x = gx - F.x * m.W0 * s, y = gy - F.y * m.H0 * s, w = m.W0 * s, h = m.H0 * s;
      const full = step(.8, .97, z);
      ctx.setTransform(m.d, 0, 0, m.d, 0, 0);
      ctx.globalAlpha = 1;
      if (full < 1) {
        ctx.fillStyle = SNOW;
        ctx.fillRect(0, 0, m.w, m.h);
        put(house, m.part ? x + w * .1 : x, y, m.part ? w * .58008 : w, h);
        const y0 = y + h * .86, y1 = y + h;
        if (y0 < m.h) {
          const g = ctx.createLinearGradient(0, y0, 0, y1);
          g.addColorStop(0, 'rgba(237,243,250,0)');
          g.addColorStop(1, SNOW);
          ctx.fillStyle = g;
          ctx.fillRect(0, y0, m.w, m.h - y0);
        }
      }
      if (!inner) return;
      const i = Math.min(1, m.i0 * s), k = m.i0 < 1 ? (1 - i) / (1 - m.i0) : 0;
      const cx = m.w / 2 + (x + W.x * w - m.w / 2) * k, cy = m.h / 2 + (y + W.y * h - m.h / 2) * k;
      const q = i * (1 + .06 * step(.7, 1, p)), see = step(1.15, 2.6, s);
      if (see > 0 && full < 1) {
        ctx.save();
        ctx.beginPath();
        GLASS.forEach((g) => {
          for (let n = 0; n < g.length; n += 2) ctx[n ? 'lineTo' : 'moveTo'](x + g[n] * w, y + g[n + 1] * h);
          ctx.closePath();
        });
        ctx.clip();
        ctx.globalAlpha = see;
        inside(cx, cy, q);
        ctx.restore();
      }
      if (full > 0) { ctx.globalAlpha = full; inside(cx, cy, q); }
    };
    const draw = () => {
      const p = clamp(stage.offsetTop / m.run), move = p > .004 && !!house;
      if (move) paint(p);
      if (move !== shown) { shown = move; fly.style.visibility = move ? 'visible' : 'hidden'; pic.style.visibility = move ? 'hidden' : ''; }
      const a = 1 - step(.03, .15, p);
      for (const el of [hero, snow]) { el.style.opacity = a; el.style.visibility = a < .02 ? 'hidden' : ''; }
      const b = step(.76, .88, p);
      room.style.opacity = b;
      room.style.visibility = b > .02 ? 'visible' : 'hidden';
      room.style.transform = `translateY(${(1 - b) * 24}px)`;
    };
    let on = false;
    const tick = () => { if (!on) { on = true; requestAnimationFrame(() => { on = false; draw(); }); } };
    const reset = () => { measure(); draw(); };
    const bitmap = (img) => img.decode().then(() => window.createImageBitmap ? createImageBitmap(img) : img).catch(() => img);
    const ready = () => bitmap(first).then((b) => {
      house = b;
      reset();
      const img = new Image(), ext = /\.avif/.test(first.currentSrc) ? 'avif' : 'webp';
      img.src = `img/hero/room${m.part ? '-m' : ''}.${ext}`;
      return bitmap(img);
    }).then((b) => { if (b.width) { inner = b; draw(); } });
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', reset);
    reset();
    if (first.complete && first.naturalWidth) ready(); else first.addEventListener('load', ready, { once: true });
  }

  const digits = (v) => v.replace(/\D/g, '');
  const body = (v) => {
    const d = digits(v.replace(/^\s*(\+\s*7|8(?=[\s(\-]|\d{10}))/, ''));
    return (d.length > 10 && /^[78]/.test(d) ? d.slice(1) : d).slice(0, 10);
  };
  const pretty = (d) => '+7 ' + [d.slice(0, 3), d.slice(3, 6)].filter(Boolean).join(' ') + (d.length > 6 ? '-' + d.slice(6, 8) : '') + (d.length > 8 ? '-' + d.slice(8, 10) : '');
  $$('.ask').forEach((form) => {
    const tel = $('input[type=tel]', form), err = $('.ask__err', form), id = 'e' + Math.random().toString(36).slice(2, 8);
    err.id = id;
    tel.setAttribute('aria-describedby', id);
    tel.addEventListener('focus', () => { if (!tel.value) tel.value = '+7 '; });
    tel.addEventListener('blur', () => { if (!body(tel.value)) tel.value = ''; });
    tel.addEventListener('input', () => {
      const end = tel.selectionStart === tel.value.length;
      const d = body(tel.value);
      if (end || d.length > 9) tel.value = pretty(d);
      tel.removeAttribute('aria-invalid');
      err.textContent = '';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = body(tel.value);
      if (d.length < 10) {
        tel.setAttribute('aria-invalid', 'true');
        err.textContent = d ? 'В номере не хватает цифр' : 'Впишите телефон, чтобы мы перезвонили';
        tel.focus();
        return;
      }
      tel.value = pretty(d);
      let off = $('.ask__off', form);
      if (!off) {
        off = document.createElement('p');
        off.className = 'ask__off';
        off.setAttribute('role', 'status');
        form.append(off);
      }
      off.innerHTML = 'Приём заявок с сайта ещё не подключён. Позвоните: <a href="tel:+79216801070">+7 921 680-10-70</a>';
    });
  });

  $$('a[href="#zayavka"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const box = $('#zayavka');
    box.scrollIntoView({ block: 'start' });
    const tel = $('input[type=tel]', box);
    tel.focus({ preventScroll: true });
    const over = tel.getBoundingClientRect().bottom + 100 - innerHeight;
    if (over > 0) scrollBy(0, over);
  }));

  const shots = $$('.price__pic img');
  $$('.price details').forEach((d, i) => d.addEventListener('toggle', () => {
    if (d.open) shots.forEach((s, k) => s.classList.toggle('is-on', k === i));
  }));

  const quiz = $('.quiz');
  if (quiz) {
    const form = $('form', quiz), steps = $$('.quiz__step', quiz), last = steps.length - 1, tel = $('input[type=tel]', quiz);
    const bar = $('.quiz__bar', quiz), at = $('.quiz__at', quiz), logs = $$('.quiz__logs i', quiz), sum = $('.quiz__sum', quiz);
    const back = $('.quiz__back', quiz), next = $('.quiz__next', quiz), file = $('input[type=file]', quiz), names = $('.quiz__files', quiz);
    const dia = $$('[data-kind]', quiz), pics = $$('.quiz__pic img', quiz), passed = new Set();
    let now = 0, edit = false, tapped = -1e4, wait;

    const val = (n) => { const i = $(`[name=${n}]:checked`, form); return i ? i.value : ''; };
    const answers = () => [
      ['Сруб', val('kind'), val('diameter')], ['Размер', val('area'), val('floors')], ['Внутри', val('rooms'), val('layout')],
      ['Фундамент', val('base')], ['Стройка', val('place'), form.elements.address.value.trim()],
      ['План', [...file.files].map((f) => f.name).join(', ') || val('sample')],
    ].map(([k, ...v]) => [k, v.filter(Boolean).join(', ')]);
    const groups = () => $$('[data-group]', steps[now]).filter((g) => !g.dataset.kind || g.classList.contains('is-on'));
    const full = () => { const g = groups(); return g.length > (now ? 0 : 1) && g.every((x) => $('input:checked', x)); };
    const shot = (n) => [
      { 'Оцилиндровка': 'log-cyl', 'Ручная рубка': 'log-hand' }[val('kind')] || 'm-ends', val('floors') === '1 этаж' ? 'w-brown' : 'w-panorama',
      'room', 'w-balcony', 'm-ship', 'plan', 'w-terrace',
    ][n];
    const load = (n) => {
      const img = pics.find((p) => p.dataset.shot === shot(n));
      if (!img.srcset) { img.sizes = '(max-width:820px) 110vw, 60vw'; img.srcset = img.dataset.set; }
      return img;
    };
    let near = false;
    const show = () => {
      if (!near) return;
      const img = load(now);
      img.decode().catch(() => {}).then(() => { if (img === load(now)) pics.forEach((p) => p.classList.toggle('is-on', p === img)); });
      if (now < last) load(now + 1);
    };
    const draw = () => {
      const list = answers();
      dia.forEach((d) => d.classList.toggle('is-on', d.dataset.kind === val('kind')));
      at.textContent = now === last ? 'Последний шаг' : `Вопрос ${now + 1} из 6`;
      logs.forEach((l, i) => l.classList.toggle('is-on', i < now || (i === now && !!list[i][1])));
      back.hidden = !now || edit;
      next.hidden = now === last;
      const empty = now < last && !list[now][1];
      next.textContent = edit ? 'Готово' : empty ? 'Пропустить' : 'Дальше';
      next.classList.toggle('is-skip', empty && !edit);
      file.parentElement.classList.toggle('is-picked', file.files.length > 0);
      if (now === last) sum.replaceChildren(...list.flatMap(([k, v], i) => {
        if (!v) return [];
        const li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button';
        b.dataset.to = i;
        b.append(...[['span', k], ['b', v], ['i', 'Изменить']].map(([t, s]) => Object.assign(document.createElement(t), { textContent: s })));
        li.append(b);
        return [li];
      }));
      show();
    };
    const seen = (el, gap = 16) => {
      const over = el.getBoundingClientRect().bottom + gap + $('.bar').offsetHeight - innerHeight;
      if (over > 0) scrollBy(0, over);
    };
    const go = (n) => {
      clearTimeout(wait);
      if (now < last && full()) passed.add(now);
      now = n;
      if (n === last) edit = false;
      steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
      const off = $('.ask__off', form);
      if (off) off.remove();
      draw();
      seen(n === last ? tel : next, n === last ? 60 : 16);
      const up = bar.getBoundingClientRect().top - $('.head').offsetHeight - 16;
      if (up < 0) scrollBy(0, up);
      (n === last ? tel : $('h3', steps[n])).focus({ preventScroll: true });
    };
    const forward = () => go(edit ? last : now + 1);

    form.addEventListener('pointerdown', () => { tapped = performance.now(); });
    form.addEventListener('change', (e) => {
      const { name } = e.target;
      if (name === 'kind') { $$('[name=diameter]', form).forEach((i) => { i.checked = false; }); passed.delete(0); }
      if (name === 'files' && file.files.length) $('[name=sample]', form).checked = false;
      if (name === 'sample') file.value = '';
      if (name === 'files' || name === 'sample') {
        names.textContent = [...file.files].map((f) => f.name).join(', ');
        if (file.files.length) names.append(Object.assign(document.createElement('button'), { type: 'button', textContent: 'Убрать' }));
      }
      draw();
      if (name === 'kind') seen(next);
      clearTimeout(wait);
      const g = groups();
      if (e.target.type === 'radio' && performance.now() - tapped < 900 && full() && !('stay' in g[0].dataset) && (g.length === 1 || !passed.has(now))) wait = setTimeout(forward, 320);
    });
    form.elements.address.addEventListener('input', draw);
    names.addEventListener('click', (e) => { if (e.target.closest('button')) { file.value = ''; names.textContent = ''; draw(); file.focus(); } });
    sum.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { edit = true; go(+b.dataset.to); } });
    next.addEventListener('click', forward);
    back.addEventListener('click', () => go(now - 1));
    form.addEventListener('submit', (e) => {
      if (now === last) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      forward();
    }, true);

    quiz.classList.add('is-live');
    steps[0].classList.add('is-on');
    draw();
    new IntersectionObserver((list, o) => { if (list.some((i) => i.isIntersecting)) { near = true; o.disconnect(); show(); } }, { rootMargin: '900px' }).observe(quiz);
  }

  const P = window.PROJECTS, LIVE = window.LIVE;
  if (P && $('#pro-r')) {
    const r = $('#pro-r'), img = $('#pro-img'), row = $('#pro-v'), cap = $('#pro-c'), ask = $('.pro .ask'), stage = $('.pro__stage');
    const NAMES = { live: 'Живое фото', f1: 'План 1 этажа', f2: 'План 2 этажа', v1: 'Вид дома', v2: 'С другой стороны' };
    let view = 'v1', wait;
    r.max = P.length - 1;
    const set = (p, k) => k === 'live' ? [`img/${p.l}-600.webp 600w`, `img/${p.l}-1000.webp 1000w`] : [`img/p/${p.k}-${k}-s.webp 900w`, `img/p/${p.k}-${k}.webp 1600w`];
    const cards = Object.keys(NAMES).map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.view = k;
      b.className = k === 'live' ? 'is-live' : '';
      b.innerHTML = `<img loading="lazy" width="480" height="360" alt=""><b>${NAMES[k]}</b><small></small>`;
      row.append(b);
      return b;
    });
    const fill = () => {
      const p = P[+r.value];
      cards.forEach((b) => {
        const k = b.dataset.view, pic = $('img', b), src = k === 'live' ? `img/${p.l}-600.webp` : `img/p/${p.k}-${k}-t.webp`;
        b.hidden = k === 'f2' && p.f === 1;
        if (!b.hidden && pic.getAttribute('src') !== src) pic.src = src;
        $('small', b).textContent = k === 'live' ? 'Похожий дом: ' + LIVE[p.l] : p.n;
      });
    };
    const draw = () => {
      const p = P[+r.value];
      if (view === 'f2' && p.f === 1) view = 'f1';
      const list = set(p, view), live = view === 'live';
      if (img.dataset.now !== list[0]) { img.dataset.now = list[0]; img.srcset = list.join(); }
      img.classList.toggle('is-live', live);
      img.alt = live ? 'Построенный дом: ' + LIVE[p.l] : `${p.n}, ${NAMES[view].toLowerCase()}`;
      cap.hidden = !live;
      cap.textContent = live ? 'Живое фото похожего дома, построили мы' : '';
      $('#pro-a').textContent = String(Math.round(p.a));
      $('#pro-m').textContent = `${p.n}: ${p.s}, ${p.f === 1 ? '1 этаж' : '2 этажа'}`;
      r.setAttribute('aria-valuetext', `${p.a} квадратных метров, ${p.n}`);
      ask.dataset.from = 'Проект ' + p.n;
      cards.forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
    };
    const slide = () => {
      if (view === 'live') view = 'v1';
      draw();
      clearTimeout(wait);
      wait = setTimeout(() => {
        fill();
        [1, -1, 2].forEach((k) => {
          const p = P[+r.value + k];
          if (!p) return;
          const i = new Image();
          i.sizes = img.sizes;
          i.srcset = set(p, view === 'f2' && p.f === 1 ? 'f1' : view).join();
        });
      }, 160);
    };
    row.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      view = b.dataset.view;
      draw();
      const up = stage.getBoundingClientRect().top - $('.head').offsetHeight - 12;
      if (up < 0) scrollBy(0, up);
    });
    r.addEventListener('input', slide);
    $$('.pro__stage .arrow').forEach((b) => b.addEventListener('click', () => { r.value = +r.value + +b.dataset.step; slide(); }));
    fill();
    draw();
  }

  const lane = $('.built__lane');
  if (lane) {
    const out = $('#work'), ask = $('.built .ask');
    lane.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('button', lane).forEach((x) => x.setAttribute('aria-pressed', x === b));
      out.textContent = b.dataset.work;
      ask.dataset.from = 'Построено: ' + b.dataset.work;
    });
    $$('.built__nav button').forEach((b) => b.addEventListener('click', () => {
      const at = lane.scrollLeft + parseFloat(getComputedStyle(lane).paddingLeft), xs = $$('li', lane).map((l) => l.offsetLeft - lane.offsetLeft);
      const to = +b.dataset.dir > 0 ? xs.find((x) => x > at + 8) : [...xs].reverse().find((x) => x < at - 8);
      if (to !== undefined) lane.scrollTo({ left: to - parseFloat(getComputedStyle(lane).paddingLeft) });
    }));
  }
})();
