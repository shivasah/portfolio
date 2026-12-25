/* Quiet paper motion. Shared studio-motion.js is the sole Lenis owner. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const photo=document.querySelector('.notebook-print');
 const scope=document.querySelector('.notebook-hero');
 let context=null;
 const setup=()=>{
  context?.revert(); context=null;
  if(!window.gsap||reduced.matches||!scope)return;
  context=gsap.context(()=>{
   gsap.from('.notebook-hero-copy > *',{y:18,opacity:0,duration:.75,stagger:.065,ease:'power2.out',clearProps:'transform,opacity'});
   gsap.from(photo,{y:24,opacity:0,rotation:1,duration:1.1,delay:.15,ease:'power2.out'});
  },scope);
 };
 const lean=event=>{
  if(!photo||reduced.matches||event.pointerType!=='mouse'||!window.gsap)return;
  const r=photo.parentElement.getBoundingClientRect();
  gsap.to(photo,{rotation:5+(event.clientX-r.left-r.width/2)/r.width*3,y:(event.clientY-r.top-r.height/2)/r.height*5,duration:.8,ease:'power2.out',overwrite:'auto'});
 };
 const reset=()=>{if(photo&&window.gsap&&!reduced.matches)gsap.to(photo,{rotation:5,y:0,duration:.8,ease:'power2.out'});};
 photo?.parentElement.addEventListener('pointermove',lean);
 photo?.parentElement.addEventListener('pointerleave',reset);
 const outside=event=>{
  const menu=document.getElementById('mobile-navigation'),button=document.querySelector('.mobile-menu');
  if(menu&&!menu.hidden&&!event.target.closest('.mobile-menu,#mobile-navigation')){menu.hidden=true;button?.setAttribute('aria-expanded','false');button?.setAttribute('aria-label','Open navigation');}
 };
 document.addEventListener('click',outside);
 reduced.addEventListener('change',setup);setup();
 window.addEventListener('pagehide',e=>{context?.revert();if(!e.persisted){photo?.parentElement.removeEventListener('pointermove',lean);photo?.parentElement.removeEventListener('pointerleave',reset);document.removeEventListener('click',outside);reduced.removeEventListener('change',setup);}});
 window.addEventListener('pageshow',e=>{if(e.persisted)setup();});
})();
