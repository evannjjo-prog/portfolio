/* Hero concept previews. Only the active one runs. */
(() => {
  const mode = document.documentElement.dataset.hero;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (mode === 'reframe') {
    const box = document.querySelector('.hx-reframe'); if (!box) return;
    const tabs = [...box.querySelectorAll('[role=tab]')], qs = [...box.querySelectorAll('.rq')];
    let i = 0, timer;
    const show = (n) => {
      i = n;
      tabs.forEach((t, k) => t.setAttribute('aria-selected', k === n));
      qs.forEach((q, k) => { q.hidden = k !== n; q.classList.remove('on'); });
      requestAnimationFrame(() => requestAnimationFrame(() => qs[n].classList.add('on')));
    };
    const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % qs.length), 6000); };
    tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); clearInterval(timer); }));
    box.addEventListener('mouseenter', () => clearInterval(timer));
    show(0); auto();
  }

  if (mode === 'hello') {
    // One quiet hint: the "real" underline pulses twice after load so people know it can be hovered or tapped
    const hl = document.querySelector('.peek .hl');
    if (hl && !reduce) setTimeout(() => hl.classList.add('pulse'), 2200);
  }

  if (mode === 'sketch') {
    const sk = document.querySelector('.sk'); if (!sk) return;
    const input = sk.querySelector('input');
    const set = (v) => sk.style.setProperty('--p', v + '%');
    input.addEventListener('input', () => set(input.value));
    if (!reduce) { // one hint sweep so people know it moves
      let t0; const step = (t) => { t0 ??= t; const k = Math.min((t - t0) / 1400, 1);
        const v = 50 + Math.sin(k * Math.PI * 2) * 22; set(v.toFixed(1)); input.value = v; if (k < 1) requestAnimationFrame(step); };
      setTimeout(() => requestAnimationFrame(step), 900);
    }
  }

  if (mode === 'trail') {
    const hero = document.querySelector('.home-hero'), layer = hero && hero.querySelector('.hx-trail'); if (!layer) return;
    const lead = hero.querySelector('.h2-text .ctas');
    if (lead) lead.insertAdjacentHTML('afterend', `<p class="trail-hint">${matchMedia('(hover: none)').matches ? 'Tap around' : 'Move your cursor around'} to see some of the work.</p>`);
    const srcs = ['cap-12','tasa-post1','nur-faq1','pie-f5','tasa-logo-final','cap-22','nur-ca1','pie-l4','art-ink','tasa-post3','nur-product-front','pie-i1','cap-14','tasa-card-front','art-stilllife']
      .map((n) => { const im = new Image(); im.src = `img/${n}.webp`; return im.src; });
    let k = 0, lx = -1e3, ly = -1e3;
    const drop = (x, y) => {
      const r = hero.getBoundingClientRect();
      const im = document.createElement('img'); im.src = srcs[k++ % srcs.length]; im.alt = '';
      im.style.left = (x - r.left) + 'px'; im.style.top = (y - r.top) + 'px';
      im.style.setProperty('--r', (Math.random() * 10 - 5).toFixed(1) + 'deg');
      layer.appendChild(im); im.addEventListener('animationend', () => im.remove());
    };
    if (reduce) return;
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 110) return;
      lx = e.clientX; ly = e.clientY; drop(lx, ly);
    });
    hero.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') drop(e.clientX, e.clientY); });
  }
})();
