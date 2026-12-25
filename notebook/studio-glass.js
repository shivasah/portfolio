/* One decorative Liquid Glass surface, based on dashersw/liquid-glass-js (MIT).
   Native anchor remains the control. Snapshot is bounded to the hero; the
   application owns listeners, resize refresh and GPU context disposal. */
(() => {
 'use strict';
 const host=document.getElementById('hero-glass-link');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width: 1000px) and (pointer: fine)');
 if(!host||typeof Container==='undefined'||!window.html2canvas)return;
 let glass=null,resizeTimer=0,disposed=false;
 class PortfolioGlass extends Container {
  setupShader(image){if(this.disposed||!this.gl||this.gl.isContextLost())return;super.setupShader(image);}
  capturePageSnapshot(){
   const hero=document.querySelector('.studio-hero');
   html2canvas(document.body,{scale:1,useCORS:true,allowTaint:false,logging:false,backgroundColor:'#fbfcfa',width:innerWidth,height:Math.min(1600,hero.offsetTop+hero.offsetHeight),scrollX:0,scrollY:0,ignoreElements:el=>el.classList?.contains('glass-container')||el.tagName==='DIALOG'})
    .then(snapshot=>{if(disposed)return;Container.pageSnapshot=snapshot;Container.isCapturing=false;const waiting=Container.waitingForSnapshot.splice(0);waiting.forEach(c=>{if(!c.disposed)c.initWebGL();});})
    .catch(()=>{Container.isCapturing=false;Container.waitingForSnapshot=[];host.dataset.glass='fallback';});
  }
  startRenderLoop(){
   const draw=()=>{
    if(this.disposed||document.hidden||!this.gl_refs.gl)return;
    const r=host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    const gl=this.gl_refs.gl;gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(this.gl_refs.scrollYLoc,scrollY);const p=this.getPosition();gl.uniform2f(this.gl_refs.containerPositionLoc,p.x,p.y);gl.drawArrays(gl.TRIANGLES,0,6);
   };
   this.render=draw;this.scrollHandler=draw;addEventListener('scroll',draw,{passive:true});draw();host.dataset.glass='ready';
  }
  destroy(){this.disposed=true;removeEventListener('scroll',this.scrollHandler);this.gl?.getExtension('WEBGL_lose_context')?.loseContext();this.element.remove();Container.instances=Container.instances.filter(c=>c!==this);Container.waitingForSnapshot=Container.waitingForSnapshot.filter(c=>c!==this);}
 }
 function reset(){glass?.destroy();glass=null;Container.pageSnapshot=null;host.dataset.glass='fallback';}
 function mount(){
  reset();if(disposed||reduce.matches||!desktop.matches)return;
  const probe=document.createElement('canvas');const gl=probe.getContext('webgl');if(!gl)return;gl.getExtension('WEBGL_lose_context')?.loseContext();
  try{glass=new PortfolioGlass({type:'pill',tintOpacity:.08});glass.element.setAttribute('aria-hidden','true');glass.element.style.cssText='position:absolute;inset:0;padding:0;pointer-events:none;z-index:0;';glass.canvas.style.boxShadow='none';host.prepend(glass.element);glass.updateSizeFromDOM();}catch(_){reset();}
 }
 const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(mount,300);};
 const ready=()=>document.fonts.ready.then(()=>{if(document.readyState==='complete')mount();else addEventListener('load',mount,{once:true});});ready();
 addEventListener('resize',resize);reduce.addEventListener('change',mount);desktop.addEventListener('change',mount);
 addEventListener('pagehide',()=>{disposed=true;clearTimeout(resizeTimer);reset();removeEventListener('resize',resize);reduce.removeEventListener('change',mount);desktop.removeEventListener('change',mount);},{once:true});
})();
