/* Supplied Report, unfolding artwork; GSAP shares the page's Lenis clock. */
(() => {
  'use strict';
  const root = document.querySelector('[data-report-capabilities]');
  if (!root || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const CONFIG = {"size":[1840,580],"positions":[40,480,920,1360],"blobs":[[106,129,73.16666666666666,148.66666666666666,52.166666666666664,190.5,52,234,51.833333333333336,277.5,77.0,354.1666666666667,105,390,133.0,425.8333333333333,178.5,441.1666666666667,220,449,261.5,456.8333333333333,318.3333333333333,456.0,354,437,389.6666666666667,418.0,427.3333333333333,376.6666666666667,434,335,440.6666666666667,293.3333333333333,424.8333333333333,223.5,394,187,363.1666666666667,150.5,297.0,125.66666666666667,249,116,201.0,106.33333333333333,138.83333333333334,109.33333333333333,106,129],[563,149,529.8333333333334,166.16666666666666,513.0,202.66666666666666,512,234,511.0,265.3333333333333,532.5,312.3333333333333,557,337,581.5,361.6666666666667,618.0,371.8333333333333,659,382,700.0,392.1666666666667,764.3333333333334,411.6666666666667,803,398,841.6666666666666,384.3333333333333,884.0,338.6666666666667,891,300,898.0,261.3333333333333,875.0,194.16666666666666,845,166,815.0,137.83333333333334,758.0,133.83333333333334,711,131,664.0,128.16666666666666,596.1666666666666,131.83333333333334,563,149],[1002,101,971.0,121.16666666666667,944.1666666666666,164.16666666666666,941,210,937.8333333333334,255.83333333333334,952.5,339.3333333333333,983,376,1013.5,412.6666666666667,1077.3333333333333,427.8333333333333,1124,430,1170.6666666666667,432.1666666666667,1229.0,415.8333333333333,1263,389,1297.0,362.1666666666667,1329.0,310.6666666666667,1328,269,1327.0,227.33333333333334,1290.5,169.0,1257,139,1223.5,109.0,1169.5,95.33333333333333,1127,89,1084.5,82.66666666666667,1033.0,80.83333333333333,1002,101],[1457,129,1425.8333333333333,153.5,1397.3333333333333,206.16666666666666,1397,254,1396.6666666666667,301.8333333333333,1425.5,382.3333333333333,1455,416,1484.5,449.6666666666667,1530.5,455.6666666666667,1574,456,1617.5,456.3333333333333,1681.5,443.5,1716,418,1750.5,392.5,1778.8333333333333,344.5,1781,303,1783.1666666666667,261.5,1761.8333333333333,201.66666666666666,1729,169,1696.1666666666667,136.33333333333334,1629.3333333333333,113.66666666666667,1584,107,1538.6666666666667,100.33333333333333,1488.1666666666667,104.5,1457,129]],"motions":[{"key":"page-left","scene":0,"pivot":[157,370],"translate":[-2,0],"rotate":-5,"scale":[1,1]},{"key":"page-middle","scene":0,"pivot":[158,371],"translate":[0,0],"rotate":2.3,"scale":[1.025,1.025]},{"key":"page-right","scene":0,"pivot":[258,412],"translate":[0,-2],"rotate":3.2,"scale":[1.04,1.04]},{"key":"link-loop","scene":1,"pivot":[247,132],"translate":[0,-7],"rotate":-5,"scale":[1.08,1.08]},{"key":"web-chart","scene":1,"pivot":[184,308],"translate":[0,-2],"rotate":0,"scale":[1.12,1.12]},{"key":"pdf-copy","scene":1,"pivot":[305,389],"translate":[0,3],"rotate":4,"scale":[1,1]},{"key":"component-stencil","scene":2,"pivot":[214,225],"translate":[0,-7],"rotate":-5,"scale":[1.04,1.04]},{"key":"component-block","scene":2,"pivot":[178,282],"translate":[0,14],"rotate":7,"scale":[1.12,1.12]},{"key":"component-round","scene":2,"pivot":[239,282],"translate":[-4,11],"rotate":0,"scale":[1.1,1.1]},{"key":"shared-controls","scene":2,"pivot":[209,385],"translate":[0,-5],"rotate":0,"scale":[1.06,1.06]},{"key":"builder-pencil","scene":2,"pivot":[360,322],"translate":[0,0],"rotate":5,"scale":[1,1]},{"key":"review-folio","scene":3,"pivot":[177,401],"translate":[0,0],"rotate":-2.5,"scale":[1.085,1.035]},{"key":"date-conflict","scene":3,"pivot":[264,265],"translate":[3,-5],"rotate":4,"scale":[1.035,1.035]},{"key":"summary-update","scene":3,"pivot":[274,341],"translate":[0,-2],"rotate":0,"scale":[1.045,1.045]},{"key":"review-flag","scene":3,"pivot":[350,234],"translate":[0,-8],"rotate":4,"scale":[1,1]},{"key":"review-pencil","scene":3,"pivot":[364,384],"translate":[-2,-2],"rotate":-7,"scale":[1,1]}]};
  const pin = root.querySelector('.rc-pin'), viewport = root.querySelector('.rc-viewport');
  const rail = root.querySelector('.rc-rail'), svg = rail.querySelector('svg');
  const captions = [...root.querySelectorAll('.rc-caption')];
  const scenes = [...svg.querySelectorAll('[data-scene]')];
  const buttons = [...root.querySelectorAll('[data-rc-step]')];
  const controls = root.querySelector('.rc-controls'), highlight = svg.querySelector('[data-highlight]');
  const moving = CONFIG.motions.map(m => ({m, el:svg.querySelector(`[data-motion="${m.key}"]`)}));
  const originalHighlight = highlight.getAttribute('d');
  const events = new AbortController(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scrollState = {progress:0}, pose = {progress:0, pigment:0};
  let timeline, poseTo, pigmentTo, observer, frame = 0, active = -1;
  let disposed = false, enabled = false, hovered = null, lastWidth = 0;
  let viewportWidth = 0, railWidth = 0, narrow = false, lastScroll = -1;
  const clamp = (v,min=0,max=1) => Math.min(max,Math.max(min,v));
  const smooth = x => x*x*x*(x*(x*6-15)+10);
  function stateAt(progress) {
    const p=clamp(progress,0,3), a=Math.min(2,Math.floor(p));
    const t=smooth(clamp((p-a-.2)/.6)), weights=[0,0,0,0];
    weights[a]=1-t; weights[a+1]=t;
    return {a,t,weights,camera:a+t,active:weights.indexOf(Math.max(...weights))};
  }
  function blobPath(progress) {
    const {a,t}=stateAt(progress);
    const values=CONFIG.blobs[a].map((v,j)=>v+(CONFIG.blobs[a+1][j]-v)*t);
    const cx=(CONFIG.positions[a]+220)*(1-t)+(CONFIG.positions[a+1]+220)*t;
    for(let i=0;i<values.length;i+=2) values[i]=cx+(values[i]-cx)*(1+.14*Math.sin(Math.PI*t));
    let d=`M${values[0].toFixed(2)},${values[1].toFixed(2)}`;
    for(let i=2;i<values.length;i+=6) d+='C'+values.slice(i,i+6).map(v=>v.toFixed(2)).join(',');
    return d+'Z';
  }
  function transform(m,t) {
    const [x,y]=m.pivot,[dx,dy]=m.translate,[sx,sy]=m.scale;
    return `translate(${dx*t} ${dy*t}) translate(${x} ${y}) rotate(${m.rotate*t}) scale(${1+(sx-1)*t} ${1+(sy-1)*t}) translate(${-x} ${-y})`;
  }
  function draw() {
    if(!enabled)return;
    const state=stateAt(pose.progress);
    highlight.setAttribute('d',blobPath(pose.pigment));
    moving.forEach(({m,el})=>el.setAttribute('transform',transform(m,state.weights[m.scene])));
    captions.forEach((caption,i)=>{
      const weight=state.weights[i];
      // A stacked mobile caption exits before the next enters, avoiding two
      // paragraphs being drawn over one another during a scroll handoff.
      caption.style.setProperty('--rc-weight',narrow?smooth(clamp((weight-.5)*2)):weight);
      caption.style.setProperty('--rc-lift',`${(1-weight)*10}px`);
    });
    const center=CONFIG.positions[0]+220+440*state.camera;
    const shift=narrow?clamp(center/CONFIG.size[0]*railWidth-viewportWidth/2,0,Math.max(0,railWidth-viewportWidth)):0;
    rail.style.transform=`translate3d(${-shift}px,0,0)`;
    if(active===state.active)return;
    active=state.active;root.dataset.activeScene=String(active);
    captions.forEach((caption,i)=>{
      caption.dataset.active=String(i===active);
      caption.querySelector('p').setAttribute('aria-hidden',String(i!==active));
      if(narrow)caption.setAttribute('aria-hidden',String(i!==active));
    });
    buttons.forEach((button,i)=>i===active?button.setAttribute('aria-current','step'):button.removeAttribute('aria-current'));
    scenes.forEach((scene,i)=>scene.setAttribute('aria-pressed',String(i===active)));
  }
  function followScroll() {
    if(!enabled)return;
    const target=hovered===null?scrollState.progress:hovered;
    poseTo(target);pigmentTo(target);
  }
  function restore() { hovered=null;followScroll(); }
  function staticView() {
    enabled=false;timeline?.kill();poseTo?.tween.kill();pigmentTo?.tween.kill();timeline=null;
    root.classList.remove('is-enhanced');controls.hidden=true;active=-1;hovered=null;
    root.style.removeProperty('--rc-pin-height');root.style.removeProperty('--rc-distance');
    delete root.dataset.activeScene;delete root.dataset.scrollRange;
    rail.style.removeProperty('transform');highlight.setAttribute('d',originalHighlight);
    moving.forEach(({el})=>el.removeAttribute('transform'));
    scenes.forEach(scene=>['role','tabindex','aria-pressed'].forEach(name=>scene.removeAttribute(name)));
    captions.forEach(caption=>{
      caption.style.removeProperty('--rc-weight');caption.style.removeProperty('--rc-lift');
      caption.removeAttribute('aria-hidden');caption.querySelector('p').removeAttribute('aria-hidden');delete caption.dataset.active;
    });
  }
  function configure() {
    staticView();
    if(reduced.matches||root.dataset.motion==='reduced'||innerHeight<500)return;
    enabled=true;root.classList.add('is-enhanced');controls.hidden=false;
    narrow=root.clientWidth<=760;
    viewportWidth=viewport.clientWidth;railWidth=rail.clientWidth;
    // Preserve access to all copy on unusually short screens or enlarged text.
    if(pin.scrollHeight>innerHeight+2){staticView();ScrollTrigger.refresh();return;}
    // Native sticky keeps the frame inside the transformed case-study drawer.
    // GSAP owns progress and artwork, while the existing Lenis instance owns scrolling.
    root.style.setProperty('--rc-pin-height',pin.scrollHeight+'px');
    root.style.setProperty('--rc-distance',Math.max(1800,innerHeight*3.1)+'px');
    scenes.forEach(scene=>{scene.setAttribute('role','button');scene.setAttribute('tabindex',narrow?'-1':'0');});
    poseTo=gsap.quickTo(pose,'progress',{duration:.3,ease:'power2.out',onUpdate:draw});
    pigmentTo=gsap.quickTo(pose,'pigment',{duration:.48,ease:'power2.out',onUpdate:draw});
    scrollState.progress=0;pose.progress=0;pose.pigment=0;lastScroll=-1;
    timeline=gsap.timeline({onUpdate:followScroll,scrollTrigger:{
      id:'report-capabilities',trigger:root,start:'top top',
      end:()=>'+='+Math.max(1800,innerHeight*3.1),scrub:.35,
      onUpdate:self=>{if(Math.abs(self.progress-lastScroll)>.00001){lastScroll=self.progress;hovered=null;}},
      onRefresh:self=>{root.dataset.scrollRange=`${Math.round(self.start)},${Math.round(self.end)}`;},
    }});
    ['pages','web','patterns','review'].forEach((label,i)=>timeline.addLabel(label,i));
    timeline.to(scrollState,{progress:3,duration:3,ease:'none'},0).to({},{duration:.3},3);
    ScrollTrigger.refresh();
    pose.progress=scrollState.progress;pose.pigment=scrollState.progress;draw();
  }
  function go(index) {
    const st=timeline?.scrollTrigger;if(!st)return;
    hovered=null;
    const top=st.start+(index+.1)/timeline.duration()*(st.end-st.start);
    if(window.PortfolioMotion?.scrollToPosition)PortfolioMotion.scrollToPosition(top);
    else window.scrollTo({top,behavior:'smooth'});
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>go(i),{signal:events.signal}));
  scenes.forEach((scene,i)=>{
    scene.addEventListener('pointerenter',event=>{if(enabled&&!narrow&&event.pointerType==='mouse'){hovered=i;followScroll();}},{signal:events.signal});
    scene.addEventListener('pointerleave',()=>{if(enabled&&document.activeElement!==scene)restore();},{signal:events.signal});
    scene.addEventListener('focus',()=>{if(enabled){hovered=i;followScroll();}},{signal:events.signal});
    scene.addEventListener('blur',restore,{signal:events.signal});
    scene.addEventListener('click',()=>go(i),{signal:events.signal});
    scene.addEventListener('keydown',event=>{
      if(!enabled)return;
      if(event.key==='Enter'||event.key===' '){event.preventDefault();go(i);}
      if(event.key==='Escape'){scene.blur();restore();}
    },{signal:events.signal});
  });
  root.querySelector('.rc-skip')?.addEventListener('click',event=>{
    const target=document.querySelector('#learning');if(!target)return;event.preventDefault();
    if(window.PortfolioMotion?.scrollTo)PortfolioMotion.scrollTo(target);else target.scrollIntoView({behavior:'smooth'});
  },{signal:events.signal});
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!disposed)configure();});};
  observer=new ResizeObserver(()=>{const width=root.clientWidth;if(Math.abs(width-lastWidth)>2){lastWidth=width;schedule();}});
  observer.observe(root);window.addEventListener('resize',schedule,{signal:events.signal});
  root.addEventListener('report-capabilities:motionchange',schedule,{signal:events.signal});
  reduced.addEventListener('change',schedule,{signal:events.signal});
  document.fonts?.ready.then(()=>{if(!disposed)schedule();});
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return;
    disposed=true;cancelAnimationFrame(frame);observer.disconnect();staticView();events.abort();
  },{signal:events.signal});
  configure();
})();
