/* Folio Room's 3D books and spring motion, adapted to a scrolling portfolio. */
(() => {
  'use strict';
  const section=document.querySelector('.writing-shelf');if(!section)return;
  const $=selector=>section.querySelector(selector),$$=selector=>[...section.querySelectorAll(selector)];
  const room=$('.ws-room'),stage=$('.ws-stage'),search=$('.ws-search input'),panel=$('.ws-focus'),status=$('.ws-status');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:760px)'),compact=matchMedia('(max-width:1000px)');
  const events=new AbortController(),on=(el,event,callback,options={})=>el.addEventListener(event,callback,{...options,signal:events.signal});
  const props=['x','y','z','rx','ry','rz','s','o','open'];
  const books=$$('.ws-book').map((el,i)=>{
    const link=el.querySelector('.ws-book-link'),p={x:0,y:0,z:0,rx:0,ry:0,rz:0,s:.7,o:0,open:0};
    return {el,link,i,key:el.dataset.key,title:el.querySelector('h3').textContent,href:link.getAttribute('href'),kind:el.dataset.kind,
      meta:el.dataset.meta,source:el.dataset.source,description:el.dataset.description,duration:el.dataset.duration,
      p,v:Object.fromEntries(props.map(k=>[k,0])),tg:{...p},active:true,hover:false,tilt:[-13,12,-8,14,-11,9,-14][i],seed:(Math.sin(i*91.7)+1)/2};
  });
  let W=0,H=0,BW=0,BH=0,mode=compact.matches||reduced.matches?'grid':'orbit',filter='all',query='',focus=null,drag=null,stageDrag=null;
  let frame=0,last=0,elapsed=0,visible=false,introduced=false,paused=false,mx=.5,my=.5,phase=-.52,phaseV=0,path=null,disposed=false,layoutRefresh=0,layoutHeight=0,gridTop=0,gridColumns=4;
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const active=()=>books.filter(b=>b.active);
  const blocked=()=>document.hidden||document.documentElement.classList.contains('site-menu-open')||!!document.querySelector('dialog[open]');
  function request(){if(!frame&&visible&&!blocked()&&!disposed){last=performance.now();frame=requestAnimationFrame(loop);}}
  function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
  function sizes(){
    W=room.clientWidth;
    BW=mobile.matches?Math.min(166,(W-84)/2):Math.max(130,Math.min(200,W*.133));BH=BW*1.39;
    room.style.setProperty('--book-w',BW+'px');room.style.setProperty('--book-h',BH+'px');room.style.setProperty('--book-d',BW*.075+'px');
    if(compact.matches||reduced.matches)mode='grid';
    room.classList.toggle('is-grid',mode==='grid');
    const hero=$('.ws-hero');
    gridColumns=mobile.matches?2:compact.matches?3:Math.min(4,Math.max(1,active().length));
    gridTop=(mobile.matches?168:105)+hero.offsetHeight+64;
    const rows=Math.ceil(active().length/gridColumns),scale=mobile.matches?1:.94;
    // Reserve the complete rotated book envelope above and below the headline.
    const orbitHeight=Math.max(1250,hero.offsetHeight+BH*2.8+280);
    const gridHeight=Math.max(720,gridTop+rows*(BH*scale+48)+110);
    const detail=$('.ws-detail');
    const focusHeight=mobile.matches?Math.max(900,405+detail.offsetHeight+130):Math.max(900,detail.offsetHeight+230);
    const wanted=Math.ceil(focus?focusHeight:mode==='orbit'?orbitHeight:gridHeight);
    if(wanted!==layoutHeight){layoutHeight=wanted;room.style.setProperty('--shelf-height',wanted+'px');clearTimeout(layoutRefresh);layoutRefresh=setTimeout(()=>window.ScrollTrigger?.refresh(),120);}
    H=room.clientHeight;
    $$('[data-shelf-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shelfLayout===mode)));
    $('.ws-hint').textContent=compact.matches?'Select a cover to explore the writing.':'Drag a book. Select one to read.';
    request();
  }
  function buildPath(rx,ry){
    const points=[];let length=0;
    for(let i=0;i<=600;i++){const a=i/600*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.sqrt(Math.abs(c))*rx,y=Math.sign(s)*Math.sqrt(Math.abs(s))*ry;
      if(i)length+=Math.hypot(x-points[i-1].x,y-points[i-1].y);points.push({x,y,length});}
    path={points,length,rx,ry};
  }
  function onPath(u){
    const t=((u%1)+1)%1*path.length,p=path.points;let low=0,high=p.length-1;
    while(high-low>1){const mid=(low+high)>>1;if(p[mid].length<t)low=mid;else high=mid;}
    const f=(t-p[low].length)/Math.max(.0001,p[high].length-p[low].length);
    return {x:p[low].x+(p[high].x-p[low].x)*f,y:p[low].y+(p[high].y-p[low].y)*f};
  }
  function targets(){
    const list=active(),n=list.length,cx=W/2,cy=H/2,moving=!paused&&!reduced.matches;
    books.forEach(b=>{
      const k=list.indexOf(b),bob=moving?Math.sin(elapsed*.65+b.i*1.7)*3:0,sway=moving?Math.sin(elapsed*.4+b.i)*1.5:0;
      if(focus){
        if(b===focus){const scale=mobile.matches?Math.min(1.06,(W-36)/(BW*2.05)):Math.min(1.6,H*.48/BH);
          Object.assign(b.tg,{x:mobile.matches?W/2+BW*scale*.33:W*.38,y:mobile.matches?255:H*.49,z:100,rx:reduced.matches?0:(my-.5)*-3,ry:-10+(reduced.matches?0:(mx-.5)*5),rz:0,s:scale,o:1,open:.93});
        }else{Object.assign(b.tg,{x:cx+(b.p.x<cx?-W*.65:W*.65),y:b.p.y,z:-100,rx:0,ry:0,rz:b.tilt,s:.7,o:0,open:0});}
        return;
      }
      if(!b.active){Object.assign(b.tg,{y:H+BH,z:0,rz:b.tilt*3,s:.8,o:0,open:0,rx:0,ry:0});return;}
      if(mode==='orbit'){
        const rx=W/2-BW*.8-44,ry=H/2-BH*.7-100;
        if(!path||path.rx!==rx||path.ry!==ry)buildPath(rx,ry);
        const q=onPath(phase/(Math.PI*2)+k/Math.max(1,n));
        Object.assign(b.tg,{x:cx+q.x+(mx-.5)*-18*(.7+b.seed),y:cy+q.y+(my-.5)*-12+bob,
          z:b.hover?55:0,rz:b.tilt+sway-(b.hover?b.tilt*.45:0),rx:(my-.5)*-10,ry:(mx-.5)*15,
          s:b.hover?1.045:1,o:1,open:b.hover?.035:0});
      }else{
        const cols=gridColumns,rows=Math.ceil(n/cols),row=Math.floor(k/cols),col=k%cols;
        const rowCount=row===rows-1?n-row*cols:cols,sc=mobile.matches?1:.94;
        const gx=BW*sc+(mobile.matches?32:45),gy=BH*sc+48;
        Object.assign(b.tg,{x:cx+(col-(rowCount-1)/2)*gx,y:gridTop+BH*sc/2+row*gy,
          z:b.hover?28:0,rz:reduced.matches?0:b.hover?0:b.tilt*.17,rx:reduced.matches?0:(my-.5)*-5,ry:reduced.matches?0:-5+(mx-.5)*7,
          s:sc*(b.hover?1.025:1),o:1,open:b.hover?.025:0});
      }
    });
  }
  function integrate(b,dt){
    let change=0;
    props.forEach(k=>{if(drag?.book===b&&(k==='x'||k==='y'))return;
      const stiffness=k==='open'?110:k==='s'?170:120,damping=k==='open'?20:k==='s'?22:19;
      b.v[k]+=((b.tg[k]-b.p[k])*stiffness-b.v[k]*damping)*dt;b.p[k]+=b.v[k]*dt;
      change+=Math.abs(b.tg[k]-b.p[k])+Math.abs(b.v[k]);
    });return change;
  }
  function render(b){
    const p=b.p;
    if(!focus&&b.active){
      const edgeX=mode==='orbit'?BW*.78+18:BW*.55+12,edgeY=mode==='orbit'?BH*.66+18:BH*.53+12;
      p.x=Math.max(edgeX,Math.min(W-edgeX,p.x));p.y=Math.max(edgeY+80,Math.min(H-edgeY-68,p.y));
      p.rz=Math.max(-22,Math.min(22,p.rz));
    }
    b.el.style.transform=`translate3d(${p.x-BW/2}px,${p.y-BH/2}px,${p.z}px) rotateZ(${p.rz}deg) rotateX(${p.rx}deg) rotateY(${p.ry}deg) scale(${p.s})`;
    b.el.style.opacity=Math.max(0,Math.min(1,p.o));b.el.style.zIndex=b===focus?9:b===drag?.book||b.hover?8:2+b.i;
    b.el.style.setProperty('--book-open',Math.max(0,p.open));
    b.el.style.pointerEvents=b.active&&(!focus||focus===b)?'auto':'none';
  }
  function loop(now){
    frame=0;if(!visible||blocked()||disposed)return;
    const dt=Math.min(.033,(now-last)/1000||.016);last=now;elapsed+=dt;
    if(!paused&&!reduced.matches&&mode==='orbit'&&!focus&&!stageDrag&&!drag&&!books.some(b=>b.hover))phase+=dt*.024;
    phase+=phaseV;phaseV*=Math.pow(.91,dt*60);targets();let unsettled=0;
    books.forEach(b=>{
      if(reduced.matches){Object.assign(b.p,b.tg);props.forEach(k=>b.v[k]=0);}else{
        if(!introduced&&elapsed<.1+b.i*.065){b.p.x=W/2;b.p.y=H*.52;b.p.s=.25;b.p.o=0;b.p.rz=b.tilt*2;}
        for(let n=0;n<3;n++)unsettled+=integrate(b,dt/3);
      }
      render(b);
    });
    if(elapsed>1)introduced=true;
    if((!paused&&!reduced.matches)||unsettled>.05||Math.abs(phaseV)>.0001)frame=requestAnimationFrame(loop);
  }
  function setMode(next){mode=next;room.classList.toggle('is-grid',mode==='grid');sizes();request();}
  function refilter(){
    books.forEach(b=>{b.active=(filter==='all'||filter===b.kind)&&(!query||norm(b.title+' '+b.source+' '+b.description).includes(query));b.el.inert=!b.active;b.link.tabIndex=b.active?0:-1;b.el.setAttribute('aria-hidden',String(!b.active));});
    const count=active().length;status.textContent=`${count} ${count===1?'piece':'pieces'}`;$('.ws-empty').hidden=count>0;
    if(query||filter!=='all')setMode('grid');sizes();request();
  }
  function showBook(b){
    if(!b.active)return;const entering=!focus;focus=b;b.hover=false;room.classList.add('is-focused');panel.hidden=false;
    ['.ws-topbar','.ws-hero','.ws-bottom-bar'].forEach(selector=>$(selector).inert=true);
    books.forEach(book=>{book.el.inert=book!==b;book.link.tabIndex=book===b?0:-1;});
    $('.ws-detail-meta').textContent=b.meta;$('.ws-detail-title').textContent=b.title;$('.ws-detail-description').textContent=b.description;$('.ws-detail-duration').textContent=b.duration;
    const read=$('.ws-read');read.dataset.openReading=b.key;read.href=b.href||'#reading/'+b.key;read.setAttribute('aria-label','Read '+b.title);
    $('.ws-original').hidden=!b.href;if(b.href)$('.ws-original').href=b.href;
    $('.ws-position').textContent=`${active().indexOf(b)+1} / ${active().length}`;
    $('.ws-close').focus({preventScroll:true});sizes();request();
    if(entering){const top=window.scrollY+section.getBoundingClientRect().top-84;
      if(reduced.matches)window.scrollTo({top,behavior:'instant'});
      else if(window.PortfolioMotion?.scrollToPosition)window.PortfolioMotion.scrollToPosition(top);
      else window.scrollTo({top,behavior:'smooth'});
    }
  }
  function closeBook(){
    if(!focus)return;const previous=focus;focus=null;room.classList.remove('is-focused');panel.hidden=true;
    ['.ws-topbar','.ws-hero','.ws-bottom-bar'].forEach(selector=>$(selector).inert=false);
    books.forEach(b=>{b.el.inert=!b.active;b.link.tabIndex=b.active?0:-1;});sizes();previous.link.focus({preventScroll:true});request();
  }
  function cycle(direction){const list=active(),i=list.indexOf(focus);showBook(list[(i+direction+list.length)%list.length]);}
  books.forEach(b=>{
    on(b.link,'dragstart',e=>e.preventDefault());
    on(b.link,'click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();if(b.suppressClick){b.suppressClick=false;return;}showBook(b);});
    on(b.link,'pointerenter',()=>{if(focus||drag)return;b.hover=true;request();});
    on(b.link,'pointerleave',()=>{b.hover=false;request();});
    on(b.link,'focus',()=>{b.hover=true;request();});on(b.link,'blur',()=>{b.hover=false;request();});
    on(b.link,'pointerdown',e=>{
      if(focus||reduced.matches||e.pointerType!=='mouse'||e.button!==0)return;e.stopPropagation();
      const rect=room.getBoundingClientRect();drag={book:b,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:b.p.x-(e.clientX-rect.left),oy:b.p.y-(e.clientY-rect.top),lx:e.clientX,ly:e.clientY,vx:0,vy:0,time:performance.now(),moved:false};
      b.link.setPointerCapture(e.pointerId);b.el.classList.add('is-dragging');request();
    });
  });
  on(stage,'pointerdown',e=>{if(focus||mode!=='orbit'||reduced.matches||e.pointerType!=='mouse'||e.button!==0||e.target.closest('.ws-book'))return;stageDrag={x:e.clientX,id:e.pointerId};stage.setPointerCapture(e.pointerId);});
  on(room,'pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;const r=room.getBoundingClientRect();mx=Math.max(0,Math.min(1,(e.clientX-r.left)/W));my=Math.max(0,Math.min(1,(e.clientY-r.top)/H));
    if(drag){const d=drag,b=d.book,now=performance.now(),dt=Math.max(1,now-d.time);d.vx=d.vx*.6+(e.clientX-d.lx)/dt*16*.4;d.vy=d.vy*.6+(e.clientY-d.ly)/dt*16*.4;d.time=now;d.lx=e.clientX;d.ly=e.clientY;
      if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>6)d.moved=true;
      if(d.moved){b.p.x=e.clientX-r.left+d.ox;b.p.y=e.clientY-r.top+d.oy;b.v.x=0;b.v.y=0;b.v.rz=d.vx*5;}
    }
    if(stageDrag){const dx=e.clientX-stageDrag.x;stageDrag.x=e.clientX;phase+=dx*-.0028;phaseV=dx*-.0007+phaseV*.4;}
    request();
  },{passive:true});
  function release(cancelled=false){
    if(drag){const d=drag;drag=null;d.book.el.classList.remove('is-dragging');d.book.suppressClick=d.moved&&!cancelled;
      if(d.moved&&!cancelled){d.book.v.x=Math.max(-200,Math.min(200,d.vx*20));d.book.v.y=Math.max(-200,Math.min(200,d.vy*20));d.book.v.rz=Math.max(-40,Math.min(40,d.vx*5));}
    }
    stageDrag=null;request();
  }
  on(room,'pointerup',()=>release());on(room,'pointercancel',()=>release(true));on(room,'pointerleave',()=>{if(!drag){mx=.5;my=.5;request();}});
  on(search,'input',()=>{query=norm(search.value.trim());refilter();});
  on(search,'keydown',e=>{if(e.key==='Escape'){search.value='';query='';refilter();}if(e.key==='Enter'&&active().length){e.preventDefault();showBook(active()[0]);}});
  $$('[data-shelf-filter]').forEach(button=>on(button,'click',()=>{filter=button.dataset.shelfFilter;$$('[data-shelf-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));refilter();}));
  $$('[data-shelf-layout]').forEach(button=>on(button,'click',()=>setMode(button.dataset.shelfLayout)));
  on($('.ws-browse'),'click',()=>setMode('grid'));
  on($('.ws-clear'),'click',()=>{query='';search.value='';filter='all';$$('[data-shelf-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.shelfFilter==='all')));refilter();search.focus({preventScroll:true});});
  on($('.ws-motion'),'click',()=>{paused=!paused;$('.ws-motion').setAttribute('aria-pressed',String(paused));$('.ws-motion').setAttribute('aria-label',paused?'Resume bookshelf motion':'Pause bookshelf motion');$('.ws-motion').innerHTML=paused?'<span aria-hidden="true">▶</span> Resume motion':'<span aria-hidden="true">Ⅱ</span> Pause motion';request();});
  on($('.ws-close'),'click',closeBook);const nav=$$('.ws-book-navigation button');on(nav[0],'click',()=>cycle(-1));on(nav[1],'click',()=>cycle(1));
  on(section,'keydown',e=>{
    if(blocked())return;
    if(focus&&e.key==='Escape'){e.preventDefault();closeBook();}
    if(focus&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cycle(e.key==='ArrowRight'?1:-1);}
    if(e.key==='/'&&!focus&&e.target!==search){e.preventDefault();search.focus();}
  });
  on(reduced,'change',()=>{if(reduced.matches)setMode('grid');request();});on(mobile,'change',sizes);on(compact,'change',sizes);
  const resize=new ResizeObserver(sizes);resize.observe(room);resize.observe($('.ws-hero'));resize.observe($('.ws-detail'));
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else stop();},{rootMargin:'80px'});observer.observe(section);
  const overlays=new MutationObserver(()=>blocked()?stop():request());overlays.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open','data-underlay-visible']});
  on(document,'visibilitychange',()=>blocked()?stop():request());
  on(window,'pagehide',event=>{stop();clearTimeout(layoutRefresh);if(!event.persisted){disposed=true;events.abort();resize.disconnect();observer.disconnect();overlays.disconnect();}});
  on(window,'pageshow',event=>{if(event.persisted)request();});
  section.classList.add('shelf-ready');$('.ws-hint').textContent=mobile.matches?'Select a cover to explore the writing.':'Drag a book. Select one to read.';
  sizes();books.forEach(b=>{b.p.x=W/2;b.p.y=H*.52;});document.fonts.ready.then(()=>{sizes();request();});
})();
