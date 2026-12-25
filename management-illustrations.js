/* One finite gesture per illustration; the existing GSAP/Lenis clock is reused. */
(() => {
  'use strict';
  const cards = [...document.querySelectorAll('[data-tactile]')];
  if (!cards.length || !window.gsap) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const staticMode = () => media.matches || document.documentElement.hasAttribute('data-tactile-reduced');
  // Supplied layered artwork owns its transforms in CSS. Activate that motion
  // without passing its layers through the older illustration profiles.
  const nativeMotion = (card, svg) => {
    const control = card.querySelector('[data-tactile-replay]');
    const drawing = card.querySelector('.mr-reflection__drawing');
    let trigger = null, reveal = null, seen = false, startTimer = 0, endTimer = 0;
    const clearTimers = () => {
      clearTimeout(startTimer);
      clearTimeout(endTimer);
    };
    const activate = active => {
      svg.dataset.active = String(active && !staticMode());
    };
    const reset = () => { clearTimers(); activate(false); };
    const play = () => {
      const settling = svg.dataset.active === 'true';
      reset();
      if (staticMode()) return;
      startTimer = setTimeout(() => {
        activate(true);
        endTimer = setTimeout(() => activate(false), 1400);
      }, settling ? 650 : 0);
    };
    const enter = event => {
      if (event.pointerType === 'touch') return;
      clearTimers(); activate(true);
    };
    const focus = () => { reveal?.progress(1); clearTimers(); activate(true); };
    control.addEventListener('pointerenter', enter);
    control.addEventListener('pointerleave', reset);
    control.addEventListener('focus', focus);
    control.addEventListener('blur', reset);
    control.addEventListener('click', play);
    return {
      configure() {
        trigger?.kill(); trigger = null; reset();
        reveal?.kill(); reveal = null;
        if (drawing) gsap.set(drawing, { clearProps: 'opacity,visibility,transform' });
        if (staticMode() || seen || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        if (drawing) {
          reveal = gsap.fromTo(drawing, { autoAlpha: 0, y: 20 }, {
            autoAlpha: 1, y: 0, duration: .85, ease: 'power2.out', paused: true,
            onComplete: () => gsap.set(drawing, { clearProps: 'opacity,visibility,transform' }),
          });
        }
        trigger = ScrollTrigger.create({ trigger: control, start: 'top 88%', once: true,
          onEnter: () => { seen = true; if (reveal) reveal.play(); else play(); } });
      },
      destroy() {
        reset(); trigger?.kill(); reveal?.kill();
        if (drawing) gsap.set(drawing, { clearProps: 'opacity,visibility,transform' });
        control.removeEventListener('pointerenter', enter);
        control.removeEventListener('pointerleave', reset);
        control.removeEventListener('focus', focus);
        control.removeEventListener('blur', reset);
        control.removeEventListener('click', play);
      },
    };
  };
  const profiles = {
    'open-report': { 'turning-page': { rotation: -7 }, thumb: { rotation: -4 } },
    coverage: { accordion: { scaleX: 1.035 }, pull: { x: 7, rotation: 3 } },
    assistance: { tools: { scaleY: 1.035, y: -2 } },
    direction: { 'pointing-arrow': { rotation: 7 } },
    'shared-evidence': { 'left-hand': { rotation: 4 }, 'right-hand': { rotation: 4 }, evidence: { scale: 1.035 } },
    'authoring-rules': { thread: { x: 7 }, 'threading-hand': { x: 7, rotation: 2 } },
    team: { connection: { rotation: -5 }, hand: { x: 3, y: -2 } },
    'assemble-evidence': { 'binding-clip': { rotation: -6, y: -5 } },
    'explain-change': { voice: { rotation: -4 }, explanation: { scale: 1.035 } },
    cadence: { 'cycle-hand': { rotation: 24 }, 'winding-hand': { rotation: -4 } },
    dependable: { 'live-column': { scaleY: 1.04 } },
    authorship: { 'author-key': { rotation: -9 }, 'key-holder': { rotation: -3 } },
    'section-breaks': { 'left-section': { rotation: -5 }, 'right-section': { rotation: 5 }, 'separating-fingers': { y: -3 } },
    'resolved-feedback': { 'loosening-knot': { rotation: -10, scale: .96 }, 'untangling-hand': { y: -5, x: -3 } },
    rewrite: { writing: { x: -7, y: 5, rotation: -2 } },
    'pause-editing': { 'pause-hand': { y: -6, rotation: -2 } },
    'restore-editing': { 'editable-ribbon': { scaleX: 1.025 }, 'restoring-thumb': { x: 5, rotation: 3 } },
    'report-period': { 'selected-period': { scale: 1.04 }, 'framing-hand': { rotation: 4 } },
    'date-conflicts': { 'choosing-hand': { rotation: -5, x: 4 } },
    'section-starts': { 'opening-sections': { y: -7 } },
    'keep-writing': { 'preserving-ribbon': { scaleX: .96, rotation: -3 } },
    'decision-tray': { 'first-decision': { y: 10, rotation: 6 }, 'second-decision': { y: 14, rotation: -5 }, 'third-decision': { y: 8, rotation: 4 } },
    handoff: { 'report-bridge': { x: 5 }, 'sending-hand': { rotation: -3 }, 'receiving-hand': { rotation: -4 } },
    'growing-pages': { 'continuous-pages': { scaleY: 1.025 }, 'page-reader': { y: 4, rotation: -3 } },
    'web-report': { 'exploring-hand': { y: -6, rotation: 2 } },
    'shared-patterns': { 'first-pattern': { x: 4 }, 'second-pattern': { x: -4 }, 'shared-joint': { scale: 1.025 } },
    'report-review': { inspection: { x: -8, y: 3, rotation: -3 } },
    'rules-first': { 'flexible-rule': { rotation: -2 }, 'adjusting-hand': { y: -5 } },
    'listen-after-launch': { 'listening-hand': { rotation: -3 }, 'listening-cup': { scale: 1.07 } },
    'finish-workflow': { 'closing-half': { rotation: -5 }, 'final-join': { scaleX: .94 } },
    'writing-analogies': { complexity: { rotation: -8, scale: .96 }, familiar: { scale: 1.05 }, 'reframing-hand': { y: -6, rotation: 3 } },
    'writing-storytelling': { 'emotional-centre': { scale: 1.045 }, 'storyteller-hand': { x: 4, y: -3 }, 'narrative-ribbon': { rotation: -2 } },
    'writing-pres': { 'summary-piece': { y: 5 }, 'placing-hand': { x: 5, rotation: 3 } },
    'writing-internship': { 'learning-hand': { x: 4, rotation: 2 }, 'mentor-hand': { x: -4, rotation: -2 } },
    'writing-level-up': { 'finding-voice': { y: -6, rotation: -3 }, 'confident-hand': { y: -3 } },
    'writing-research': { measurement: { x: 3 }, 'measuring-hand': { x: 3, rotation: -3 } },
    'writing-blue-in-green': { 'leaf-page': { rotation: -5 }, 'wave-page': { rotation: 3 } },
  };
  const states = cards.map(card => {
    const svg = card.querySelector('.mr-tactile-art svg');
    if (!svg) return null;
    if (svg.hasAttribute('data-native-motion')) return nativeMotion(card, svg);
    const parts = [...svg.querySelectorAll('[data-part]')];
    parts.forEach(part => gsap.set(part, { svgOrigin: part.dataset.pivot || '180 180' }));
    let timeline = null, trigger = null, seen = false;
    const reset = () => {
      timeline?.kill(); timeline = null;
      gsap.set(parts, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 });
      card.dataset.tactileState = 'rest';
    };
    const play = (entrance = false) => {
      reset();
      if (staticMode()) return;
      card.dataset.tactileState = entrance ? 'reveal' : 'gesture';
      timeline = gsap.timeline({ onComplete: () => { card.dataset.tactileState = 'rest'; } });
      if (entrance) {
        // Reveal complete assemblies, so texture and color never separate from the ink.
        timeline.fromTo(parts.filter(part => part.parentElement === svg),
          { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: .55, stagger: .06, ease: 'power2.out' }, 0);
      }
      const start = entrance ? .58 + .06 * parts.filter(part => part.parentElement === svg).length : 0;
      if (card.dataset.tactile.startsWith('persona-')) {
        const part = name => parts.find(el => el.dataset.part === name);
        const at = (name, motion, time, duration = .55) => {
          const target = part(name);
          if (target) timeline.to(target, { ...motion, duration, ease: 'power2.inOut' }, start + time);
        };
        const blink = time => {
          at('eyes', { scaleY: .08 }, time, .09);
          at('eyes', { scaleY: 1 }, time + .12, .13);
        };
        if (card.dataset.tactile === 'persona-emily') {
          // Look at the figures, write a short note, then approve it.
          at('head', { rotation: 4, y: 1 }, 0);
          blink(.35);
          at('writing-arm', { rotation: -4, x: -2 }, .25);
          timeline.fromTo(part('new-commentary'), { scaleX: .05, opacity: 0 },
            { scaleX: 1, opacity: 1, duration: .85, ease: 'power1.inOut' }, start + .65);
          at('writing-arm', { x: -5, y: 2, repeat: 3, yoyo: true }, .75, .2);
          at('writing-arm', { x: 0, y: 0, rotation: 0 }, 1.75);
          timeline.fromTo(part('approval'), { scale: .7, opacity: 0 },
            { scale: 1, opacity: 1, duration: .4, ease: 'back.out(1.3)' }, start + 2.05);
          at('head', { rotation: -2, y: -1 }, 2.1);
          blink(2.65);
          at('head', { rotation: 0, y: 0 }, 2.8);
        } else {
          // Read the summary first, inspect the chart, then give a small nod.
          at('head', { rotation: -4 }, 0);
          blink(.4);
          at('reading', { rotation: -2, y: -2 }, .25);
          at('pointing-hand', { x: -5, y: 3, rotation: -4 }, .7);
          ['chart-one', 'chart-two', 'chart-three'].forEach((name, index) => {
            timeline.fromTo(part(name), { scaleY: .45 },
              { scaleY: 1, duration: .6, ease: 'power2.out' }, start + 1 + index * .13);
          });
          at('head', { rotation: 3, y: 2 }, 1.8, .35);
          at('head', { rotation: 0, y: 0 }, 2.2);
          at('reading', { rotation: 0, y: 0 }, 2.4);
          at('pointing-hand', { x: 0, y: 0, rotation: 0 }, 2.4);
          blink(2.7);
        }
        return;
      }
      const profile = profiles[card.dataset.tactile] || {};
      Object.entries(profile).forEach(([name, motion], index) => {
        const part = parts.find(el => el.dataset.part === name);
        if (!part) return;
        const timing = start + index * .035;
        // One timeline owns every animated property, even when the pointer arrives mid-reveal.
        timeline.to(part, { ...motion, duration: .48, ease: 'power2.inOut' }, timing)
          .to(part, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: .65, ease: 'power2.out' }, timing + .55);
      });
    };
    const enter = event => { if (event.pointerType !== 'touch') play(); };
    const focus = () => play();
    const replay = event => { if (event.target.closest('[data-tactile-replay]')) play(); };
    card.addEventListener('pointerenter', enter);
    card.addEventListener('focusin', focus);
    card.addEventListener('click', replay);
    const configure = () => {
      trigger?.kill(); trigger = null; reset();
      if (staticMode() || seen || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      trigger = ScrollTrigger.create({ trigger: svg, start: 'top 92%', once: true,
        onEnter: () => { seen = true; play(true); } });
    };
    return { configure, destroy() { reset(); trigger?.kill(); card.removeEventListener('pointerenter', enter); card.removeEventListener('focusin', focus); card.removeEventListener('click', replay); } };
  }).filter(Boolean);
  const configure = () => states.forEach(state => state.configure());
  configure();
  media.addEventListener('change', configure);
  document.addEventListener('tactile:motion-preference', configure);
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    states.forEach(state => state.destroy());
    media.removeEventListener('change', configure);
    document.removeEventListener('tactile:motion-preference', configure);
  }, { once: true });
  document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
})();
