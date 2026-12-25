/* Original portfolio interactions informed by the supplied Google and card-fan references. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cleanups=[];
 const on=(el,event,fn,options)=>{el?.addEventListener(event,fn,options);cleanups.push(()=>el?.removeEventListener(event,fn,options));};
 let media=null,context=null;
 const hero=document.querySelector('.reference-hero');
 const fan=document.querySelector('[data-lifecycle-fan]');
 const fanCards=fan?[...fan.querySelectorAll('[data-fan-card]')]:[];
 const fanWhy=fan?.querySelector('.fan-conclusion details');
 const setWhy=open=>fanWhy?.dispatchEvent(new CustomEvent('portfolio:accordion-state',{detail:{open,instant:reduced.matches}}));
 let whyManuallyChanged=false;
 const showFace=(card,open)=>{
  card.classList.toggle('is-flipped',open);card.setAttribute('aria-expanded',String(open));
  const title=card.querySelector('.fan-title').textContent;
  card.setAttribute('aria-label',(open?'Hide ':'Show ')+title.toLowerCase()+' details');
  card.querySelector('.fan-front').setAttribute('aria-hidden',String(open));
  card.querySelector('.fan-back').setAttribute('aria-hidden',String(!open));
 };
 if(fan){
  fan.classList.add('fan-enhanced');
  on(fanWhy?.querySelector('summary'),'click',()=>{whyManuallyChanged=true;});
  fanCards.forEach((card,i)=>{
   showFace(card,false);card.style.zIndex=String(i+1);
   on(card,'pointerenter',e=>{if(e.pointerType==='mouse')showFace(card,true);});
   on(card,'pointerleave',()=>{if(card.dataset.pinned!=='true')showFace(card,false);});
   on(card,'click',()=>{const pinned=card.dataset.pinned!=='true';card.dataset.pinned=String(pinned);showFace(card,pinned);});
   on(card,'blur',()=>{card.dataset.pinned='false';showFace(card,false);});
   on(card,'keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();card.dataset.pinned='false';showFace(card,false);}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();fanCards[(i+(e.key==='ArrowRight'?1:-1)+fanCards.length)%fanCards.length].focus();}
   });
  });
 }
 function dispose(){media?.revert();media=null;context?.revert();context=null;}
 function initialize(){
  dispose();
  if(!window.gsap||!window.ScrollTrigger){fan?.classList.remove('fan-enhanced');return;}
  gsap.registerPlugin(ScrollTrigger);
  context=gsap.context(()=>{
   if(hero&&!reduced.matches){gsap.from('.reference-heading',{y:35,opacity:.3,duration:1.1,ease:'power3.out'});}
  });
  media=gsap.matchMedia();
  media.add({all:'all',desktop:'(min-width: 1000px) and (min-height: 620px)',reduce:'(prefers-reduced-motion: reduce)'},({conditions})=>{
   if(!fan)return;
   const conclusion=fan.querySelector('.fan-conclusion'),badges=fan.querySelectorAll('.fan-priority');
   const step=()=>Math.min(164,fan.querySelector('.fan-deck').clientWidth*.15);
   if(!conditions.desktop||conditions.reduce){
    fan.classList.add('is-prioritised');if(!whyManuallyChanged)setWhy(true);
    if(innerWidth>760)gsap.set(fanCards,{x:i=>(i-2)*step(),y:i=>Math.abs(i-2)*18,rotation:i=>(i-2)*10});
    return()=>fan.classList.remove('is-prioritised');
   }
   fan.classList.add('fan-story');
   const stage=fan.querySelector('.shell'),deck=fan.querySelector('.fan-deck');
   const flowAnchor=fan.previousElementSibling?.classList.contains('case-stack-anchor')?fan.previousElementSibling:fan;
   // Layout coordinates remain stable while the section menu scales its parent.
   const flowTop=()=>{let top=0;for(let node=flowAnchor;node;node=node.offsetParent)top+=node.offsetTop;return top;};
   const shadow=document.createElement('span');shadow.className='fan-stack-shadow';shadow.setAttribute('aria-hidden','true');deck.prepend(shadow);
   const measureStage=()=>{
    fan.style.setProperty('--fan-stage-height',`${Math.ceil(stage.offsetHeight)}px`);
    fan.style.setProperty('--fan-scroll-distance',`${Math.round(innerHeight*1.4)}px`);
   };
   measureStage();ScrollTrigger.addEventListener('refreshInit',measureStage);
   // The supplied stack recipe, adapted to the five actual lifecycle phases.
   // Entry and fan-out have separate clocks; the scroll selection only takes
   // ownership after every card has arrived and the fan has opened.
   const count=fanCards.length,center=(count-1)/2;
   const state={spread:0,camera:1,compression:1,pluck:0,sheen:0,handoff:0};
   const priority={value:0},arrivals=fanCards.map(()=>({value:0,weight:0}));
   const offsets=[-8,7,-3,11,0],angles=[-3.2,2.4,-1.6,3.2,0];
   let started=false,entryDone=false,selectionShown=false,handoff=null;
   const spring=(damping,stiffness,seconds)=>{
    const decay=damping/2,frequency=Math.sqrt(stiffness-decay*decay);
    const at=t=>1-Math.exp(-decay*t)*(Math.cos(frequency*t)+decay/frequency*Math.sin(frequency*t));
    const end=at(seconds);return p=>p===1?1:at(p*seconds)/end;
   };
   gsap.set(fanCards,{transformOrigin:'50% 130%',x:0,y:0,z:0,rotation:0,scale:1,opacity:0});
   gsap.set(deck,{scale:1,transformOrigin:'50% 50%'});
   gsap.set(conclusion,{autoAlpha:0,y:18});gsap.set(badges,{opacity:0,scale:.9});
   const cardTransforms=fanCards.map(card=>({
    x:gsap.quickSetter(card,'x','px'),y:gsap.quickSetter(card,'y','px'),
    z:gsap.quickSetter(card,'z','px'),rotation:gsap.quickSetter(card,'rotation','deg'),
    scaleX:gsap.quickSetter(card,'scaleX'),scaleY:gsap.quickSetter(card,'scaleY')
   }));
   const cardOpacity=fanCards.map(card=>gsap.quickSetter(card,'opacity'));
   const setCameraX=gsap.quickSetter(deck,'scaleX'),setCameraY=gsap.quickSetter(deck,'scaleY');
   const blend=(a,b,p)=>a+(b-a)*p;
   const render=()=>{
    const p=priority.value*state.handoff,spread=state.spread;
    const unit=fanCards[0].offsetWidth/320;
    const fanStep=Math.min(138,deck.clientWidth*.135);
    const pressure=arrivals.reduce((sum,card)=>sum+card.weight,0);
    const travel=Math.max(820*unit,innerHeight*.9);
    const camera=blend(state.camera*state.compression,1,p);setCameraX(camera);setCameraY(camera);
    fanCards.forEach((card,i)=>{
     const k=i-center,a=arrivals[i].value,isSelected=i>0&&i<count-1;
     const baseX=blend(offsets[i]*unit,k*fanStep,spread);
     const baseY=32+(1-a)*travel+blend((count-1-i)*-2,Math.abs(k)*12,spread)+pressure-(i===center?state.pluck*72*unit:0);
     const baseRotation=blend(angles[i],k*6.5,spread)+(1-a)*(i%2?9:-9);
     const selectedStep=Math.min(245,deck.clientWidth*.235);
     const x=blend(baseX,isSelected?(i-center)*selectedStep:(i===0?-1:1)*step()*2.3,p);
     const y=blend(baseY,isSelected?-8:52,p);
     const rotation=blend(baseRotation,isSelected?(i-center)*3:(i===0?-18:18),p);
     const transform=cardTransforms[i],scale=blend(1,isSelected?1.03:.84,p);
     transform.x(x);transform.y(y);transform.z(i*2);transform.rotation(rotation);transform.scaleX(scale);transform.scaleY(scale);
     cardOpacity[i](a<=0?0:blend(1,isSelected?1:.42,p));
     card.inert=!entryDone;
    });
    shadow.style.transform=`translateX(-50%) scaleX(${blend(.3,1,Math.min(1,spread))})`;
    shadow.style.opacity=String(Math.min(.24,arrivals[0].value*.24)*(1-p*.5));
    const featured=fanCards[Math.floor(center)];
    featured.style.setProperty('--fan-feature',String(state.pluck*(1-p)));
    featured.style.setProperty('--fan-sheen',`${-150+state.sheen*300}%`);
    gsap.set(conclusion,{autoAlpha:Math.min(1,p*1.5),y:18*(1-p)});
    gsap.set(badges,{opacity:p,scale:.9+.1*p});conclusion.inert=p<.1;
    const show=p>.12;
    if(show!==selectionShown){selectionShown=show;fan.classList.toggle('is-prioritised',show);if(!whyManuallyChanged)setWhy(show);}
    fan.dataset.fanPhase=show?'priorities':entryDone?'all-phases':spread>.01?'fanning':'stacking';
   };
   const entry=gsap.timeline({paused:true,onUpdate:render,onComplete:()=>{
    entryDone=true;fanCards.forEach(card=>card.inert=false);
    handoff=gsap.to(state,{handoff:1,duration:.65,ease:'power2.out',onUpdate:render});
   }});
   fanCards.forEach((card,i)=>{
    card.style.zIndex=String(i+1);showFace(card,false);
    const start=(2+40*(1-Math.pow(1-i/(count-1),2)))/30;
    entry.to(arrivals[i],{value:1,duration:.78,ease:spring(13,150,.95)},start)
     .to(arrivals[i],{weight:5,duration:.12,ease:'sine.out'},start+.2)
     .to(arrivals[i],{weight:0,duration:.18,ease:'sine.in'},start+.32);
   });
   entry.to(state,{camera:1.06,duration:2.06,ease:'none'},0)
    .to(state,{compression:.98,duration:.2,ease:'power2.in'},62/30)
    .to(state,{compression:1,duration:.5,ease:'power2.out'},68/30)
    .to(state,{spread:1,duration:1.27,ease:spring(17.5,95,1.27)},68/30)
    .to(state,{camera:.88,duration:1.4,ease:'power2.inOut'},64/30)
    .to(state,{pluck:1,duration:.5,ease:'back.out(1.15)'},3.62)
    .to(state,{sheen:1,duration:.6,ease:'power2.inOut'},3.85)
    .to({}, {duration:.55},4.45);
   const selection=gsap.to(priority,{value:1,duration:1,ease:'none',onUpdate:render,scrollTrigger:{
    trigger:flowAnchor,start:()=>flowTop()+innerHeight*.35,
    end:()=>flowTop()+innerHeight*1.25,
    scrub:.65,invalidateOnRefresh:true
   }});
   const syncEntry=self=>{
    if(entryDone)return;
    if(document.hidden){entry.pause();return;}
    // A section-menu jump can cross both boundaries in one update, without
    // ever toggling isActive. Resolve that skipped entrance to its final state.
    if(self.progress===1){started=true;entry.progress(1);return;}
    if(self.isActive){
     if(!started){started=true;entry.play(0);}
     else entry.resume();
    }else if(started)entry.pause();
   };
   if(!whyManuallyChanged)setWhy(false);render();
   const reveal=ScrollTrigger.create({
    trigger:flowAnchor,start:()=>flowTop()-innerHeight*.18,end:()=>flowTop()+fan.offsetHeight,
    onToggle:syncEntry,onUpdate:syncEntry,onRefresh:syncEntry
   });
   const visibility=()=>syncEntry(reveal);
   document.addEventListener('visibilitychange',visibility);
   // Reconcile initial/refresh state, including direct links into a chapter.
   syncEntry(reveal);
   return()=>{
    entry.kill();selection.kill();reveal.kill();handoff?.kill();shadow.remove();
    document.removeEventListener('visibilitychange',visibility);
    ScrollTrigger.removeEventListener('refreshInit',measureStage);
    fan.classList.remove('fan-story','is-prioritised');fan.style.removeProperty('--fan-stage-height');fan.style.removeProperty('--fan-scroll-distance');delete fan.dataset.fanPhase;
    fanCards.forEach(card=>{card.inert=false;card.style.removeProperty('--fan-feature');card.style.removeProperty('--fan-sheen');});conclusion.inert=false;
   };
  });
  media.add('(min-width: 1000px)',()=>{
   const scene=document.querySelector('.beyond-scene');if(!scene||reduced.matches)return;
   scene.classList.add('is-floating');
   const cards=[...scene.querySelectorAll('.floating-card')];
   const from=[100,-75,130,-90,110],to=[-160,160,-220,140,-260];
   const timeline=gsap.timeline({scrollTrigger:{trigger:scene,start:'top top',end:()=>'+='+Math.round(innerHeight*1.3),pin:true,scrub:1.15,anticipatePin:1,invalidateOnRefresh:true}});
   cards.forEach((card,i)=>timeline.fromTo(card,{y:from[i],rotation:[-4,5,3,-3,4][i],scale:.97},{y:to[i],rotation:[3,-3,-4,4,-2][i],scale:1.02,duration:1,ease:'none'},0));
   timeline.fromTo('.beyond-intro',{y:20},{y:-20,duration:1,ease:'none'},0);
   return()=>scene.classList.remove('is-floating');
  });
  ScrollTrigger.refresh();
 }
 initialize();on(reduced,'change',initialize);
 on(window,'load',()=>window.ScrollTrigger?.refresh());
 document.fonts?.ready.then(()=>window.ScrollTrigger?.refresh());
 on(window,'pagehide',e=>{dispose();if(!e.persisted)cleanups.splice(0).forEach(fn=>fn());});
 on(window,'pageshow',e=>{if(e.persisted)initialize();});
})();
