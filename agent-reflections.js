/* Supplied connected-principles artwork, adapted to the portfolio motion clock. */
(() => {
  'use strict';
  document.querySelectorAll('[data-agent-principles]').forEach(component => {
    const svg = component.querySelector('.cp-art');
    const stage = component.querySelector('.agent-principles-stage');
    const art = component.querySelector('.agent-principles-art');
    const parts = [...svg.querySelectorAll('.cp-part')];
    const lessons = [...component.querySelectorAll('.agent-principle')];
    const replayButton = component.querySelector('[data-principles-replay]');
    const showAllButton = component.querySelector('[data-principles-show-all]');
    const highlight = svg.querySelector('.cp-accent');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const on = (node, name, callback) => node.addEventListener(name, callback, { signal: events.signal });
    const numbers = path => path.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi).map(Number);
    const shapes = Object.fromEntries(['rest', ...parts.map(part => part.dataset.key)]
      .map(key => [key, numbers(highlight.getAttribute(`data-blob-${key}`))]));
    let current = null, pinned = null, showAll = false, replaying = false, timer = null;
    let pigmentShape = shapes.rest.slice(), pigmentTween = null, highlightTarget = null;
    let reveal = null, visibility = null, disposed = false;
    svg.dataset.managed = 'true';

    function writeHighlight(values) {
      let path = `M${values[0].toFixed(2)},${values[1].toFixed(2)}`;
      for (let i = 2; i < values.length; i += 6) path += `C${values.slice(i, i + 6).map(value => value.toFixed(2)).join(',')}`;
      highlight.setAttribute('d', path + 'Z');
    }
    function moveHighlight(key, immediate = false) {
      const name = key || 'rest';
      if (name === highlightTarget && !immediate) return;
      highlightTarget = name;
      pigmentTween?.kill(); pigmentTween = null;
      const target = shapes[name];
      if (immediate || reduced.matches || !window.gsap) {
        pigmentShape = target.slice(); writeHighlight(pigmentShape); return;
      }
      // Every destination uses the supplied path's matching control points.
      // An interrupted gesture starts at the current shape, without a jump.
      const start = pigmentShape.slice(), progress = { value: 0 };
      pigmentTween = gsap.to(progress, {
        value: 1, duration: .9, delay: key ? .09 : 0, ease: 'power3.out',
        onUpdate: () => {
          pigmentShape = start.map((value, i) => value + (target[i] - value) * progress.value);
          writeHighlight(pigmentShape);
        },
        onComplete: () => { pigmentTween = null; },
      });
    }
    lessons.forEach(lesson => {
      const panel = lesson.querySelector('.agent-principle__support');
      const part = parts.find(item => item.dataset.key === lesson.dataset.key);
      part.setAttribute('aria-controls', panel.id);
    });
    function render(key) {
      current = key;
      moveHighlight(key);
      parts.forEach(part => {
        const active = part.dataset.key === key;
        part.dataset.active = String(active);
        part.setAttribute('aria-expanded', String(active || showAll));
      });
      lessons.forEach(lesson => {
        const active = lesson.dataset.key === key;
        lesson.dataset.active = String(active);
        lesson.querySelector('button').setAttribute('aria-expanded', String(active || showAll));
        lesson.querySelector('.agent-principle__support').setAttribute('aria-hidden', String(!active && !showAll));
      });
    }
    function stopReplay() {
      clearTimeout(timer); timer = null; replaying = false;
      replayButton.textContent = 'Replay illustration';
    }
    function select(key, lock = false) {
      stopReplay();
      if (lock) pinned = pinned === key ? null : key;
      render(lock ? pinned : key);
    }
    function bind(trigger, key, isSvg = false) {
      on(trigger, 'pointerenter', event => {
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') select(key);
      });
      on(trigger, 'focus', () => { reveal?.progress(1); select(key); });
      on(trigger, 'click', () => select(key, true));
      if (isSvg) on(trigger, 'keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(key, true); }
      });
    }
    parts.forEach(part => bind(part, part.dataset.key, true));
    lessons.forEach(lesson => bind(lesson.querySelector('button'), lesson.dataset.key));
    on(stage, 'pointerleave', () => {
      if (replaying) return;
      const focused = document.activeElement?.closest('[data-key]');
      render(pinned || (focused && stage.contains(focused) ? focused.dataset.key : null));
    });
    on(stage, 'focusout', () => queueMicrotask(() => {
      if (!stage.contains(document.activeElement) && !stage.matches(':hover')) render(pinned);
    }));
    on(component, 'keydown', event => {
      if (event.key !== 'Escape') return;
      // Dismiss this disclosure before the enclosing case-study drawer.
      if (current || pinned || showAll || replaying) { event.preventDefault(); event.stopPropagation(); }
      stopReplay(); pinned = null; showAll = false;
      showAllButton.setAttribute('aria-pressed', 'false');
      showAllButton.textContent = 'Show all lessons'; render(null);
    });
    on(replayButton, 'click', () => {
      if (replaying) { stopReplay(); pinned = null; render(null); return; }
      pinned = null; let step = 0; replaying = true;
      replayButton.textContent = 'Stop replay';
      function next() {
        if (step >= parts.length) { stopReplay(); render(null); return; }
        render(parts[step++].dataset.key);
        timer = setTimeout(next, 2300);
      }
      next();
    });
    on(showAllButton, 'click', () => {
      stopReplay(); showAll = !showAll;
      showAllButton.setAttribute('aria-pressed', String(showAll));
      showAllButton.textContent = showAll ? 'Collapse lessons' : 'Show all lessons';
      render(current);
    });
    const endTransientMotion = () => {
      stopReplay(); render(pinned); moveHighlight(pinned, true);
    };
    on(document, 'visibilitychange', () => { if (document.hidden) endTransientMotion(); });
    on(window, 'blur', endTransientMotion);
    on(reduced, 'change', () => {
      reveal?.progress(1); reveal?.kill();
      moveHighlight(current, true);
    });
    render(null);
    component.classList.add('agent-principles-ready');
    component.querySelector('.agent-principles-controls').hidden = false;
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      if (!reduced.matches) reveal = gsap.fromTo(art, { opacity: .65, y: 12 }, {
        opacity: 1, y: 0, duration: .75, ease: 'power2.out',
        scrollTrigger: { trigger: art, start: 'top 88%', once: true },
        onComplete: () => gsap.set(art, { clearProps: 'opacity,transform' }),
      });
      visibility = ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top',
        onLeave: endTransientMotion, onLeaveBack: endTransientMotion });
      document.fonts?.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
    }
    on(window, 'pagehide', event => {
      endTransientMotion(); reveal?.progress(1);
      if (!event.persisted) {
        disposed = true; reveal?.scrollTrigger?.kill(); reveal?.kill(); visibility?.kill(); events.abort();
      }
    });
  });
})();
