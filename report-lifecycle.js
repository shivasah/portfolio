/* The lifecycle reads in document order. Motion only reinforces that order. */
(() => {
  'use strict';
  const root = document.querySelector('#lifecycle.report-direction');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const groups = [
      [root.querySelector('.report-direction__stages'), '.report-direction__stages > li'],
      [root.querySelector('.report-direction__scope'), '.report-direction__scope-item'],
      [root.querySelector('.report-direction__releases ol'), '.report-direction__releases li']
    ];
    groups.forEach(([trigger, selector]) => {
      const items = [...root.querySelectorAll(selector)];
      // Stay readable before playback; no pins, scrub, hidden copy or new clock.
      gsap.from(items, {
        y: 14, opacity: .65, duration: .65, stagger: .1, ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {trigger, start: 'top 88%', once: true}
      });
    });
  });
  addEventListener('pagehide', event => { if (!event.persisted) media.revert(); });
})();
