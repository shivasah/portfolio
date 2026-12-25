/* Shared-element case transition. Headline words and the same product preview
   travel between measured card/hero positions; there is no content crossfade. */
(() => {
 'use strict';
 window.createCaseCardTransition = (sheet, reduced) => {
  const panel=sheet.querySelector('.sheet-panel'),content=sheet.querySelector('.sheet-content');
  const frame=sheet.querySelector('iframe'),close=sheet.querySelector('.sheet-close');
  let source=null,visual=null,timeline=null,timer=0,phase='closed',destination=null;
  const motion=()=>!!window.gsap&&!reduced.matches;
  const rect=el=>{const r=el.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  const aperture=(r,radius)=>`inset(${r.y}px ${innerWidth-r.x-r.width}px ${innerHeight-r.y-r.height}px ${r.x}px round ${radius}px)`;
  const full='inset(0px 0px 0px 0px round 0px)';
  const stop=()=>{timeline?.kill();timeline=null;clearTimeout(timer);};
  const clearVisual=()=>{visual?.layer.remove();visual=null;};
  const settle=entering=>{sheet.dataset.drawerSettled=String(entering);sheet.dataset.drawerPhase=entering?'ready':'closed';sheet.dispatchEvent(new Event('portfolio:sheet-settled'));};
  const doc=()=>frame.contentDocument;
  const unhold=()=>{doc()?.documentElement.removeAttribute('data-cover-held');doc()?.documentElement.removeAttribute('data-cover-shared-hidden');};
  function clean(){
   for(const el of [panel,content,close])for(const p of ['opacity','transform','clip-path','will-change'])el.style.removeProperty(p);
   panel.inert=false;delete sheet.dataset.cardMorphing;
  }
  function release(){source?.card.removeAttribute('data-case-transition-source');source=null;}
  function inertClone(el){
   const clone=el.cloneNode(true);
   for(const node of [clone,...clone.querySelectorAll('*')]){
    node.removeAttribute('id');node.removeAttribute('data-case-transition-source');
    node.removeAttribute('data-case');node.removeAttribute('data-cta');
   }
   clone.removeAttribute('inert');return clone;
  }
  function makeVisual(){
   clearVisual();if(!source?.card.isConnected)return;
   const card=source.card,r=rect(card),style=getComputedStyle(card),scale=r.width/card.offsetWidth;
   const layer=document.createElement('div');layer.className='case-shared-layer';layer.inert=true;layer.setAttribute('aria-hidden','true');
   const extras=document.createElement('div');extras.className='case-card-snapshot studio-work';
   const clone=inertClone(card);
   Object.assign(clone.style,{position:'absolute',inset:'0 auto auto 0',width:card.offsetWidth+'px',height:card.offsetHeight+'px',minHeight:'0',minWidth:'0',maxWidth:'none',maxHeight:'none',margin:'0',transform:'none',opacity:'1',filter:'none',visibility:'visible',background:source.colour,borderRadius:'0',boxShadow:'none',gridTemplateColumns:style.gridTemplateColumns,gridTemplateRows:style.gridTemplateRows,padding:style.padding,gap:style.gap});
   clone.querySelector('[data-shared-title]').style.visibility='hidden';
   clone.querySelector('.case-preview').style.visibility='hidden';
   extras.append(clone);layer.append(extras);panel.append(layer);
   gsap.set(extras,{x:r.x,y:r.y,scale,transformOrigin:'0 0'});
   const words=[...card.querySelectorAll('.case-title-word')].map(el=>{
    const cs=getComputedStyle(el),box=rect(el),node=document.createElement('span');
    node.className='case-flight-word';node.textContent=el.textContent;
    Object.assign(node.style,{fontFamily:cs.fontFamily,fontSize:cs.fontSize,fontWeight:cs.fontWeight,fontStyle:cs.fontStyle,fontStretch:cs.fontStretch,letterSpacing:cs.letterSpacing,lineHeight:cs.lineHeight,textTransform:cs.textTransform,color:cs.color});
    layer.append(node);const start={x:box.x,y:box.y,scale};gsap.set(node,start);
    return {node,start,font:parseFloat(cs.fontSize)};
   });
   const original=card.querySelector('.case-preview'),imageRect=rect(original),imageStyle=getComputedStyle(card.querySelector('.project-image'));
   const image=document.createElement('div');image.className='case-flight-image';
   const preview=inertClone(original);preview.removeAttribute('data-preview-hero');
   Object.assign(image.style,{width:original.offsetWidth+'px',height:original.offsetHeight+'px',borderRadius:`${imageStyle.borderTopLeftRadius} ${imageStyle.borderTopRightRadius} 0 0`});
   Object.assign(preview.style,{width:'100%',height:'100%',margin:'0',visibility:'visible'});
   image.append(preview);layer.prepend(image);
   const imageStart={x:imageRect.x,y:imageRect.y,scale};gsap.set(image,imageStart);
   visual={layer,extras,words,image,preview,previewProgress:original.previewMotion?.progress()??1,imageStart,imageWidth:original.offsetWidth,rect:r,radius:parseFloat(style.borderTopLeftRadius)||0};
  }
  // The preview has the same DOM at both ends. Keep progress, chip state and
  // parallax offsets intact, changing only the canvas's responsive scale.
  function syncPreview(from,to,width){
   const a=[from,...from.querySelectorAll('*')],b=[to,...to.querySelectorAll('*')];
   if(a.length!==b.length)return;
   for(let i=1;i<a.length;i++)b[i].style.cssText=a[i].style.cssText;
   to.classList.toggle('is-enhanced',from.classList.contains('is-enhanced'));
   for(const selector of ['[data-install-percent]','[data-install-hosts]']){
    const value=from.querySelector(selector);if(value&&to.querySelector(selector))to.querySelector(selector).textContent=value.textContent;
   }
   to.querySelector('.case-preview-canvas')?.style.setProperty('--preview-scale',width/1.25/1365);
  }
  function measureTarget(){
   const root=doc()?.querySelector(`[data-shared-cover="${source?.key}"]`);if(!root||!visual)return null;
   const nodes=[...root.querySelectorAll('.case-title-word')],media=root.querySelector('.case-preview');
   if(nodes.length!==visual.words.length||!media)return null;
   const offset=rect(frame),box=rect(media),style=frame.contentWindow.getComputedStyle(root.querySelector('[data-shared-media]'));
   return {width:innerWidth,height:innerHeight,root,media,
    words:nodes.map((el,i)=>{const r=rect(el);return{x:r.x+offset.x,y:r.y+offset.y,scale:parseFloat(frame.contentWindow.getComputedStyle(el).fontSize)/visual.words[i].font};}),
    image:{x:box.x+offset.x,y:box.y+offset.y,scale:box.width/visual.imageWidth},radius:parseFloat(style.borderTopLeftRadius)||20};
  }
  function supportingReveal(){
   const details=doc()?.querySelectorAll('#top [data-cover-detail]');
   if(!details?.length)return;
   gsap.set(details,{opacity:0,y:12});unhold();
   timeline=gsap.to(details,{opacity:1,y:0,duration:.42,stagger:.07,ease:'power2.out',clearProps:'opacity,transform'});
  }
  function finishOpen(){
   phase='ready';unhold();clearVisual();clean();settle(true);
  }
  function startShared(){
   if(phase!=='waiting')return;
   const target=measureTarget();if(!target){simpleOpen();return;}
   stop();phase='opening';destination=target;sheet.dataset.drawerPhase='shared-elements';
   target.media.previewMotion?.restore(visual.previewProgress);
   syncPreview(visual.preview,target.media,target.media.clientWidth);
   gsap.set(content,{opacity:1});
   timeline=gsap.timeline({onComplete:()=>{
    // Swap ownership at identical coordinates in the same paint, never fade
    // from the thumbnail's contents to a different hero.
    supportingReveal();phase='ready';clearVisual();clean();settle(true);
   }})
    .to(visual.extras,{opacity:0,duration:.22,ease:'power1.out'},0)
    .to(panel,{clipPath:full,duration:1.05,ease:'power3.inOut'},0)
    .to(visual.image,{x:target.image.x,scale:target.image.scale,borderRadius:target.radius/target.image.scale,duration:1.05,ease:'power2.inOut'},0)
    .to(visual.image,{y:target.image.y,duration:innerWidth>1000?.58:1.05,ease:'power2.inOut'},0)
    .to(close,{opacity:1,duration:.25},.65);
   visual.words.forEach((word,i)=>{
    const pose=target.words[i];
    if(innerWidth>1000){
     timeline.to(word.node,{y:pose.y,duration:.4,ease:'power2.inOut'},0)
      .to(word.node,{x:pose.x,scale:pose.scale,duration:.6,ease:'power3.inOut'},.45);
    }else timeline.to(word.node,{...pose,duration:.94,ease:'power3.inOut'},.11);
   });
  }
  function simpleOpen(){
   stop();phase='opening';unhold();
   if(!motion()){finishOpen();return;}
   gsap.set(panel,{clipPath:full});
   timeline=gsap.timeline({onComplete:finishOpen}).to(content,{opacity:1,duration:.25},0).to(close,{opacity:1,duration:.2},0);
   if(visual)timeline.to(visual.layer,{opacity:0,duration:.25},0);
  }
  function prepare(card,key){
   stop();clearVisual();release();clean();destination=null;phase='prepared';
   sheet.dataset.caseKey=key;sheet.dataset.caseTransition='expand';
   if(card?.isConnected){const r=rect(card);if(r.width&&r.height&&r.y<innerHeight&&r.y+r.height>0){source={card,key,colour:getComputedStyle(card).backgroundColor};if(motion())makeVisual();}}
  }
  function enter(){
   stop();sheet.closeUnderlay?.(false);phase='waiting';sheet.dataset.drawerSettled='false';
   sheet.dataset.drawerPhase='preparing-elements';sheet.dataset.cardMorphing='true';
   if(!motion()){simpleOpen();return;}
   gsap.set(panel,{x:0,scale:1,opacity:1,clipPath:visual?aperture(visual.rect,visual.radius):full,willChange:'clip-path'});
   gsap.set(content,{opacity:0});gsap.set(close,{opacity:1});panel.inert=true;
   source?.card.setAttribute('data-case-transition-source','');
   // On a slow/erroring document, keep Close usable and expose the usual
   // loading/full-page fallback instead of leaving a frozen decorative card.
   timer=setTimeout(simpleOpen,6500);
  }
  function onReady(){
   if(phase!=='waiting')return;
   if(visual&&motion())startShared();else simpleOpen();
  }
  function exit(done){
   stop();const interrupted=phase==='waiting'||phase==='opening';phase='closing';
   sheet.dataset.drawerSettled='false';sheet.dataset.drawerPhase='returning-elements';sheet.dataset.cardMorphing='true';
   const finish=()=>{unhold();clearVisual();release();clean();phase='closed';settle(false);done();};
   if(!motion()){finish();return;}
   panel.inert=true;
   if(source)sheet.style.setProperty('--case-cover-colour',source.colour);
   let from=null,visibleHero=false;
   if(!interrupted){
    const original=source?.card.querySelector('.case-preview');
    const current=doc()?.querySelector(`[data-shared-cover="${source?.key}"] .case-preview`);
    if(current?.previewMotion&&original?.previewMotion)original.previewMotion.restore(current.previewMotion.progress());
    makeVisual();from=measureTarget();
    const cover=from?.root.getBoundingClientRect();
    visibleHero=!!cover&&cover.bottom>100&&!from.root.classList.contains('is-covered');
    if(from&&visibleHero){
     syncPreview(from.media,visual.preview,visual.imageWidth);
     doc().documentElement.setAttribute('data-cover-shared-hidden','');
    }else from=destination;
    if(visual){
     gsap.set(visual.extras,{opacity:0});
     const ratio=from?innerWidth/from.width:1;
     visual.words.forEach((w,i)=>gsap.set(w.node,from?.words[i]?{x:from.words[i].x*ratio,y:from.words[i].y,scale:from.words[i].scale*ratio,opacity:visibleHero?1:0}:{...w.start,opacity:0}));
     gsap.set(visual.image,from?{x:from.image.x*ratio,y:from.image.y,scale:from.image.scale*ratio,borderRadius:from.radius/from.image.scale,opacity:visibleHero?1:0}:{...visual.imageStart,opacity:0});
    }
    gsap.set(panel,{clipPath:full,willChange:'clip-path'});
   }
   timeline=gsap.timeline({onComplete:finish}).to(content,{opacity:0,duration:.18},0).to(close,{opacity:0,duration:.18},0);
   if(!visual||!source?.card.isConnected){timeline.to(panel,{opacity:0,duration:.25},0);return;}
   const delay=interrupted||visibleHero?0:.16;
   timeline.to(visual.image,{opacity:1,duration:.18},0)
    .to(visual.words.map(w=>w.node),{opacity:1,duration:.18},0)
    .to(panel,{clipPath:aperture(visual.rect,visual.radius),duration:.94,ease:'power3.inOut'},delay)
    .to(visual.image,{x:visual.imageStart.x,scale:visual.imageStart.scale,borderRadius:'16px 16px 0px 0px',duration:.94,ease:'power2.inOut'},delay)
    .to(visual.image,{y:visual.imageStart.y,duration:innerWidth>1000?.55:.94,ease:'power2.inOut'},delay+(innerWidth>1000?.39:0))
    .to(visual.extras,{opacity:1,duration:.24},delay+.68);
   visual.words.forEach(w=>{
    timeline.to(w.node,{x:w.start.x,scale:w.start.scale,duration:innerWidth>1000?.6:.94,ease:'power3.inOut'},delay)
     .to(w.node,{y:w.start.y,duration:.94,ease:'power2.inOut'},delay);
   });
   // Settle any pointer offset back into the source thumbnail during return.
   const original=[...source.card.querySelectorAll('.preview-pan,.preview-drift')];
   visual.preview.querySelectorAll('.preview-pan,.preview-drift').forEach((el,i)=>{if(original[i])timeline.to(el,{transform:original[i].style.transform||'none',duration:.8,ease:'power2.out'},delay);});
  }
  function dispose(){stop();clearVisual();release();unhold();clean();}
  return{prepare,enter,exit,ready:onReady,dispose,hasSharedSource:()=>!!visual&&motion()};
 };
})();
