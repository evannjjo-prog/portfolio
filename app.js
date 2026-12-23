{
  const studies = ['capstone', 'pricecenter', 'nur', 'pie', 'tasa', 'resume', 'work', 'about', 'playground'];
  const views = document.querySelectorAll('[data-view]');
  const lb = document.getElementById('lb');
  const lbImg = lb.querySelector('img');

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.classList.contains('stagger')) setTimeout(() => e.target.classList.add('done'), 900 + e.target.children.length * 80); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  const bodyClass = { home: 'pg-home', work: 'pg-work', about: 'pg-about', playground: 'artpage' };
  function route() {
    const h = location.hash.slice(1);
    const view = studies.includes(h) ? h : 'home';
    for (const v of views) v.hidden = v.dataset.view !== view;
    document.body.className = view in bodyClass ? bodyClass[view] : view;
    const navFor = ['capstone', 'pricecenter', 'nur', 'pie', 'tasa'].includes(view) ? 'work' : view === 'resume' ? 'about' : view;
    for (const a of document.querySelectorAll('.nav ul a')) {
      if (a.getAttribute('href').slice(1) === navFor) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    const titles = { home: 'Evan Jo · Product & UX', capstone: 'Price Center capstone · Evan Jo', pricecenter: 'Price Center app · Evan Jo', nur: 'NUR Protein · Evan Jo', pie: 'PIE · Evan Jo', tasa: 'TASA · Evan Jo', resume: 'Resume · Evan Jo', work: 'Work · Evan Jo', about: 'About · Evan Jo', playground: 'Playground · Evan Jo' };
    document.title = titles[view];
    window.scrollTo({ top: 0, behavior: 'instant' });
    const active = document.querySelector(`[data-view="${view}"]`);
    for (const el of active.querySelectorAll('.reveal:not(.in)')) io.observe(el);
  }

  document.addEventListener('click', (e) => {
    const img = e.target.closest('.zoom, .grid img, .gallery img, .gfx img, .play img');
    if (img && !img.closest('a')) {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.classList.add('on');
      lb.querySelector('button').focus();
    }
  });
  function closeLb() { lb.classList.remove('on'); lbImg.removeAttribute('src'); }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('on')) closeLb(); });

  window.addEventListener('hashchange', route);
  route();
}

(() => {
  const g = document.querySelector('.gallery');
  if (!g) return;
  const btns = document.querySelectorAll('.gnav button');
  const update = () => {
    const max = g.scrollWidth - g.clientWidth - 4;
    g.classList.toggle('more', g.scrollLeft < max);
    btns[0].disabled = g.scrollLeft <= 4;
    btns[1].disabled = g.scrollLeft >= max;
    document.querySelector('.gnav').hidden = max <= 0;
  };
  const smooth = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glide = (to, dur, ease) => {
    const max = g.scrollWidth - g.clientWidth;
    to = Math.max(0, Math.min(max, to));
    g.style.scrollSnapType = 'none';
    gsap.to(g, { scrollLeft: to, duration: dur, ease, overwrite: true, onComplete: () => { g.style.scrollSnapType = ''; } });
  };
  btns.forEach(b => b.addEventListener('click', () => {
    const d = b.dataset.dir * g.clientWidth * 0.8;
    if (smooth) glide(g.scrollLeft + d, 0.8, 'power3.inOut'); else g.scrollBy({ left: d, behavior: 'smooth' });
  }));
  g.addEventListener('scroll', update, { passive: true });
  g.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const max = g.scrollWidth - g.clientWidth;
    if ((e.deltaY > 0 && g.scrollLeft < max - 1) || (e.deltaY < 0 && g.scrollLeft > 1)) {
      e.preventDefault();
      if (smooth) {
        g._target = (gsap.isTweening(g) && g._target != null ? g._target : g.scrollLeft) + e.deltaY * 1.4;
        glide(g._target, 0.55, 'power2.out');
        return;
      }
      g.style.scrollSnapType = 'none';
      g.scrollLeft += e.deltaY;
      clearTimeout(g._snap);
      g._snap = setTimeout(() => { g.style.scrollSnapType = ''; }, 200);
    }
  }, { passive: false });
  let drag = null;
  g.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (smooth) gsap.killTweensOf(g);
    drag = { x: e.clientX, left: g.scrollLeft, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; g.classList.add('dragging'); }
    if (drag.moved) {
      e.preventDefault(); g.style.scrollSnapType = 'none'; g.scrollLeft = drag.left - dx;
      const now = performance.now(), dt = now - drag.lt;
      if (dt > 0) { drag.v = 0.8 * ((e.clientX - drag.lx) / dt) + 0.2 * drag.v; drag.lx = e.clientX; drag.lt = now; }
    }
  });
  addEventListener('pointerup', () => {
    if (!drag) return;
    if (drag.moved) {
      if (smooth && performance.now() - drag.lt < 80 && Math.abs(drag.v) > 0.1) glide(g.scrollLeft - drag.v * 420, 1.1, 'power3.out');
      else g.style.scrollSnapType = '';
      g.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true });
      setTimeout(() => g.classList.remove('dragging'), 0);
    }
    drag = null;
  });
  g.addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('resize', update);
  addEventListener('load', update);
  update();
})();

(() => {
  const lb = document.getElementById('lb');
  const g = document.querySelector('.gallery');
  if (!lb || !g) return;
  const track = lb.querySelector('.lbtrack');
  const count = lb.querySelector('.lbcount');
  const [prev, next] = lb.querySelectorAll('.lbnav');
  const imgs = [...g.querySelectorAll('img')];
  let idx = 0;
  const show = (i, smooth) => {
    idx = Math.max(0, Math.min(imgs.length - 1, i));
    track.children[idx]?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', inline: 'center', block: 'nearest' });
    sync();
  };
  const sync = () => {
    count.textContent = `${idx + 1} / ${imgs.length}`;
    prev.disabled = idx === 0;
    next.disabled = idx === imgs.length - 1;
  };
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.gallery img');
    if (!img || g.classList.contains('dragging')) return;
    e.stopPropagation();
    e.preventDefault();
    track.innerHTML = imgs.map(im => `<figure><img src="${im.getAttribute('src')}" alt="${im.alt.replace(/"/g, '&quot;')}"><figcaption>${im.closest('figure')?.querySelector('figcaption')?.textContent || ''}</figcaption></figure>`).join('');
    lb.classList.add('on', 'multi');
    show(imgs.indexOf(img), false);
    lb.querySelector('button').focus();
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(() => {
        const big = track.children[idx]?.querySelector('img');
        if (!big) return;
        const zoom = () => {
          const a = img.getBoundingClientRect(), b = big.getBoundingClientRect();
          if (!b.width) return;
          gsap.fromTo(big, { x: (a.left + a.width / 2) - (b.left + b.width / 2), y: (a.top + a.height / 2) - (b.top + b.height / 2), scale: a.width / b.width }, { x: 0, y: 0, scale: 1, duration: 0.45, ease: 'expo.out', clearProps: 'transform' });
          gsap.from(lb.querySelectorAll('.lbnav, .lbcount, figcaption'), { opacity: 0, duration: 0.25, delay: 0.2, ease: 'power2.out', clearProps: 'opacity' });
        };
        if (big.complete) zoom(); else big.addEventListener('load', zoom, { once: true });
      });
    }
  }, true);
  track.addEventListener('scroll', () => {
    const w = track.clientWidth;
    const i = Math.round(track.scrollLeft / w);
    if (i !== idx) { idx = i; sync(); }
  }, { passive: true });
  track.addEventListener('click', (e) => { if (e.target.closest('img')) e.stopPropagation(); });
  prev.addEventListener('click', (e) => { e.stopPropagation(); show(idx - 1, true); });
  next.addEventListener('click', (e) => { e.stopPropagation(); show(idx + 1, true); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('multi')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1, true); }
  });
  new MutationObserver(() => {
    if (!lb.classList.contains('on') && lb.classList.contains('multi')) { lb.classList.remove('multi'); track.innerHTML = ''; }
  }).observe(lb, { attributes: true, attributeFilter: ['class'] });
})();

(() => {
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // split headings into words
  for (const h of document.querySelectorAll('h1.split')) {
    let i = 0;
    const wrap = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('hl')) wrap(n);
        else if (n.nodeType === 1) { n.classList.add('w'); n.style.setProperty('--i', i++); }
      }
    };
    wrap(h);
    h.setAttribute('aria-label', h.textContent);
    for (const w of h.querySelectorAll('.w')) w.addEventListener('animationend', e => { if (e.animationName === 'wordin') w.classList.add('done'); });
  }
  // replay heading animation when a view opens
  addEventListener('hashchange', () => {
    for (const w of document.querySelectorAll('main:not([hidden]) h1.split .w')) { w.classList.remove('done'); w.style.animation = 'none'; w.offsetWidth; w.style.animation = ''; }
  });
  // stagger groups + image wipes
  const groups = document.querySelectorAll('.cards, .stats, .grid, .minicards, .cover-row');
  for (const g of groups) { g.classList.add('stagger'); [...g.children].forEach((c, i) => c.style.setProperty('--i', i)); }
  for (const c of document.querySelectorAll('.cover-xl')) c.classList.add('wipe');
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.classList.contains('stagger')) setTimeout(() => e.target.classList.add('done'), 900 + e.target.children.length * 80); io.unobserve(e.target); if (e.target.matches('.stats')) countUp(e.target); }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  [...groups, ...document.querySelectorAll('.wipe')].forEach(el => io.observe(el));
  // count-up numbers
  function countUp(box) {
    if (!motion) return;
    for (const el of box.querySelectorAll('strong')) {
      const raw = el.textContent.trim();
      const m = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
      if (!m) continue;
      const [, pre, num, post] = m;
      const target = parseFloat(num.replace(/,/g, ''));
      const dec = (num.split('.')[1] || '').length, comma = num.includes(',');
      const t0 = performance.now(), dur = 1400;
      const fmt = v => { let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return pre + s + post; };
      el.style.minWidth = el.offsetWidth + 'px';
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1) requestAnimationFrame(step); else el.textContent = raw; };
      requestAnimationFrame(step);
    }
  }
  if (!motion) return;
  if (matchMedia('(hover: hover)').matches) {
    // glows follow the pointer
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      for (const [i, gl] of [...document.querySelectorAll('main:not([hidden]) .glow')].entries()) {
        const k = (i + 1) * 2.2; gl.style.setProperty('--px', `${x * k}vw`); gl.style.setProperty('--py', `${y * k}vw`);
      }
    }, { passive: true });
  }
  // reading progress
  const bar = document.querySelector('.progress');
  const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
  addEventListener('scroll', prog, { passive: true }); addEventListener('hashchange', () => setTimeout(prog, 50)); prog();
})();

(() => {
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onHome = !location.hash || location.hash === '#home';
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (motion && onHome && !seen) {
    const d = document.createElement('div'); d.className = 'intro'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<b class="nm"><svg viewBox="0 0 760 190" role="img" aria-label="Evan Jo"><text class="nm-t" x="370" y="132" text-anchor="middle">Evan Jo</text><circle class="nm-dot" cx="704" cy="121" r="13"/><line class="nm-line" x1="130" y1="172" x2="630" y2="172"/></svg></b><small>Product &amp; UX · UC San Diego</small><em>' + (matchMedia('(hover: none)').matches ? 'Swipe or tap' : 'Scroll or click') + ' to skip</em>';
    document.body.append(d);
    const fit = () => {
      const t = d.querySelector('.nm-t'), dot = d.querySelector('.nm-dot'), ln = d.querySelector('.nm-line');
      if (!t) return;
      const bb = t.getBBox(), gap = 16, r = 13, total = bb.width + gap + r * 2, x0 = 380 - total / 2;
      t.setAttribute('text-anchor', 'start'); t.setAttribute('x', x0 - (t.getBBox().x - bb.x) * 0);
      const nb = t.getBBox(); const shift = x0 - nb.x; t.setAttribute('x', x0 + shift);
      const fb = t.getBBox();
      dot.setAttribute('cx', fb.x + fb.width + gap + r); dot.setAttribute('cy', 132 - r + 2);
      ln.setAttribute('x1', fb.x + 4); ln.setAttribute('x2', fb.x + fb.width + gap + r * 2);
    };
    fit();
    let place = null;
    if (window.gsap) {
      const svg = d.querySelector('.nm svg'), t = d.querySelector('.nm-t');
      const NS = 'http://www.w3.org/2000/svg';
      const letters = [];
      place = () => {
        const chars = t.textContent;
        let k = 0;
        for (let i = 0; i < chars.length; i++) {
          if (chars[i] === ' ') continue;
          let el = letters[k];
          if (!el) { el = document.createElementNS(NS, 'text'); el.setAttribute('class', 'nm-l'); el.textContent = chars[i]; svg.insertBefore(el, t); letters.push(el); }
          const pt = t.getStartPositionOfChar(i);
          el.setAttribute('x', pt.x); el.setAttribute('y', pt.y);
          k++;
        }
      };
      place();
      d.classList.add('gs');
      const dot = d.querySelector('.nm-dot'), ln = d.querySelector('.nm-line');
      const lineLen = () => Math.abs(ln.x2.baseVal.value - ln.x1.baseVal.value) + 4;
      gsap.timeline({ delay: 0.15 }).timeScale(1.5)
        .fromTo(letters, { strokeDashoffset: 900 }, { strokeDashoffset: 0, duration: 1.05, ease: 'power2.inOut', stagger: 0.085 })
        .to(letters, { fillOpacity: 1, strokeOpacity: 0, duration: 0.55, ease: 'power1.out', stagger: 0.085 }, 0.75)
        .fromTo(dot, { attr: { r: 9 }, opacity: 0 }, { attr: { r: 13 }, opacity: 1, duration: 0.45, ease: 'back.out(2)' }, 1.55)
        .fromTo(ln, { strokeDashoffset: () => lineLen(), strokeDasharray: () => lineLen() }, { strokeDashoffset: 0, duration: 0.85, ease: 'power3.inOut' }, 1.7);
    }
    if (document.fonts) document.fonts.ready.then(() => { fit(); if (place) place(); });
    const root = document.documentElement;
    root.style.setProperty('--d', '2.8s');
    root.style.overflow = 'hidden';
    const evs = ['keydown', 'wheel', 'touchmove', 'scroll'];
    let left = false;
    const leave = (early) => {
      if (left) return; left = true;
      clearTimeout(auto);
      if (early) root.style.setProperty('--d', '0.45s');
      for (const ev of evs) removeEventListener(ev, skipEv);
      d.classList.add('out');
      dispatchEvent(new Event('introdone'));
      scrollTo(0, 0);
      setTimeout(() => { root.style.overflow = ''; }, 500);
      setTimeout(() => { d.remove(); root.style.setProperty('--d', '0s'); }, 2600);
    };
    const skipEv = () => leave(true);
    const auto = setTimeout(() => leave(false), 2400);
    d.addEventListener('click', skipEv, { once: true });
    for (const ev of evs) addEventListener(ev, skipEv, { once: true, passive: true });
    d.addEventListener('wheel', e => e.preventDefault(), { passive: false });
    d.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  }
  if (!motion || !matchMedia('(hover: hover) and (min-width: 1100px)').matches) return;
  const fls = [...document.querySelectorAll('.fl')];
  const depth = [1.6, 2.4, 1.2, 2.0, 1.4, 2.6];
  addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    fls.forEach((f, i) => { f.style.setProperty('--tx', `${-x * depth[i] * 14}px`); f.style.setProperty('--ty', `${-y * depth[i] * 14}px`); });
  }, { passive: true });
})();

(() => {
  for (const m of document.querySelectorAll('main[data-view]')) {
    let k = 0;
    for (const s of m.querySelectorAll(':scope > section.story')) {
      if (s.querySelector('.group, .grid, .quote, .recs, .minicards, .bar')) { if (k++ % 2 === 0) s.classList.add('tinted'); }
    }
  }
})();

(() => {
  const hl = document.querySelector('.hero .hl');
  if (!hl) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { hl.classList.add('settled'); return; }
  const words = ['clear.', 'human.', 'simple.', 'obvious.'];
  let i = 0;
  hl.textContent = words[0];
  const w = document.createElement('span'); w.className = 'hlw';
  hl.parentNode.insertBefore(w, hl); w.appendChild(hl);
  const fitLine = () => w.style.setProperty('--uw', hl.offsetWidth + 'px');
  fitLine(); if (document.fonts) document.fonts.ready.then(fitLine);
  addEventListener('resize', fitLine);
  const draw = () => w.classList.add('on');
  if (document.querySelector('.intro')) addEventListener('introdone', () => setTimeout(draw, 450), { once: true });
  else setTimeout(draw, 700);
  const step = () => {
    hl.classList.add('swap');
    setTimeout(() => {
      i++; hl.textContent = words[i]; hl.classList.remove('swap'); fitLine();
      if (i < words.length - 1) setTimeout(step, 850); else setTimeout(() => hl.classList.add('settled'), 250);
    }, 330);
  };
  if (document.querySelector('.intro')) addEventListener('introdone', () => setTimeout(step, 1700), { once: true });
  else setTimeout(step, 1600);
})();

(() => {
  const nav = document.querySelector('.nav'), ul = nav.querySelector('ul');
  const links = [...ul.querySelectorAll('a')];
  const pill = document.createElement('span'); pill.className = 'pill'; ul.prepend(pill);
  const bar = document.querySelector('.progress'); if (bar) nav.querySelector('.wrap').append(bar);
  const place = a => {
    if (!a || !a.offsetWidth) { pill.style.opacity = 0; pill.style.width = '0px'; return; }
    pill.style.opacity = 1; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const current = () => links.find(a => a.hasAttribute('aria-current'));
  links.forEach(a => {
    a.addEventListener('pointerenter', () => { links.forEach(l => l.classList.toggle('hot', l === a)); place(a); });
  });
  ul.addEventListener('pointerleave', () => { links.forEach(l => l.classList.remove('hot')); place(current()); });
  addEventListener('resize', () => place(current()));
  new MutationObserver(() => place(current())).observe(ul, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
  // scroll spy on the homepage
  const spy = () => { nav.classList.toggle('compact', scrollY > 40); };
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', () => place(current()));
  addEventListener('hashchange', () => setTimeout(() => { spy(); place(current()); }, 60));
  if (document.fonts) document.fonts.ready.then(() => place(current()));
  setTimeout(() => { spy(); place(current()); }, 50);
})();

(() => {
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!motion) return;
  // page wipe between views
  const views = ['capstone', 'pricecenter', 'nur', 'pie', 'tasa', 'resume', 'work', 'about', 'playground'];
  const colors = { capstone: '#1E3A5F', pricecenter: '#1E3A5F', nur: '#1E3A5F', pie: '#1E3A5F', tasa: '#1E3A5F', resume: '#1E3A5F', work: '#1E3A5F', about: '#1E3A5F', playground: '#1E3A5F', home: '#1E3A5F' };
  const names = { capstone: 'Price Center', pricecenter: 'Price Center app', nur: 'NUR Protein', pie: 'PIE Foundation', tasa: 'TASA', resume: 'Resume', work: 'Work', about: 'About', playground: 'Playground', home: 'Evan Jo' };
  // sketchbook page turn between views. Going forward, the current page lifts off to the left;
  // going back to an earlier page, the earlier page swings back in over the current one.
  let busy = false;
  const order = { home: 0, work: 1, capstone: 1.5, pricecenter: 1.5, nur: 1.5, pie: 1.5, tasa: 1.5, playground: 2, about: 3, resume: 3.5 };
  const viewOf = () => { const h = location.hash.slice(1); return views.includes(h) ? h : 'home'; };
  let shown = viewOf();
  addEventListener('hashchange', () => { shown = viewOf(); });
  // clicking a card grows that card to fill the screen, then the page it links to fades in from it
  const expand = (card, go) => {
    busy = true;
    const D = 260, ez = 'cubic-bezier(.22,.8,.24,1)';
    const r = card.getBoundingClientRect(), img = card.querySelector('img:not(.scr)');
    const box = document.createElement('div'); box.className = 'grow'; box.setAttribute('aria-hidden', 'true');
    const rad = getComputedStyle(card).borderRadius || '24px';
    document.body.append(box);
    const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${rad})`;
    const grow = box.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: D, easing: ez, fill: 'forwards' });
    if (img) {
      // the photo keeps its crop and only scales evenly (transform only), so it never stretches
      const ir = img.getBoundingClientRect(), k = Math.max(innerWidth / ir.width, innerHeight / ir.height);
      const w = ir.width * k, h = ir.height * k, x = (innerWidth - w) / 2, y = (innerHeight - h) / 2;
      const pic = document.createElement('img'); pic.src = img.currentSrc || img.src; pic.alt = '';
      Object.assign(pic.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transformOrigin: '0 0', objectPosition: getComputedStyle(img).objectPosition });
      box.append(pic);
      const t0 = `translate(${ir.left - x}px, ${ir.top - y}px) scale(${1 / k})`;
      pic.animate([{ transform: t0 }, { transform: 'none' }], { duration: D, easing: ez, fill: 'forwards' });
      pic.animate([{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: D, easing: 'ease-in-out', fill: 'forwards' });
    }
    // swap the page while the card still covers the screen, let the browser finish that
    // heavy layout off-screen (two frames), then fade the cover away
    const frame = () => new Promise(r => requestAnimationFrame(() => r()));
    grow.finished.then(() => { go(); return frame(); }).then(frame).then(() => {
      const m = document.querySelector('main:not([hidden])');
      if (m) m.animate([{ transform: 'translateY(8px)' }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)' });
      return box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-out', fill: 'forwards' }).finished;
    }).then(() => { box.remove(); busy = false; });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || busy || e.defaultPrevented) return;
    const h = a.getAttribute('href').slice(1) || 'home';
    const cur = viewOf(), target = views.includes(h) ? h : 'home';
    if (target === cur) return;
    e.preventDefault();
    const go = () => { location.hash = h === 'home' ? 'home' : h; };
    const card = a.closest('.card, .feat, .tile');
    if (card) expand(card, go);
    else {
      // plain page switch: a quick, quiet fade in of the new page
      addEventListener('hashchange', () => requestAnimationFrame(() => {
        const m = document.querySelector('main:not([hidden])');
        if (m) m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      }), { once: true });
      go();
    }
  }, true);
  // parallax on big covers
  const covers = [...document.querySelectorAll('.cover-xl img')];
  const par = () => {
    for (const im of covers) {
      if (!im.offsetParent) continue;
      const r = im.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      im.style.transform = `translateY(${p * -40}px) scale(1.08)`;
    }
  };
  addEventListener('scroll', par, { passive: true }); addEventListener('hashchange', () => setTimeout(par, 80)); par();
  // heading wipes for .head blocks
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .3 });
  document.querySelectorAll('.head').forEach(h => io.observe(h));
})();



(() => {
  const nav = document.querySelector('.nav'), pill = nav.querySelector('.wrap');
  const darkSel = '.lb.on';
  let darkEls = [];
  const collect = () => { try { darkEls = [...document.querySelectorAll(darkSel)]; } catch (e) { darkEls = [...document.querySelectorAll('.art, .statband, .next, footer')];  } };
  const check = () => {
    const r = pill.getBoundingClientRect(), y = r.top + r.height / 2;
    const dark = darkEls.some(el => { if (!el.offsetParent && el.tagName !== 'FOOTER') return false; const b = el.getBoundingClientRect(); return b.height && b.top <= y && b.bottom >= y; });
    nav.classList.toggle('on-dark', dark);
  };
  collect(); check();
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  addEventListener('hashchange', () => setTimeout(() => { collect(); check(); }, 80));
  addEventListener('introdone', check);
})();

/* Chapter rail for case studies */
{
  const studies = ['capstone', 'pricecenter', 'nur', 'pie', 'tasa'];
  const rail = document.createElement('nav');
  rail.className = 'rail';
  rail.setAttribute('aria-label', 'Sections of this case study');
  document.body.appendChild(rail);
  const short = {'The challenge':'Challenge','My approach':'Approach','The work':'Work','The results':'Results','Iterating on feedback':'Iteration','Learning from the data':'Data','Key findings':'Findings','What I learned':'Lessons','My role':'My role','From sketch to screen':'Process','What came next':'What’s next','Usability tests':'Testing','What I changed':'Changes','How I’d measure it':'Measures','The starting point':'Starting point','The research':'Research','Reframing the problem':'Reframe','The deck':'Deck','Three recommendations':'Recommendations','How the recommendations evolved':'Iteration','A three-phase pilot':'Pilot','What I’d do differently':'Lessons'};
  let heads = [], links = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function build() {
    const v = location.hash.slice(1);
    rail.innerHTML = ''; heads = []; links = [];
    if (!studies.includes(v)) { rail.classList.remove('show'); return; }
    const main = document.querySelector(`main[data-view="${v}"]`);
    heads = [...main.querySelectorAll('h2')].filter(h => !h.closest('.next') && !h.classList.contains('sr-only'));
    const ol = document.createElement('ol');
    heads.forEach((h, i) => {
      if (!h.id) h.id = `${v}-s${i}`;
      const a = document.createElement('a');
      a.href = '#' + v;
      a.textContent = short[h.textContent.trim()] || h.textContent.trim().replace(/^The /, '').replace(/^./, c => c.toUpperCase());
      a.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        h.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      });
      const li = document.createElement('li'); li.appendChild(a); ol.appendChild(li); links.push(a);
    });
    rail.appendChild(ol);
    update();
  }

  function update() {
    if (!heads.length) return;
    const vh = innerHeight;
    const nx = document.querySelector('main:not([hidden]) .next');
    const atEnd = nx && nx.getBoundingClientRect().top < vh * 0.75;
    rail.classList.toggle('show', heads[0].getBoundingClientRect().top < vh * 0.7 && !atEnd);
    let cur = 0;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top < vh * 0.35) cur = i; });
    links.forEach((a, i) => a.setAttribute('aria-current', i === cur ? 'true' : 'false'));
    // blue blueprint sheets under the rail: links switch to light text there
    const dark = [...document.querySelectorAll('main:not([hidden]) .statband, main:not([hidden]) header.glowbox, main:not([hidden]) .results .numbers, footer')].map(el => el.getBoundingClientRect());
    links.forEach(a => {
      const r = a.getBoundingClientRect(), y = r.top + r.height / 2;
      a.classList.toggle('on-dark', dark.some(d => y > d.top && y < d.bottom));
    });
    // over a blue sheet the list would sit half on blue and half on cream, so it steps aside
    const rr = rail.getBoundingClientRect();
    rail.classList.toggle('over-blue', dark.some(d => d.bottom > rr.top && d.top < rr.bottom));
  }

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  addEventListener('hashchange', () => setTimeout(build, 50));
  build();
}

/* Skip link: move focus to the visible page's main content */
{
  const skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const main = document.querySelector('main[data-view]:not([hidden])');
    if (!main) return;
    const target = main.querySelector('h1') || main;
    target.setAttribute('tabindex', '-1');
    target.focus();
    target.scrollIntoView({ block: 'start' });
  });
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('.more-btn');
  if (!b) return;
  const sec = b.closest('section');
  const open = sec.classList.toggle('work-collapsed') === false;
  b.setAttribute('aria-expanded', open);
  b.textContent = open ? 'Show fewer' : `Show ${b.dataset.n} more pieces`;
  if (!open) b.scrollIntoView({ block: 'center' });
});

/* Art playground: an endless canvas you can drag, scroll or arrow around */
for (const sec of document.querySelectorAll('.play')) {
  const view = sec.querySelector('.play-view');
  const tpl = sec.querySelector('template');
  if (view && tpl) {
    const world = view.querySelector('.play-world');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const figs = [...tpl.content.querySelectorAll('figure')];
    const S = Math.max(.62, Math.min(1, innerWidth / 1100));
    const COLS = figs.length > 30 ? 6 : 5, CWID = Math.round(240 * S), GAP = Math.max(8, Math.round(10 * S)), PAD = 7;
    // tight masonry with even gaps: try many orders and keep the one whose columns end closest together
    const hs = figs.map(f => { const img = f.querySelector('img'); return Math.round((CWID - PAD * 2) * img.height / img.width) + PAD * 2; });
    const rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const pack = order => {
      const cols = Array.from({ length: COLS }, () => ({ h: 0, items: [] }));
      order.forEach(i => { const c = cols.reduce((a, b) => (b.h < a.h ? b : a)); c.items.push({ f: figs[i], h: hs[i] }); c.h += hs[i] + GAP; });
      return cols;
    };
    let cols = pack(figs.map((_, i) => i)), spread = Infinity, seed = 1;
    for (let t = 0; t < 400; t++) {
      const order = figs.map((_, i) => i);
      if (t) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd(seed++) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const c = pack(order), hh = c.map(x => x.h), sp = Math.max(...hh) - Math.min(...hh);
      if (sp < spread) { spread = sp; cols = c; }
    }
    const H = Math.max(...cols.map(c => c.h)), W = COLS * (CWID + GAP);
    const tile = document.createElement('div');
    tile.className = 'play-tile';
    tile.style.width = W + 'px'; tile.style.height = H + 'px';
    let n = 0;
    cols.forEach((c, ci) => {
      // the last few px of difference are taken up by the pieces themselves, so every gap stays the same
      const slack = H - c.h, k = c.items.length;
      let y = ci % 2 ? Math.round(H * .35) : 0;
      c.items.forEach(({ f, h }, ii) => {
        const extra = Math.floor(slack / k) + (ii < slack % k ? 1 : 0);
        const fig = f.cloneNode(true);
        fig.style.width = CWID + 'px';
        fig.style.left = ci * (CWID + GAP) + 'px';
        fig.style.top = (y % H) + 'px';
        fig.style.rotate = ((rnd(++n) - .5) * 3).toFixed(1) + 'deg';
        fig.style.height = (h + extra) + 'px'; // exact box height keeps every gap equal
        tile.append(fig); y += h + GAP + extra;
      });
    });
    // tiles around the viewport; panning wraps by one tile so the edge never shows
    for (let y = -1; y <= 2; y++) for (let x = -1; x <= 2; x++) {
      const t = tile.cloneNode(true);
      t.style.left = x * W + 'px'; t.style.top = y * H + 'px';
      if (x || y) t.setAttribute('aria-hidden', 'true'), t.querySelectorAll('img').forEach(im => im.alt = '');
      world.append(t);
    }
    let px = -W / 2 + 40, py = -H / 3, vx = 0, vy = 0, raf = 0;
    const draw = () => {
      const ox = ((px % W) + W) % W - W, oy = ((py % H) + H) % H - H;
      world.style.transform = `translate3d(${ox}px,${oy}px,0)`;
    };
    const glide = () => {
      vx *= .93; vy *= .93; px += vx; py += vy; draw();
      raf = Math.abs(vx) + Math.abs(vy) > .2 ? requestAnimationFrame(glide) : 0;
    };
    let down = null, moved = 0, last = null;
    view.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      cancelAnimationFrame(raf); raf = 0;
      down = { x: e.clientX, y: e.clientY }; last = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; vx = vy = 0;
      view.setPointerCapture(e.pointerId); view.classList.add('grabbing');
    });
    view.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y, now = performance.now(), dt = Math.max(1, now - last.t);
      px += dx; py += dy; moved += Math.abs(dx) + Math.abs(dy);
      vx = dx * 16 / dt; vy = dy * 16 / dt;
      last = { x: e.clientX, y: e.clientY, t: now }; draw();
    });
    const up = () => {
      if (!down) return; down = null; view.classList.remove('grabbing');
      if (!reduce && moved > 6) raf = requestAnimationFrame(glide);
    };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    // blueprint x-ray: on touch screens the first tap shows it, the second opens the piece
    if (matchMedia('(hover: none)').matches) view.addEventListener('click', e => {
      const f = e.target.closest('.play-tile figure');
      if (!f || moved > 6 || f.classList.contains('xray')) return;
      for (const o of world.querySelectorAll('figure.xray')) o.classList.remove('xray');
      f.classList.add('xray'); e.stopPropagation(); e.preventDefault();
    }, true);
    // a drag shouldn't open the lightbox
    view.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
    view.addEventListener('wheel', e => {
      e.preventDefault(); cancelAnimationFrame(raf); raf = 0;
      const k = e.deltaMode === 1 ? 32 : 1;
      px -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k;
      if (!(e.shiftKey && !e.deltaX)) py -= e.deltaY * k;
      draw();
    }, { passive: false });
    view.addEventListener('keydown', e => {
      const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[e.key];
      if (!step) return; e.preventDefault(); px += step[0]; py += step[1]; draw();
    });
    addEventListener('resize', draw);
    addEventListener('hashchange', () => setTimeout(draw, 60));
    draw();
  }
}

// blueprint: show a light line under the nav only while a blue section scrolls beneath it
(() => {
  if (!document.documentElement.classList.contains('bp')) return;
  const nav = document.querySelector('.nav'); if (!nav) return;
  const BLUE = '.home-hero, header.glowbox, .notebook, .results .numbers, .feat, .about-quote, .statband, .play-label, footer';
  let raf = 0;
  const check = () => {
    raf = 0;
    let on = false;
    if (scrollY > 2) {
      const y = nav.getBoundingClientRect().bottom + 3;
      for (const x of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const el = document.elementFromPoint(innerWidth * x, y);
        if (el && el.closest(BLUE)) { on = true; break; }
      }
    }
    nav.classList.toggle('bp-sep', on);
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('hashchange', () => setTimeout(check, 250));
  check();
})();

/* Hero sketch: with a mouse, drag on the blue hero to draw in white graphite.
   Links and the "real" tooltip still work; touch scrolling is untouched. */
(() => {
  const hero = document.querySelector('.home-hero');
  if (!hero || !document.documentElement.classList.contains('bp')) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  hero.style.position = 'relative';
  const cv = document.createElement('canvas'); cv.className = 'sketch'; cv.setAttribute('aria-hidden', 'true');
  const hint = document.createElement('p'); hint.className = 'sketch-hint'; hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = 'Drag to sketch <button type="button" class="sketch-clear">Erase</button>';
  hero.append(cv, hint);
  const ctx = cv.getContext('2d');
  const strokes = [], mk = document.createElement('canvas'); let cur = null;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2), r = hero.getBoundingClientRect();
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);
    // Mask of everything strokes must not cover, cut to the exact shapes (letters, photo edge,
    // dimension lines, compass), so people can draw right up to them.
    mk.width = cv.width; mk.height = cv.height;
    const m = mk.getContext('2d'), W = r.width, H = r.height;
    m.setTransform(d, 0, 0, d, 0, 0); m.fillStyle = m.strokeStyle = '#000';
    const box = (q, p = 0) => q.width && m.fillRect(q.left - r.left - p, q.top - r.top - p, q.width + p * 2, q.height + p * 2);
    const inset = parseFloat(getComputedStyle(hero, '::before').top) || 14; // ruler frame line
    m.fillRect(0, 0, W, H); m.clearRect(inset + 1, inset + 1, W - inset * 2 - 2, H - inset * 2 - 2);
    const hi = hero.querySelector('.hi-img');
    if (hi && hi.complete) { const q = hi.getBoundingClientRect();
      for (let a = 0; a < 8; a++) m.drawImage(hi, q.left - r.left + Math.cos(a * .785) * 1.5, q.top - r.top + Math.sin(a * .785) * 1.5, q.width, q.height); }
    hero.querySelectorAll('.hi-sub').forEach(sub => {
      const cs = getComputedStyle(sub); m.font = cs.font; m.lineWidth = 3; m.lineJoin = 'round';
      const asc = m.measureText('Hg').fontBoundingBoxAscent, tw = document.createTreeWalker(sub, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) {
        if (n.parentElement.closest('.peek-tip')) continue;
        const rg = document.createRange();
        n.textContent.replace(/\S+/g, (w, at) => {
          rg.setStart(n, at); rg.setEnd(n, at + w.length); const q = rg.getBoundingClientRect();
          const x = q.left - r.left, y = q.top - r.top + asc; m.fillText(w, x, y); m.strokeText(w, x, y);
        });
      }
    });
    hero.querySelectorAll('.hl').forEach(el => { const q = el.getBoundingClientRect(), u = getComputedStyle(el, '::after');
      m.fillRect(q.left - r.left - 1, q.bottom - r.top - parseFloat(u.bottom) - parseFloat(u.height) - 1, q.width + 2, parseFloat(u.height) + 2); });
    hero.querySelectorAll('.polaroid, .sketch-hint').forEach(el => box(el.getBoundingClientRect(), 1));
    hero.querySelectorAll('.sk-photos').forEach(el => { const q = el.getBoundingClientRect(), x = q.left - r.left, y = q.top - r.top;
      const b = getComputedStyle(el, '::before'), a = getComputedStyle(el, '::after');
      m.fillRect(x, y + parseFloat(b.top) - 1, q.width, parseFloat(b.height) + 2);
      m.fillRect(x + q.width - parseFloat(a.right) - parseFloat(a.width) - 1, y, parseFloat(a.width) + 2, q.height); });
    const c = getComputedStyle(hero, '::after');
    m.fillRect(W - parseFloat(c.right) - parseFloat(c.width), H - parseFloat(c.bottom) - parseFloat(c.height), parseFloat(c.width), parseFloat(c.height));
    redraw();
  };
  // graphite: a soft main line plus a faint, slightly offset grain line
  const seg = (a, b) => {
    const dist = Math.hypot(b.x - a.x, b.y - a.y), w = Math.max(1.1, 2.2 - dist / 18);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(238,244,255,.82)'; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(238,244,255,.25)'; ctx.lineWidth = w * .6;
    const j = () => (Math.random() - .5) * 1.6;
    ctx.beginPath(); ctx.moveTo(a.x + j(), a.y + j()); ctx.lineTo(b.x + j(), b.y + j()); ctx.stroke();
    cut(Math.min(a.x, b.x) - 6, Math.min(a.y, b.y) - 6, Math.abs(b.x - a.x) + 12, Math.abs(b.y - a.y) + 12);
  };
  // erase stroke pixels that landed on the mask (only around the new segment, to stay quick)
  const cut = (x, y, w, h) => {
    const d = cv.width / (cv.clientWidth || 1), sx = Math.max(0, Math.floor(x * d)), sy = Math.max(0, Math.floor(y * d));
    const sw = Math.min(cv.width - sx, Math.ceil(w * d)), sh = Math.min(cv.height - sy, Math.ceil(h * d));
    if (sw <= 0 || sh <= 0 || !mk.width) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mk, sx, sy, sw, sh, sx, sy, sw, sh); ctx.restore();
  };
  const redraw = () => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore();
    strokes.forEach(s => { for (let i = 1; i < s.length; i++) seg(s[i - 1], s[i]); });
  };
  const pt = e => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  hero.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.pointerType !== 'mouse' || e.target.closest('a, button, .peek, .sketch-hint')) return;
    e.preventDefault();
    cur = [pt(e)]; strokes.push(cur); hero.setPointerCapture(e.pointerId); hero.classList.add('drawing');
  });
  hero.addEventListener('pointermove', e => {
    if (!cur) return;
    const p = pt(e), last = cur[cur.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) < 1.5) return;
    cur.push(p); seg(last, p); hint.classList.add('has');
  });
  const end = () => { cur = null; hero.classList.remove('drawing'); };
  hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);
  hint.querySelector('.sketch-clear').addEventListener('click', () => {
    strokes.length = 0; hint.classList.remove('has');
    cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out' }).finished.then(redraw);
  });
  new ResizeObserver(fit).observe(hero); fit();
  if (document.fonts) document.fonts.ready.then(fit);
  addEventListener('load', fit);
})();

/* Home: the Price Center app card taps through the prototype's real path (Eat, Commuter Kitchen, Directions, Map) */
(() => {
  const demo = document.querySelector('.demo');
  if (!demo || !demo.animate) return;
  const phone = demo.querySelector('.phone'), tap = demo.querySelector('.tap');
  const scr = [...phone.querySelectorAll('.scr')], steps = [...demo.querySelectorAll('.steps li button')], toggle = demo.querySelector('.demo-toggle');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // where the finger lands on each 402 x 874 screen
  const at = [[65, 225], [150, 281], [201, 724]];
  const hold = [1300, 1300, 1700, 3000];
  let cur = 0, paused = still.matches, seen = false, timer = 0, run = 0, moves = [];

  const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
  const play = (el, frames, opt) => { const a = el.animate(frames, { fill: 'both', ...opt }); moves.push(a); return a.finished; };
  const clear = () => { clearTimeout(timer); moves.forEach(a => a.cancel()); moves = []; scr.forEach(s => s.classList.remove('under')); };

  function show(n) {
    cur = n;
    scr.forEach((s, i) => s.classList.toggle('on', i === n));
    steps.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  async function change(n, back) {
    const old = scr[cur];
    show(n);
    old.classList.add('under');
    // same move as the prototype: the next screen slides in over the last one
    await play(scr[n], back ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: back ? 400 : 300, easing: 'ease-out' });
    old.classList.remove('under');
  }
  async function press([x, y]) {
    const w = phone.clientWidth, k = w / 402, X = x * k, Y = y * k;
    const to = `translate(${X}px, ${Y}px)`;
    await play(tap, [{ transform: `translate(${X + w * .16}px, ${Y + w * .22}px)`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: to, opacity: 1 }], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
    await play(tap, [{ transform: `${to} scale(1)`, opacity: 1 }, { transform: `${to} scale(.72)`, opacity: 1, offset: .45 }, { transform: `${to} scale(1.25)`, opacity: 0 }], { duration: 380, easing: 'ease-out' });
  }
  async function loop() {
    const me = ++run;
    try {
      while (me === run) {
        await wait(hold[cur]);
        if (me !== run) return;
        if (cur < 3) { await press(at[cur]); if (me !== run) return; await change(cur + 1); }
        else await change(0, true);
        if (me === run) moves = [];
      }
    } catch (e) { /* a cancelled animation just ends this run */ }
  }
  const stop = () => { run++; clear(); };
  // only runs while it is on screen, in the front tab and not paused
  function sync() { stop(); if (seen && !paused && !document.hidden) loop(); }
  function label() { toggle.textContent = paused ? 'Play' : 'Pause'; }

  toggle.hidden = false; label();
  toggle.addEventListener('click', () => { paused = !paused; label(); sync(); });
  steps.forEach((b, i) => b.addEventListener('click', () => { paused = true; label(); stop(); show(i); }));
  still.addEventListener('change', () => { if (still.matches) { paused = true; label(); sync(); } });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v !== seen) { seen = v; sync(); } }, { threshold: .35 }).observe(phone);
})();
