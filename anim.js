/* GSAP motion: quiet fade-ups and count-ups. Skipped entirely for reduced motion. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const ease = 'power3.out';

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Home hero, on load
    const heroText = document.querySelectorAll('.hero2 .eyebrow, .hero2 h1, .hero2 .lead, .hero2 .ctas');
    const tl = gsap.timeline({ defaults: { ease } });
    tl.from(heroText, { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08, clearProps: 'transform,opacity,visibility' })
      .from('.h2-shot', { y: 28, autoAlpha: 0, scale: 0.985, duration: 1, clearProps: 'all' }, 0.2);

    // Count up a number while keeping its prefix and suffix (494K, +277%, 6K+)
    const countUp = el => {
      const raw = el.textContent.trim();
      const m = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
      if (!m) return;
      const [, pre, num, post] = m;
      const end = parseFloat(num.replace(/,/g, ''));
      const dec = (num.split('.')[1] || '').length;
      const obj = { v: 0 };
      el.style.minWidth = el.offsetWidth + 'px';
      gsap.to(obj, { v: end, duration: 1.4, ease: 'power2.out',
        onUpdate: () => { el.textContent = pre + obj.v.toFixed(dec) + post; },
        onComplete: () => { el.textContent = raw; } });
    };
    ScrollTrigger.create({ trigger: '.numbers', start: 'top 92%', once: true,
      onEnter: () => document.querySelectorAll('.numbers strong').forEach(countUp) });

    // Everything else fades up as it scrolls in, in small staggered groups
    const items = gsap.utils.toArray(
      '.numbers > li, .head, .cards > *, .quote, .about > div, .story .narrow, .glance > div, .decisions > li, .stats > *, .charts > *, .reframe > div, .iter-row > *, .next a'
    ).filter(el => !el.closest('.home-hero .hero2'));
    gsap.set(items, { autoAlpha: 0, y: 22 });
    ScrollTrigger.batch(items, {
      start: 'top 92%', once: true,
      onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, ease, stagger: 0.07, overwrite: true, clearProps: 'transform' })
    });

    // Views are swapped by hash, so recalculate positions after each switch
    const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    addEventListener('hashchange', refresh);
    addEventListener('load', refresh);
    return () => removeEventListener('hashchange', refresh);
  });
})();
