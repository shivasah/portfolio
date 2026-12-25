/* dashersw/liquid-glass-js (MIT): one isolated, bounded snapshot for the fixed menu.
   CSS backdrop blur remains live during scrolling. Refresh refraction only at rest;
   keep the same GPU surface and texture, and leave native links fully usable. */
(() => {
 'use strict';
 const host=document.querySelector('.studio-home .studio-header');if(!host)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const links=[...document.querySelectorAll('.studio-nav a,.mobile-navigation a')];
 const sections=[...document.querySelectorAll('main>section[id],#contact')];
 let surface=null,timer=0,frame=0,generation=0,busy=false,disposed=false;
 const active=()=>{
  frame=0;let current='top';
  sections.forEach(section=>{if(section.getBoundingClientRect().top<=150)current=section.id;});
  links.forEach(link=>{if(new URL(link.href).hash==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
 };
 const hide=()=>{host.dataset.glass='fallback';};
 const destroy=()=>{generation++;surface?.destroy();surface=null;hide();};
 // Subclass only when the optional shader library is available.
 const NavGlass=typeof Container==='undefined'?null:class extends Container{
  init(){this.createElement();this.setupCanvas();this.updateSizeFromDOM();}
  startRenderLoop(){
   this.render=()=>{
    if(this.disposed||document.hidden||!this.gl_refs.gl)return;
    const g=this.gl_refs,gl=g.gl,p=this.getPosition();
    gl.uniform1f(g.scrollYLoc,0);gl.uniform1f(g.pageHeightLoc,this.snapshotHeight);gl.uniform1f(g.viewportHeightLoc,this.snapshotHeight);
    gl.uniform2f(g.containerPositionLoc,p.x,p.y);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,6);
   };this.render();
  }
  snapshot(canvas){
   if(this.disposed||!this.gl||this.gl.isContextLost())return;
   this.snapshotHeight=canvas.height;
   if(!this.webglInitialized){this.setupShader(canvas);this.webglInitialized=!!this.gl_refs.texture;}
   else{const g=this.gl_refs;g.gl.bindTexture(g.gl.TEXTURE_2D,g.texture);g.gl.texImage2D(g.gl.TEXTURE_2D,0,g.gl.RGBA,g.gl.RGBA,g.gl.UNSIGNED_BYTE,canvas);g.gl.uniform2f(g.textureSizeLoc,canvas.width,canvas.height);this.render();}
  }
  destroy(){this.disposed=true;this.gl?.getExtension('WEBGL_lose_context')?.loseContext();this.element.remove();Container.instances=Container.instances.filter(item=>item!==this);}
 };
 async function capture(){
  timer=0;if(disposed||busy||reduce.matches||document.hidden||document.querySelector('dialog[open]')||!NavGlass||!window.html2canvas)return;
  const token=++generation,y=scrollY,height=120;busy=true;
  try{
   if(!surface){surface=new NavGlass({type:'pill',tintOpacity:.13});surface.element.setAttribute('aria-hidden','true');host.prepend(surface.element);surface.canvas.style.boxShadow='none';surface.updateSizeFromDOM();if(!surface.gl){destroy();return;}}
   const snapshot=await html2canvas(document.body,{scale:1,x:0,y,width:innerWidth,height,useCORS:true,allowTaint:false,logging:false,backgroundColor:'#fbfcfa',
    ignoreElements:el=>el===host||el.id==='mobile-navigation'||el.tagName==='DIALOG'||el.tagName==='IFRAME'||el.classList?.contains('visitor-cursor')||el.classList?.contains('glass-container')||(el.matches?.('main>section,.portfolio-footer-host')&&(el.getBoundingClientRect().bottom<0||el.getBoundingClientRect().top>height))});
   if(disposed||token!==generation||Math.abs(scrollY-y)>2||!surface)return;
   surface.snapshot(snapshot);if(surface.webglInitialized){host.dataset.glass='ready';delete host.dataset.glassError;}
  }catch(error){if(token===generation){destroy();host.dataset.glassError=error.message;}}
  finally{busy=false;}
 }
 function schedule(){generation++;hide();clearTimeout(timer);timer=setTimeout(capture,450);}
 const onScroll=()=>{if(!frame)frame=requestAnimationFrame(active);schedule();};
 const onResize=()=>{surface?.updateSizeFromDOM();schedule();};
 const onMotion=()=>{destroy();schedule();};
 const onVisibility=()=>{if(document.hidden){generation++;clearTimeout(timer);}else schedule();};
 const onClick=e=>{const menu=document.getElementById('mobile-navigation');if(menu&&!menu.hidden&&!e.target.closest('.studio-header,.mobile-navigation'))document.querySelector('.mobile-menu')?.click();};
 const modalObserver=new MutationObserver(schedule);document.querySelectorAll('dialog').forEach(dialog=>modalObserver.observe(dialog,{attributes:true,attributeFilter:['open']}));
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize);document.addEventListener('click',onClick);document.addEventListener('visibilitychange',onVisibility);reduce.addEventListener('change',onMotion);
 active();document.fonts.ready.then(()=>{if(document.readyState==='complete')schedule();else addEventListener('load',schedule,{once:true});});
 addEventListener('pagehide',e=>{clearTimeout(timer);cancelAnimationFrame(frame);destroy();if(!e.persisted){disposed=true;modalObserver.disconnect();removeEventListener('scroll',onScroll);removeEventListener('resize',onResize);document.removeEventListener('click',onClick);document.removeEventListener('visibilitychange',onVisibility);reduce.removeEventListener('change',onMotion);}});
 addEventListener('pageshow',e=>{if(e.persisted){active();schedule();}});
})();
