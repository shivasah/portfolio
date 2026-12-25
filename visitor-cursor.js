/* Precise pointer with a gently trailing label. Rests when settled; absent on touch. */
(() => {
 'use strict';
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const layer=document.createElement('div');
 layer.className='visitor-cursor';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<svg class="visitor-cursor-arrow" viewBox="0 0 32 42" width="18" height="24" aria-hidden="true"><path d="M2 2L29 25L18 27L9 39Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><svg class="visitor-cursor-hand" viewBox="0 0 32 42" width="18" height="24" aria-hidden="true"><path d="M10 21V5a3 3 0 0 1 6 0v12a3 3 0 0 1 5-2a3 3 0 0 1 5 2a3 3 0 0 1 4 3v8c0 7-4 12-11 12h-3c-5 0-7-3-9-7l-5-9c-1-2 0-4 2-4s4 2 6 4Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 18v8m5-8v8m5-5v6" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.2" stroke-linecap="round"/></svg><span>You</span>';
 const label=layer.querySelector('span');
 let frame=0,point=null,visible=false,follow=null,lastTime=0;
 const hide=()=>{cancelAnimationFrame(frame);frame=0;lastTime=0;follow=null;visible=false;layer.hidden=true;document.documentElement.classList.remove('has-visitor-cursor');};
 const draw=time=>{
  frame=0;if(!point||!visible)return;
  const {x,y,parent}=point;
  if(layer.parentElement!==parent){parent.appendChild(layer);follow=null;}
  if(!follow||reduced.matches)follow={x,y};
  const dt=lastTime?Math.min((time-lastTime)/1000,.05):1/60;
  lastTime=time;
  const distance=Math.hypot(x-follow.x,y-follow.y);
  // Keep the name attached during fast jumps while preserving a small trailing arc.
  if(distance>56){follow.x=x-(x-follow.x)*56/distance;follow.y=y-(y-follow.y)*56/distance;}
  const ease=1-Math.exp(-dt/.075);
  follow.x+=(x-follow.x)*ease;follow.y+=(y-follow.y)*ease;
  const settling=Math.hypot(x-follow.x,y-follow.y)>.15;
  if(!settling){follow.x=x;follow.y=y;lastTime=0;}
  const inDialog=parent!==document.body;
  const bounds=inDialog?parent.getBoundingClientRect():{left:0,top:0};
  layer.style.position=inDialog?'absolute':'fixed';
  layer.style.transform=`translate3d(${x-bounds.left}px,${y-bounds.top}px,0)`;
  label.style.transform=`translate3d(${(follow.x-x).toFixed(2)}px,${(follow.y-y).toFixed(2)}px,0)`;
  layer.classList.toggle('near-right',follow.x>innerWidth-100);
  layer.classList.toggle('near-bottom',follow.y>innerHeight-82);
  layer.hidden=false;document.documentElement.classList.add('has-visitor-cursor');
  if(settling)frame=requestAnimationFrame(draw);
 };
 const move=e=>{
  if(!fine.matches||e.pointerType!=='mouse'){hide();return;}
  const target=e.target instanceof Element?e.target:null;
  if(!target||target.closest('input:not([type=button]):not([type=submit]):not([type=reset]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),textarea,[contenteditable="true"],iframe')){hide();return;}
  const control=target.closest('a[href],button,input,select,summary,label[for],[role="button"],[role="tab"],.gravity-card,[data-photo],.project-stage > .project-scene:not([inert])');
  layer.classList.toggle('is-pointer',!!control&&!control.matches(':disabled,[aria-disabled="true"]'));
  point={x:e.clientX,y:e.clientY,parent:target.closest('dialog[open]')||document.body};visible=true;
  if(!frame)frame=requestAnimationFrame(draw);
 };
 const visibility=()=>{if(document.hidden)hide();};
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerover',e=>{if(e.target instanceof HTMLIFrameElement)hide();},{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget||e.relatedTarget instanceof HTMLIFrameElement)hide();},{passive:true});
 document.documentElement.addEventListener('pointerleave',hide);
 document.addEventListener('visibilitychange',visibility);
 document.addEventListener('close',hide,true);
 fine.addEventListener('change',hide);
 reduced.addEventListener('change',hide);
 addEventListener('blur',hide);
 addEventListener('pagehide',()=>{cancelAnimationFrame(frame);frame=0;hide();layer.remove();});
})();
