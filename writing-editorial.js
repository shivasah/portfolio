(() => {
 'use strict';
 const section=document.querySelector('.writing-editorial');if(!section)return;
 const collection=section.querySelector('.essay-list'),cards=[...collection.querySelectorAll('.essay')],filters=[...section.querySelectorAll('[data-writing-filter]')],prev=section.querySelector('[data-writing-prev]'),next=section.querySelector('[data-writing-next]'),label=section.querySelector('.writing-page-label'),status=section.querySelector('.writing-result-status');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px)');
 section.classList.add('writing-ready');
 const cleanups=[];let context=null,frame=0;
 const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);cleanups.push(()=>el.removeEventListener(event,fn,options));};
 const visible=()=>cards.filter(c=>!c.hidden);
 function current(){const left=collection.getBoundingClientRect().left;let chosen=0,distance=Infinity;visible().forEach((c,i)=>{const d=Math.abs(c.getBoundingClientRect().left-left);if(d<distance){distance=d;chosen=i;}});return chosen;}
 function update(){frame=0;const count=visible().length,index=current();label.textContent=`${String(index+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;prev.disabled=index===0;next.disabled=index===count-1;}
 function step(delta){const list=visible(),target=list[Math.max(0,Math.min(list.length-1,current()+delta))];if(!target)return;collection.scrollTo({left:collection.scrollLeft+target.getBoundingClientRect().left-collection.getBoundingClientRect().left,behavior:reduce.matches?'instant':'smooth'});}
 function motion(){context?.revert();context=null;if(reduce.matches||!window.gsap||!window.ScrollTrigger)return;
  context=gsap.context(()=>{
   cards.forEach(card=>gsap.from(card,{y:20,opacity:.35,duration:.65,ease:'power2.out',scrollTrigger:{trigger:card,start:'top 96%',once:true}}));
  },section);
 }
 filters.forEach(button=>on(button,'click',()=>{
  const filter=button.dataset.writingFilter;section.dataset.filter=filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  cards.forEach(c=>c.hidden=filter!=='all'&&c.dataset.kind!==filter);
  collection.scrollTo({left:0,behavior:'instant'});status.textContent=`${visible().length} ${filter==='all'?'pieces':filter==='article'?'articles':'research and print publications'}`;
  context?.revert();context=null;window.ScrollTrigger?.refresh();update();
 }));
 on(prev,'click',()=>step(-1));on(next,'click',()=>step(1));
 on(collection,'scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
 on(window,'resize',update);on(reduce,'change',motion);on(mobile,'change',update);
 motion();update();document.fonts.ready.then(update);
 on(window,'pagehide',e=>{context?.revert();cancelAnimationFrame(frame);if(!e.persisted)cleanups.splice(0).forEach(fn=>fn());});
 on(window,'pageshow',e=>{if(e.persisted){motion();update();}});
})();
