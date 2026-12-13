{
  const studies = ['capstone', 'nur', 'pie', 'tasa', 'resume', 'work', 'about', 'playground'];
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
    const navFor = ['capstone', 'nur', 'pie', 'tasa'].includes(view) ? 'work' : view === 'resume' ? 'about' : view;
    for (const a of document.querySelectorAll('.nav ul a')) {
      if (a.getAttribute('href').slice(1) === navFor) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    const titles = { home: 'Evan Jo · Product & UX', capstone: 'Price Center capstone · Evan Jo', nur: 'NUR Protein · Evan Jo', pie: 'PIE · Evan Jo', tasa: 'TASA · Evan Jo', resume: 'Resume · Evan Jo', work: 'Work · Evan Jo', about: 'About · Evan Jo', playground: 'Playground · Evan Jo' };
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
  const views = ['capstone', 'nur', 'pie', 'tasa', 'resume', 'work', 'about', 'playground'];
  const colors = { capstone: '#1E3A5F', nur: '#1E3A5F', pie: '#1E3A5F', tasa: '#1E3A5F', resume: '#1E3A5F', work: '#1E3A5F', about: '#1E3A5F', playground: '#1E3A5F', home: '#1E3A5F' };
  const names = { capstone: 'Price Center', nur: 'NUR Protein', pie: 'PIE Foundation', tasa: 'TASA', resume: 'Resume', work: 'Work', about: 'About', playground: 'Playground', home: 'Evan Jo' };
  // paper crumple between views: the current page crumples into a ball and gets tossed
  let busy = false;
  const crumple = () => {
    const cur = document.querySelector('main:not([hidden])'); if (!cur) return null;
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, N = 36;
    const sheet = document.createElement('div'); sheet.className = 'crumple'; sheet.setAttribute('aria-hidden', 'true'); sheet.inert = true;
    const page = cur.cloneNode(true); page.removeAttribute('hidden'); page.removeAttribute('data-view');
    for (const el of page.querySelectorAll('[id]')) el.removeAttribute('id');
    page.style.transform = `translateY(${-scrollY}px)`;
    const inner = document.createElement('div'); inner.className = 'crumple-page'; inner.append(page);
    // crumpled paper facets: a jittered triangle mesh, each facet lit or shaded like folded paper
    const facets = (cols, jit, strength) => {
      const rows = Math.round(cols * H / W), cw = W / cols, ch = H / rows, P = [];
      for (let y = 0; y <= rows; y++) { P[y] = []; for (let x = 0; x <= cols; x++) P[y][x] = [x * cw + (x && x < cols ? (Math.random() - .5) * cw * jit : 0), y * ch + (y && y < rows ? (Math.random() - .5) * ch * jit : 0)]; }
      let out = '';
      const tri = (p, q, r) => {
        const nx = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]);
        const lit = Math.sin(nx * 0.013 + Math.random() * 6.28), a = (Math.abs(lit) * strength).toFixed(3);
        out += `<path d="M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${q[0].toFixed(0)} ${q[1].toFixed(0)}L${r[0].toFixed(0)} ${r[1].toFixed(0)}Z" fill="${lit > 0 ? '#fff' : '#3a332c'}" fill-opacity="${lit > 0 ? a * .9 : a}" stroke="#3a332c" stroke-opacity="${(strength * .35).toFixed(3)}" stroke-width=".8"/>`;
      };
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const A = P[y][x], B = P[y][x + 1], C = P[y + 1][x], D = P[y + 1][x + 1];
        if (Math.random() < .5) { tri(A, B, D); tri(A, D, C); } else { tri(A, B, C); tri(B, D, C); }
      }
      return out;
    };
    const R = Math.min(W, H) * .17;
    const mk = (cls, inner) => { const d = document.createElement('div'); d.className = 'crumple-crease ' + cls; d.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`; return d; };
    const crease = mk('c1', facets(7, .9, .22));
    const crease2 = mk('c2', facets(16, 1, .3));
    const shade = mk('c3', `<defs><radialGradient id="cr-ball" cx="${cx}" cy="${cy}" r="${R * 1.15}" fx="${cx - R * .35}" fy="${cy - R * .4}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#3a332c" stop-opacity="0"/><stop offset="1" stop-color="#3a332c" stop-opacity=".45"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#cr-ball)"/>`);
    sheet.append(inner, crease, crease2, shade); document.body.append(sheet);
    // polygons: the screen edge, a wrinkled mid-shape, then a small ball, all with matching angles
    const edge = [], mid = [], ball = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a);
      const t = Math.min(dx ? (W / 2) / Math.abs(dx) : 1e9, dy ? (H / 2) / Math.abs(dy) : 1e9);
      edge.push([cx + dx * t, cy + dy * t]);
      const m = t * (.5 + Math.random() * .22); mid.push([cx + dx * m, cy + dy * m]);
      const r = Math.min(W, H) * (.15 + Math.random() * .035); ball.push([cx + dx * r, cy + dy * r]);
    }
    const poly = pts => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    const ease = 'cubic-bezier(.5,0,.3,1)', T = 720;
    const a1 = sheet.animate([{ clipPath: poly(edge), transform: 'none' }, { clipPath: poly(mid), transform: 'rotate(-5deg) scale(.95)', offset: .45 }, { clipPath: poly(ball), transform: 'rotate(10deg) scale(.9)' }], { duration: T, easing: ease, fill: 'forwards' });
    crease.animate([{ opacity: 0 }, { opacity: 1, offset: .35 }, { opacity: 1 }], { duration: T, fill: 'forwards' });
    crease2.animate([{ opacity: 0, transform: 'scale(1.15)' }, { opacity: 0, offset: .25 }, { opacity: 1, transform: 'scale(1)' }], { duration: T, easing: ease, fill: 'forwards' });
    shade.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1 }], { duration: T, fill: 'forwards' });
    inner.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.75)', opacity: .3, offset: .3 }, { transform: 'scale(.55)', opacity: 0, offset: .5 }, { transform: 'scale(.55)', opacity: 0 }], { duration: T, easing: ease, fill: 'forwards' });
    a1.finished.then(() => new Promise(r => setTimeout(r, 90))).then(() => sheet.animate([{ transform: 'rotate(10deg) scale(.9)' }, { transform: `translate(${W * .3}px, ${-H * .06}px) rotate(70deg) scale(.82)`, offset: .35 }, { transform: `translate(${W * .45}px, ${H * .8}px) rotate(170deg) scale(.7)` }], { duration: 520, easing: 'cubic-bezier(.45,0,.7,.6)', fill: 'forwards' }).finished).then(() => { sheet.remove(); busy = false; });
    return sheet;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || busy || e.defaultPrevented) return;
    const h = a.getAttribute('href').slice(1) || 'home';
    const cur = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
    const target = views.includes(h) ? h : 'home';
    if (target === cur) return;
    e.preventDefault(); busy = true;
    if (!crumple()) busy = false;
    location.hash = h === 'home' ? 'home' : h;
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
  const studies = ['capstone', 'nur', 'pie', 'tasa'];
  const rail = document.createElement('nav');
  rail.className = 'rail';
  rail.setAttribute('aria-label', 'Sections of this case study');
  document.body.appendChild(rail);
  const short = {'The challenge':'Challenge','My approach':'Approach','The work':'Work','The results':'Results','Iterating on feedback':'Iteration','Learning from the data':'Data','Key findings':'Findings','What I learned':'Lessons','My role':'My role','The starting point':'Starting point','The research':'Research','Reframing the problem':'Reframe','The deck':'Deck','Three recommendations':'Recommendations','How the recommendations evolved':'Iteration','A three-phase pilot':'Pilot','What I’d do differently':'Lessons'};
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
    const dark = [];
    links.forEach(a => {
      const r = a.getBoundingClientRect(), y = r.top + r.height / 2;
      a.classList.toggle('on-dark', dark.some(d => y > d.top && y < d.bottom));
    });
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
    const COLS = figs.length > 30 ? 6 : 5, CWID = Math.round(240 * S), GAP = Math.round(14 * S), PAD = 7;
    // tight masonry: each piece goes in the shortest column, full column width
    const cols = Array.from({ length: COLS }, () => ({ h: 0, items: [] }));
    figs.forEach(f => {
      const img = f.querySelector('img');
      const h = Math.round((CWID - PAD * 2) * img.height / img.width) + PAD * 2;
      const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
      c.items.push({ f, h }); c.h += h + GAP;
    });
    const H = Math.max(...cols.map(c => c.h)), W = COLS * (CWID + GAP);
    const tile = document.createElement('div');
    tile.className = 'play-tile';
    tile.style.width = W + 'px'; tile.style.height = H + 'px';
    const rnd = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    let n = 0;
    cols.forEach((c, ci) => {
      // spread any leftover height so every column wraps seamlessly
      const extra = (H - c.h) / c.items.length;
      let y = ci % 2 ? Math.round(H * .35) : 0;
      c.items.forEach(({ f, h }) => {
        const fig = f.cloneNode(true);
        fig.style.width = CWID + 'px';
        fig.style.left = ci * (CWID + GAP) + 'px';
        fig.style.top = Math.round(y % H) + 'px';
        fig.style.rotate = ((rnd(++n) - .5) * 3).toFixed(1) + 'deg';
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
