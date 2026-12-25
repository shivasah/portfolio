/* A native disclosure with the reference's separating, morphing surfaces.
   The desktop story reserves its open height, so the cards never jump. */
(() => {
 'use strict';
 const details=document.querySelector('.lifecycle-accordion');if(!details)return;
 const summary=details.querySelector('summary'),body=details.querySelector('.lifecycle-accordion__body'),inner=details.querySelector('.lifecycle-accordion__inner'),glyph=details.querySelector('.lifecycle-accordion__toggle'),slot=details.parentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let opened=details.open,animation=null;
 const measure=()=>{if(inner.offsetHeight)slot.style.setProperty('--why-open-height',`${summary.offsetHeight+inner.offsetHeight+8}px`);};
 const sync=open=>{summary.setAttribute('aria-expanded',String(open));body.inert=!open;body.setAttribute('aria-hidden',String(!open));details.dataset.expanded=String(open);};
 const setOpen=(open,instant=false)=>{
  open=!!open;if(open===opened&&!instant)return;opened=open;animation?.kill();animation=null;
  const from=details.open?body.getBoundingClientRect().height:0,angle=window.gsap?Number(gsap.getProperty(glyph,'rotation')):0;
  details.open=true;sync(open);measure();
  const finish=()=>{animation=null;details.open=open;body.style.height='';body.style.marginTop='';if(!matchMedia('(min-width:1000px) and (min-height:620px)').matches)window.ScrollTrigger?.refresh();};
  if(instant||reduced.matches||!window.gsap){[body,inner,summary,glyph].forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('opacity');el.style.removeProperty('border-radius');});finish();return;}
  gsap.set(glyph,{rotation:angle});gsap.set(body,{height:from,marginTop:from?8:0});
  if(open&&from===0)gsap.set(inner,{opacity:0,y:12});
  animation=gsap.timeline({onComplete:finish,defaults:{ease:'power3.inOut'}})
   .to(body,{height:open?inner.offsetHeight:0,marginTop:open?8:0,borderRadius:open?'16px':'30px',duration:.6},0)
   .to(summary,{borderRadius:open?'15px':'18px',duration:.6},0)
   .to(glyph,{rotation:open?45:0,duration:.45,ease:'power2.inOut'},0)
   .to(inner,{opacity:open?1:0,y:open?0:-8,duration:open?.38:.22,ease:'power2.out'},open?.14:0);
 };
 const click=e=>{e.preventDefault();setOpen(!opened);};
 const requested=e=>setOpen(e.detail.open,!!e.detail.instant);
 const motion=()=>setOpen(opened,true);
 summary.addEventListener('click',click);details.addEventListener('portfolio:accordion-state',requested);reduced.addEventListener('change',motion);
 const observer=new ResizeObserver(measure);observer.observe(inner);observer.observe(summary);sync(opened);document.fonts.ready.then(measure);
 addEventListener('pagehide',e=>{animation?.kill();if(!e.persisted){observer.disconnect();summary.removeEventListener('click',click);details.removeEventListener('portfolio:accordion-state',requested);reduced.removeEventListener('change',motion);}});
})();
