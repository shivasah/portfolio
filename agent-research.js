/* Scroll-driven research stack. PortfolioMotion owns Lenis 1.3.17. */
(() => {
  'use strict';
  const root = document.querySelector('[data-research-deck]');
  if (!root) return;
  const layout = root.closest('.agent-research-layout');
  const runway = layout.parentElement;
  const cards = [...root.querySelectorAll('.research-deck__card')];
  const dots = [...root.querySelectorAll('[data-research-index]')];
  const status = root.querySelector('[data-research-status]');
  const listeners = [];
  let active = -1, timeline = null, media = null;
  const listen = (target, event, fn) => {
    target.addEventListener(event, fn);
    listeners.push(() => target.removeEventListener(event, fn));
  };
  function sync(index, announce = false) {
    if (index === active) return;
    active = index;
    cards.forEach((card, i) => {
      const current = i === index;
      card.inert = !current;
      card.setAttribute('aria-hidden', String(!current));
      card.tabIndex = current ? 0 : -1;
      if (!current) card.setAttribute('aria-expanded', 'false');
      else if (card.matches(':hover,:focus-visible')) card.setAttribute('aria-expanded', 'true');
    });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (announce) status.textContent = `Finding ${index + 1} of ${cards.length}: ${cards[index].querySelector('h3').textContent}`;
  }
  function reset() {
    root.classList.remove('is-enhanced');
    runway.classList.remove('is-scroll-ready');
    runway.style.removeProperty('--research-pin-top');
    runway.style.removeProperty('--research-runway-height');
    cards.forEach(card => {
      card.inert = false;
      card.removeAttribute('aria-hidden');
      card.tabIndex = 0;
    });
    active = -1;
    timeline = null;
  }
  function navigate(index) {
    const trigger = timeline?.scrollTrigger;
    if (!trigger) return;
    const target = Math.max(0, Math.min(cards.length - 1, index));
    const time = timeline.labels[`finding-${target}`] + (target ? .18 : .08);
    const progress = Math.min(.98, time / timeline.duration());
    const y = trigger.start + (trigger.end - trigger.start) * progress;
    if (window.PortfolioMotion) window.PortfolioMotion.scrollToPosition(y);
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  function initialize() {
    media?.revert();
    reset();
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    media = gsap.matchMedia();
    media.add({ desktop: '(min-width: 761px)', mobile: '(max-width: 760px)', reduce: '(prefers-reduced-motion: reduce)', short: '(max-height: 639px)' }, context => {
      if (context.conditions.reduce || context.conditions.short) return;
      root.classList.add('is-enhanced');
      const desktop = context.conditions.desktop;
      let pinTop = 24, distance = 1600, edgeSpan = 360, stickyStart = 0;
      const measure = () => {
        distance = Math.max(innerHeight * 2.1, desktop ? 1600 : 1200);
        edgeSpan = Math.min(desktop ? 420 : 300, Math.max(220, innerHeight * .42));
        const deckOffset = root.getBoundingClientRect().top - layout.getBoundingClientRect().top;
        pinTop = desktop ? Math.max(24, (innerHeight - layout.offsetHeight) / 2) : 24 - deckOffset;
        runway.style.setProperty('--research-pin-top', `${pinTop}px`);
        runway.style.setProperty('--research-runway-height', `${layout.offsetHeight + distance}px`);
        stickyStart = runway.getBoundingClientRect().top + window.scrollY - pinTop;
        root.dataset.researchHoldRange = `${Math.round(stickyStart)},${Math.round(stickyStart + distance)}`;
      };
      runway.classList.add('is-scroll-ready');
      measure();
      // Native sticky clamps velocity abruptly. A small additive translation
      // makes its rendered velocity ease 1 → 0 on arrival and 0 → 1 on exit.
      // Both curves meet normal flow with matching position and velocity.
      gsap.set(layout, { y: 0 });
      const setShift = gsap.quickSetter(layout, 'y', 'px');
      const easeStickyEdges = scroll => {
        const half = edgeSpan / 2;
        const stickyEnd = stickyStart + distance;
        let shift = 0;
        if (scroll >= stickyStart - half && scroll <= stickyStart + half) {
          const t = (scroll - stickyStart + half) / edgeSpan;
          const easedTop = half * (1 - t) * (1 - t);
          const nativeTop = Math.max(0, stickyStart - scroll);
          shift = easedTop - nativeTop;
        } else if (scroll >= stickyEnd - half && scroll <= stickyEnd + half) {
          const t = (scroll - stickyEnd + half) / edgeSpan;
          const easedTop = -half * t * t;
          const nativeTop = Math.min(0, stickyEnd - scroll);
          shift = easedTop - nativeTop;
        }
        setShift(shift);
      };
      ScrollTrigger.create({
        trigger: runway,
        start: () => stickyStart - edgeSpan / 2,
        end: () => stickyStart + distance + edgeSpan / 2,
        onRefreshInit: measure,
        onRefresh: self => easeStickyEdges(self.scroll()),
        onUpdate: self => easeStickyEdges(self.scroll()),
        onLeave: () => setShift(0),
        onLeaveBack: () => setShift(0)
      });
      const rise = () => cards[0].offsetHeight + 80;
      gsap.set(cards, { x: 0, rotation: 0, scale: 1, autoAlpha: 1, transformOrigin: '50% 0%', zIndex: i => i + 1 });
      gsap.set(cards.slice(1), { y: rise });
      sync(0);
      timeline = gsap.timeline({
        onUpdate() {
          const time = this.time();
          sync(time >= 2.3 ? 2 : time >= .85 ? 1 : 0);
        },
        scrollTrigger: {
          trigger: runway,
          // Reserve the two edge ramps for arrival/departure. Cards move only
          // while the section is fully settled between them.
          start: () => stickyStart + edgeSpan / 2,
          end: () => `+=${distance - edgeSpan}`,
          onRefreshInit: measure,
          onRefresh: self => { root.dataset.researchRange = `${Math.round(self.start)},${Math.round(self.end)}`; },
          scrub: .65,
          invalidateOnRefresh: true
        }
      });
      timeline.addLabel('finding-0', 0)
        .to({}, { duration: .3 })
        .addLabel('second-enter')
        .to(cards[0], { scale: .94, duration: 1, ease: 'none' }, 'second-enter')
        .fromTo(cards[1], { y: rise }, { y: 18, duration: 1, ease: 'none', immediateRender: true }, 'second-enter')
        .addLabel('finding-1')
        .to({}, { duration: .45 })
        .addLabel('third-enter')
        .to(cards[0], { scale: .9, duration: 1, ease: 'none' }, 'third-enter')
        .to(cards[1], { scale: .95, y: 18, duration: 1, ease: 'none' }, 'third-enter')
        .fromTo(cards[2], { y: rise }, { y: 36, duration: 1, ease: 'none', immediateRender: true }, 'third-enter')
        .addLabel('finding-2')
        .to({}, { duration: .45 });
      return reset;
    }, root);
    ScrollTrigger.refresh();
  }
  dots.forEach((dot, index) => listen(dot, 'click', () => navigate(index)));
  listen(root, 'keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (!timeline) return;
    event.preventDefault();
    const target = Math.max(0, Math.min(cards.length - 1, active + (event.key === 'ArrowRight' ? 1 : -1)));
    if (cards.includes(document.activeElement)) dots[target].focus();
    navigate(target);
  });
  listen(window, 'pagehide', event => {
    media?.revert();
    if (!event.persisted) listeners.splice(0).forEach(remove => remove());
  });
  listen(window, 'pageshow', event => { if (event.persisted) initialize(); });
  initialize();
})();
