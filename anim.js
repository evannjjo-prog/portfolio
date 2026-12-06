/* GSAP motion, kept to two things: the home hero enters once on load, and one moment per
   case study (the reframe). Nothing else moves because the page scrolled. Off for reduced motion. */
(() => {
  if (!window.gsap) return;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const ease = 'expo.out';

  // Wrap the "obvious question" text so it can be struck through
  for (const p of document.querySelectorAll('.reframe > div:first-child p:not(.rf-l)')) {
    p.innerHTML = `<span class="strike">${p.innerHTML}</span>`;
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Hero entrance, once (skipped in the brutalist experiment, which is instant by design)
    if (!document.documentElement.classList.contains('brutal')) gsap.timeline({ defaults: { ease } })
      .from('.hero2 .eyebrow, .hero2 h1, .hero2 .lead, .hero2 .ctas',
        { y: 14, autoAlpha: 0, duration: 0.9, stagger: 0.06, clearProps: 'transform,opacity,visibility' })
      .from('.h2-shot img', { scale: 1.06, autoAlpha: 0, duration: 1.1, clearProps: 'all' }, 0.15);

    // The moment: in each "Reframing the problem" block, strike the obvious question,
    // nudge the arrow, then bring up the real question
    if (!window.ScrollTrigger) return;
    for (const box of document.querySelectorAll('.reframe')) {
      const strike = box.querySelector('.strike');
      const arrow = box.querySelector('.rf-a');
      const real = box.querySelector('div:last-child');
      gsap.set(real, { autoAlpha: 0.35 });
      const tl = gsap.timeline({ paused: true, defaults: { ease } })
        .to(strike, { backgroundSize: '100% 1.5px', duration: 0.6 })
        .fromTo(arrow, { x: -6 }, { x: 0, duration: 0.4 }, '-=0.2')
        .to(real, { autoAlpha: 1, duration: 0.6, clearProps: 'opacity,visibility' }, '-=0.2');
      ScrollTrigger.create({ trigger: box, start: 'top 75%', once: true, onEnter: () => tl.play() });
    }
    const refresh = () => requestAnimationFrame(() => ScrollTrigger.refresh());
    addEventListener('hashchange', refresh);
    addEventListener('load', refresh);
    return () => removeEventListener('hashchange', refresh);
  });
})();
