/* GSAP + one Lenis owner per page. Static HTML remains the baseline. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const embedded = new URLSearchParams(location.search).get('view') === 'sheet';
  if (embedded) document.documentElement.classList.add('case-embedded');
  const cleanups = []; let lenis = null, context = null, media = null, ticker = null;
  const listen = (target, event, fn, options) => { target?.addEventListener(event, fn, options); cleanups.push(() => target?.removeEventListener(event, fn, options)); };
  const refresh = () => window.ScrollTrigger?.refresh();
  const scrollTo = target => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const anchor=el.previousElementSibling?.classList.contains('case-stack-anchor')?el.previousElementSibling:el;
    if (lenis) lenis.scrollTo(anchor, { offset: document.body.classList.contains('studio-home') ? -96 : el.classList.contains('agent-install-flow') ? 0 : -24, duration: 1.1 });
    else anchor.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
  };
  const sheetMotions = new WeakMap();
  const moveSheet = (sheet, entering, complete = () => {}) => {
    sheet.closeUnderlay?.(!entering);
    const previous=sheetMotions.get(sheet);previous?.timeline?.kill();clearTimeout(previous?.timer);previous?.removeReady?.();
    const panel=sheet.querySelector('.sheet-panel'),veil=sheet.querySelector('.sheet-veil'),close=sheet.querySelector('.sheet-close');
    const state={timeline:null,timer:0,removeReady:null};sheetMotions.set(sheet,state);
    const settled=()=>{sheet.dataset.drawerSettled=String(entering);sheet.dataset.drawerPhase=entering?'ready':'closed';sheet.dispatchEvent(new Event('portfolio:sheet-settled'));complete();};
    sheet.dataset.drawerSettled='false';
    if(!window.gsap||reduced.matches){[panel,veil,close].forEach(el=>{el?.style.removeProperty('transform');el?.style.removeProperty('opacity');});settled();return;}
    if(entering){
      sheet.dataset.drawerPhase='glass';
      gsap.set(panel,{x:innerWidth});gsap.set(veil,{opacity:0});gsap.set(close,{opacity:0});
      gsap.to(veil,{opacity:1,duration:.22,ease:'power1.out'});gsap.to(close,{opacity:1,duration:.25,delay:.12});
      let started=false;
      const begin=()=>{if(started||!sheet.open)return;started=true;clearTimeout(state.timer);state.removeReady?.();sheet.dataset.drawerPhase='drawer';
        state.timeline=gsap.timeline({onComplete:settled}).to(panel,{x:0,duration:.78,ease:'power3.out',clearProps:'transform'},.2);
      };
      const ready=()=>begin();sheet.addEventListener('portfolio:glass-ready',ready,{once:true});state.removeReady=()=>sheet.removeEventListener('portfolio:glass-ready',ready);
      if(veil?.dataset.glass==='ready')begin();else state.timer=setTimeout(begin,700);
    }else{
      sheet.dataset.drawerPhase='closing';
      gsap.killTweensOf([panel,veil,close]);
      state.timeline=gsap.timeline({onComplete:()=>{settled();gsap.set([panel,veil,close],{clearProps:'transform,opacity'});}})
        .to(panel,{x:innerWidth,duration:.5,ease:'power3.in'},0)
        .to(close,{opacity:0,duration:.2},.15)
        .to(veil,{opacity:0,duration:.25},.4);
    }
  };
  window.PortfolioMotion = { scrollTo, scrollToPosition: position => { if (lenis) lenis.scrollTo(position, { duration: 1.05 }); else window.scrollTo({ top: position, behavior: reduced.matches ? 'auto' : 'smooth' }); }, revealSheet: sheet => moveSheet(sheet,true), dismissSheet: (sheet,done) => moveSheet(sheet,false,done), pause: () => lenis?.stop(), resume: () => lenis?.start() };

  // Capture internal anchors ahead of legacy page-level handlers.
  listen(document, 'click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('data-case') || a.closest('#site-underlay')) return;
    const url = new URL(a.href, location.href);
    const normalize = p => p.replace(/index\.html$/, '').replace(/\/$/, '');
    if (url.origin !== location.origin || normalize(url.pathname) !== normalize(location.pathname) || !url.hash || url.hash.startsWith('#case/')) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault(); e.stopImmediatePropagation(); scrollTo(target);
    history.replaceState(history.state, '', url.hash);
    if (target.matches('main')) { target.tabIndex = -1; target.focus({preventScroll:true}); }
  }, true);

  // Native dialogs provide focus containment and keep the background inert.
  const lock = () => { lenis?.stop(); document.documentElement.classList.add('sheet-locked'); };
  const unlock = () => { if (!document.querySelector('dialog[open]') && !document.documentElement.classList.contains('site-menu-open')) { document.documentElement.classList.remove('sheet-locked'); lenis?.start(); } };
  const sheet = document.getElementById('case-sheet');
  if (sheet) {
    const cases = window.PortfolioCases || {};
    const frame = document.getElementById('case-frame'), close = document.getElementById('case-close'), nav = document.getElementById('case-sections');
    const loading = sheet.querySelector('.sheet-loading');
    const cardTransition = window.createCaseCardTransition?.(sheet, reduced);
    let opener = null, current = '', closing = false, returnUrl = '', loadTimer = 0, lastSection = '';
    const applyOverview = overview => {
      sheet.classList.toggle('sheet-overview',overview);
      sheet.dispatchEvent(new Event('portfolio:sheet-layout'));
    };
    const setSection = id => {
      const cfg = cases[current]; if (!cfg) return;
      const outro=id==='next-case';
      if(outro!==sheet.classList.contains('sheet-outro')){sheet.classList.toggle('sheet-outro',outro);sheet.dispatchEvent(new Event('portfolio:sheet-layout'));}
      if(outro)return;
      const section = cfg.sections.find(s => s[0] === id); if (!section) return;
      document.getElementById('case-current').textContent = section[1];
      nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.section === id)));
      const overview=id==='top';
      if(overview!==sheet.classList.contains('sheet-overview'))applyOverview(overview);
      if(lastSection!==id){const active=nav.querySelector('[aria-current="true"]');if(active&&nav.clientHeight){const delta=active.getBoundingClientRect().top-nav.getBoundingClientRect().top+nav.scrollTop-(nav.clientHeight-active.clientHeight)/2;nav.scrollTo({top:Math.max(0,delta),behavior:reduced.matches?'instant':'smooth'});}lastSection=id;}
    };
    const open = (key, push = true, trigger = null) => {
      const cfg = cases[key]; if (!cfg) return;
      if (!sheet.open) {
        opener = trigger || document.activeElement; returnUrl = location.href;
        cardTransition?.prepare(trigger?.closest('.project-scene'), key);
      }
      if (current === key && sheet.open && !closing) return;
      const entering = !sheet.open || closing;
      window.gsap?.killTweensOf(sheet);
      current = key; closing = false; lastSection = '';sheet.classList.remove('sheet-outro');sheet.dispatchEvent(new CustomEvent('portfolio:ending-progress',{detail:0}));
      frame.dataset.ready='false';frame.dataset.coverReady='false';applyOverview(true);
      document.getElementById('case-title').textContent = cfg.title;
      document.getElementById('case-company').textContent = cfg.company;
      document.getElementById('case-full-page').href = key + '.html';
      nav.replaceChildren(...cfg.sections.map(([id,label]) => {
        const b = document.createElement('button'); b.type = 'button'; b.disabled = true; b.dataset.section = id; b.textContent = label; b.setAttribute('aria-current',String(id==='top'));
        b.addEventListener('click', () => { frame.contentWindow?.postMessage({type:'portfolio:navigate',id},location.origin); }); return b;
      }));
      nav.scrollTop = 0; setSection('top');
      sheet.querySelector('.sheet-progress span').style.transform = 'scaleX(0)';
      loading.textContent = 'Opening the case study…'; loading.hidden = false;
      sheet.dataset.caseKey = key;
      sheet.style.setProperty('--case-cover-colour', getComputedStyle(document.documentElement).getPropertyValue(key === 'agent-management' ? '--folio-orange' : '--folio-yellow').trim());
      frame.title = cfg.title + ' case study';
      // Replacing the iframe document avoids an extra joint-history entry.
      const revision = key === 'management-reports' ? 'principles-1' : 'shared-1';
      frame.contentWindow.location.replace(key + '.html?view=sheet&v=' + revision + (cardTransition?.hasSharedSource() ? '&shared=1' : ''));
      lock(); if (!sheet.open) sheet.showModal();
      if (entering) {if (cardTransition) cardTransition.enter(); else moveSheet(sheet,true);}
      close.focus({preventScroll:true});
      if (push) history.pushState({caseSheet:key, returnUrl},'', '#case/' + key);
      clearTimeout(loadTimer); loadTimer = setTimeout(() => { if (!loading.hidden) loading.textContent = 'This is taking longer than expected. Use Open full page in the navigation to read the full case study.'; },12000);
    };
    const dismiss = () => {
      if (!sheet.open || closing) return; closing = true; clearTimeout(loadTimer);
      window.gsap?.killTweensOf(sheet);
      const done = () => { sheet.close(); frame.contentWindow.location.replace('about:blank'); current = ''; closing = false; unlock(); opener?.focus({preventScroll:true}); };
      if (cardTransition) {
        // If the section menu is open, close it before returning to the card.
        sheet.closeUnderlay?.(false, () => cardTransition.exit(done));
        if (!sheet.closeUnderlay) cardTransition.exit(done);
      } else moveSheet(sheet,false,done);
    };
    const requestClose = () => {
      history.replaceState(null,'',returnUrl.includes('#case/') ? '#work' : (returnUrl || '#work'));
      dismiss();
    };
    listen(document,'click',e => {
      if(e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      let a=e.target.closest('[data-case]');
      if(!a) {
        const card=e.target.closest('.project-stage > .project-scene');
        if(!card || card.inert || e.target.closest('a,button,input,select,textarea') || window.getSelection()?.toString()) return;
        a=card.querySelector('[data-case]');
      }
      const key=a?.dataset.case; if(!cases[key])return;
      e.preventDefault(); open(key,true,a);
    });
    listen(close,'click',requestClose);
    listen(sheet,'cancel',e => {e.preventDefault();requestClose();});
    listen(sheet,'click',e => {if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top)requestClose();});
    listen(window,'popstate',() => {const key=location.hash.replace('#case/',''); if(cases[key])open(key,false);else dismiss();});
    listen(window,'message',e => {
      if(e.origin!==location.origin||e.source!==frame.contentWindow||!e.data||!sheet.open)return;
      if(['portfolio:ready','portfolio:cover-ready'].includes(e.data.type) && e.data.key && e.data.key!==current)return;
      if(e.data.type==='portfolio:cover-ready'){frame.dataset.coverReady='true';cardTransition?.ready();}
      if(e.data.type==='portfolio:ready'){frame.dataset.ready='true';loading.hidden=true;clearTimeout(loadTimer);nav.querySelectorAll('button').forEach(b=>b.disabled=false);cardTransition?.ready();}
      if(e.data.type==='portfolio:section'){setSection(e.data.id);sheet.dispatchEvent(new CustomEvent('portfolio:ending-progress',{detail:Math.max(0,Math.min(1,Number(e.data.endingProgress)||0))}));const progress=Math.max(0,Math.min(1,Number(e.data.progress)||0));sheet.querySelector('.sheet-progress span').style.transform=`scaleX(${progress})`;}
      if(e.data.type==='portfolio:next-case' && cases[e.data.key]){
        open(e.data.key,false);
        const state=history.state?.caseSheet?{...history.state,caseSheet:e.data.key}:history.state;
        history.replaceState(state,'','#case/'+e.data.key);
      }
      if(e.data.type==='portfolio:close')requestClose();
    });
    const initial = location.hash.startsWith('#case/') && location.hash.slice(6);
    if(initial && cases[initial]) open(initial,false);
    cleanups.push(()=>{clearTimeout(loadTimer);cardTransition?.dispose();});
  }

  const photoDialog=document.querySelector('.photo-dialog');
  if(photoDialog){let photoOpener;
    document.querySelectorAll('[data-photo]').forEach(button=>listen(button,'click',()=>{photoOpener=button;const img=button.querySelector('img');const out=photoDialog.querySelector(':scope>img');out.src=img.src;out.alt=img.alt;photoDialog.querySelector('p').textContent=button.closest('article').querySelector('p').textContent;lock();photoDialog.showModal();}));
    listen(photoDialog.querySelector('.photo-close'),'click',()=>photoDialog.close());listen(photoDialog,'close',()=>{unlock();photoOpener?.focus({preventScroll:true});});
  }
  document.querySelectorAll('details:not(.fan-conclusion details)').forEach(d=>listen(d,'toggle',refresh));

  function splitWords(el){
    if(el.dataset.split)return;
    // Do not split links, controls or meaningful inline markup.
    if(el.querySelector('a,button,[data-highlight]'))return;
    const original=el.innerHTML,text=el.innerText.replace(/\s+/g,' ').trim();
    const plain=document.createElement('span');plain.className='motion-plain';plain.textContent=text;
    const decorative=document.createElement('span');decorative.setAttribute('aria-hidden','true');
    function add(node,parent){
      if(node.nodeType===3){node.textContent.split(/(\s+)/).forEach(word=>{if(!word.trim()){parent.append(document.createTextNode(word));return;}const mask=document.createElement('span');mask.className='word-wrap';const inner=document.createElement('span');inner.className='motion-word';inner.textContent=word;mask.append(inner);parent.append(mask);});}
      else if(node.nodeType===1){const clone=node.cloneNode(false);parent.append(clone);node.childNodes.forEach(child=>add(child,clone));}
    }
    [...el.childNodes].forEach(node=>add(node,decorative));el.replaceChildren(plain,decorative);el.dataset.split='true';
    cleanups.push(()=>{el.innerHTML=original;delete el.dataset.split;});
  }
  function disposeMotion(){
    media?.revert();media=null;context?.revert();context=null;
    if(ticker)window.gsap?.ticker.remove(ticker);ticker=null;
    if(lenis){lenis.off('scroll',ScrollTrigger.update);lenis.destroy();lenis=null;}
    document.querySelector('.project-stage')?.classList.remove('is-pinned');
  }
  function initializeMotion(){
    disposeMotion();if(reduced.matches||!window.gsap||!window.ScrollTrigger)return;
    gsap.registerPlugin(ScrollTrigger);
    if(window.Lenis){lenis=new Lenis({lerp:.09,smoothWheel:true,syncTouch:false,autoRaf:false,anchors:false,prevent:node=>!!node.closest('dialog,[data-lenis-prevent]')});lenis.on('scroll',ScrollTrigger.update);ticker=time=>lenis?.raf(time*1000);gsap.ticker.add(ticker);gsap.ticker.lagSmoothing(0);if(document.querySelector('dialog[open]') || document.documentElement.classList.contains('site-menu-open'))lenis.stop();}
    context=gsap.context(()=>{
      document.querySelectorAll('[data-words]').forEach(el=>{splitWords(el);const words=el.querySelectorAll('.motion-word');if(!words.length)return;gsap.from(words,{yPercent:105,opacity:0,duration:.85,ease:'power3.out',stagger:.035,scrollTrigger:{trigger:el,start:'top 88%',once:true}});});
      document.querySelectorAll('.field-note:not(.floating-card),.experiment,.additional-work article,.learning-cutout').forEach(el=>gsap.from(el,{y:28,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
    });
    media=gsap.matchMedia();media.add('(min-width: 1000px)',()=>{
      const stage=document.querySelector('.project-stage');if(!stage)return;
      const cards=[...stage.querySelectorAll('.project-scene')];stage.classList.add('is-pinned');
      gsap.set(cards,{transformOrigin:'50% 50%'});
      // Clip the filtered surface itself so blur cannot bleed beyond its edge.
      gsap.set(cards[0],{zIndex:1,clipPath:`inset(0px round ${getComputedStyle(cards[0]).borderRadius})`,filter:'blur(0px) brightness(1)'});gsap.set(cards[1],{zIndex:2,autoAlpha:1,y:()=>stage.clientHeight+100});
      const setActive=second=>cards.forEach((card,i)=>card.inert=(i===0)===second);
      setActive(false);
      gsap.timeline({scrollTrigger:{trigger:stage,start:'top 72px',end:'+=1300',scrub:1,pin:true,anticipatePin:1,invalidateOnRefresh:true,onUpdate:self=>setActive(self.progress>.55)}})
        .addLabel('reports').to({}, {duration:.35}).addLabel('agent')
        .to(cards[0],{scale:.90,y:28,opacity:1,filter:'blur(9px) brightness(.48)',duration:1,ease:'none'})
        .to(cards[1],{y:28,duration:1,ease:'none'},'<').to({}, {duration:.5});
      return()=>{stage.classList.remove('is-pinned');cards.forEach(card=>card.inert=false);};
    });
    refresh();
  }
  initializeMotion();listen(reduced,'change',initializeMotion);
  document.fonts?.ready.then(refresh);listen(window,'load',refresh);
  document.querySelectorAll('img').forEach(img=>{if(!img.complete)listen(img,'load',refresh,{once:true});});
  listen(window,'visibilitychange',()=>{if(document.hidden)lenis?.stop();else if(!document.querySelector('dialog[open]') && !document.documentElement.classList.contains('site-menu-open'))lenis?.start();});
  listen(window,'pagehide',event=>{disposeMotion();if(!event.persisted)cleanups.splice(0).forEach(cleanup=>cleanup());});
  listen(window,'pageshow',e=>{if(e.persisted)initializeMotion();});
})();
