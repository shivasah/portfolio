/* Fixed reading columns. The ending is uncovered with a mask, never a resize. */
(() => {
 'use strict';
 const mobile=matchMedia('(max-width:760px)');
 document.querySelectorAll('dialog.case-sheet').forEach(sheet=>{
  const toggle=sheet.querySelector('.sheet-nav-toggle'),dismiss=sheet.querySelector('.sheet-rail-dismiss'),panel=sheet.querySelector('.sheet-panel'),nav=sheet.querySelector('.sheet-sections'),toolbar=sheet.querySelector('.sheet-toolbar'),close=sheet.querySelector('.sheet-close');
  if(!toggle||!dismiss||!panel||!nav||!toolbar)return;
  const noun=sheet.id==='tool-sheet'?'tool views':sheet.id==='reading-sheet'?'reading navigation':'case study sections';
  let endingProgress=0,clip=null;
  if(sheet.id==='case-sheet'){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),defs=document.createElementNS(ns,'defs'),path=document.createElementNS(ns,'path'),mask=document.createElementNS(ns,'clipPath');
   svg.classList.add('sheet-mask-defs');svg.setAttribute('aria-hidden','true');mask.id='case-reading-mask';mask.setAttribute('clipPathUnits','userSpaceOnUse');mask.append(path);defs.append(mask);svg.append(defs);sheet.append(svg);clip=path;
  }
  function mask(){
   const width=innerWidth,height=innerHeight,gutter=mobile.matches?64:Math.min(320,Math.max(256,width*.22)),edge=Math.max(0,height*(1-endingProgress)),r=Math.min(mobile.matches?18:24,edge/2);
   sheet.style.setProperty('--sidebar-rise',`${edge-height}px`);
   if(clip)clip.setAttribute('d',edge<.5?`M0 0H${width}V${height}H0Z`:`M${gutter+r} 0H${width}V${height}H0V${edge}H${gutter+r}Q${gutter} ${edge} ${gutter} ${edge-r}V${r}Q${gutter} 0 ${gutter+r} 0Z`);
  }
  function controls(){
   const visible=sheet.open&&sheet.dataset.drawerSettled==='true'&&endingProgress<.999;
   sheet.dataset.sidebarVisible=String(visible);
   if(!visible&&toolbar.contains(document.activeElement))close.focus({preventScroll:true});
   toolbar.inert=!visible;toolbar.setAttribute('aria-hidden',String(!visible));
   if((!visible||endingProgress>0)&&sheet.classList.contains('sheet-navigation-open'))setMobile(false);
  }
  function setMobile(open){
   open=!!(open&&mobile.matches&&sheet.open&&sheet.dataset.drawerSettled==='true'&&endingProgress===0);
   sheet.classList.toggle('sheet-navigation-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',`${open?'Hide':'Show'} ${noun}`);dismiss.hidden=!open;panel.inert=open;
   if(open)requestAnimationFrame(()=>{const active=nav.querySelector('[aria-current="true"],[aria-selected="true"]');if(active)nav.scrollTop=Math.max(0,active.offsetTop-nav.clientHeight/2+active.clientHeight/2);});
  }
  const onEnding=e=>{endingProgress=Math.max(0,Math.min(1,Number(e.detail)||0));mask();controls();};
  const onToggle=()=>setMobile(toggle.getAttribute('aria-expanded')!=='true');
  const onDismiss=()=>{setMobile(false);toggle.focus();};
  const onSelect=e=>{if(mobile.matches&&e.target.closest('[data-section],[data-tool-tab],[data-reading-section],[data-open-reading]')){setMobile(false);toggle.focus();}};
  const onKey=e=>{if(e.key==='Escape'&&sheet.classList.contains('sheet-navigation-open')){e.preventDefault();e.stopImmediatePropagation();onDismiss();}};
  const onResize=()=>{if(!mobile.matches)setMobile(false);mask();};
  const onOpen=()=>{if(!sheet.open){endingProgress=0;setMobile(false);}mask();controls();};
  toggle.addEventListener('click',onToggle);dismiss.addEventListener('click',onDismiss);nav.addEventListener('click',onSelect);sheet.addEventListener('keydown',onKey,true);addEventListener('resize',onResize);
  sheet.addEventListener('portfolio:ending-progress',onEnding);sheet.addEventListener('portfolio:sheet-layout',controls);
  const observer=new MutationObserver(onOpen);observer.observe(sheet,{attributes:true,attributeFilter:['open','data-drawer-settled']});onOpen();
  addEventListener('pagehide',e=>{if(!e.persisted){observer.disconnect();toggle.removeEventListener('click',onToggle);dismiss.removeEventListener('click',onDismiss);nav.removeEventListener('click',onSelect);sheet.removeEventListener('keydown',onKey,true);removeEventListener('resize',onResize);sheet.removeEventListener('portfolio:ending-progress',onEnding);sheet.removeEventListener('portfolio:sheet-layout',controls);}});
 });
})();
