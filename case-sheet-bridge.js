/* Same-origin chapter messaging between a case study and its homepage sheet. */
(() => {
 'use strict';
 if(new URLSearchParams(location.search).get('view')!=='sheet'||window.parent===window)return;
 document.documentElement.classList.add('case-embedded');
 const key=document.body.classList.contains('page-case-agent')?'agent-management':'management-reports';
 const allowed=(window.PortfolioCases?.[key]?.sections||[]).map(([id])=>id);
 const sections=allowed.map(id=>document.getElementById(id)).filter(Boolean).sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
 const post=data=>parent.postMessage(data,location.origin);let raf=0;
 function update(){raf=0;let current=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=100)current=section;}
  const max=document.documentElement.scrollHeight-innerHeight;
  const ending=document.querySelector('.case-ending-anchor'),outro=!!ending&&ending.getBoundingClientRect().top<innerHeight;
  post({type:'portfolio:section',id:outro?'next-case':current?.id||'top',endingProgress:ending?Math.max(0,Math.min(1,(innerHeight-ending.getBoundingClientRect().top)/innerHeight)):0,progress:max>0?scrollY/max:0});
 }
 const onScroll=()=>{if(!raf)raf=requestAnimationFrame(update);};
 const onMessage=e=>{
  if(e.source!==parent||e.origin!==location.origin)return;
  if(e.data?.type==='portfolio:menu-state'){if(e.data.open)window.PortfolioMotion?.pause();else window.PortfolioMotion?.resume();return;}
  if(e.data?.type!=='portfolio:navigate'||!allowed.includes(e.data.id))return;
  const el=document.getElementById(e.data.id);if(el){window.PortfolioMotion?.scrollTo(el);}
 };
 const onNext=e=>{const link=e.target.closest('[data-next-case]');if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;const key=link.dataset.nextCase;if(!['agent-management','management-reports'].includes(key))return;e.preventDefault();e.stopImmediatePropagation();post({type:'portfolio:next-case',key});};
 const onKey=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();post({type:'portfolio:close'});}};
 const onTool=e=>{const link=e.target.closest('[data-explore-tool]');if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;const key=link.dataset.exploreTool;if(!['keygobblin','squarekin'].includes(key))return;e.preventDefault();e.stopImmediatePropagation();post({type:'portfolio:explore-tool',key});};
 const onReading=e=>{const link=e.target.closest('[data-explore-reading]');if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();post({type:'portfolio:explore-reading',key:'analogies'});};
 document.addEventListener('click',onReading,true);
 document.addEventListener('click',onNext,true);document.addEventListener('click',onTool,true);addEventListener('resize',onScroll);addEventListener('scroll',onScroll,{passive:true});addEventListener('message',onMessage);addEventListener('keydown',onKey);
 // The shared cover is DOM-based: it can move as soon as fonts and its layout
 // are ready, without waiting for every media asset in the long case study.
 const coverReady=async()=>{await document.fonts?.ready;requestAnimationFrame(()=>requestAnimationFrame(()=>post({type:'portfolio:cover-ready',key})));};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',coverReady,{once:true});else coverReady();
 const ready=async()=>{await document.fonts?.ready;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.ScrollTrigger?.refresh();post({type:'portfolio:ready',key});update();}));};
 if(document.readyState==='complete')ready();else addEventListener('load',ready,{once:true});
 addEventListener('pagehide',()=>{cancelAnimationFrame(raf);removeEventListener('resize',onScroll);document.removeEventListener('click',onNext,true);document.removeEventListener('click',onTool,true);document.removeEventListener('click',onReading,true);removeEventListener('scroll',onScroll);removeEventListener('message',onMessage);removeEventListener('keydown',onKey);},{once:true});
})();
