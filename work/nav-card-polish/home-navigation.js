/* A fixed menu beneath the page. GSAP is the sole transition owner. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('view') === 'sheet') return;
  const header = document.querySelector('.studio-header');
  const nav = document.getElementById('site-underlay');
  const toggle = header?.querySelector('.underlay-toggle');
  const main = document.getElementById('main');
  if (!header || !nav || !toggle || !main) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = document.body.classList.contains('page-case-agent') ? 'agent-management' : document.body.classList.contains('page-case-reports') ? 'management-reports' : null;
  const config = window.PortfolioCases?.[key];
  if (config) {
    nav.setAttribute('aria-label', 'Case study sections');
    nav.querySelector('.underlay-intro').replaceChildren(Object.assign(document.createElement('span'), {textContent: config.company}), Object.assign(document.createElement('strong'), {textContent: config.title}));
    const list = nav.querySelector('.underlay-links');
    list.replaceChildren(...config.sections.map(([id, title]) => Object.assign(document.createElement('a'), {href: `#${id}`, textContent: title})));
    nav.classList.add('site-underlay--chapters');
    nav.querySelector('.underlay-foot').innerHTML = '<a href="index.html#work">Back to selected work <img class="ui-icon" src="assets/icons/arrow-right-up-linear.svg" alt="" aria-hidden="true"></a>';
    toggle.querySelector('.underlay-toggle__label').textContent = 'Sections';
  }
  const label = config ? 'sections' : 'navigation';
  const content = document.createElement('div');
  content.className = 'site-content';
  main.before(content); content.append(main);
  const footer = document.querySelector('body > .portfolio-footer-host');
  if (footer) content.append(footer);
  const dismiss = document.createElement('button');
  dismiss.className = 'underlay-dismiss'; dismiss.hidden = true; dismiss.tabIndex = -1;
  dismiss.setAttribute('aria-label', `Close ${label}`); document.body.append(dismiss);
  const links = [...nav.querySelectorAll('a')];
  let open = false, timeline, scrollFrame = 0, repairedPins = [];
  document.documentElement.classList.add('underlay-ready');
  toggle.hidden = false; nav.inert = true; nav.setAttribute('aria-hidden', 'true');
  toggle.setAttribute('aria-label', `Open ${label}`);
  const width = () => nav.getBoundingClientRect().width;
  function holdPins() {
    // A transformed ancestor becomes the containing block of a fixed GSAP pin.
    // Preserve its current viewport position while the page is shifted aside.
    const root = content.getBoundingClientRect();
    repairedPins = [...content.querySelectorAll('[style]')].filter(el => getComputedStyle(el).position === 'fixed').map(el => {
      const rect = el.getBoundingClientRect(), top = el.style.top, left = el.style.left;
      el.style.top = `${rect.top - root.top}px`; el.style.left = `${rect.left - root.left}px`;
      return {el, top, left};
    });
  }
  function measureClip() {
    const top=Math.max(0,window.scrollY-content.offsetTop);
    content.style.transformOrigin=`100% ${top+innerHeight/2}px`;
    content.style.setProperty('--menu-clip-top',top+'px');
    content.style.setProperty('--menu-clip-bottom',Math.max(0,content.offsetHeight-top-innerHeight)+'px');
  }
  function restorePins() { repairedPins.forEach(({el, top, left}) => {el.style.top = top; el.style.left = left;}); repairedPins = []; }
  function setOpen(next, after, immediate = false) {
    timeline?.kill();
    const wasOpen = open; open = next;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', `${open ? 'Close' : 'Open'} ${label}`);
    if (open) {document.documentElement.classList.add('site-menu-open'); document.documentElement.dataset.underlayVisible = 'true';}
    if (open) {
      window.PortfolioMotion?.pause(); measureClip(); content.inert = true;
      nav.inert = false; nav.setAttribute('aria-hidden', 'false'); dismiss.hidden = false;
      if (!wasOpen && !repairedPins.length) holdPins();
    } else {
      nav.inert = true; nav.setAttribute('aria-hidden', 'true');
      if (nav.contains(document.activeElement)) toggle.focus({preventScroll: true});
    }
    const done = () => {
      if (!open) {
        document.documentElement.classList.remove('site-menu-open'); document.documentElement.dataset.underlayVisible = 'false';
        content.style.removeProperty('transform'); restorePins(); content.inert = false; dismiss.hidden = true;
        if (!document.querySelector('dialog[open]')) window.PortfolioMotion?.resume();
      }
      after?.();
    };
    if (reduced.matches || !window.gsap || immediate) {
      if (window.gsap) gsap.set(content, {x: open ? -width() : 0, scale: open ? .96 : 1});
      else content.style.transform = open ? `translateX(${-width()}px) scale(.96)` : '';
      links.forEach(el => {el.style.removeProperty('transform'); el.style.removeProperty('opacity');}); done(); return;
    }
    timeline = gsap.timeline({onComplete: done});
    timeline.to(content, {x: open ? -width() : 0, scale: open ? .96 : 1, duration: open ? .85 : .65, ease: 'power3.inOut'}, 0);
    if (open) timeline.fromTo(links, {y: 18, opacity: 0}, {y: 0, opacity: 1, duration: .5, stagger: .035, ease: 'power2.out'}, .28);
    else timeline.to(links, {opacity: .2, duration: .25}, 0);
  }
  toggle.addEventListener('click', () => setOpen(!open));
  dismiss.addEventListener('click', () => {setOpen(false); toggle.focus({preventScroll: true});});
  nav.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    e.preventDefault();
    const url = new URL(a.href), normalize = p => p.replace(/index\.html$/, '').replace(/\/$/, '');
    setOpen(false, () => {
      if (url.origin === location.origin && normalize(url.pathname) === normalize(location.pathname) && url.hash) {
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) {window.PortfolioMotion?.scrollTo(target); history.replaceState(history.state, '', url.hash); target.tabIndex = -1; target.focus({preventScroll: true});}
      } else location.assign(url.href);
    });
  });
  document.addEventListener('keydown', e => {
    if (!open || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') {e.preventDefault(); setOpen(false); toggle.focus({preventScroll: true});}
    if (e.key === 'Tab') {
      const items = [header.querySelector('.studio-brand'), toggle, ...links];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {e.preventDefault(); items.at(-1).focus();}
      else if (!e.shiftKey && (i === items.length - 1 || i < 0)) {e.preventDefault(); items[0].focus();}
    }
  });
  function active() {
    scrollFrame = 0;
    let current, nearest = -Infinity;
    links.forEach(a => {const id = new URL(a.href).hash.slice(1), section = id && document.getElementById(id); if (!section) return; const top = section.getBoundingClientRect().top; if (top < 180 && top > nearest) {current = a; nearest = top;}});
    links.forEach(a => {if (a === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');});
  }
  addEventListener('scroll', () => {if (!scrollFrame) scrollFrame = requestAnimationFrame(active);}, {passive: true});
  addEventListener('resize', () => {if (open) setOpen(true, null, true);});
  reduced.addEventListener('change', () => setOpen(open, null, true));
  addEventListener('pagehide', () => {timeline?.kill(); setOpen(false, null, true); cancelAnimationFrame(scrollFrame);});
  active();
})();
