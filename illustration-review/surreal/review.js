(() => {
 'use strict';
 const sheet=new URLSearchParams(location.search).get('view')==='sheet';
 if(sheet)document.body.classList.add('contact-sheet');
 if(new URLSearchParams(location.search).get('view')==='studio')document.body.classList.add('studio');
 const motion=document.querySelector('#motion'),size=document.querySelector('#size'),accent=document.querySelector('#accent'),inspect=document.querySelector('#inspect');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const removers=[];let states=[];
 const on=(el,event,fn)=>{el.addEventListener(event,fn);removers.push(()=>el.removeEventListener(event,fn));};
 const allowed=()=>motion.checked&&!media.matches&&!sheet;
 if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
 if(window.gsap)states=[...document.querySelectorAll('[data-revision]')].map(figure=>{
  const svg=figure.querySelector('svg'),board=figure.querySelector('.new'),button=figure.querySelector('.replay');
  const parts=[...svg.querySelectorAll('[data-action]')],paths=[...svg.querySelectorAll('[data-reveal-path]')];
  const lengths=new Map(paths.map(path=>[path,path.getTotalLength()]));
  const find=action=>parts.filter(part=>part.dataset.action===action);
  let tl=null,trigger=null;
  parts.forEach(part=>gsap.set(part,{svgOrigin:part.dataset.pivot||'300 300'}));
  const reset=()=>{
   tl?.kill();tl=null;gsap.set(parts,{x:0,y:0,rotation:0,opacity:1,scaleX:1,scaleY:1});
   paths.forEach(path=>gsap.set(path,{strokeDasharray:lengths.get(path),strokeDashoffset:0}));
   figure.dataset.motionState='rest';
  };
  const play=()=>{
   reset();if(!allowed())return;
   figure.dataset.motionState='playing';
   tl=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:()=>{figure.dataset.motionState='rest';}});
   const reveal=(name,at,duration)=>{
    const path=paths.find(p=>p.dataset.revealPath===name);
    if(path)tl.fromTo(path,{strokeDashoffset:lengths.get(path)},{strokeDashoffset:0,duration},at);
   };
   switch(figure.dataset.revision){
    case 'persona-emily':{
     [0,1,2].forEach(i=>reveal(`ledger-to-prose-${i}`,.12+i*.18,1.35));
     tl.fromTo(find('paragraph'),{opacity:0},{opacity:1,duration:.65},1.1);
     const path=paths.find(p=>p.dataset.revealPath==='finishing-stroke'),hand=find('write');
     if(path){
      const length=lengths.get(path),end=path.getPointAtLength(length),progress={v:0};
      const write=()=>{const point=path.getPointAtLength(length*progress.v);gsap.set(hand,{x:point.x-end.x,y:point.y-end.y});gsap.set(path,{strokeDashoffset:length*(1-progress.v)});};
      write();tl.to(progress,{v:1,duration:.85,onUpdate:write},1.65);
     }
     break;
    }
    case 'persona-james':
     reveal('chart-route',0,.9);
     // Keep the load-bearing lower treads solid; only the unoccupied first fold opens.
     tl.fromTo(find('route'),{rotation:-9},{rotation:0,duration:.9},.35);
     tl.fromTo(find('step'),{rotation:9},{rotation:0,duration:.8,ease:'power2.out'},1.05);
     break;
    case 'dependable':
     tl.to(find('source-leaf'),{x:-9,y:-5,rotation:-1.2,duration:.7},0)
       .to(find('report-leaf'),{x:9,y:6,rotation:1,duration:.7},0)
       .to(find('shared-value'),{x:3,y:1.5,duration:.5},.6)
       .to(find('shared-value'),{x:0,y:0,duration:.5},1.15)
       .to(find('source-leaf'),{x:0,y:0,rotation:0,duration:.8},1.6)
       .to(find('report-leaf'),{x:0,y:0,rotation:0,duration:.8},1.6);
     break;
    case 'authorship':
     tl.fromTo(find('draft-one'),{rotation:5},{rotation:-4,duration:.85},0)
       .fromTo(find('draft-two'),{rotation:4},{rotation:-3,duration:.8},.25)
       .to(find('thumb'),{rotation:-7,duration:.5},.7)
       .fromTo(find('selected-page'),{rotation:-7},{rotation:0,duration:.95},1.0)
       .to(find('draft-one'),{rotation:0,duration:.6},1.5)
       .to(find('draft-two'),{rotation:0,duration:.6},1.5)
       .to(find('thumb'),{rotation:0,duration:.65},1.9);
     break;
    case 'listen-after-launch':
     reveal('return-path',0,1.7);
     tl.fromTo(find('divider'),{rotation:-7},{rotation:0,duration:.9},1.4);
     break;
   }
  };
  on(board,'pointerenter',event=>{if(event.pointerType==='mouse')play();});
  on(board,'pointerleave',()=>{if(tl?.isActive())tl.timeScale(1.15);});
  on(board,'focus',play);on(board,'keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play();}});
  on(button,'click',play);
  return {reset,button,arm:()=>{
   if(window.ScrollTrigger)trigger=ScrollTrigger.create({trigger:board,start:'top 88%',once:true,onEnter:()=>{figure.dataset.scrollRevealed='true';play();}});
  },destroy:()=>trigger?.kill()};
 });
 const sync=()=>{
  motion.disabled=media.matches;if(media.matches)motion.checked=false;
  motion.title=media.matches?'Your system prefers reduced motion':'';
  states.forEach(state=>{state.reset();state.button.disabled=!allowed();});
 };
 on(motion,'change',sync);on(media,'change',sync);
 on(size,'change',()=>{document.body.dataset.size=size.value;window.ScrollTrigger?.refresh();});
 on(inspect,'change',()=>document.body.dataset.inspection=inspect.value);
 on(accent,'change',()=>document.documentElement.style.setProperty('--accent',accent.value));
 on(document,'visibilitychange',()=>{if(document.hidden)states.forEach(state=>state.reset());});
 sync();states.forEach(state=>state.arm());document.fonts.ready.then(()=>window.ScrollTrigger?.refresh());
 window.addEventListener('pagehide',()=>{states.forEach(state=>{state.reset();state.destroy();});removers.forEach(remove=>remove());},{once:true});
})();
