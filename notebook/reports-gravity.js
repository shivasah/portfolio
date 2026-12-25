/* Original DOM-rendered circle clump. Matter.js owns collisions; text stays upright. */
(() => {
 'use strict';
 const stage=document.querySelector('[data-gravity-clump]');
 if(!stage||!window.Matter)return;
 const cards=[...stage.querySelectorAll('.gravity-card')];
 const allowed=matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
 const {Engine,Bodies,Body,Composite,Constraint}=Matter;
 let engine=null,bodies=[],drag=null,frame=0,last=0,quiet=0,framesLeft=260,visible=false,active=false,width=0,height=0,size=0;
 const render=()=>cards.forEach((card,i)=>{const p=bodies[i].position;card.style.transform=`translate3d(${(p.x-size/2).toFixed(2)}px,${(p.y-size/2).toFixed(2)}px,0)`;});
 function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
 function wake(){quiet=0;framesLeft=260;if(active&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);}
 function tick(time){
  frame=0;if(!active||!visible||document.hidden)return;
  const delta=last?Math.min(1000/60,time-last):1000/60;last=time;
  bodies.forEach(body=>Body.applyForce(body,body.position,{x:(width/2-body.position.x)*body.mass*.000012,y:(height/2-body.position.y)*body.mass*.000012}));
  Engine.update(engine,delta);render();
  const moving=bodies.some(body=>body.speed>.045);
  quiet=moving||drag?0:quiet+1;
  if(quiet<70&&--framesLeft>0)frame=requestAnimationFrame(tick);else last=0;
 }
 function release(){
  if(!drag)return;
  cards[drag.index].classList.remove('is-dragging');
  Composite.remove(engine.world,drag.constraint);drag=null;wake();
 }
 function teardown(){
  release();stop();active=false;
  if(engine){Composite.clear(engine.world,false);Engine.clear(engine);}engine=null;bodies=[];
  stage.classList.remove('is-physical');stage.style.removeProperty('height');stage.style.removeProperty('--gravity-size');
  cards.forEach(card=>{card.style.removeProperty('transform');card.removeAttribute('tabindex');card.removeAttribute('aria-describedby');});
 }
 function setup(){
  teardown();if(!allowed.matches)return;
  width=stage.clientWidth;if(width<640)return;
  size=Math.min(340,Math.max(300,width*.31));height=Math.round(size*1.9+48);
  stage.style.setProperty('--gravity-size',`${size}px`);stage.style.height=`${height}px`;stage.classList.add('is-physical');
  engine=Engine.create({gravity:{x:0,y:0},positionIterations:8,velocityIterations:8});
  const start=[[-.58,-.30],[.58,-.22],[.04,.31]];
  bodies=cards.map((card,i)=>{
   card.tabIndex=0;card.setAttribute('aria-describedby','gravity-instructions');
   return Bodies.circle(width/2+start[i][0]*size,height/2+start[i][1]*height,size/2+3,{restitution:.35,friction:.04,frictionAir:.085,inertia:Infinity});
  });
  const wall={isStatic:true,restitution:.3};
  Composite.add(engine.world,[...bodies,Bodies.rectangle(width/2,-50,width+200,100,wall),Bodies.rectangle(width/2,height+50,width+200,100,wall),Bodies.rectangle(-50,height/2,100,height+200,wall),Bodies.rectangle(width+50,height/2,100,height+200,wall)]);
  active=true;render();wake();window.ScrollTrigger?.refresh();
 }
 const point=e=>{const r=stage.getBoundingClientRect();return {x:Math.max(size/2+6,Math.min(width-size/2-6,e.clientX-r.left)),y:Math.max(size/2+6,Math.min(height-size/2-6,e.clientY-r.top))};};
 const down=e=>{
  if(!active||e.button!==0)return;
  const card=e.target.closest('.gravity-card');if(!card)return;
  release();const index=cards.indexOf(card),p=point(e);
  const constraint=Constraint.create({bodyB:bodies[index],pointA:p,pointB:{x:0,y:0},length:0,stiffness:.12,damping:.15});
  Composite.add(engine.world,constraint);drag={index,constraint};card.classList.add('is-dragging');card.setPointerCapture(e.pointerId);wake();
 };
 const move=e=>{if(drag){drag.constraint.pointA=point(e);wake();}};
 const key=e=>{
  if(!active)return;const index=cards.indexOf(e.target);if(index<0)return;
  const vectors={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowUp:[0,-7],ArrowDown:[0,7],' ':[0,-9]};const vector=vectors[e.key];if(!vector)return;
  e.preventDefault();e.stopPropagation();Body.setVelocity(bodies[index],{x:vector[0],y:vector[1]});wake();
 };
 stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',release);stage.addEventListener('keydown',key);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else{release();stop();}},{threshold:.05});observer.observe(stage);
 let resizeTimer=0;
 const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(Math.abs(stage.clientWidth-width)>1)setup();},150);};
 const visibility=()=>{if(document.hidden){release();stop();}else wake();};
 addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);allowed.addEventListener('change',setup);setup();
 addEventListener('pagehide',e=>{teardown();if(!e.persisted){observer.disconnect();clearTimeout(resizeTimer);removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);allowed.removeEventListener('change',setup);}});
 addEventListener('pageshow',e=>{if(e.persisted)setup();});
})();
