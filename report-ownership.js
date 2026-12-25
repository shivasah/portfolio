/* Native sticky owns the stage; the existing Lenis / GSAP clock owns progress. */
(() => {
  'use strict';
  const root = document.querySelector('#overview.mr-ownership');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const stage = root.querySelector('.mr-ownership__stage');
  const cards = [...root.querySelectorAll('.mr-ownership__card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  let timeline, trigger, resizeFrame = 0, disposed = false;

  // The section may itself be a sticky paper chapter. Its normal-flow marker
  // remains reliable after explorer jumps and underlay-menu transformations.
  function flowTop() {
    let node = root.previousElementSibling?.classList.contains('case-stack-anchor')
      ? root.previousElementSibling : root;
    let top = 0;
    while (node) { top += node.offsetTop; node = node.offsetParent; }
    return top;
  }
  function restore() {
    trigger?.kill(); timeline?.kill(); trigger = timeline = null;
    gsap.set(cards, {clearProps: 'transform'});
    root.classList.remove('is-motion-ready');
    root.style.removeProperty('--ownership-travel');
    delete root.dataset.ownershipPhase;
    delete root.dataset.ownershipRange;
  }
  function configure() {
    restore();
    // Keep every card in natural reading order on touch layouts, short screens,
    // enlarged text and reduced-motion devices; never crop the supporting copy.
    if (reduced.matches || innerWidth <= 1000 || innerHeight < 640) return;
    if (stage.scrollHeight > innerHeight + 2) return;
    const travel = Math.max(880, innerHeight * 1.25);
    root.style.setProperty('--ownership-travel', `${travel}px`);
    root.classList.add('is-motion-ready');
    const pose = {progress: 0};
    const setters = cards.map(card => gsap.quickSetter(card, 'x', 'px'));
    const ease = gsap.parseEase('power3.out');
    const draw = () => setters.forEach((setX, index) => {
      const arrival = gsap.utils.clamp(0, 1, (pose.progress - .08 - index * .08) / .48);
      setX((innerWidth + 40) * (1 - ease(arrival)));
    });
    draw();
    // One playhead explicitly positions every card, including the delayed ones.
    // This also makes a refreshed/jumped-to section identical to a normal scroll.
    timeline = gsap.timeline({paused: true, onUpdate: draw});
    timeline.to(pose, {progress: 1, duration: 1, ease: 'none'});
    trigger = ScrollTrigger.create({
      id: 'report-ownership', trigger: root, animation: timeline,
      start: flowTop, end: () => flowTop() + travel,
      scrub: .45,
      onUpdate: self => {
        root.dataset.ownershipPhase = self.progress < .07 ? 'intro' : self.progress < .79 ? 'arriving' : 'settled';
        // A fast section jump must leave the complete row visible when above it.
        if (self.progress === 1 && !self.isActive) timeline.progress(1);
      },
      onRefresh: self => {
        root.dataset.ownershipRange = `${Math.round(self.start)},${Math.round(self.end)}`;
        timeline.progress(self.progress);
        draw();
      }
    });
    ScrollTrigger.refresh();
  }
  function schedule() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (disposed) return;
      configure();
      ScrollTrigger.refresh();
    });
  }
  addEventListener('resize', schedule, {signal: events.signal});
  reduced.addEventListener('change', schedule, {signal: events.signal});
  document.fonts.ready.then(() => { if (!disposed) schedule(); });
  addEventListener('pageshow', event => { if (event.persisted) schedule(); }, {signal: events.signal});
  addEventListener('pagehide', event => {
    if (event.persisted) return;
    disposed = true;
    cancelAnimationFrame(resizeFrame);
    restore(); events.abort();
  }, {signal: events.signal});
  configure();
})();
