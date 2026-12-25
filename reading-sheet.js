/* Local copies of the author's public RSS articles; publication links remain canonical. */
(() => {
 'use strict';
 const sheet=document.getElementById('reading-sheet');if(!sheet)return;
 const content=sheet.querySelector('.reading-content'),outline=sheet.querySelector('.sheet-sections'),close=sheet.querySelector('.sheet-close'),external=sheet.querySelector('.sheet-external');
 let articles=null,current='',opener=null,returnUrl='',closing=false,request=0;
 const load=()=>articles?Promise.resolve(articles):fetch('assets/writing/articles.json').then(r=>{if(!r.ok)throw Error('Reading unavailable');return r.json();}).then(data=>(articles=data));
 const node=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;};
 const arrow=()=>{const img=node('img','ui-icon');img.src='assets/icons/arrow-right-up-linear.svg';img.alt='';img.setAttribute('aria-hidden','true');return img;};
 function related(key){
  const item=articles[key],box=node('div','sheet-related'),label=node('p','sheet-related__eyebrow','Read next'),button=node('button','sheet-related-card');
  button.type='button';button.dataset.openReading=key;button.append(node('span','sheet-related-card__meta',item.source),node('strong','',item.title),node('span','sheet-related-card__pitch',item.description),node('span','sheet-related-card__action','Read this piece'));button.querySelector('.sheet-related-card__action').append(arrow());box.append(label,button);return box;
 }
 async function open(key,push=true,trigger=null){
  const token=++request;
  try{await load();}catch(_){if(trigger?.href)location.href=trigger.href;return;}
  const item=articles[key];if(!item||token!==request)return;
  const entering=!sheet.open||closing;window.gsap?.killTweensOf(sheet);closing=false;
  if(!sheet.open){opener=trigger||document.activeElement;returnUrl=location.hash.startsWith('#reading/')?'#writing':location.href;}
  current=key;sheet.querySelector('#reading-title').textContent=item.title;sheet.querySelector('#reading-source').textContent=item.source;sheet.querySelector('.sheet-type').textContent=item.kind;
  external.hidden=!item.url;if(item.url){external.href=item.url;external.setAttribute('aria-label','Open original on '+item.source);}
  const article=node('article','reading-article'),header=node('header','reading-header');
  header.append(node('p','reading-meta',[item.source,item.date,item.readTime].filter(Boolean).join(' · ')),node('h1','',item.title));
  if(item.author)header.append(node('p','reading-byline','By '+item.author));
  if(!item.fullText)header.append(node('p','reading-preview-label',item.kind==='Print publication'?'Publication details':'Publication preview'));
  const body=node('div','reading-body');body.innerHTML=item.body;article.append(header,body);
  if(item.url){const source=node('a','reading-original','Read the original on '+item.source);source.append(arrow());source.href=item.url;source.target='_blank';source.rel='noopener noreferrer';article.append(source);}
  content.replaceChildren(article);content.scrollTop=0;outline.replaceChildren();
  if(item.outline.length){outline.append(node('p','sheet-related__eyebrow','In this piece'));item.outline.forEach(section=>{const b=node('button','reading-chapter',section.label);b.type='button';b.dataset.readingSection=section.id;outline.append(b);});}
  outline.append(related(item.related));
  window.PortfolioMotion?.pause();document.documentElement.classList.add('sheet-locked');if(!sheet.open)sheet.showModal();if(entering)window.PortfolioMotion?.revealSheet(sheet);close.focus({preventScroll:true});
  if(push){const state={readingSheet:key,returnUrl};if(entering)history.pushState(state,'','#reading/'+key);else history.replaceState(state,'','#reading/'+key);}
 }
 function dismiss(){if(!sheet.open||closing)return;closing=true;request++;const done=()=>{sheet.close();current='';closing=false;content.replaceChildren();if(!document.querySelector('dialog[open]')){document.documentElement.classList.remove('sheet-locked');window.PortfolioMotion?.resume();}opener?.focus({preventScroll:true});};if(window.PortfolioMotion?.dismissSheet)window.PortfolioMotion.dismissSheet(sheet,done);else done();}
 const requestClose=()=>{history.replaceState(null,'',returnUrl||'#writing');dismiss();};
 document.addEventListener('click',e=>{const trigger=e.target.closest('[data-open-reading]');if(!trigger||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();open(trigger.dataset.openReading,true,trigger);});
 outline.addEventListener('click',e=>{const b=e.target.closest('[data-reading-section]');if(!b)return;const target=content.querySelector('#'+b.dataset.readingSection);target?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
 close.addEventListener('click',requestClose);sheet.addEventListener('cancel',e=>{e.preventDefault();requestClose();});
 addEventListener('message',e=>{const frame=document.getElementById('case-frame');if(e.origin!==location.origin||e.source!==frame?.contentWindow||!document.getElementById('case-sheet')?.open||e.data?.type!=='portfolio:explore-reading'||e.data.key!=='analogies')return;open(e.data.key,false,frame);});
 addEventListener('popstate',()=>{const key=location.hash.startsWith('#reading/')&&location.hash.slice(9);if(key)open(key,false);else dismiss();});
 const initial=location.hash.startsWith('#reading/')&&location.hash.slice(9);if(initial)open(initial,false);
})();
