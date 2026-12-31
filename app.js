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
  const lb = document.getElementById('lb'), lbImg = lb.querySelector('img'), lbBtn = lb.querySelector('button'), lbCap = lb.querySelector('p');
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
      lbCap.innerHTML = img.closest('.fr')?.querySelector('figcaption').innerHTML || '';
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
{
  const reel = document.querySelector('.reel'), stage = reel.firstElementChild, track = stage.firstElementChild;
  const panels = [...track.children], sw = [...document.querySelectorAll('.sw button')];
  const wide = matchMedia('(min-width:900px) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
  let max = 0, vw = 0, queued = false;
  const size = () => {
    if (!track.offsetWidth) return; // another page is showing
    vw = innerWidth; max = wide.matches ? Math.max(0, track.offsetWidth - vw) : 0;
    reel.style.height = max ? `${max + stage.offsetHeight}px` : '';
    draw();
  };
  const draw = () => {
    queued = false;
    if (!max) { track.style.transform = ''; panels.forEach((p) => p.style.removeProperty('--x')); return; }
    const y = Math.min(max, Math.max(0, scrollY));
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
  const go = (i, behavior = 'smooth') => scrollTo({ top: i === panels.length - 1 ? max : Math.min(max, Math.max(0, panels[i].offsetLeft - vw * 0.06)), behavior });
  sw.forEach((b, i) => b.addEventListener('click', () => go(i)));
  // tabbing to a project that is off screen brings it in
  track.addEventListener('focusin', (e) => {
    const i = panels.indexOf(e.target.closest('.pn'));
    if (max && i > 0 && e.target.matches(':focus-visible')) { stage.scrollLeft = 0; go(i, 'instant'); }
  });
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  addEventListener('resize', size); wide.addEventListener('change', size);
  new ResizeObserver(size).observe(track);
  // the first project bounces in from the edge a few times, until someone scrolls
  let nudges = 0, bounce;
  const nudge = () => {
    if (nudges++ > 3) return;
    if (max && scrollY < 2 && track.offsetWidth && !document.hidden) {
      bounce = panels[1].animate([
        { transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: 'translateX(-3.4vw)', offset: .3, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'none', offset: .56, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: 'translateX(-1.2vw)', offset: .75, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'none' },
      ], 1300);
    }
    timer = setTimeout(nudge, 4500);
  };
  let timer = setTimeout(nudge, 1500);
  const settle = () => { if (!max || scrollY < 2) return; clearTimeout(timer); nudges = 9; bounce?.finish(); removeEventListener('scroll', settle); };
  addEventListener('scroll', settle, { passive: true });
  size();
}

/* Drawings: opens on the whole museum, then scrolling tours every work and pulls back out.
   "See all" steps out of the tour at any time, and picking a work moves the camera to it.
   The tour plays once: after its end the page is one screen that scrolls normally, for the rest of the visit. */
{
  const mus = document.querySelector('.mus'), view = mus.firstElementChild, rooms = view.firstElementChild;
  const head = document.querySelector('body > header'), hangs = [...rooms.querySelectorAll('.hang')];
  const works = [...rooms.querySelectorAll('.fr')], out = view.querySelector('.all');
  const still = matchMedia('(prefers-reduced-motion:reduce), (max-height:479px)');
  let W = 0, H = 0, step = 0, stops = [], queued = false;
  let cam = null, move = null, free = false, from = 0, since = 0; // free: stepped out of the tour
  let done = false, pick = 0; // done: the tour is over, and pick is the work being looked at
  try { done = sessionStorage.getItem('toured') === '1'; } catch { /* storage is off */ }
  mus.classList.toggle('done', done);
  // the biggest size at which every work in a room fits on its wall
  const fit = (h) => {
    const s = getComputedStyle(h), hw = h.clientWidth - parseFloat(s.paddingLeft) * 2 - 2, hh = h.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
    const fr = [...h.children].map((f) => { const c = f.style; const k = +c.getPropertyValue('--k'), t = f.classList.contains('cv') ? 0.08 : 0.115; return [(k - 2 * t) * c.getPropertyValue('--r') + 2 * t, k]; }); // width and height, frame included
    const ok = (u) => {
      let x = 0, row = 0, y = 0;
      for (const [fw, k] of fr) {
        const w = u * fw;
        if (w > hw) return false;
        if (x && x + u * 0.13 + w > hw) { y += row + u * 0.17; x = 0; row = 0; }
        x += (x ? u * 0.13 : 0) + w; row = Math.max(row, u * k);
      }
      return y + row + u * 0.14 <= hh;
    };
    let u = 20;
    for (let t = 20; t < 900; t += 1) if (ok(t)) u = t;
    h.style.setProperty('--u', `${u}px`);
    return u;
  };
  const size = () => {
    if (!mus.offsetWidth) return; // another page is showing
    document.body.style.setProperty('--nav', `${head.offsetHeight}px`);
    W = view.clientWidth; H = view.clientHeight; rooms.style.transform = '';
    for (const h of hangs) h.style.setProperty('--q', (fit(h) * 1.18 / (H * 0.74)).toFixed(3));
    const o = view.getBoundingClientRect(), all = { x: W / 2, y: H / 2, s: 1 };
    stops = [all, ...works.map((f) => {
      const a = f.getBoundingClientRect(), hh = a.height * 1.2;
      return { x: a.left - o.left + a.width / 2, y: a.top - o.top + hh / 2, s: Math.min(H * 0.86 / hh, W * 0.84 / a.width) };
    }), all];
    step = Math.max(380, H * 0.55);
    mus.style.height = still.matches || done ? '' : `${step * (stops.length - 1) + H}px`;
    draw();
  };
  const mid = (v, half, full) => Math.min(full - half, Math.max(half, v)); // never look past the outer walls
  // the view a fraction t of the way from a to b, stepping back when the works are far apart
  const blend = (a, b, t) => {
    const near = a.s > 1.02 && b.s > 1.02, far = Math.min(1, Math.hypot(a.x - b.x, a.y - b.y) / (W * 0.45));
    const s = Math.max(1, a.s * (b.s / a.s) ** t * (near ? 1 - 0.5 * far * Math.sin(Math.PI * t) : 1));
    // zooming keeps the work in place on screen, crossing moves evenly
    const m = !near && a.s !== b.s ? (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s) : t;
    return { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m, s };
  };
  const ease = (t) => t * t * (3 - 2 * t);
  const tour = () => {
    const p = Math.min(stops.length - 1, Math.max(0, scrollY / step)), i = Math.min(stops.length - 2, Math.floor(p));
    return blend(stops[i], stops[i + 1], ease(Math.min(1, Math.max(0, (p - i - 0.14) / 0.72)))); // rest at each work
  };
  const at = () => (done ? pick : free ? 0 : Math.round(scrollY / step)); // the stop in view, 0 or the last one for the whole museum
  const draw = () => {
    queued = false;
    if (still.matches || !step) { rooms.style.transform = ''; out.hidden = true; return; }
    const goal = done ? stops[pick] : free ? stops[0] : tour(), t = move ? Math.min(1, (performance.now() - move.t) / 800) : 1;
    cam = t < 1 ? blend(move.a, goal, ease(t)) : goal;
    if (t < 1) queue(); else move = null;
    const { s } = cam, x = mid(cam.x, W / 2 / s, W), y = mid(cam.y, H / 2 / s, H);
    rooms.style.transform = s < 1.0005 ? '' : `translate(${(W / 2 - x * s).toFixed(2)}px,${(H / 2 - y * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
    out.hidden = goal.s < 1.3;
    const n = at() - 1;
    works.forEach((f, i) => f.classList.toggle('on', i === n));
  };
  const queue = () => { if (!queued && mus.offsetWidth) { queued = true; requestAnimationFrame(draw); } };
  const glide = () => { move = { a: cam, t: performance.now() }; queue(); };
  const leave = () => { pick = 0; free = !done; from = scrollY; since = performance.now(); glide(); };
  const visit = (i) => {
    free = false; glide();
    if (done) { pick = i + 1; scrollTo({ top: 0, behavior: 'smooth' }); return; }
    scrollTo({ top: mus.offsetTop - head.offsetHeight + (i + 1) * step, behavior: 'instant' });
  };
  // the whole museum is in view here, so taking the tour's length out of the page changes nothing on screen
  const finish = () => {
    const y = scrollY - step * (stops.length - 1);
    done = true; free = false; move = null; pick = 0;
    try { sessionStorage.setItem('toured', '1'); } catch { /* storage is off */ }
    mus.classList.add('done'); mus.style.height = '';
    scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  };
  out.addEventListener('click', () => { const f = works[at() - 1]; leave(); f?.querySelector('img').focus({ preventScroll: true }); });
  rooms.addEventListener('click', (e) => {
    const f = e.target.closest('.fr');
    if (!f || still.matches) return; // without motion, a click opens the large view instead
    e.stopPropagation();
    if (f.classList.contains('on')) leave(); else visit(works.indexOf(f));
  });
  addEventListener('keydown', (e) => {
    if (!mus.offsetWidth) return;
    if (e.key === 'Escape' && !still.matches && !out.hidden) leave();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.fr .zoom')) { e.preventDefault(); e.target.click(); }
  });
  view.addEventListener('scroll', () => { view.scrollTop = view.scrollLeft = 0; }); // tabbing must not shift the walls
  addEventListener('hashchange', () => { free = false; move = null; pick = 0; });
  addEventListener('scroll', () => {
    if (!mus.offsetWidth) return;
    if (!done && step && !still.matches && scrollY >= step * (stops.length - 1) - 1) finish();
    if (free) { // scrolling on picks the tour back up, once leftover momentum has died down
      if (performance.now() - since < 700) from = scrollY;
      else if (Math.abs(scrollY - from) > 60) { free = false; glide(); }
    }
    queue();
  }, { passive: true });
  still.addEventListener('change', size);
  new ResizeObserver(size).observe(view);
}
