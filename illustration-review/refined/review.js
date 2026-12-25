(() => {
 'use strict';
 const sheet=new URLSearchParams(location.search).get('view')==='sheet';
 if(sheet)document.body.classList.add('contact-sheet');
 const motion=document.querySelector('#motion'),size=document.querySelector('#size'),accent=document.querySelector('#accent');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const removers=[];let states=[];
 const on=(el,event,fn)=>{el.addEventListener(event,fn);removers.push(()=>el.removeEventListener(event,fn));};
 const allowed=()=>motion.checked&&!media.matches&&!sheet;
 if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
 if(window.gsap)states=[...document.querySelectorAll('[data-revision]')].map(figure=>{
  const svg=figure.querySelector('svg'),board=figure.querySelector('.new'),button=figure.querySelector('.replay');
  const parts=[...svg.querySelectorAll('[data-action]')],paths=[...svg.querySelectorAll('[data-reveal-path]')];
  const lengths=new Map(paths.map(path=>[path,path.getTotalLength()]));
  let tl=null,trigger=null;
  parts.forEach(part=>gsap.set(part,{svgOrigin:part.dataset.pivot||'300 300'}));
  const reset=()=>{
   tl?.kill();tl=null;gsap.set(parts,{x:0,y:0,rotation:0,opacity:1});
   paths.forEach(path=>gsap.set(path,{strokeDasharray:lengths.get(path),strokeDashoffset:0}));
   figure.dataset.motionState='rest';
  };
  const play=()=>{
   reset();if(!allowed())return;
   figure.dataset.motionState='playing';
   tl=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:()=>{figure.dataset.motionState='rest';}});
   parts.forEach(part=>{
    switch(part.dataset.action){
     case 'source':tl.fromTo(part,{opacity:.12},{opacity:1,duration:.65},0);break;
     case 'verify':tl.fromTo(part,{opacity:.12},{opacity:1,duration:.65},.7);break;
     case 'link':tl.fromTo(part,{opacity:.15},{opacity:1,duration:.6},.25);break;
     case 'read':tl.fromTo(part,{rotation:-.8},{rotation:0,duration:1.2},0);break;
     case 'chart':tl.fromTo(part,{opacity:.2},{opacity:1,duration:.75},.4);break;
     case 'feedback':{
      const path=paths.find(path=>path.dataset.revealPath==='feedback-path');
      if(path)tl.fromTo(path,{strokeDashoffset:lengths.get(path)},{strokeDashoffset:0,duration:1},.1);
      break;
     }
     case 'result':tl.fromTo(part,{opacity:.1},{opacity:1,duration:.7},1.1);break;
     case 'write':{
      // The actual mask centerline controls both the ink and the connected hand/tool.
      const path=paths[0];if(!path)break;
      const length=lengths.get(path),end=path.getPointAtLength(length),state={progress:0};
      const draw=()=>{
       const point=path.getPointAtLength(length*state.progress);
       gsap.set(part,{x:point.x-end.x,y:point.y-end.y});
       gsap.set(path,{strokeDashoffset:length*(1-state.progress)});
      };
      draw();tl.to(state,{progress:1,duration:1.35,onUpdate:draw},.4);break;
     }
    }
   });
  };
  on(board,'pointerenter',event=>{if(event.pointerType==='mouse')play();});
  on(board,'pointerleave',()=>{if(tl?.isActive())tl.timeScale(1.2);});
  on(board,'focus',play);on(board,'keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play();}});
  on(button,'click',play);
  return {reset,button,arm:()=>{
   if(window.ScrollTrigger)trigger=ScrollTrigger.create({trigger:board,start:'top 86%',once:true,onEnter:()=>{figure.dataset.scrollRevealed='true';play();}});
  },destroy:()=>trigger?.kill()};
 });
 const sync=()=>{
  motion.disabled=media.matches;if(media.matches)motion.checked=false;
  motion.title=media.matches?'Your system prefers reduced motion':'';
  states.forEach(state=>{state.reset();state.button.disabled=!allowed();});
 };
 on(motion,'change',sync);on(media,'change',sync);
 on(size,'change',()=>{document.body.dataset.size=size.value;window.ScrollTrigger?.refresh();});
 on(accent,'change',()=>document.documentElement.style.setProperty('--accent',accent.value));
 on(document,'visibilitychange',()=>{if(document.hidden)states.forEach(state=>state.reset());});
 sync();states.forEach(state=>state.arm());document.fonts.ready.then(()=>window.ScrollTrigger?.refresh());
 window.addEventListener('pagehide',()=>{states.forEach(state=>{state.reset();state.destroy();});removers.forEach(remove=>remove());},{once:true});
})();
