/* Agent chapters retain the explorer stack. Management Reports treats each
   continuous paper stock as one sheet: its last viewport holds at full size
   while the next sheet naturally slides up over it. Nested stories stay intact. */
(() => {
 'use strict';
 const main=document.querySelector('.studio-detail #main');if(!main||!window.gsap||!window.ScrollTrigger)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key=document.body.classList.contains('page-case-agent')?'agent-management':'management-reports';
 const paperReports=document.body.classList.contains('page-case-reports');
 const ids=(window.PortfolioCases?.[key]?.sections||[]).map(([id])=>id);
 if(ids.length<2)return;
 const content=[...main.children].filter(el=>el.tagName==='SECTION'&&getComputedStyle(el).display!=='none');
 const initialInert=new Map(content.map(section=>[section,section.inert]));
 const chapters=[];
 let explorerId=ids[0];
 content.forEach(section=>{
  if(section.id==='next-case')return;
  if(ids.includes(section.id))explorerId=section.id;
  section.dataset.explorerChapter=explorerId;
  const surface=getComputedStyle(section);
  const paper=`${surface.backgroundColor}|${surface.getPropertyValue('--report-paper-stock').trim()}`;
  const startsSheet=paperReports?(!chapters.length||paper!==chapters.at(-1).paper):ids.includes(section.id);
  if(startsSheet)chapters.push({id:section.id,start:section,paper,members:[]});
  chapters.at(-1)?.members.push(section);
 });
 if(chapters.length<2)return;
 // Only the outgoing tail holds. The final hook retains its footer reveal.
 const sections=chapters.slice(0,-1).map(chapter=>chapter.members.at(-1));
 // Stable anchors keep explorer jumps correct even when the requested section
 // is the sticky tail of a sheet instead of the beginning of a paper group.
 const anchorSections=paperReports?content.filter(section=>section.id!=='next-case'):chapters.map(chapter=>chapter.start);
 const anchors=new Map(anchorSections.map(section=>{const marker=document.createElement('span');marker.className='case-stack-anchor';marker.setAttribute('aria-hidden','true');section.before(marker);return[section,marker];}));
 const markers=chapters.map(chapter=>anchors.get(chapter.start));
 if(paperReports)chapters.slice(1).forEach(chapter=>chapter.start.classList.add('case-paper-sheet'));
 // A coloured lead-in belongs to the arriving surface. It is a normal-flow
 // sibling, so nested pinned stories keep their original dimensions/ranges.
 chapters.slice(1).forEach((chapter,index)=>{
  const previous=chapters[index].members.at(-1);
  const surface=getComputedStyle(chapter.start);
  if(surface.backgroundColor===getComputedStyle(previous).backgroundColor)return;
  const lead=document.createElement('div');lead.className='case-chapter-lead';
  lead.setAttribute('aria-hidden','true');lead.dataset.chapterFor=chapter.start.id;
  lead.style.backgroundColor=surface.backgroundColor;
  lead.style.backgroundImage=surface.backgroundImage;
  lead.style.backgroundSize=surface.backgroundSize;
  lead.style.backgroundRepeat=surface.backgroundRepeat;
  lead.style.boxShadow=surface.boxShadow;
  chapter.start.classList.add('has-chapter-lead');
  lead.style.zIndex=String(index+2);
  // Keep the stable anchor adjacent to its section for the explorer.
  (anchors.get(chapter.start)||chapter.start).before(lead);
 });
 chapters.forEach((chapter,index)=>chapter.members.forEach(section=>{
  const color=getComputedStyle(section).backgroundColor;
  section.style.setProperty('--chapter-paper',color==='rgba(0, 0, 0, 0)'?'#f9f7f0':color);
  section.style.setProperty('--chapter-order',String(index+1));
  section.style.setProperty('z-index',String(index+1),'important');
  section.classList.add('case-flow-section');
  if(getComputedStyle(section).display==='block')section.classList.add('case-block-surface');
  section.style.setProperty('margin-block','0px','important');
 }));
 const ending=main.querySelector(':scope>#next-case');
 if(ending){
  const marker=document.createElement('span');marker.className='case-ending-anchor';marker.setAttribute('aria-hidden','true');ending.before(marker);
  const paper=getComputedStyle(ending).backgroundColor;ending.style.setProperty('--chapter-paper',paper);
  const measureEnding=()=>ending.style.setProperty('--ending-bottom',Math.min(0,innerHeight-ending.offsetHeight)+'px');
  const showEnding=()=>{
   const visible=marker.getBoundingClientRect().top<innerHeight+2;
   ending.classList.toggle('is-revealing',visible);
   ending.inert=initialInert.get(ending)||!visible;
  };
  const endingResize=new ResizeObserver(()=>{measureEnding();showEnding();});endingResize.observe(ending);
  addEventListener('scroll',showEnding,{passive:true});addEventListener('resize',measureEnding);measureEnding();showEnding();
  addEventListener('pagehide',e=>{if(!e.persisted){endingResize.disconnect();removeEventListener('scroll',showEnding);removeEventListener('resize',measureEnding);}});
 }
 let context=null,raf=0,disposed=false;
 gsap.registerPlugin(ScrollTrigger);
 const positionChapters=sticky=>sections.forEach(section=>{const hold=sticky&&!(paperReports&&reduced.matches);section.style.setProperty('position',hold?'sticky':'relative','important');section.style.setProperty('top',hold?'var(--chapter-top)':'auto','important');section.style.setProperty('bottom','auto','important');});
 const measure=()=>sections.forEach((section,index)=>{
  const height=section.offsetHeight,tail=Math.max(0,height-innerHeight);
  section.style.setProperty('--chapter-top',`${-tail}px`);
  section.style.setProperty('--chapter-crop',`${tail}px`);
  section.style.transformOrigin=`50% ${height-Math.min(height,innerHeight)/2}px`;
 });
 function chapterState(index,progress){
  const receding=progress>.001,covered=progress>=.999;
  const section=sections[index];
  section.classList.toggle('is-stepping-back',receding);
  section.classList.toggle('is-covered',covered);
  // Inert also blocks descendants that explicitly restore pointer-events.
  chapters[index].members.forEach(member=>{member.inert=initialInert.get(member)||receding;});
 }
 function build(){
  context?.revert();content.filter(section=>section.id!=='next-case').forEach(section=>{section.inert=initialInert.get(section);});sections.forEach(section=>{section.classList.remove('is-stepping-back','is-covered');section.style.removeProperty('transform');});
  measure();positionChapters(true);
  context=gsap.context(()=>{
   sections.forEach((section,index)=>{
    if(reduced.matches){ScrollTrigger.create({trigger:markers[index+1],start:()=>markers[index+1].getBoundingClientRect().top+window.scrollY,end:'max',onEnter:()=>chapterState(index,1),onLeaveBack:()=>chapterState(index,0),onRefresh:self=>chapterState(index,self.scroll()>=self.start?1:0)});return;}
    // Keep the paper opaque: its ink shade darkens it without exposing the pale canvas.
    gsap.fromTo(section,{scale:1,'--chapter-dim':0,'--chapter-fade':1,'--chapter-blur':'0px','--chapter-radius':'0px'},{scale:paperReports?1:.96,'--chapter-dim':.52,'--chapter-fade':1,'--chapter-blur':matchMedia('(max-width:760px)').matches?'5px':'9px','--chapter-radius':paperReports?'0px':'28px',ease:'none',
     scrollTrigger:{trigger:markers[index+1],start:()=>markers[index+1].getBoundingClientRect().top+window.scrollY-innerHeight,end:()=>markers[index+1].getBoundingClientRect().top+window.scrollY,scrub:.35,invalidateOnRefresh:true,
      onRefresh:self=>{section.dataset.chapterRange=`${Math.round(self.start)},${Math.round(self.end)}`;chapterState(index,self.progress);},
      onUpdate:self=>{section.dataset.chapterProgress=self.progress.toFixed(3);chapterState(index,self.progress);if(self.progress===0)section.style.removeProperty('transform');}
     }
    });
   });
  });
  ScrollTrigger.refresh();
 }
 sections.forEach(section=>{section.classList.add('case-stack-chapter');section.style.setProperty('min-height','100svh','important');const shade=document.createElement('span');shade.className='case-stack-shade';shade.setAttribute('aria-hidden','true');section.append(shade);});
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
