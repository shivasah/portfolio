/* Three supplied Lottie interactions. One visible player runs at a time. */
(() => {
  'use strict';
  const figures=[...document.querySelectorAll('[data-report-demo]')];
  if(!figures.length)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), events=new AbortController();
  const controllers=new Map();let library,disposed=false,expanded=null;
  const loadLibrary=()=>library||(library=new Promise((resolve,reject)=>{
    if(window.lottie){resolve(window.lottie);return;}
    const script=document.createElement('script');script.src='vendor/lottie-svg-5.13.0.min.js';script.async=true;
    script.onload=()=>resolve(window.lottie);script.onerror=()=>{library=null;script.remove();reject(new Error('Lottie player unavailable'));};document.head.append(script);
  }));
  const format=seconds=>`${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
  const dialog=document.createElement('dialog');dialog.className='mr-demo-dialog';dialog.setAttribute('aria-labelledby','mr-demo-dialog-title');
  dialog.innerHTML='<div class="mr-demo-dialog-header"><span id="mr-demo-dialog-title"></span><button type="button" class="mr-demo-close" aria-label="Close enlarged animation">Close <span aria-hidden="true">×</span></button></div><div class="mr-demo-dialog-body"></div><p class="mr-demo-pan-hint">Scroll to inspect the full screen.</p>';
  document.body.append(dialog);
  function open(controller) {
    if(expanded)return;
    controllers.forEach(c=>{if(c!==controller)c.pause(false);});
    const figure=controller.figure, placeholder=document.createElement('div');
    placeholder.style.height=figure.getBoundingClientRect().height+'px';figure.before(placeholder);
    expanded={controller,placeholder,trigger:figure.querySelector('[data-demo-expand]')};
    dialog.querySelector('#mr-demo-dialog-title').textContent=figure.dataset.demoTitle;
    dialog.querySelector('.mr-demo-dialog-body').append(figure);
    window.PortfolioMotion?.pause();dialog.showModal();controller.resize();
    dialog.querySelector('.mr-demo-close').focus();
  }
  dialog.querySelector('.mr-demo-close').addEventListener('click',()=>dialog.close(),{signal:events.signal});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();},{signal:events.signal});
  dialog.addEventListener('close',()=>{
    if(!expanded)return;const {controller,placeholder,trigger}=expanded;expanded=null;
    placeholder.replaceWith(controller.figure);controller.resize();window.PortfolioMotion?.resume();trigger.focus({preventScroll:true});
  },{signal:events.signal});
  class Demo {
    constructor(figure) {
      this.figure=figure;this.stage=figure.querySelector('.mr-demo-stage');this.window=figure.querySelector('.mr-demo-window');
      this.key=figure.dataset.reportDemo;this.title=figure.dataset.demoTitle;this.end=+figure.dataset.demoEnd;this.still=+figure.dataset.demoStill;this.fps=+figure.dataset.demoFps;
      this.playButton=figure.querySelector('[data-demo-play]');this.seek=figure.querySelector('[data-demo-seek]');this.clock=figure.querySelector('[data-demo-time]');
      this.visible=false;this.ready=false;this.started=false;this.playing=false;this.userPaused=false;this.resume=false;
      this.seek.disabled=true;figure.querySelector('.mr-demo-controls').hidden=false;this.update(this.still);
      this.playButton.addEventListener('click',async()=>{
        const wasPlaying=this.playing;
        try{await this.load();if(wasPlaying)this.pause(true);else this.play();}catch{/* The poster and inline error remain available. */}
      },{signal:events.signal});
      this.seek.addEventListener('input',()=>{if(!this.ready)return;const frame=+this.seek.value;this.pause(true);this.started=true;this.animation.goToAndStop(frame,true);this.update(frame);},{signal:events.signal});
      figure.querySelector('[data-demo-expand]').addEventListener('click',()=>open(this),{signal:events.signal});
    }
    active(){return !this.figure.closest('[hidden]')&&(!dialog.open||expanded?.controller===this);}
    async load() {
      if(this.loading)return this.loading;
      this.loading=(async()=>{
        try {
          this.playButton.setAttribute('aria-busy','true');
          const [lottie,response]=await Promise.all([loadLibrary(),fetch(`assets/reports/ui-motion/${this.key}.json`,{signal:events.signal})]);
          if(!response.ok)throw new Error('Animation data unavailable');
          const data=await response.json();if(disposed)return;
          this.animation=lottie.loadAnimation({container:this.stage,renderer:'svg',loop:false,autoplay:false,animationData:data,rendererSettings:{preserveAspectRatio:'xMidYMid meet',progressiveLoad:false,hideOnTransparent:true}});
          await new Promise((resolve,reject)=>{
            this.animation.addEventListener('DOMLoaded',resolve);
            this.animation.addEventListener('data_failed',()=>reject(new Error('Animation data failed')));
            this.animation.addEventListener('error',()=>reject(new Error('Animation render failed')));
          });
          if(disposed)return;
          this.ready=true;this.seek.disabled=false;this.figure.dataset.demoReady='true';this.figure.querySelector('[data-demo-error]').hidden=true;
          this.animation.addEventListener('enterFrame',()=>{
            const frame=this.animation.currentFrame;
            if(frame>=this.end&&this.playing){this.playing=false;this.resume=false;this.animation.goToAndStop(this.end,true);}
            this.update(Math.min(frame,this.end));
          });
          this.animation.goToAndStop(this.still,true);this.update(this.still);this.maybePlay();
        } catch(error) {
          this.animation?.destroy();this.ready=false;this.figure.removeAttribute('data-demo-ready');
          this.figure.querySelector('[data-demo-error]').hidden=false;this.loading=null;
          if(!disposed)throw error;
        } finally {this.playButton.removeAttribute('aria-busy');}
      })();return this.loading;
    }
    update(frame) {
      this.figure.dataset.demoFrame=String(Math.round(frame));
      this.figure.dataset.demoState=this.playing?'playing':this.started&&frame>=this.end?'complete':'paused';
      this.seek.value=String(Math.round(frame));
      this.seek.setAttribute('aria-valuetext',`${format(frame/this.fps)} of ${format(this.end/this.fps)}`);
      this.clock.textContent=`${format(frame/this.fps)} / ${format(this.end/this.fps)}`;
      const label=this.playing?'Pause':this.started&&frame>=this.end?'Replay':'Play';
      this.playButton.querySelector('[data-demo-play-label]').textContent=label;
      this.playButton.querySelector('[data-demo-play-icon]').textContent=this.playing?'Ⅱ':label==='Replay'?'↻':'▶';
      this.playButton.setAttribute('aria-label',`${label} ${this.title.toLowerCase()} animation`);
    }
    play() {
      if(!this.ready||!this.active())return;
      controllers.forEach(c=>{if(c!==this)c.pause(false);});
      this.userPaused=false;this.resume=false;this.playing=true;
      if(!this.started||this.animation.currentFrame>=this.end)this.animation.goToAndPlay(0,true);else this.animation.play();
      this.started=true;this.update(this.animation.currentFrame);
    }
    pause(user=false) {
      if(user){this.userPaused=true;this.resume=false;}else if(this.playing)this.resume=true;
      this.playing=false;this.animation?.pause();if(this.ready)this.update(this.animation.currentFrame);
    }
    maybePlay() {
      if(this.ready&&this.active()&&this.visible&&!document.hidden&&!reduced.matches&&!this.userPaused&&(!this.started||this.resume))this.play();
    }
    resize(){this.animation?.resize();}
    destroy(){this.animation?.destroy();}
  }
  figures.forEach(figure=>controllers.set(figure,new Demo(figure)));
  const loader=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){const c=controllers.get(entry.target);if(c.active()){c.load().catch(()=>{});loader.unobserve(entry.target);}}
  }),{rootMargin:'300px'});
  const visibility=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const c=controllers.get(entry.target);c.visible=entry.isIntersecting&&entry.intersectionRatio>=.35;
    if(c.visible)c.maybePlay();else c.pause(false);
  }),{threshold:[0,.35]});
  figures.forEach(figure=>{loader.observe(figure);visibility.observe(figure);});
  document.querySelectorAll('[data-demo-tabs]').forEach(group=>{
    const tabs=[...group.querySelectorAll('[role="tab"]')];
    function choose(index,focus=false) {
      tabs.forEach((tab,i)=>{
        const selected=i===index;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
        const panel=document.getElementById(tab.getAttribute('aria-controls'));panel.hidden=!selected;
        const controller=controllers.get(panel.querySelector('[data-report-demo]'));
        if(selected){controller.load().then(()=>{controller.resize();controller.maybePlay();}).catch(()=>{});}else controller.pause(false);
      });if(focus)tabs[index].focus();
    }
    tabs.forEach((tab,i)=>{
      tab.addEventListener('click',()=>choose(i),{signal:events.signal});
      tab.addEventListener('keydown',event=>{
        let next;if(event.key==='ArrowRight')next=(i+1)%tabs.length;if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;
        if(event.key==='Home')next=0;if(event.key==='End')next=tabs.length-1;
        if(next!==undefined){event.preventDefault();choose(next,true);}
      },{signal:events.signal});
    });
  });
  document.addEventListener('visibilitychange',()=>controllers.forEach(c=>document.hidden?c.pause(false):c.maybePlay()),{signal:events.signal});
  reduced.addEventListener('change',()=>controllers.forEach(c=>{
    if(reduced.matches){c.pause(true);if(c.ready){c.animation.goToAndStop(c.still,true);c.update(c.still);}}else c.maybePlay();
  }),{signal:events.signal});
  window.addEventListener('pagehide',event=>{
    controllers.forEach(c=>c.pause(false));if(event.persisted)return;disposed=true;events.abort();loader.disconnect();visibility.disconnect();controllers.forEach(c=>c.destroy());dialog.remove();
  },{signal:events.signal});
})();
