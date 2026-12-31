{
  const car = (dmg) => `<svg viewBox="0 0 120 64"><rect x="0" y="0" width="120" height="64" rx="10" fill="#F4F1EC"/><path d="M14 46 Q12 32 26 30 L40 16 Q44 12 52 12 L72 12 Q80 12 86 18 L98 30 Q110 32 108 46 Z" fill="#8E8E93"/><path d="M44 18 L56 18 L56 30 L34 30 Z M62 18 L74 18 L90 30 L62 30Z" fill="#fff"/><circle cx="36" cy="46" r="8" fill="#1D1D1F"/><circle cx="86" cy="46" r="8" fill="#1D1D1F"/>${dmg ? '<circle cx="66" cy="38" r="9" fill="none" stroke="#F57F40" stroke-width="3"/>' : ''}</svg>`;
  const S = ['الأمام', 'الخلف', 'الجانب الأيمن', 'الجانب الأيسر', 'الباب الخلفي الأيسر', 'العدّاد والوقود', 'المقاعد'];
  const shots = document.getElementById('shots');
  if (shots) shots.innerHTML = S.map((s, i) => i === 4
    ? `<div class="shot new">${car(1)}${s}<em>خدش جديد</em></div>`
    : `<div class="shot">${car(0)}${s}</div>`).join('') + '<div class="shot" style="display:flex;align-items:center;justify-content:center;font-weight:700;color:#E5672A">قبل ↔ بعد</div>';
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .12});
  document.querySelectorAll('.band h2,.band .lead,.steps li,.pain,.board,.feat div,.how,.char,details,.vals2 div,.vm div,.road li,.story p').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });
  setTimeout(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')), 4000);

  /* ---- interactive flowing lines ---- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ptr = {x: -1e4, y: -1e4};
  const setP = (x, y) => { ptr.x = x; ptr.y = y; };
  addEventListener('pointermove', e => setP(e.clientX, e.clientY), {passive: true});
  addEventListener('pointerdown', e => setP(e.clientX, e.clientY), {passive: true});
  addEventListener('touchstart', e => { const t = e.touches[0]; setP(t.clientX, t.clientY); }, {passive: true});
  addEventListener('touchmove', e => { const t = e.touches[0]; setP(t.clientX, t.clientY); }, {passive: true});
  addEventListener('touchend', () => setTimeout(() => setP(-1e4, -1e4), 600), {passive: true});
  document.addEventListener('pointerleave', () => setP(-1e4, -1e4));

  const field = (cv, o) => {
    const ctx = cv.getContext('2d');
    const f = {cv, on: true, W: 0, H: 0, rows: []};
    const build = () => {
      const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
      f.W = r.width; f.H = r.height; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.max(8, Math.round(f.H / o.gap)), step = f.W < 600 ? 10 : 14, m = Math.ceil(f.W / step) + 2;
      f.step = step; f.rows = Array.from({length: n}, () => ({off: new Float32Array(m), vel: new Float32Array(m)}));
    };
    const ro = new ResizeObserver(build); ro.observe(cv);
    f.draw = t => {
      const r = cv.getBoundingClientRect(), px = ptr.x - r.left, py = ptr.y - r.top, R = o.r, n = f.rows.length;
      ctx.clearRect(0, 0, f.W, f.H); ctx.lineWidth = o.w; ctx.strokeStyle = o.c;
      f.rows.forEach((row, i) => {
        const y0 = (i + .5) * f.H / n;
        ctx.beginPath();
        for (let j = 0; j < row.off.length; j++) {
          const x = j * f.step;
          const wave = Math.sin(x * .0055 + t * .00055 * o.s + i * .55) * o.a + Math.sin(x * .013 - t * .0004 + i * 1.3) * o.a * .35;
          const dx = x - px, dy = y0 + wave - py, d = Math.hypot(dx, dy);
          let tgt = 0;
          if (d < R) { const k = (1 - d / R) ** 2; tgt = (dy >= 0 ? 1 : -1) * k * o.p; }
          row.vel[j] = (row.vel[j] + (tgt - row.off[j]) * .09) * .84; row.off[j] += row.vel[j];
          const y = y0 + wave + row.off[j];
          j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
    };
    new IntersectionObserver(es => { f.on = es[0].isIntersecting; }).observe(cv.parentElement === document.body ? document.body : cv.parentElement);
    return f;
  };
  const F = [
    ['hl', {gap: 26, a: 16, s: 1, r: 150, p: 46, w: 1.3, c: 'rgba(255,255,255,.38)'}],
    ['al', {gap: 26, a: 16, s: 1, r: 150, p: 46, w: 1.2, c: 'rgba(245,127,64,.35)'}],
    ['bgl', {gap: 34, a: 18, s: .7, r: 170, p: 40, w: 1, c: 'rgba(245,127,64,.22)'}],
    ['cl', {gap: 24, a: 14, s: 1.2, r: 140, p: 42, w: 1.2, c: 'rgba(255,255,255,.32)'}],
    ['ml', {gap: 30, a: 18, s: .9, r: 160, p: 48, w: 1.1, c: 'rgba(245,127,64,.28)'}]
  ];
  const fields = F.filter(([id]) => document.getElementById(id)).map(([id, o]) => { const f = field(document.getElementById(id), o); f.id = id; return f; });
  const body = document.body;
  const loop = t => { if (!document.hidden) fields.forEach(f => (f.id === 'ml' ? body.classList.contains('open') : f.on && !body.classList.contains('open')) && f.draw(t)); requestAnimationFrame(loop); };
  if (still) requestAnimationFrame(() => fields.forEach(f => f.draw(0))); else requestAnimationFrame(loop);

  /* ---- spotlight cards ---- */
  document.querySelectorAll('.steps li,.pain,.feat div,.char,.shot,details').forEach(el => {
    el.classList.add('sp');
    const mv = (x, y) => { const b = el.getBoundingClientRect(); el.style.setProperty('--mx', (x - b.left) + 'px'); el.style.setProperty('--my', (y - b.top) + 'px'); };
    el.addEventListener('pointermove', e => mv(e.clientX, e.clientY));
    el.addEventListener('touchmove', e => mv(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); });
  });

  /* ---- hero tilt ---- */
  const phone = document.querySelector('.phone'), hero = document.querySelector('.hero');
  if (hero && phone && !still) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = hero.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      phone.style.transform = `perspective(900px) rotate(-5deg) rotateY(${x * 14}deg) rotateX(${-y * 8}deg)`;
    });
    hero.addEventListener('pointerleave', () => { phone.style.transform = ''; });
  }

  /* ---- Abu Muftah (live character) ---- */
  const amG = document.getElementById('am');
  if (amG && window.makeAbuMuftah) {
    const A = makeAbuMuftah(amG), bub = document.getElementById('bub'), hit = document.getElementById('amhit');
    const big = amG.dataset.s ? +amG.dataset.s : .95, ax = amG.dataset.x ? +amG.dataset.x : 480, ay = amG.dataset.y ? +amG.dataset.y : 420, face = amG.dataset.face ? +amG.dataset.face : -1;
    const lines = (bub.dataset.lines || 'هلا والله… أنا أبو مفتاح!|قارن العروض قبل ما تحجز.|صوّر السيارة عند الاستلام، تحفظ حقك.|الشروط مكتوبة قدامك قبل الحجز.').split('|');
    let waveTo = 0, talkTo = 0, li = 0, nextAuto = 1.2;
    const say = (now) => { bub.textContent = lines[li++ % lines.length]; bub.classList.add('show'); waveTo = now + 1.8; talkTo = now + 1.6; clearTimeout(say.h); say.h = setTimeout(() => bub.classList.remove('show'), 3200); };
    hit && hit.addEventListener('click', () => say(performance.now() / 1000));
    const amLoop = ms => {
      const t = ms / 1000;
      if (!still && t > nextAuto) { say(t); nextAuto = t + 9; }
      const wave = t < waveTo;
      pose(A, {x: ax, y: ay, s: big, face, t, aF: wave ? 142 + Math.sin(t * 12) * 11 : -6 + Math.sin(t * 1.4) * 3, talk: t < talkTo});
      requestAnimationFrame(amLoop);
    };
    requestAnimationFrame(amLoop);
  }

  /* ---- menu ---- */
  const mb = document.getElementById('mb'), menu = document.getElementById('menu');
  const setMenu = on => { body.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'إغلاق القائمة' : 'فتح القائمة'); menu.setAttribute('aria-hidden', !on); if (on) menu.querySelector('a').focus({preventScroll: true}); };
  mb.addEventListener('click', () => setMenu(!body.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { setMenu(false); mb.focus(); } });

  /* ---- mobile dock ---- */
  const dock = document.getElementById('dock'), first = document.querySelector('.hero,.ahero');
  const dk = () => { const lim = first ? first.offsetHeight * .7 : 300, nearEnd = innerHeight + scrollY > document.documentElement.scrollHeight - 520; dock.classList.toggle('on', scrollY > lim && !nearEnd); };
  addEventListener('scroll', dk, {passive: true}); dk();

  /* ---- button ripple ---- */
  document.querySelectorAll('.btn').forEach(b => b.addEventListener('pointerdown', e => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), c = document.createElement('span');
    c.className = 'rip'; c.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(c); setTimeout(() => c.remove(), 650);
  }));

  /* ---- scroll progress ---- */
  const bar = document.getElementById('bar');
  const sc = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', sc, {passive: true}); sc();

  /* ---- exploded car on scroll ---- */
  const xp = document.getElementById('explode'), stage = document.getElementById('stage');
  if (xp && stage) {
    const pcs = [...stage.querySelectorAll('.pc')], lbs = [...stage.querySelectorAll('.lb')];
    const ez = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const xn = document.getElementById('xn'), xbar = document.getElementById('xbar');
    let tk = false;
    const draw = () => {
      tk = false;
      const r = xp.getBoundingClientRect(), p = cl(-r.top / (r.height - innerHeight), 0, 1), q = ez(cl(p / .7, 0, 1)), W = stage.offsetWidth;
      pcs.forEach(pc => {
        if (pc.dataset.k === 'body') { pc.style.transform = `translateY(${-q * W * .03}px)`; return; }
        pc.style.transform = `translate(${+pc.dataset.x * W * q}px,${+pc.dataset.y * W * q}px) rotate(${+pc.dataset.r * q}deg)`;
        if (pc.dataset.o) pc.style.opacity = cl(q * 2.2, 0, 1);
      });
      const gls = document.querySelectorAll('#gl li'); let on = 0; lbs.forEach((l, i) => { const v = q > .55 + i * .1; l.classList.toggle('on', v); if (gls[i]) gls[i].classList.toggle('on', v); on += v; });
      xn.textContent = '٠١٢٣٤'[on]; xbar.style.transform = `scaleX(${p})`;
    };
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(draw); } }, {passive: true});
    addEventListener('resize', draw); draw();
  }

  /* ---- draggable papers ---- */
  const tix = document.getElementById('tix');
  if (tix) {
    const tks = [...tix.querySelectorAll('.tk')], st = tks.map(() => ({x: 0, y: 0, r: 0, moved: false}));
    let z = 10;
    const set = (tk, o, sc = 1) => { tk.style.transform = `translate3d(${o.x}px,${o.y}px,0) rotate(${o.r}deg) scale(${sc})`; };
    const place = () => {
      const W = tix.offsetWidth, H = tix.offsetHeight;
      tks.forEach((tk, i) => {
        const o = st[i]; if (o.moved) { o.x = Math.min(o.x, W - tk.offsetWidth); return set(tk, o); }
        const w = tk.offsetWidth, mob = W < 520;
        const P = mob ? [[W - w - 6, 4, 6], [6, 92, -7], [(W - w) / 2, 190, 3]] : [[W - w - 20, 10, 7], [W * .08, 70, -8], [(W - w) / 2, 175, 3]];
        [o.x, o.y, o.r] = P[i]; o.y = Math.min(o.y, H - tk.offsetHeight); set(tk, o);
      });
    };
    tks.forEach((tk, i) => {
      const o = st[i]; let on = false, sx, sy, ox, oy, lx, vx = 0;
      tk.addEventListener('pointerdown', e => { on = true; tk.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = o.x; oy = o.y; lx = e.clientX; tk.style.zIndex = ++z; tk.style.transition = 'box-shadow .2s'; tk.style.boxShadow = '0 26px 50px rgba(80,30,0,.35)'; });
      tk.addEventListener('pointermove', e => {
        if (!on) return; vx = e.clientX - lx; lx = e.clientX; o.moved = true;
        const W = tix.offsetWidth, H = tix.offsetHeight, w = tk.offsetWidth, h = tk.offsetHeight;
        o.x = Math.max(-w * .25, Math.min(W - w * .75, ox + e.clientX - sx)); o.y = Math.max(-20, Math.min(H - h * .6, oy + e.clientY - sy));
        set(tk, {x: o.x, y: o.y, r: Math.max(-14, Math.min(14, vx * 1.2))}, 1.05);
      });
      const up = () => { if (!on) return; on = false; o.r = Math.max(-8, Math.min(8, vx)); tk.style.transition = 'transform .55s cubic-bezier(.3,1.5,.5,1),box-shadow .3s'; tk.style.boxShadow = ''; set(tk, o); };
      tk.addEventListener('pointerup', up); tk.addEventListener('pointercancel', up);
    });
    place(); addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
  }
  document.getElementById('yr').textContent = new Date().getFullYear();
}
