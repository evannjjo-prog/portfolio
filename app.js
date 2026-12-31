/* Pages live in one document and switch on the hash. */
{
  const titles = {
    home: 'Evan Jo · Product & UX', capstone: 'Price Center capstone · Evan Jo', pricecenter: 'Price Center app · Evan Jo',
    nur: 'NUR Protein · Evan Jo', pie: 'PIE · Evan Jo', tasa: 'TASA · Evan Jo', drawings: 'Drawings · Evan Jo',
    about: 'About · Evan Jo', resume: 'Resume · Evan Jo',
  };
  // #playground is the old name of the drawings page, #work is a section of the homepage
  const alias = { playground: 'drawings', work: 'home' };
  const navFor = { home: '', drawings: '#drawings', about: '#about', resume: '#about' };
  const lb = document.getElementById('lb'), lbImg = lb.querySelector('img'), lbBtn = lb.querySelector('button');
  let back = null;

  const route = () => {
    const h = location.hash.slice(1), name = alias[h] || h, view = name in titles ? name : 'home';
    if (lb.classList.contains('on')) close();
    for (const m of document.querySelectorAll('main[data-view]')) m.hidden = m.dataset.view !== view;
    document.title = titles[view];
    const cur = h === 'work' ? '#work' : navFor[view] ?? '#work';
    for (const a of document.querySelectorAll('nav a')) a.toggleAttribute('aria-current', a.getAttribute('href') === cur);
    const spot = h === 'work' && document.getElementById('work');
    if (spot) spot.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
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

  // app walkthrough on the homepage
  const shots = [...document.querySelectorAll('.phone img')], steps = [...document.querySelectorAll('.steps button')];
  steps.forEach((b, i) => b.addEventListener('click', () => {
    shots.forEach((s, k) => s.classList.toggle('on', k === i));
    steps.forEach((s, k) => k === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'));
  }));

  addEventListener('hashchange', route);
  route();
}
