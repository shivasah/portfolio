/* Public tools run inside a native sheet. Internal tools retain their existing description. */
(() => {
 'use strict';
 const sheet=document.getElementById('tool-sheet');if(!sheet)return;
 const tools={
  letterwave:{title:'Letterwave',category:'Music & sharing',url:'https://letterwave.vercel.app/'},
  squarekin:{title:'Squarekin',category:'QR & motion',url:'https://squarekin.vercel.app/'},
  keygobblin:{title:'Keygobblin',category:'Independent experiment',url:'https://keygobblin.vercel.app/'},
  cashflow:{title:'Cash Flow Feedback',category:'Internal tool',url:null}
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),frame=document.getElementById('tool-frame'),loading=document.getElementById('tool-loading'),close=document.getElementById('tool-close'),external=document.getElementById('tool-external');
 const tabs=[...sheet.querySelectorAll('[data-tool-tab]')],live=document.getElementById('tool-live'),about=document.getElementById('tool-about-panel');
 let current='',opener=null,returnUrl='',closing=false,timer=0;
 const suggestions={keygobblin:['squarekin','letterwave'],squarekin:['letterwave','keygobblin'],letterwave:['keygobblin','squarekin'],cashflow:['squarekin','letterwave']};
 const related=document.createElement('div');related.className='sheet-related';sheet.querySelector('.tool-tabs').after(related);
 function updateRelated(key){
  related.replaceChildren();const label=document.createElement('p');label.className='sheet-related__eyebrow';label.textContent='Try another small tool';related.append(label);
  suggestions[key].forEach(next=>{const item=tools[next],button=document.createElement('button'),image=document.createElement('img'),title=document.createElement('strong'),pitch=document.createElement('span');button.type='button';button.className='sheet-related-card';button.dataset.openTool=next;button.dataset.toolView='live';image.src='assets/tools/'+next+'.jpg';image.alt='';image.width=64;image.height=58;title.textContent=item.title;pitch.className='sheet-related-card__pitch';pitch.textContent=item.category;const arrow=document.createElement('img');arrow.className='ui-icon';arrow.src='assets/icons/arrow-right-up-linear.svg';arrow.alt='';pitch.append(arrow);button.append(image,title,pitch);related.append(button);});
 }
 const cleanups=[];
 const on=(target,event,handler,options)=>{target.addEventListener(event,handler,options);cleanups.push(()=>target.removeEventListener(event,handler,options));};
 function setView(view){
  const config=tools[current];if(!config)return;if(!config.url)view='about';
  live.hidden=view!=='live';about.hidden=view!=='about';
  tabs.forEach(tab=>{const selected=tab.dataset.toolTab===view;tab.hidden=tab.dataset.toolTab==='live'&&!config.url;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
  if(view==='live'&&!frame.hasAttribute('src')){
   loading.hidden=false;loading.textContent=`Opening ${config.title}…`;frame.src=config.url;
   clearTimeout(timer);timer=setTimeout(()=>{if(sheet.open&&!loading.hidden)loading.textContent='Still loading. You can also open the tool in a new tab using Open the tool in the sidebar.';},15000);
  }
 }
 function open(key,view='live',push=true,trigger=null){
  const config=tools[key];if(!config)return;
  if(sheet.open&&key===current&&!closing){setView(view);return;}
  const entering=!sheet.open||closing;window.gsap?.killTweensOf(sheet);closing=false;
  if(!sheet.open){opener=trigger||document.querySelector(`[data-open-tool="${key}"]`);returnUrl=location.hash.startsWith('#tool/')?'#vibes':location.href;}
  clearTimeout(timer);frame.removeAttribute('src');current=key;
  document.getElementById('tool-title').textContent=config.title;document.getElementById('tool-category').textContent=config.category;frame.title=`${config.title} interactive tool`;
  updateRelated(key);
  external.hidden=!config.url;if(config.url)external.href=config.url;else external.removeAttribute('href');
  sheet.querySelectorAll('[data-tool-about]').forEach(panel=>panel.hidden=panel.dataset.toolAbout!==key);about.scrollTop=0;
  setView(view);window.PortfolioMotion?.pause();document.documentElement.classList.add('sheet-locked');
  if(!sheet.open)sheet.showModal();
  if(entering)window.PortfolioMotion?.revealSheet(sheet);
  close.focus({preventScroll:true});
  if(push)history.pushState({toolSheet:key,returnUrl},'',`#tool/${key}`);
 }
 function dismiss(){
  if(!sheet.open||closing)return;closing=true;clearTimeout(timer);window.gsap?.killTweensOf(sheet);
  const finish=()=>{sheet.close();frame.removeAttribute('src');current='';closing=false;if(!document.querySelector('dialog[open]')){document.documentElement.classList.remove('sheet-locked');window.PortfolioMotion?.resume();}opener?.focus({preventScroll:true});};
  if(window.PortfolioMotion?.dismissSheet)window.PortfolioMotion.dismissSheet(sheet,finish);else finish();
 }
 function requestClose(){history.replaceState(null,'',returnUrl||'#vibes');dismiss();}
 on(document,'click',e=>{
  const trigger=e.target.closest('[data-open-tool]');if(!trigger||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!tools[trigger.dataset.openTool])return;
  e.preventDefault();open(trigger.dataset.openTool,trigger.dataset.toolView||'about',true,trigger);
 });
 on(close,'click',requestClose);on(sheet,'cancel',e=>{e.preventDefault();requestClose();});
 on(window,'message',e=>{const caseFrame=document.getElementById('case-frame');if(e.origin!==location.origin||e.source!==caseFrame?.contentWindow||!document.getElementById('case-sheet')?.open||e.data?.type!=='portfolio:explore-tool'||!['keygobblin','squarekin'].includes(e.data.key))return;open(e.data.key,'live',false,caseFrame);});
 on(sheet,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();requestClose();}});
 on(sheet,'click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top)requestClose();});
 on(frame,'load',()=>{if(!frame.hasAttribute('src'))return;loading.hidden=true;clearTimeout(timer);});
 tabs.forEach(tab=>{on(tab,'click',()=>setView(tab.dataset.toolTab));on(tab,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const available=tabs.filter(t=>!t.hidden),index=available.indexOf(tab);const next=e.key==='Home'?0:e.key==='End'?available.length-1:(index+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+available.length)%available.length;setView(available[next].dataset.toolTab);available[next].focus();});});
 on(window,'popstate',()=>{const key=location.hash.startsWith('#tool/')&&location.hash.slice(6);if(tools[key])open(key,'live',false);else dismiss();});
 const initial=location.hash.startsWith('#tool/')&&location.hash.slice(6);if(tools[initial])open(initial,'live',false);
 on(window,'pagehide',e=>{clearTimeout(timer);window.gsap?.killTweensOf(sheet);if(!e.persisted)cleanups.splice(0).forEach(fn=>fn());});
})();
