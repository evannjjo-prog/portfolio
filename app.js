/* Pages live in one document and switch on the hash. */
{
  const titles = {
    home: 'Evan Jo · Product & UX', work: 'Work · Evan Jo', capstone: 'Price Center capstone · Evan Jo', pricecenter: 'Price Center app · Evan Jo',
    nur: 'NUR Protein · Evan Jo', pie: 'PIE · Evan Jo', tasa: 'TASA · Evan Jo', drawings: 'Drawings · Evan Jo',
    about: 'About · Evan Jo', resume: 'Resume · Evan Jo',
  };
  // #playground is the old name of the drawings page
  const alias = { playground: 'drawings' };
  const navFor = { home: '', drawings: '#drawings', about: '#about', resume: 'Evan_Jo_Resume.pdf' };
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
    for (const a of document.querySelectorAll('nav a')) a.getAttribute('href') === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    scrollTo({ top: view === 'home' && !fresh ? homeY : 0, behavior: 'instant' });
    fresh = false;
  };

  let closing = null;
  const close = () => { closing?.cancel(); closing = null; lb.classList.remove('on', 'art', 'dk'); for (const k of ['src', 'style', 'width', 'height']) lbImg.removeAttribute(k); art = null; back?.focus?.({ preventScroll: true }); back = null; };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const shut = () => {
    if (closing) return;
    if (calm.matches) return close();
    closing = lb.animate([{}, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
    closing.onfinish = close;
  };
  const fadeIn = (from) => { if (!calm.matches) lbImg.animate([{ opacity: 0, transform: from }, {}], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); };
  // the original is fetched as soon as a finger or mouse is on it, so it is ready to grow
  document.querySelector('.hall').addEventListener('pointerover', (e) => { if (e.target.dataset.s) new Image().src = e.target.dataset.s; });
  // drawings: a work grows from its place on the wall into its frame up close, and the arrows walk along the wall
  const works = [...document.querySelectorAll('.hall .zoom')];
  let art = null;
  const hang = (img) => {
    art = img; back = img;
    lbImg.src = img.dataset.s || img.src; lbImg.alt = img.alt; lbImg.width = 1000; lbImg.height = Math.round(1000 / img.dataset.r);
    const big = new Image(); big.src = img.dataset.full;
    big.decode().then(() => { if (art === img) lbImg.src = big.src; }).catch(() => {});
    lbImg.style.setProperty('--r', img.dataset.r);
    lbCap.innerHTML = `${img.nextElementSibling.innerHTML} <small>${works.indexOf(img) + 1} of ${works.length}</small>`;
    lb.classList.add('on', 'art'); const w = getComputedStyle(img.parentElement).getPropertyValue('--c').trim(); lb.style.setProperty('--c', w || 'var(--ink)'); lb.classList.toggle('dk', img.parentElement.matches('.y,.o'));
  };
  const step = (n) => { hang(works[(works.indexOf(art) + n + works.length) % works.length]); art.scrollIntoView({ block: 'nearest', behavior: 'instant' }); fadeIn(`translateX(${n * 28}px)`); };
  const approach = (img) => {
    const f = img.getBoundingClientRect();
    hang(img); lbBtn.focus();
    if (calm.matches) return;
    const t = lbImg.getBoundingClientRect();
    lbImg.animate([{ transform: `translate(${f.x + f.width / 2 - t.x - t.width / 2}px,${f.y + f.height / 2 - t.y - t.height / 2}px) scale(${Math.min(f.width / t.width, f.height / t.height)})` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.1,1)' });
    lb.animate([{ backgroundColor: 'transparent' }, {}], { duration: 420, easing: 'ease-out' });
  };
  lb.addEventListener('click', (e) => {
    const b = e.target.closest('.pv,.nx');
    if (b) step(b.className === 'nx' ? 1 : -1); else shut();
  });
  addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.hall .zoom')) { e.preventDefault(); approach(e.target); } });
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') shut();
    if (art && e.key === 'ArrowRight') step(1);
    if (art && e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Tab') {
      e.preventDefault();
      const b = [...lb.querySelectorAll('button')].filter((x) => x.offsetWidth), i = b.indexOf(document.activeElement);
      b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus();
    }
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
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: calm.matches ? 'instant' : 'smooth' }); return; }
    const more = e.target.closest('.more-btn');
    if (more) {
      const open = !more.closest('section').classList.toggle('work-collapsed');
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? 'Show fewer' : `Show ${more.dataset.n} more pieces`;
      if (!open) more.scrollIntoView({ block: 'center' });
      return;
    }
    const img = e.target.closest('main .zoom, main .grid img, main .cover-row img, main .iter-row img');
    if (img?.closest('.hall')) { approach(img); return; }
    if (img && !img.closest('a')) {
      back = document.activeElement;
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lbCap.innerHTML = '';
      lb.classList.add('on'); lbBtn.focus();
      if (!calm.matches) lb.animate([{ opacity: 0 }, {}], { duration: 260, easing: 'ease-out' });
      fadeIn('scale(.96)');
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
      if (n) play(old, [{ transform: 'none' }, { transform: 'translateX(-28%)' }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' }).catch(() => {});
      await play(shots[n], n ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' });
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
    // the slider plays once by itself, sketch to final, unless someone takes over first
    if (cmp.closest('.quiet') && !still.matches) {
      let touched = false;
      for (const t of ['pointerdown', 'keydown']) cmp.addEventListener(t, () => { touched = true; cancelAnimationFrame(raf); }, { capture: true });
      set(0);
      new IntersectionObserver((es, io) => {
        if (!es.at(-1).isIntersecting) return;
        io.disconnect();
        if (touched) return;
        const ms = 1300, rest = 700, t0 = performance.now() + 500;
        const ease = (p) => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
        const tick = (t) => {
          const e = Math.max(0, t - t0);
          set(100 * ease(Math.min(1, e / ms)) + 100 * ease(Math.min(1, Math.max(0, e - ms - rest) / ms)));
          if (e < 2 * ms + rest) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, { threshold: .6 }).observe(stage);
    }
  }

  // case studies: each motion shows a result once, when it comes into view
  if (!still.matches) {
    const quiet = document;
    const slow = 'cubic-bezier(.22,1,.36,1)';
    const once = (el, at, prep, run) => {
      if (!el) return;
      const undo = prep();
      new IntersectionObserver((es, io) => { if (es.at(-1).isIntersecting) { io.disconnect(); undo(); run(); } }, { threshold: at }).observe(el);
    };
    const hide = (els, css) => () => { for (const e of els) e.style.cssText += css; return () => { for (const e of els) for (const k of ['opacity', 'transform', 'clip-path', 'background']) e.style.removeProperty(k); }; };
    // survey: the blue dots fill down to the share of students who hadn't heard of the space, and the number counts with them
    for (const li of quiet.querySelectorAll('.hund li')) {
      const on = li.querySelector('.on'), b = li.querySelector('b'), n = parseInt(b.textContent, 10);
      const under = on.cloneNode(); under.removeAttribute('class'); on.before(under);
      once(li, .35, hide([on], 'clip-path:inset(0 0 100% 0);'), () => {
        const ms = 400 + n * 16, t0 = performance.now();
        on.animate([{ clipPath: 'inset(0 -5% 100% -5%)' }, { clipPath: 'inset(0 -5% -5% -5%)' }], { duration: ms, easing: 'linear' });
        const tick = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); b.textContent = Math.round(n * p) + '%'; if (p < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    }
    // decisions: the screen slides up into its panel
    for (const c of quiet.querySelectorAll('.dec .c[class*=pc-]')) {
      const its = c.querySelector('.week') ? [...c.querySelectorAll('.week .on i')] : [...c.children];
      once(c, .3, hide(its, 'opacity:0;'), () => its.forEach((i, k) => i.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: k * 160, easing: slow, fill: 'backwards' })));
    }
    for (const c of quiet.querySelectorAll('.dec .c:not([class*=pc-])')) {
      const img = c.querySelector('img');
      once(c, .3, hide([img], 'transform:translateY(22%);'), () => img.animate([{ transform: 'translateY(22%)' }, { transform: 'none' }], { duration: 1100, easing: slow }));
    }
    // capstone charts: bars grow from zero
    for (const ch of quiet.querySelectorAll('.quiet .charts .panel')) {
      const bars = [...ch.querySelectorAll('.bar i')];
      once(ch.querySelector('.bar'), 1, hide(bars, 'clip-path:inset(0 100% 0 0);'), () => bars.forEach((i, k) => i.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 1100, delay: k * 90, easing: slow, fill: 'backwards' })));
    }
    // growth numbers climb from where they started
    for (const b of quiet.querySelectorAll('[data-from]')) {
      const end = b.textContent, [, pre, num, post] = end.match(/^(\D*)([\d.]+)(.*)$/), from = +b.dataset.from, dp = (num.split('.')[1] || '').length;
      const show = (x) => { b.textContent = pre + x.toFixed(dp) + post; };
      once(b, 1, () => { show(from); return () => {}; }, () => {
        const t0 = performance.now();
        const tick = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 1200)); if (p === 1) { b.textContent = end; return; } show(from + (num - from) * (1 - (1 - p) ** 3)); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
    }
    // rounds of a design arrive in the order they were made
    for (const g of quiet.querySelectorAll('.quiet .rounds, .quiet .iter, .quiet .vs, .quiet .slides')) {
      const its = [...g.children];
      once(its[0], .3, hide(its, 'opacity:0;'), () => its.forEach((i, k) => i.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: k * 220, easing: slow, fill: 'backwards' })));
    }
    // usability test: one dot per student who found a place
    for (const d of quiet.querySelectorAll('.dots')) {
      const y = [...d.querySelectorAll('.y')];
      once(d, 1, hide(y, 'background:transparent;'), () => y.forEach((i, k) => i.animate([{ background: 'transparent', transform: 'scale(.7)' }, { transform: 'none' }], { duration: 600, delay: k * 140, easing: slow, fill: 'backwards' })));
    }
  }

  addEventListener('hashchange', route);
  route();
}

/* Homepage reel: scrolling down moves the projects sideways. Phones and reduced motion get a plain stack. */
{
  const reel = document.querySelector('.reel'), stage = reel.firstElementChild, track = stage.firstElementChild;
  const panels = [...track.children], sw = [...document.querySelectorAll('.sw button')];
  const wide = matchMedia('(min-width:900px) and (min-height:560px) and (prefers-reduced-motion:no-preference)');
  const obs = panels.map((p) => p.querySelector('.ob')), soft = matchMedia('(pointer:coarse)').matches ? 45 : 95;
  let max = 0, vw = 0, left = [], wid = [], pos = 0, last = 0, raf = 0, on = -1;
  const aim = () => Math.min(max, Math.max(0, scrollY));
  const size = () => {
    if (!track.offsetWidth) return; // another page is showing
    vw = innerWidth; max = wide.matches ? Math.max(0, track.offsetWidth - vw) : 0;
    left = panels.map((p) => p.offsetLeft); wid = panels.map((p) => p.offsetWidth);
    reel.style.height = max ? `${max + stage.offsetHeight}px` : '';
    pos = aim(); draw();
  };
  const draw = () => {
    if (!max) { track.style.transform = ''; obs.forEach((o) => { o.style.translate = ''; }); return; }
    track.style.transform = `translate3d(${-pos}px,0,0)`;
    let cur = 0;
    left.forEach((l, i) => {
      const from = l - pos;
      if (from < vw * 0.45) cur = i;
      if (i > 1 && from < vw && from > -wid[i]) obs[i].style.translate = `${Math.max(0, from * 0.1).toFixed(2)}px -50%`;
    });
    if (pos >= max - 2) cur = panels.length - 1;
    if (cur !== on) { on = cur; sw.forEach((b, i) => i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
  };
  // the projects ease toward where the page is scrolled to, so mouse wheel steps don't show as jumps
  const follow = (t) => {
    const to = aim(), dt = Math.min(50, last ? t - last : 16);
    last = t; pos += (to - pos) * (1 - Math.exp(-dt / soft));
    if (Math.abs(to - pos) < 0.2) pos = to;
    draw();
    if (pos === to) { raf = last = 0; } else raf = requestAnimationFrame(follow);
  };
  const jump = () => { pos = aim(); if (left.length) draw(); };
  const go = (i, behavior = 'smooth') => scrollTo({ top: i === panels.length - 1 ? max : Math.min(max, Math.max(0, left[i] - vw * 0.06)), behavior });
  sw.forEach((b, i) => b.addEventListener('click', () => go(i)));
  // tabbing to a project that is off screen brings it in
  track.addEventListener('focusin', (e) => {
    const i = panels.indexOf(e.target.closest('.pn'));
    if (max && i > 0 && e.target.matches(':focus-visible')) { stage.scrollLeft = 0; go(i, 'instant'); jump(); }
  });
  addEventListener('scroll', () => { if (max && !raf && track.offsetWidth) raf = requestAnimationFrame(follow); }, { passive: true });
  addEventListener('hashchange', () => { if (track.offsetWidth) size(); });
  // swiping sideways works too, on a trackpad or with a finger
  stage.addEventListener('wheel', (e) => {
    if (!max || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); scrollBy({ top: e.deltaX, behavior: 'instant' });
  }, { passive: false });
  let swipe = null, coast = 0;
  stage.addEventListener('touchstart', (e) => {
    cancelAnimationFrame(coast);
    swipe = max && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, from: scrollY, way: 0, px: e.touches[0].clientX, t: e.timeStamp, v: 0 } : null;
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (!swipe) return;
    const { clientX: x, clientY: y } = e.touches[0], dx = x - swipe.x, dy = y - swipe.y;
    if (!swipe.way) { if (Math.hypot(dx, dy) < 6) return; if (Math.abs(dx) <= Math.abs(dy)) { swipe = null; return; } swipe.way = 1; }
    if (e.cancelable) e.preventDefault();
    const dt = Math.max(1, e.timeStamp - swipe.t);
    swipe.v = swipe.v * 0.6 + ((swipe.px - x) / dt) * 0.4; swipe.px = x; swipe.t = e.timeStamp;
    scrollTo({ top: swipe.from - dx, behavior: 'instant' });
  }, { passive: false });
  for (const end of ['touchend', 'touchcancel']) stage.addEventListener(end, (e) => {
    if (!swipe?.way || e.timeStamp - swipe.t > 80) { swipe = null; return; }
    let v = swipe.v, y = scrollY, was = performance.now(); swipe = null;
    const roll = (t) => {
      const dt = Math.min(50, Math.max(0, t - was)); was = t; y += v * dt; v *= Math.exp(-dt / 325);
      if (!track.offsetWidth) return;
      scrollTo({ top: y, behavior: 'instant' });
      if (Math.abs(v) > 0.02 && y > 0 && y < max) coast = requestAnimationFrame(roll);
    };
    coast = requestAnimationFrame(roll);
  }, { passive: true });
  addEventListener('resize', size); wide.addEventListener('change', size);
  new ResizeObserver(size).observe(track);
  // the first project bounces in from the edge up to eight times, until someone scrolls
  let nudges = 0;
  const nudge = () => {
    if (nudges >= 8) return;
    if (max && scrollY < 2 && track.offsetWidth && !document.hidden) {
      nudges++;
      panels[1].animate([
        { transform: 'none', easing: 'cubic-bezier(.3,0,.2,1)' },
        { transform: 'translateX(-4vw)', offset: .34, easing: 'cubic-bezier(.45,0,.4,1)' },
        { transform: 'none', offset: .64, easing: 'cubic-bezier(.3,0,.3,1)' },
        { transform: 'translateX(-1.2vw)', offset: .8, easing: 'cubic-bezier(.45,0,.4,1)' },
        { transform: 'none' },
      ], 1500);
    }
    timer = setTimeout(nudge, 2500);
  };
  let timer = setTimeout(nudge, 500);
  const settle = () => { if (!max || scrollY < 2) return; clearTimeout(timer); nudges = 9; removeEventListener('scroll', settle); };
  addEventListener('scroll', settle, { passive: true });
  size();
}

// rows of work that scroll sideways get previous and next buttons
document.querySelectorAll('.grid.keep,.grid.strip,.shots').forEach((row) => {
  const nav = document.createElement('div');
  nav.className = 'rn';
  if (row.hasAttribute('data-more')) nav.setAttribute('data-more', '');
  const name = row.closest('.group,section')?.querySelector('h3,h2')?.textContent || 'work';
  nav.innerHTML = [['Previous', 'M15 5l-7 7 7 7'], ['Next', 'M9 5l7 7-7 7']].map(([t, d]) => `<button type="button" aria-label="${t}, ${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join('');
  const [back, next] = nav.children;
  const sync = () => {
    const max = row.scrollWidth - row.clientWidth;
    nav.classList.toggle('on', max > 8);
    back.disabled = row.scrollLeft < 8;
    next.disabled = row.scrollLeft > max - 8;
  };
  const go = (dir) => {
    const step = row.children[1] ? row.children[1].offsetLeft - row.children[0].offsetLeft : row.clientWidth;
    const n = Math.max(1, Math.floor(row.clientWidth / step) - 1);
    row.scrollBy({ left: dir * n * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  back.onclick = () => go(-1);
  next.onclick = () => go(1);
  row.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(row);
  row.after(nav);
});
