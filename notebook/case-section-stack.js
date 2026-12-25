/* Stack only at the explorer's chapter boundaries. Subsections stay in normal
   flow. The final subsection holds the outgoing chapter's last viewport, so we
   can keep the original DOM and all nested story timelines intact. */
(() => {
 'use strict';
 const main=document.querySelector('.studio-detail #main');if(!main||!window.gsap||!window.ScrollTrigger)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key=document.body.classList.contains('page-case-agent')?'agent-management':'management-reports';
 const ids=(window.PortfolioCases?.[key]?.sections||[]).map(([id])=>id);
 if(ids.length<2)return;
 const content=[...main.children].filter(el=>el.tagName==='SECTION'&&getComputedStyle(el).display!=='none');
 const chapters=[];
 content.forEach(section=>{
  if(section.id==='next-case')return;
  if(ids.includes(section.id))chapters.push({id:section.id,start:section,members:[]});
  chapters.at(-1)?.members.push(section);
 });
 if(chapters.length<2)return;
 // Only these tails acquire a hold/scale/dim treatment, immediately before
 // the next explorer chapter. The final hook remains ordinary document flow.
 const sections=chapters.slice(0,-1).map(chapter=>chapter.members.at(-1));
 const markers=chapters.map(chapter=>{const marker=document.createElement('span');marker.className='case-stack-anchor';marker.setAttribute('aria-hidden','true');chapter.start.before(marker);return marker;});
 chapters.forEach((chapter,index)=>chapter.members.forEach(section=>{
  const color=getComputedStyle(section).backgroundColor;
  section.style.setProperty('--chapter-paper',color==='rgba(0, 0, 0, 0)'?'#fbfcfa':color);
  section.style.setProperty('--chapter-order',String(index+1));
  section.style.setProperty('z-index',String(index+1),'important');
  section.dataset.explorerChapter=chapter.id;section.classList.add('case-flow-section');
 }));
 const ending=main.querySelector(':scope>#next-case');
 if(ending){
  const marker=document.createElement('span');marker.className='case-ending-anchor';marker.setAttribute('aria-hidden','true');ending.before(marker);
  const paper=getComputedStyle(ending).backgroundColor;ending.style.setProperty('--chapter-paper',paper);
  const measureEnding=()=>ending.style.setProperty('--ending-bottom',Math.min(0,innerHeight-ending.offsetHeight)+'px');
  const showEnding=()=>ending.classList.toggle('is-revealing',marker.getBoundingClientRect().top<innerHeight+2);
  const endingResize=new ResizeObserver(()=>{measureEnding();showEnding();});endingResize.observe(ending);
  addEventListener('scroll',showEnding,{passive:true});addEventListener('resize',measureEnding);measureEnding();showEnding();
  addEventListener('pagehide',e=>{if(!e.persisted){endingResize.disconnect();removeEventListener('scroll',showEnding);removeEventListener('resize',measureEnding);}});
 }
 let context=null,raf=0,disposed=false;
 gsap.registerPlugin(ScrollTrigger);
 const positionChapters=sticky=>sections.forEach(section=>{section.style.setProperty('position',sticky?'sticky':'relative','important');section.style.setProperty('top',sticky?'var(--chapter-top)':'auto','important');section.style.setProperty('bottom','auto','important');});
 const measure=()=>sections.forEach((section,index)=>{
  const height=section.offsetHeight,tail=Math.max(0,height-innerHeight);
  section.style.setProperty('--chapter-top',`${-tail}px`);
  section.style.setProperty('--chapter-crop',`${tail}px`);
  section.style.transformOrigin=`50% ${height-Math.min(height,innerHeight)/2}px`;
 });
 function build(){
  context?.revert();sections.forEach(section=>{section.classList.remove('is-stepping-back','is-covered');section.style.removeProperty('transform');});
  measure();positionChapters(true);
  context=gsap.context(()=>{
   sections.forEach((section,index)=>{
    if(reduced.matches){ScrollTrigger.create({trigger:markers[index+1],start:()=>markers[index+1].getBoundingClientRect().top+window.scrollY,end:'max',onEnter:()=>section.classList.add('is-covered'),onLeaveBack:()=>section.classList.remove('is-covered'),onRefresh:self=>section.classList.toggle('is-covered',self.scroll()>=self.start)});return;}
    gsap.fromTo(section,{scale:1,'--chapter-dim':0,'--chapter-radius':'0px'},{scale:.94,'--chapter-dim':.22,'--chapter-radius':'28px',ease:'none',
     scrollTrigger:{trigger:markers[index+1],start:()=>markers[index+1].getBoundingClientRect().top+window.scrollY-innerHeight,end:()=>markers[index+1].getBoundingClientRect().top+window.scrollY,scrub:.35,invalidateOnRefresh:true,
      onRefresh:self=>{section.dataset.chapterRange=`${Math.round(self.start)},${Math.round(self.end)}`;section.classList.toggle('is-covered',self.progress>=1);},
      onUpdate:self=>{section.dataset.chapterProgress=self.progress.toFixed(3);section.classList.toggle('is-covered',self.progress>=1);section.classList.toggle('is-stepping-back',self.progress>.001);if(self.progress===0)section.style.removeProperty('transform');}
     }
    });
   });
  });
  ScrollTrigger.refresh();
 }
 sections.forEach(section=>{section.classList.add('case-stack-chapter');const shade=document.createElement('span');shade.className='case-stack-shade';shade.setAttribute('aria-hidden','true');section.append(shade);});
 // Measure in normal flow so nested ScrollTriggers keep their original offsets,
 // including a refresh after a chapter jump or viewport resize.
 const beforeRefresh=()=>{main.classList.add('case-stack-measuring');positionChapters(false);measure();};
 const afterRefresh=()=>{main.classList.remove('case-stack-measuring');measure();positionChapters(true);};
 ScrollTrigger.addEventListener('refreshInit',beforeRefresh);ScrollTrigger.addEventListener('refresh',afterRefresh);
 const resize=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!disposed)ScrollTrigger.refresh();});};
 const observer=new ResizeObserver(resize);content.forEach(section=>observer.observe(section));
 addEventListener('resize',resize);reduced.addEventListener('change',build);
 document.fonts.ready.then(()=>{if(!disposed)build();});
 addEventListener('pagehide',e=>{context?.revert();cancelAnimationFrame(raf);if(!e.persisted){disposed=true;observer.disconnect();removeEventListener('resize',resize);reduced.removeEventListener('change',build);ScrollTrigger.removeEventListener('refreshInit',beforeRefresh);ScrollTrigger.removeEventListener('refresh',afterRefresh);}});
 addEventListener('pageshow',e=>{if(e.persisted)build();});
})();
