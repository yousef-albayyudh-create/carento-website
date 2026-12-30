{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body, $id = i => document.getElementById(i);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ---------- pointer (mouse + finger) ---------- */
  const ptr = {x: innerWidth / 2, y: innerHeight * .35, live: false};
  const setP = (x, y) => { ptr.x = x; ptr.y = y; ptr.live = true; };
  addEventListener('pointermove', e => setP(e.clientX, e.clientY), {passive: true});
  addEventListener('pointerdown', e => setP(e.clientX, e.clientY), {passive: true});
  addEventListener('touchstart', e => setP(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
  addEventListener('touchmove', e => setP(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
  addEventListener('touchend', () => setTimeout(() => { ptr.live = false; }, 700), {passive: true});

  /* ---------- cursor dot ---------- */
  const cur = $id('cur');
  if (cur) {
    let cx = 0, cy = 0;
    const cl = () => { cx += (ptr.x - cx) * .22; cy += (ptr.y - cy) * .22; cur.style.transform = `translate(${cx - 5}px,${cy - 5}px)`; requestAnimationFrame(cl); };
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) requestAnimationFrame(cl);
    document.querySelectorAll('a,button,.tk,summary').forEach(el => { el.addEventListener('pointerenter', () => cur.classList.add('big')); el.addEventListener('pointerleave', () => cur.classList.remove('big')); });
  }

  /* ---------- flowing lines that dodge the finger ---------- */
  const field = (cv, o) => {
    const ctx = cv.getContext('2d'), f = {on: true, rows: [], W: 0, H: 0};
    const build = () => {
      const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
      f.W = r.width; f.H = r.height; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.max(6, Math.round(f.H / o.gap)), st = f.W < 600 ? 10 : 14, m = Math.ceil(f.W / st) + 2;
      f.st = st; f.rows = Array.from({length: n}, () => ({off: new Float32Array(m), vel: new Float32Array(m)}));
    };
    const ro = new ResizeObserver(build); ro.observe(cv);
    new IntersectionObserver(es => { f.on = es[0].isIntersecting; }).observe(cv.parentElement);
    f.draw = t => {
      const r = cv.getBoundingClientRect(), px = ptr.live ? ptr.x - r.left : -1e4, py = ptr.live ? ptr.y - r.top : -1e4, n = f.rows.length;
      ctx.clearRect(0, 0, f.W, f.H); ctx.lineWidth = o.w; ctx.strokeStyle = o.c;
      f.rows.forEach((row, i) => {
        const y0 = (i + .5) * f.H / n; ctx.beginPath();
        for (let j = 0; j < row.off.length; j++) {
          const x = j * f.st, wv = Math.sin(x * .005 + t * .0005 * o.s + i * .5) * o.a + Math.sin(x * .012 - t * .00035 + i * 1.3) * o.a * .35;
          const dx = x - px, dy = y0 + wv - py, dd = Math.hypot(dx, dy);
          const tg = dd < o.r ? (dy >= 0 ? 1 : -1) * (1 - dd / o.r) ** 2 * o.p : 0;
          row.vel[j] = (row.vel[j] + (tg - row.off[j]) * .09) * .84; row.off[j] += row.vel[j];
          const y = y0 + wv + row.off[j]; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      });
    };
    return f;
  };
  const fields = [['hl', {gap: 30, a: 14, s: .8, r: 150, p: 44, w: .8, c: 'rgba(17,17,17,.13)'}], ['bl', {gap: 34, a: 16, s: 1, r: 160, p: 46, w: 1, c: 'rgba(17,17,17,.16)'}], ['al', {gap: 30, a: 14, s: .8, r: 150, p: 44, w: .8, c: 'rgba(17,17,17,.13)'}]]
    .filter(([id]) => $id(id)).map(([id, o]) => field($id(id), o));
  const loop = t => { if (!document.hidden && !body.classList.contains('open')) fields.forEach(f => f.on && f.draw(t)); requestAnimationFrame(loop); };
  still ? requestAnimationFrame(() => fields.forEach(f => f.draw(0))) : requestAnimationFrame(loop);

  /* ---------- Abu Muftah: turns, looks at your finger, waves, talks ---------- */
  const amG = $id('am');
  if (amG && window.makeAbuMuftah) {
    const A = makeAbuMuftah(amG), bub = $id('bub'), hit = $id('amhit'), svg = amG.ownerSVGElement;
    const lines = (bub.dataset.lines || 'هلا والله… أنا أبو مفتاح!|قارن العروض قبل ما تحجز.|صوّر السيارة عند الاستلام، تحفظ حقك.|الشروط مكتوبة قدامك قبل الحجز.|اسحبني بعيونك… أقصد بإصبعك!').split('|');
    let waveTo = 0, talkTo = 0, li = 0, nextAuto = 1.4, face = -1, rot = 0, ex = 0, ey = 0;
    const say = now => { bub.textContent = lines[li++ % lines.length]; bub.classList.add('show'); waveTo = now + 1.8; talkTo = now + 1.6; clearTimeout(say.h); say.h = setTimeout(() => bub.classList.remove('show'), 3200); };
    hit.addEventListener('click', () => say(performance.now() / 1000));
    const am = ms => {
      const t = ms / 1000, r = svg.getBoundingClientRect();
      if (!still && t > nextAuto) { say(t); nextAuto = t + 10; }
      const hx = r.left + r.width / 2, hy = r.top + r.height * .2;
      const dx = ptr.x - hx, dy = ptr.y - hy;
      if (dx < -40) face = -1; else if (dx > 40) face = 1;
      rot += (clamp(dy / 320, -1, 1) * 9 - rot) * .12;
      ex += (clamp(Math.abs(dx) / 260, 0, 1) * 4 - ex) * .15; ey += (clamp(dy / 260, -1, 1) * 3 - ey) * .15;
      const wave = t < waveTo;
      pose(A, {x: 0, y: 0, s: 1, face, t, aF: wave ? 142 + Math.sin(t * 12) * 11 : -6 + Math.sin(t * 1.4) * 3, talk: t < talkTo});
      A.head.setAttribute('transform', `translate(0,-314) rotate(${rot},0,40)`);
      if (!A.eyes.getAttribute('transform')) A.eyes.setAttribute('transform', `translate(${ex},${ey})`);
      requestAnimationFrame(am);
    };
    requestAnimationFrame(am);
  }

  /* ---------- nav + menu ---------- */
  const nav = $id('nav'), mb = $id('mb'), menu = $id('menu');
  const setMenu = on => { body.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'إغلاق القائمة' : 'فتح القائمة'); menu.setAttribute('aria-hidden', !on); };
  mb.addEventListener('click', () => setMenu(!body.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { setMenu(false); mb.focus(); } });

  /* ---------- intro: words light up as you scroll ---------- */
  const say = $id('say');
  if (say) {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const fr = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(s => { if (!s) return; if (/^\s+$/.test(s)) fr.append(s); else { const sp = document.createElement('span'); sp.className = 'wd'; sp.textContent = s; fr.append(sp); } }); c.replaceWith(fr); }
      else walk(c);
    });
    if (!still) walk(say);
  }
  const wds = say ? [...say.querySelectorAll('.wd')] : [];

  /* ---------- exploded car ---------- */
  const xp = $id('how'), stage = $id('stage');
  const pcs = stage ? [...stage.querySelectorAll('.pc')] : [], lbs = stage ? [...stage.querySelectorAll('.lb')] : [];
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;

  /* ---------- big words ---------- */
  const band = $id('band'), big = band ? [...band.querySelectorAll('.big3 span')] : [];

  /* ---------- scroll handler ---------- */
  const dock = $id('dock'), hero = document.querySelector('.hero,.ahero');
  const onScroll = () => {
    const y = scrollY, H = innerHeight;
    nav.classList.toggle('sc', y > 20);
    if (dock) { const end = H + y > document.documentElement.scrollHeight - 420; dock.classList.toggle('on', y > (hero ? hero.offsetHeight * .6 : 300) && !end); }
    if (wds.length) { const r = say.getBoundingClientRect(), p = clamp((H * .85 - r.top) / (r.height + H * .35), 0, 1), k = Math.floor(p * wds.length * 1.05); wds.forEach((w, i) => w.classList.toggle('on', i < k)); }
    if (xp) {
      const r = xp.getBoundingClientRect(), p = clamp(-r.top / (r.height - H), 0, 1), q = ease(clamp(p / .7, 0, 1)), W = stage.offsetWidth;
      pcs.forEach(pc => {
        const k = pc.dataset.k;
        if (k === 'body') { pc.style.transform = `translateY(${-q * W * .03}px)`; return; }
        const x = +pc.dataset.x * W * q, yy = +pc.dataset.y * W * q, ro = +pc.dataset.r * q;
        pc.style.transform = `translate(${x}px,${yy}px) rotate(${ro}deg)`;
        if (pc.dataset.o) pc.style.opacity = clamp(q * 2.2, 0, 1);
      });
      let on = 0; lbs.forEach((l, i) => { const v = q > .55 + i * .1; l.classList.toggle('on', v); on += v; });
      $id('xn').textContent = ar(on); $id('xbar').style.transform = `scaleX(${p})`;
    }
    if (big.length) { const r = band.getBoundingClientRect(), p = clamp(1 - (r.top + r.height * .2) / H, 0, 1.4); big.forEach((s, i) => { s.style.transform = `translateX(${(1 - p) * (i % 2 ? -1 : 1) * 30}%)`; }); }
  };
  addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll); onScroll();

  /* ---------- draggable tickets ---------- */
  const tix = $id('tix');
  if (tix) {
    const place = () => { const W = tix.offsetWidth, mob = W < 640; tix.querySelectorAll('.tk').forEach((tk, i) => { if (tk.dataset.moved) return; const cs = getComputedStyle(tk); const x = mob ? [W * .02, W - tk.offsetWidth - W * .02, W * .12][i] : parseFloat(cs.getPropertyValue('--x')) * W, y = mob ? [0, 120, 240][i] : parseFloat(cs.getPropertyValue('--y')) * (big[0] ? big[0].parentElement.offsetHeight : 300); tk.style.left = Math.min(x, W - tk.offsetWidth) + 'px'; tk.style.top = y + 'px'; tk.style.transform = `rotate(${cs.getPropertyValue('--r')})`; }); };
    place(); addEventListener('resize', place);
    let z = 5;
    tix.querySelectorAll('.tk').forEach(tk => {
      let sx, sy, ox, oy, lx, vx = 0, on = false;
      tk.addEventListener('pointerdown', e => { on = true; tk.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = tk.offsetLeft; oy = tk.offsetTop; lx = e.clientX; tk.style.zIndex = ++z; tk.style.transition = 'none'; });
      tk.addEventListener('pointermove', e => { if (!on) return; vx = e.clientX - lx; lx = e.clientX; tk.dataset.moved = 1; tk.style.left = ox + e.clientX - sx + 'px'; tk.style.top = oy + e.clientY - sy + 'px'; tk.style.transform = `rotate(${clamp(vx * 1.5, -18, 18)}deg) scale(1.04)`; });
      const up = () => { if (!on) return; on = false; tk.style.transition = 'transform .5s cubic-bezier(.3,1.6,.5,1)'; tk.style.transform = `rotate(${clamp(vx, -8, 8)}deg)`; };
      tk.addEventListener('pointerup', up); tk.addEventListener('pointercancel', up);
    });
  }

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .15});
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

  const yr = $id('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
