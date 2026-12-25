/* Small differences in scroll depth make the sheets feel separate from their
   background. Existing Lenis/GSAP own the scroll clock; no extra RAF or pin. */
(() => {
  'use strict';
  const section = document.querySelector('body.page-case-reports #learning');
  const cards = section && [...section.querySelectorAll('.mr-tactile-card')];
  if (!cards?.length || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add({
    wide: '(min-width: 1001px)',
    narrow: '(max-width: 1000px)',
    reduced: '(prefers-reduced-motion: reduce)',
  }, context => {
    if (context.conditions.reduced) return;
    const depth = context.conditions.wide ? [18, 30, 22] : [8, 12, 9];
    cards.forEach((card, index) => {
      gsap.fromTo(card, { '--reflection-card-y': `${depth[index]}px` }, {
        '--reflection-card-y': `${-depth[index]}px`,
        ease: 'none',
        scrollTrigger: {
          id: `reports-paper-${index + 1}`,
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: .85,
          invalidateOnRefresh: true,
        },
      });
    });
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener('pagehide', event => {
    if (!event.persisted) media.revert();
  });
})();
