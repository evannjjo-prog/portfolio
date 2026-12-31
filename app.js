/* Pages live in one document and switch on the hash. */
{
  const titles = {
    home: 'Evan Jo · Product & UX', work: 'Work · Evan Jo', capstone: 'Price Center capstone · Evan Jo', pricecenter: 'Price Center app · Evan Jo',
    nur: 'NUR Protein · Evan Jo', pie: 'PIE · Evan Jo', tasa: 'TASA · Evan Jo', drawings: 'Drawings · Evan Jo',
    about: 'About · Evan Jo', resume: 'Resume · Evan Jo',
  };
  // #playground is the old name of the drawings page
  const alias = { playground: 'drawings' };
  const navFor = { home: '', drawings: '#drawings', about: '#about', resume: '#about' };
  const lb = document.getElementById('lb'), lbImg = lb.querySelector('img'), lbBtn = lb.querySelector('button');
  let back = null;
  // Back returns to the project you left on the homepage; the signature starts it over
  let homeY = 0, fresh = true;

  const route = () => {
    const h = location.hash.slice(1), name = alias[h] || h, view = name in titles ? name : 'home';
    if (lb.classList.contains('on')) close();
    for (const m of document.querySelectorAll('main[data-view]')) m.hidden = m.dataset.view !== view;
    document.title = titles[view];
    const cur = navFor[view] ?? '#work';
    for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === cur);
    scrollTo({ top: view === 'home' && !fresh ? homeY : 0, behavior: 'instant' });
    fresh = false;
  };

  const close = () => { lb.classList.remove('on'); lbImg.removeAttribute('src'); back?.focus?.(); back = null; };
  lb.addEventListener('click', close);
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { e.preventDefault(); lbBtn.focus(); }
  });

  document.addEventListener('click', (e) => {
    const skip = e.target.closest('.skip');
    if (skip) {
      e.preventDefault();
      const h1 = document.querySelector('main:not([hidden]) h1');
      h1.tabIndex = -1; h1.focus();
      return;
    }
    // clicking the link of the page you are on goes back to its top
    const a = e.target.closest('a[href^="#"]');
    if (a) { if (!document.querySelector('[data-view=home]').hidden) homeY = scrollY; if (a.getAttribute('href') === '#home') fresh = true; }
    if (a && a.getAttribute('href') === location.hash) { route(); return; }
    const more = e.target.closest('.more-btn');
    if (more) {
      const open = !more.closest('section').classList.toggle('work-collapsed');
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? 'Show fewer' : `Show ${more.dataset.n} more pieces`;
      if (!open) more.scrollIntoView({ block: 'center' });
      return;
    }
    const img = e.target.closest('main .zoom, main .grid img, main .cover-row img, main .iter-row img');
    if (img && !img.closest('a')) {
      back = document.activeElement;
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lb.classList.add('on'); lbBtn.focus();
    }
  });

  // app walkthrough: taps through the prototype's real path, on the homepage and in its case study
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const at = [[65, 225], [150, 281], [201, 724]]; // where the finger lands on each 402 x 874 screen
  const hold = [1300, 1300, 1700, 3000];
  for (const demo of document.querySelectorAll('.demo')) {
    const phone = demo.querySelector('.phone'), tap = demo.querySelector('.tap'), toggle = demo.querySelector('.demo-toggle');
    const shots = [...phone.querySelectorAll('img')], steps = [...demo.querySelectorAll('ol button')];
    let cur = 0, paused = still.matches, seen = false, timer = 0, run = 0, moves = [];

    const wait = (ms) => new Promise((r) => { timer = setTimeout(r, ms); });
    const play = (el, frames, opt) => { const m = el.animate(frames, { fill: 'both', ...opt }); moves.push(m); return m.finished; };
    const show = (n) => {
      cur = n;
      shots.forEach((s, k) => s.classList.toggle('on', k === n));
      steps.forEach((s, k) => k === n ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'));
    };
    const stop = () => {
      run++; clearTimeout(timer); moves.forEach((m) => m.cancel()); moves = [];
      shots.forEach((s) => s.classList.remove('under'));
    };
    const change = async (n) => {
      const old = shots[cur];
      show(n); old.classList.add('under');
      await play(shots[n], n ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
      old.classList.remove('under');
    };
    const press = async ([x, y]) => {
      const k = phone.clientWidth / 402, to = `translate(${x * k}px, ${y * k}px)`;
      await play(tap, [{ transform: `translate(${(x + 64) * k}px, ${(y + 88) * k}px)`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: to, opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
      await play(tap, [{ transform: `${to} scale(1)`, opacity: 1 }, { transform: `${to} scale(.72)`, opacity: 1, offset: .45 }, { transform: `${to} scale(1.25)`, opacity: 0 }], { duration: 380, easing: 'ease-out' });
    };
    const loop = async () => {
      const me = ++run;
      try {
        while (me === run) {
          await wait(hold[cur]);
          if (me !== run) return;
          if (cur < 3) { await press(at[cur]); if (me !== run) return; }
          await change((cur + 1) % 4);
          if (me === run) { moves.forEach((m) => m.cancel()); moves = []; }
        }
      } catch { /* a cancelled animation ends this run */ }
    };
    // only runs while it is on screen, in the front tab and not paused
    const sync = () => { stop(); toggle.textContent = paused ? 'Play' : 'Pause'; if (seen && !paused && !document.hidden) loop(); };

    toggle.hidden = false; sync();
    toggle.addEventListener('click', () => { paused = !paused; sync(); });
    steps.forEach((b, i) => b.addEventListener('click', () => { paused = true; sync(); show(i); }));
    still.addEventListener('change', () => { if (still.matches) { paused = true; sync(); } });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver((es) => { const v = es.at(-1).isIntersecting; if (v !== seen) { seen = v; sync(); } }, { threshold: .55 }).observe(phone);
  }

  // sketch to final: 0 is the sketch, 100 the wireframe, 200 the final screen
  for (const cmp of document.querySelectorAll('.cmp')) {
    const stage = cmp.querySelector('.stage'), range = cmp.querySelector('input'), btns = [...cmp.querySelectorAll('.ctl button')];
    let v = 50, raf = 0, drag = null;
    const set = (n) => {
      v = Math.max(0, Math.min(200, n)); range.value = v;
      const near = v <= 50 ? 0 : v < 150 ? 1 : 2;
      stage.style.setProperty('--a', Math.min(v, 100) + '%');
      stage.style.setProperty('--b', Math.max(v - 100, 0) + '%');
      stage.style.setProperty('--x', (v > 100 ? v - 100 : v) + '%');
      range.setAttribute('aria-valuetext', btns[near].textContent);
      btns.forEach((b, i) => i === near ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    };
    const glide = (to) => {
      cancelAnimationFrame(raf);
      if (still.matches) return set(to);
      const from = v, t0 = performance.now(), ms = 250 + Math.abs(to - from) * 2.5;
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / ms));
        set(from + (to - from) * (1 - (1 - p) ** 3));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    range.addEventListener('input', () => { cancelAnimationFrame(raf); set(+range.value); });
    btns.forEach((b) => b.addEventListener('click', () => glide(+b.dataset.v)));
    // dragging on the screen moves the line with the finger, one stage per drag
    stage.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      cancelAnimationFrame(raf); stage.setPointerCapture(e.pointerId); drag = { x: e.clientX, v, lo: null };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = (e.clientX - drag.x) / stage.clientWidth * 100;
      if (!dx) return;
      drag.lo ??= drag.v > 100 || (drag.v === 100 && dx > 0) ? 100 : 0;
      set(Math.max(drag.lo, Math.min(drag.lo + 100, drag.v + dx)));
    });
    for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { drag = null; });
    set(v);
  }

  addEventListener('hashchange', route);
  route();
}

/* Homepage reel: scrolling down moves the projects sideways. Phones and reduced motion get a plain stack. */
for (const reel of document.querySelectorAll('.reel')) {
  const stage = reel.firstElementChild, track = stage.firstElementChild;
  const panels = [...track.children], sw = reel.classList.contains('mus') ? [] : [...document.querySelectorAll('.sw button')];
  const wide = matchMedia('(min-width:900px) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
  let max = 0, vw = 0, queued = false;
  const pace = reel.classList.contains('mus') ? 1.6 : 1; // the museum is long, so it walks faster than it scrolls
  const size = () => {
    if (!track.offsetWidth) return; // another page is showing
    vw = innerWidth; max = wide.matches ? Math.max(0, track.offsetWidth - vw) : 0;
    reel.style.height = max ? `${max / pace + stage.offsetHeight}px` : '';
    draw();
  };
  const draw = () => {
    queued = false;
    if (!max) { track.style.transform = ''; panels.forEach((p) => p.style.removeProperty('--x')); return; }
    const y = Math.min(max, Math.max(0, scrollY * pace));
    track.style.transform = `translate3d(${-y}px,0,0)`;
    let cur = 0;
    panels.forEach((p, i) => {
      const from = p.offsetLeft - y;
      if (from < vw * 0.45) cur = i;
      if (i && from < vw && from > -p.offsetWidth) p.style.setProperty('--x', `${Math.max(0, from * 0.1).toFixed(1)}px`);
    });
    if (y >= max - 2) cur = panels.length - 1;
    sw.forEach((b, i) => b.toggleAttribute('aria-current', i === cur));
  };
  const go = (i, behavior = 'smooth') => scrollTo({ top: Math.min(max, Math.max(0, panels[i].offsetLeft - vw * 0.06)) / pace, behavior });
  sw.forEach((b, i) => b.addEventListener('click', () => go(i)));
  // tabbing to a project that is off screen brings it in
  track.addEventListener('focusin', (e) => {
    const i = panels.indexOf(e.target.closest('.pn, .rm'));
    if (max && i > 0 && e.target.matches(':focus-visible')) { stage.scrollLeft = 0; go(i, 'instant'); }
  });
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', size); wide.addEventListener('change', size);
  new ResizeObserver(size).observe(track);
  size();
}
