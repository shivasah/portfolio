/* Full-viewport Liquid Glass JS, independent of the sliding reading surface. */
(() => {
 'use strict';
 if(typeof Container==='undefined'||!window.html2canvas)return;
 document.querySelectorAll('dialog.case-sheet').forEach(sheet=>{
 const host=sheet.querySelector('.sheet-veil');if(!host)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let glass=null,generation=0,timer=0;
 class SheetGlass extends Container {
  // Use an isolated viewport snapshot so the hero's shared texture is untouched.
  init(){this.createElement();this.setupCanvas();this.updateSizeFromDOM();}
  setupShader(image){if(this.disposed||!this.gl||this.gl.isContextLost())return;super.setupShader(image);}
  startRenderLoop(){
   this.render=()=>{
    if(this.disposed||!sheet.open||document.hidden||!this.gl_refs.gl)return;
    const gl=this.gl_refs.gl,p=this.getPosition();
    gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(this.gl_refs.scrollYLoc,0);
    gl.uniform1f(this.gl_refs.pageHeightLoc,innerHeight);gl.uniform1f(this.gl_refs.viewportHeightLoc,innerHeight);
    gl.uniform2f(this.gl_refs.containerPositionLoc,p.x,p.y);gl.drawArrays(gl.TRIANGLES,0,6);
   };
   this.render();host.dataset.glass='ready';sheet.dispatchEvent(new Event('portfolio:glass-ready'));
  }
  destroy(){this.disposed=true;if(this.image)this.image.onload=null;this.gl?.getExtension('WEBGL_lose_context')?.loseContext();this.element.remove();Container.instances=Container.instances.filter(c=>c!==this);}
 }
 function reset(){generation++;glass?.destroy();glass=null;host.dataset.glass='fallback';}
 async function mount(){
  reset();if(!sheet.open)return;if(reduced.matches||sheet.dataset.caseTransition==='expand'){sheet.dispatchEvent(new Event('portfolio:glass-ready'));return;}
  const token=generation;
  try{
   const snapshot=await html2canvas(document.body,{scale:1,useCORS:true,allowTaint:false,logging:false,backgroundColor:'#fbfcfa',x:scrollX,y:scrollY,width:innerWidth,height:innerHeight,ignoreElements:el=>el.tagName==='DIALOG'||el.tagName==='IFRAME'||el.classList?.contains('glass-container')||el.classList?.contains('visitor-cursor')});
   if(token!==generation||!sheet.open)return;
   glass=new SheetGlass({type:'rounded',borderRadius:.01,tintOpacity:.12});
   glass.element.setAttribute('aria-hidden','true');glass.canvas.style.boxShadow='none';
   host.prepend(glass.element);glass.updateSizeFromDOM();
   if(!glass.gl){reset();sheet.dispatchEvent(new Event('portfolio:glass-ready'));return;}
   const surface=glass,img=new Image();surface.image=img;
   img.onload=()=>{if(!surface.disposed){surface.setupShader(img);surface.webglInitialized=true;}};
   img.src=snapshot.toDataURL();
  }catch(_){if(token===generation){reset();sheet.dispatchEvent(new Event('portfolio:glass-ready'));}}
 }
 const observer=new MutationObserver(()=>{if(sheet.open)mount();else reset();});observer.observe(sheet,{attributes:true,attributeFilter:['open']});
 const resize=()=>{clearTimeout(timer);if(sheet.open)timer=setTimeout(mount,180);};
 const visible=()=>{if(!document.hidden)glass?.render?.();};
 sheet.addEventListener('portfolio:sheet-settled',visible);addEventListener('resize',resize);document.addEventListener('visibilitychange',visible);reduced.addEventListener('change',mount);
 if(sheet.open)mount();
 addEventListener('pagehide',e=>{reset();clearTimeout(timer);if(!e.persisted){observer.disconnect();sheet.removeEventListener('portfolio:sheet-settled',visible);removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visible);reduced.removeEventListener('change',mount);}});
 addEventListener('pageshow',e=>{if(e.persisted&&sheet.open)mount();});
 });
})();
