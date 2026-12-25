/* On-demand chapter/view navigation, fixed beneath each full-width drawer. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('dialog.case-sheet').forEach(sheet => {
    const toggle = sheet.querySelector('.sheet-nav-toggle'), dismiss = sheet.querySelector('.sheet-rail-dismiss');
    const panel = sheet.querySelector('.sheet-panel'), toolbar = sheet.querySelector('.sheet-toolbar'), close = sheet.querySelector('.sheet-close');
    if (!toggle || !dismiss || !panel || !toolbar) return;
    const label = sheet.id === 'tool-sheet' ? 'tool views' : sheet.id === 'reading-sheet' ? 'reading navigation' : 'case study sections';
    toggle.classList.add('underlay-toggle');
    toggle.innerHTML = '<span class="underlay-toggle__lines" aria-hidden="true"><i></i><i></i></span>';
    const control = document.createElement('div');
    control.className = 'studio-control sheet-menu-control';
    control.setAttribute('role', 'group'); control.setAttribute('aria-label', 'Home and navigation');
    const home = document.createElement('a'); home.className = 'studio-brand';
    home.href = 'index.html#top'; home.setAttribute('aria-label', 'Shiva Sah home');
    home.innerHTML = '<img src="assets/shiva-wordmark-static.svg" alt="Shiva" width="112" height="48">';
    control.append(home, toggle); sheet.append(control);
    let returningHome = false;
    home.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !document.body.classList.contains('studio-home')) return;
      e.preventDefault();
      if (returningHome) return;
      returningHome = true;
      // Use each drawer's normal exit before returning to the homepage.
      // Tools and readings can be opened on top of a case study.
      const finish = () => {
        const remaining = [...document.querySelectorAll('dialog.case-sheet[open]')].at(-1);
        if (remaining) {dismissForHome(remaining); return;}
        returningHome = false;
        history.replaceState(null, '', home.href);
        document.querySelector('.studio-header .studio-brand')?.focus({preventScroll: true});
        if (window.PortfolioMotion) window.PortfolioMotion.scrollToPosition(0);
        else window.scrollTo({top: 0, behavior: reduced.matches ? 'auto' : 'smooth'});
      };
      const dismissForHome = active => {
        active.addEventListener('close', finish, {once: true});
        active.querySelector('.sheet-close').click();
      };
      dismissForHome(sheet);
    });
    toolbar.setAttribute('data-lenis-prevent', '');
    let open = false, timeline, replay = false;
    const frame = sheet.querySelector('iframe');
    const pause = value => frame?.contentWindow?.postMessage({type: 'portfolio:menu-state', open: value}, location.origin);
    const width = () => toolbar.getBoundingClientRect().width;
    function setOpen(next, after, immediate = false) {
      timeline?.kill(); open = !!(next && sheet.open && sheet.dataset.drawerSettled === 'true');
      sheet.classList.toggle('sheet-navigation-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', `${open ? 'Close' : 'Show'} ${label}`);
      toolbar.inert = !open; toolbar.setAttribute('aria-hidden', String(!open));
      if (open) {panel.inert = true; dismiss.hidden = false; sheet.dataset.underlayVisible = 'true'; pause(true);}
      else if (toolbar.contains(document.activeElement)) toggle.focus({preventScroll: true});
      const done = () => {
        if (!open) {panel.style.removeProperty('transform'); panel.inert = false; dismiss.hidden = true; sheet.dataset.underlayVisible = 'false'; pause(false);}
        after?.();
      };
      if (reduced.matches || !window.gsap || immediate) {
        if (window.gsap) gsap.set(panel, {x: open ? -width() : 0, scale: open ? .96 : 1});
        else panel.style.transform = open ? `translateX(${-width()}px) scale(.96)` : '';
        gsapClear(); done(); return;
      }
      const items = [...toolbar.children];
      timeline = gsap.timeline({onComplete: done}).to(panel, {x: open ? -width() : 0, scale: open ? .96 : 1, duration: open ? .8 : .6, ease: 'power3.inOut', overwrite: 'auto'}, 0);
      if (open) timeline.fromTo(items, {x: 20, opacity: 0}, {x: 0, opacity: 1, duration: .5, stagger: .045, ease: 'power2.out'}, .25);
      else timeline.to(items, {opacity: .2, duration: .2}, 0);
    }
    function gsapClear() { [...toolbar.children].forEach(el => {el.style.removeProperty('transform'); el.style.removeProperty('opacity');}); }
    sheet.closeUnderlay = (preservePosition, after) => {
      if (after) {if (open) setOpen(false, after); else {setOpen(false, null, true); after();} return;}
      if (!preservePosition) {setOpen(false, null, true); return;}
      timeline?.kill(); open = false; panel.inert = false; toolbar.inert = true;
      toolbar.setAttribute('aria-hidden', 'true'); sheet.classList.remove('sheet-navigation-open');
      toggle.setAttribute('aria-expanded', 'false'); pause(false);
    };
    toggle.addEventListener('click', () => setOpen(!open));
    dismiss.addEventListener('click', () => {setOpen(false); toggle.focus({preventScroll: true});});
    toolbar.addEventListener('click', e => {
      const target = e.target.closest('[data-section],[data-tool-tab],[data-reading-section],[data-open-reading],[data-open-tool]');
      if (!target || !open || replay || target.disabled) return;
      e.preventDefault(); e.stopImmediatePropagation();
      setOpen(false, () => {replay = true; target.click(); replay = false;});
    }, true);
    const escape = e => {
      if (!open) return;
      if (e.type === 'cancel' || e.key === 'Escape') {e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); toggle.focus({preventScroll: true});}
    };
    sheet.addEventListener('keydown', escape, true); sheet.addEventListener('cancel', escape, true);
    sheet.addEventListener('keydown', e => {
      if (!open || e.key !== 'Tab') return;
      const items = [close, ...toolbar.querySelectorAll('a[href],button:not(:disabled):not([hidden])'), home, toggle].filter(el => el.getClientRects().length && el.tabIndex >= 0);
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {e.preventDefault(); items.at(-1).focus();}
      else if (!e.shiftKey && (i === items.length - 1 || i < 0)) {e.preventDefault(); items[0].focus();}
    });
    function sync() {
      const ready = sheet.open && sheet.dataset.drawerSettled === 'true';
      toggle.disabled = !ready; toggle.hidden = !ready; control.hidden = !ready;
      if (!sheet.open) {timeline?.kill(); open = false; sheet.classList.remove('sheet-navigation-open'); toolbar.inert = true; toolbar.setAttribute('aria-hidden', 'true'); panel.inert = false; dismiss.hidden = true; sheet.dataset.underlayVisible = 'false'; toggle.setAttribute('aria-expanded', 'false'); gsapClear();}
    }
    const observer = new MutationObserver(sync);
    observer.observe(sheet, {attributes: true, attributeFilter: ['open', 'data-drawer-settled']});
    toolbar.inert = true; toolbar.setAttribute('aria-hidden', 'true'); sync();
    addEventListener('resize', () => {if (open) setOpen(true, null, true);});
    reduced.addEventListener('change', () => {if (open) setOpen(true, null, true);});
    addEventListener('pagehide', e => {timeline?.kill(); if (!e.persisted) observer.disconnect();});
  });
})();
