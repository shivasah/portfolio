/* Product UI previews: finite update sequences and independent depth layers.
   The original screenshot stays available without JS or with reduced motion. */
(() => {
  'use strict';
  const roots = [...document.querySelectorAll('[data-case-preview]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  if (!roots.length || !window.gsap) return;
  let dispose = [];

  function mount(root) {
    const canvas = root.querySelector('.case-preview-canvas');
    const project = root.closest('.project-scene');
    const hero = root.hasAttribute('data-preview-hero');
    const pieces = [...root.querySelectorAll('.preview-piece')];
    const listeners = [];
    const on = (el, name, fn, options) => {
      el.addEventListener(name, fn, options);
      listeners.push(() => el.removeEventListener(name, fn, options));
    };
    let scale = 1, visible = false, started = false, active = false, lastPlay = -Infinity;
    let sequence, setters, scrollMotion;
    const size = () => {
      scale = root.clientWidth / 1.25 / 1365;
      canvas.style.setProperty('--preview-scale', scale);
    };
    const context = gsap.context(() => {
      setters = pieces.map(piece => {
        const layer = piece.querySelector('.preview-pan');
        return {
          depth: Number(piece.dataset.previewDepth),
          x: gsap.quickTo(layer, 'x', {duration: .65, ease: 'power3.out'}),
          y: gsap.quickTo(layer, 'y', {duration: .75, ease: 'power3.out'}),
          rotation: gsap.quickTo(layer, 'rotation', {duration: .85, ease: 'power3.out'})
        };
      });
      sequence = gsap.timeline({paused: true, defaults: {ease: 'power2.out'}});
      if (root.dataset.casePreview === 'agent-management') {
        const count = {value: 0};
        const percent = root.querySelector('[data-install-percent]');
        const hosts = root.querySelector('[data-install-hosts]');
        sequence
          .from('.preview-piece--upgrades .preview-surface', {y: 38, opacity: 0, duration: .8}, .05)
          .from('.preview-piece--install .preview-surface', {y: 45, opacity: 0, duration: .8}, .25)
          .from('.upgrade-item', {y: 9, opacity: 0, stagger: .13, duration: .55}, .35)
          .fromTo('.install-fill', {scaleX: 0}, {scaleX: .75, duration: 2.8, ease: 'power1.inOut'}, .6)
          .to(count, {value: 75, duration: 2.8, ease: 'power1.inOut', onUpdate: () => {
            percent.textContent = `${Math.round(count.value)}%`;
            hosts.textContent = String(Math.round(count.value * 24 / 100));
          }}, .6)
          .fromTo('.upgrades-count', {scale: .85}, {scale: 1, duration: .55, ease: 'back.out(1.5)'}, .65);
      } else {
        sequence
          .from('.report-bar-pair > span', {scaleY: 0, duration: 1.2, stagger: .07}, .1)
          .from('.preview-piece--inspector .preview-surface', {y: 35, opacity: 0, duration: .85}, .35)
          .fromTo('.report-chip--source', {scale: .96}, {scale: 1, duration: .8, ease: 'back.out(1.4)'}, .9)
          .from('.preview-piece--refreshed .preview-surface', {y: 45, opacity: 0, duration: .8}, 1.65)
          .from('.report-refresh-check', {scale: .7, duration: .55, ease: 'back.out(1.7)'}, 1.9);
      }
      // A second wrapper owns scroll movement; pointer movement cannot overwrite it.
      if (window.ScrollTrigger && !hero) {
        scrollMotion = gsap.fromTo(pieces.map(p => p.querySelector('.preview-drift')),
          {y: i => 22 * Number(pieces[i].dataset.previewDepth)},
          {y: i => -22 * Number(pieces[i].dataset.previewDepth), ease: 'none',
            scrollTrigger: {trigger: root, start: 'top bottom', end: 'bottom top', scrub: .8}});
      }
    }, root);
    if (hero && !document.documentElement.hasAttribute('data-cover-held')) {
      sequence.progress(1).pause(); started = true;
    }
    root.previewMotion = {
      progress: () => sequence.progress(),
      restore: progress => {sequence.progress(progress).pause(); started = true;}
    };
    const resetPointer = () => setters.forEach(s => {s.x(0); s.y(0); s.rotation(0);});
    const canAnimate = () => visible && !document.hidden && !project?.inert && !document.querySelector('dialog[open]') && !document.documentElement.hasAttribute('data-cover-held');
    const sync = () => {
      const next = canAnimate();
      if (next === active) return;
      active = next;
      if (active) {
        if (!started) {started = true; lastPlay = performance.now(); sequence.play(0);}
        else if (sequence.progress() < 1) sequence.resume();
        scrollMotion?.scrollTrigger?.enable(false);
      } else {
        sequence.pause();
        scrollMotion?.scrollTrigger?.disable(false);
        resetPointer();
      }
    };
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio > .15;
      sync();
    }, {threshold: [0, .15, .4]});
    const stateObserver = new MutationObserver(sync);
    if (project) stateObserver.observe(project, {attributes: true, attributeFilter: ['inert']});
    if (hero) stateObserver.observe(document.documentElement, {attributes:true, attributeFilter:['data-cover-held']});
    document.querySelectorAll('dialog').forEach(dialog => stateObserver.observe(dialog, {attributes: true, attributeFilter: ['open']}));
    const resize = new ResizeObserver(size);
    resize.observe(root); size();
    root.classList.add('is-enhanced');
    observer.observe(root);
    on(document, 'visibilitychange', sync);
    on(window, 'blur', resetPointer);
    on(root, 'pointermove', event => {
      if (!active || !pointer.matches || event.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      const x = gsap.utils.clamp(-1, 1, (event.clientX - rect.left) / rect.width * 2 - 1);
      const y = gsap.utils.clamp(-1, 1, (event.clientY - rect.top) / rect.height * 2 - 1);
      setters.forEach(s => {s.x(x * s.depth * 36); s.y(y * s.depth * 25); s.rotation(x * s.depth * .55);});
    }, {passive: true});
    on(root, 'pointerleave', resetPointer);
    on(root, 'pointerenter', event => {
      if (hero || !active || !pointer.matches || event.pointerType === 'touch' || performance.now() - lastPlay < 8000) return;
      lastPlay = performance.now(); sequence.restart();
    }, {passive: true});
    return () => {
      observer.disconnect(); stateObserver.disconnect(); resize.disconnect();
      listeners.forEach(fn => fn());
      delete root.previewMotion;
      context.revert();
      root.classList.remove('is-enhanced');
      canvas.style.removeProperty('--preview-scale');
    };
  }
  const clear = () => {dispose.forEach(fn => fn()); dispose = [];};
  const init = () => {clear(); if (!reduce.matches) dispose = roots.map(mount);};
  init();
  reduce.addEventListener('change', init);
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', event => {if (event.persisted) init();});
})();
