{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body, $id = i => document.getElementById(i);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;

  /* ---------- menu ---------- */
  const mb = $id('mb'), menu = $id('menu');
  const setMenu = on => { body.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'إغلاق القائمة' : 'فتح القائمة'); menu.setAttribute('aria-hidden', !on); };
  mb.addEventListener('click', () => setMenu(!body.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) { setMenu(false); mb.focus(); } });

  /* ---------- scroll story: the car comes apart, one piece per step ---------- */
  const story = $id('how'), stage = $id('stage');
  const pcs = stage ? [...stage.querySelectorAll('.pc')].map(el => ({el, s: +el.dataset.s, x: +el.dataset.x, y: +el.dataset.y, r: +el.dataset.r, k: el.dataset.k})) : [];
  const tags = stage ? [...stage.querySelectorAll('.tag2')] : [];
  const caps = story ? [...story.querySelectorAll('.cap')] : [];
  const bars = story ? [...story.querySelectorAll('.prog b')] : [];
  const scr = $id('scr'), N = caps.length - 1; // steps 1..5 pieces, last = finale
  let cur = 0;
  const drawStory = () => {
    const r = story.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1), W = stage.offsetWidth;
    const f = p * N; // 0..N
    pcs.forEach(o => {
      if (o.k === 'body') { o.el.style.transform = `translate3d(0,${-ease(clamp(f - 5, 0, 1)) * W * .02}px,0)`; return; }
      const q = ease(clamp(f - (o.s - 1) - .15, 0, 1));
      o.el.style.transform = `translate3d(${o.x * W * q}px,${o.y * W * q}px,0) rotate(${o.r * q}deg)`;
      o.el.style.opacity = o.k[0] === 'w' ? 1 : clamp(q * 3, 0, 1);
    });
    tags.forEach(t => t.classList.toggle('on', f >= +t.dataset.s - .1));
    const i = clamp(Math.round(f - .25), 0, N);
    if (i !== cur) { caps[cur].classList.remove('on'); caps[i].classList.add('on'); cur = i; }
    bars.forEach((b, j) => { b.style.transform = `scaleX(${clamp(f - j, 0, 1)})`; });
    if (scr) scr.style.opacity = p > .02 ? 0 : 1;
  };

  /* ---------- nav / dock ---------- */
  const dock = $id('dock');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    if (story) drawStory();
    if (dock) { const y = scrollY, end = innerHeight + y > document.documentElement.scrollHeight - 420; dock.classList.toggle('on', y > innerHeight * .5 && !end); }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', req, {passive: true}); addEventListener('resize', req); onScroll();

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .15});
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); });

  /* ---------- Abu Muftah (About page only) ---------- */
  const amG = $id('am');
  if (amG && window.makeAbuMuftah) {
    const A = makeAbuMuftah(amG), bub = $id('bub'), svg = amG.ownerSVGElement;
    const lines = (bub.dataset.lines || 'هلا والله… أنا أبو مفتاح!').split('|');
    const ptr = {x: innerWidth / 2, y: innerHeight * .3};
    addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, {passive: true});
    addEventListener('touchmove', e => { ptr.x = e.touches[0].clientX; ptr.y = e.touches[0].clientY; }, {passive: true});
    let vis = true, waveTo = 0, talkTo = 0, li = 0, next = 1.4, face = -1, rot = 0;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(svg);
    const say = t => { bub.textContent = lines[li++ % lines.length]; bub.classList.add('show'); waveTo = t + 1.8; talkTo = t + 1.6; clearTimeout(say.h); say.h = setTimeout(() => bub.classList.remove('show'), 3200); };
    $id('amhit').addEventListener('click', () => say(performance.now() / 1000));
    const am = ms => {
      requestAnimationFrame(am);
      if (!vis || document.hidden) return;
      const t = ms / 1000, r = svg.getBoundingClientRect(), dx = ptr.x - (r.left + r.width / 2), dy = ptr.y - (r.top + r.height * .2);
      if (!still && t > next) { say(t); next = t + 10; }
      if (dx < -40) face = -1; else if (dx > 40) face = 1;
      rot += (clamp(dy / 320, -1, 1) * 9 - rot) * .12;
      pose(A, {x: 0, y: 0, s: 1, face, t, aF: t < waveTo ? 142 + Math.sin(t * 12) * 11 : -6 + Math.sin(t * 1.4) * 3, talk: t < talkTo});
      A.head.setAttribute('transform', `translate(0,-314) rotate(${rot},0,40)`);
    };
    requestAnimationFrame(am);
  }

  const yr = $id('yr'); if (yr) yr.textContent = new Date().getFullYear();
}
