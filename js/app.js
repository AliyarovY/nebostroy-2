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

  const P = window.PROJECTS;
  if (P && $('#pro-r')) {
    const r = $('#pro-r'), img = $('#pro-img'), side = $('#pro-v'), ask = $('.pro .ask');
    r.max = P.length - 1;
    const src = (n) => 'img/p/' + n + '.webp';
    let view = 0;
    const names = (p) => p.f === 1 ? ['Вид 1', 'Вид 2', 'План'] : ['Вид 1', 'Вид 2', '1 этаж', '2 этаж'];
    const draw = () => {
      const p = P[+r.value], list = names(p);
      view = Math.min(view, list.length - 1);
      const s = src(p.i[view]), low = s.replace('.webp', '-s.webp');
      if (img.getAttribute('src') !== s) { img.srcset = `${low} 800w,${s} 1280w`; img.src = s; }
      img.alt = p.n + ', ' + list[view];
      $('#pro-a').textContent = String(Math.round(p.a));
      $('#pro-m').textContent = `${p.n}: ${p.s}, ${p.f === 1 ? '1 этаж' : '2 этажа'}`;
      r.setAttribute('aria-valuetext', `${p.a} квадратных метров, ${p.n}`);
      ask.dataset.from = 'Проект ' + p.n;
      side.innerHTML = list.map((t, i) => `<button type="button" aria-pressed="${i === view}" data-i="${i}">${t}</button>`).join('');
    };
    side.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { view = +b.dataset.i; draw(); $$('button', side)[view].focus(); } });
    let wait;
    const near = () => { clearTimeout(wait); wait = setTimeout(() => [1, -1, 2].forEach((k) => {
      const p = P[+r.value + k];
      if (p) { const i = new Image(); i.sizes = img.sizes; i.srcset = `${src(p.i[0]).replace('.webp', '-s.webp')} 800w,${src(p.i[0])} 1280w`; }
    }), 250); };
    r.addEventListener('input', () => { view = 0; draw(); near(); });
    $$('.pro__stage .arrow').forEach((b) => b.addEventListener('click', () => { r.value = +r.value + +b.dataset.step; view = 0; draw(); near(); }));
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
