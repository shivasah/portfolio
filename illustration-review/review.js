/* Separate review surface; existing portfolio assets and animation remain untouched. */
(() => {
 'use strict';
 const sheet = new URLSearchParams(location.search).get('view') === 'sheet';
 if(sheet)document.body.classList.add('contact-sheet');
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const motion = document.querySelector('#motion');
 const size = document.querySelector('#size');
 const accent = document.querySelector('#accent');
 const listeners = [];
 const listen = (el,type,fn) => {el.addEventListener(type,fn);listeners.push(()=>el.removeEventListener(type,fn));};
 let states=[];
 const allowed = () => motion.checked && !media.matches && !sheet;
 const ns = 'http://www.w3.org/2000/svg';
 if(window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
 const defsFor = svg => svg.querySelector('defs');
 const addReveal = (svg,part,index,axis) => {
  const box=part.getBBox();const defs=defsFor(svg);const clip=document.createElementNS(ns,'clipPath');
  clip.id=`${svg.querySelector('title').id}-reveal-${index}`;
  clip.setAttribute('clipPathUnits','userSpaceOnUse');
  const rect=document.createElementNS(ns,'rect');
  const b={x:box.x-5,y:box.y-5,width:box.width+10,height:box.height+10};
  Object.entries(b).forEach(([k,v])=>rect.setAttribute(k,v));
  clip.append(rect);defs.append(clip);part.setAttribute('clip-path',`url(#${clip.id})`);
  return {rect,b,axis};
 };
 if(window.gsap){
  states=[...document.querySelectorAll('[data-revision]')].map((figure,figureIndex)=>{
   const svg=figure.querySelector('svg');const board=figure.querySelector('.new');
   const button=figure.querySelector('.replay');const parts=[...svg.querySelectorAll('[data-action]')];
   const clips=new Map();let tl=null;let trigger=null;
   parts.forEach((part,i)=>{
    gsap.set(part,{svgOrigin:part.dataset.pivot||'300 300'});
    if(['trace','write','chart'].includes(part.dataset.action))clips.set(part,addReveal(svg,part,i,part.dataset.action==='chart'?'y':'x'));
   });
   const reset=()=>{
    tl?.kill();tl=null;
    gsap.set(parts,{x:0,y:0,rotation:0,scale:1,opacity:1});
    clips.forEach(({rect,b})=>gsap.set(rect,{attr:b}));
    figure.dataset.motionState='rest';
   };
   const play=()=>{
    reset();if(!allowed())return;
    figure.dataset.motionState='playing';
    tl=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:()=>{figure.dataset.motionState='rest';}});
    // Information first, then the person's action, then the resulting mark.
    parts.forEach(part=>{
     const act=part.dataset.action;
     if(clips.has(part)){
      const {rect,b,axis}=clips.get(part);
      const start=act==='trace'?.18:act==='chart'?.22:.65;
      const from=axis==='x'?{width:0}:{y:b.y+b.height,height:0};
      tl.fromTo(rect,{attr:from},{attr:b,duration:1.05},start);
     }else if(act==='select'){
      tl.fromTo(part,{opacity:.18},{opacity:1,duration:.65},.06);
     }else if(act==='gaze'){
      tl.to(part,{rotation:1.2,duration:.5},.05).to(part,{rotation:0,duration:.65},.9);
     }else if(act==='write-arm'){
      tl.to(part,{rotation:-1,duration:.32},.3).to(part,{rotation:.6,duration:.25},.62).to(part,{rotation:0,duration:.4},.87);
     }else if(act==='pen'){
      tl.to(part,{rotation:-3,duration:.45},.2).to(part,{rotation:0,duration:.65},.85);
     }else if(act==='reach'){
      tl.to(part,{rotation:-.6,duration:.5},.2).to(part,{rotation:0,duration:.7},.8);
     }else if(act==='page'){
      tl.fromTo(part,{rotation:-2},{rotation:0,duration:1},.05);
     }else if(act==='inspect'){
      tl.to(part,{rotation:-1.5,duration:.5},.15).to(part,{rotation:0,duration:.7},.7);
     }else if(act==='confirm'){
      tl.fromTo(part,{opacity:.2,scale:.93},{opacity:1,scale:1,duration:.55},1.05);
     }
    });
   };
   listen(board,'pointerenter',e=>{if(e.pointerType==='mouse')play();});
   listen(board,'pointerleave',()=>{if(tl?.isActive())tl.timeScale(1.5);});
   listen(board,'focus',play);
   listen(board,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play();}});
   listen(button,'click',play);
   if(window.ScrollTrigger)trigger=ScrollTrigger.create({trigger:board,start:'top 86%',once:true,onEnter:play});
   return {reset,play,button,trigger};
  });
 }
 const syncMotion=()=>{
  if(media.matches){motion.checked=false;motion.disabled=true;motion.title='Your system prefers reduced motion';}
  else{motion.disabled=false;motion.title='';}
  states.forEach(s=>{s.reset();s.button.disabled=!allowed();});
 };
 listen(motion,'change',syncMotion);
 listen(media,'change',syncMotion);
 listen(size,'change',()=>{document.body.dataset.size=size.value;window.ScrollTrigger?.refresh();});
 listen(accent,'change',()=>{document.documentElement.style.setProperty('--accent',accent.value);});
 listen(document,'visibilitychange',()=>{if(document.hidden)states.forEach(s=>s.reset());});
 syncMotion();
 document.fonts.ready.then(()=>window.ScrollTrigger?.refresh());
 window.addEventListener('pagehide',()=>{states.forEach(s=>{s.reset();s.trigger?.kill();});listeners.forEach(remove=>remove());},{once:true});
})();
