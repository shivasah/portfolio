import { createRoot, type Root } from 'react-dom/client';
import { HighlightText } from '@/components/ui/highlight-text';
import { MeadowCtaContents } from '@/components/ui/meadow-cta';
import StringTieFooter from '@/components/ui/string-tie-footer';
import './index.css';
const roots: Array<{root: Root; host: HTMLElement; text: string}> = [];
const ctas: Array<{root: Root; host: HTMLElement; fallback: string}> = [];
let footer: {root: Root; host: HTMLElement; fallback: string} | null = null;
function mount() {
 document.querySelectorAll<HTMLElement>('span[data-highlight]').forEach(host => {
  if(host.dataset.highlightMounted)return;
  const text=host.textContent || '';
  const root=createRoot(host);
  root.render(<HighlightText>{text}</HighlightText>);
  host.dataset.highlightMounted='true';roots.push({root,host,text});
 });
 document.querySelectorAll<HTMLElement>('[data-cta]').forEach(host => {
  if(host.dataset.ctaMounted)return;
  const fallback=host.innerHTML;
  const label=host.dataset.cta || host.textContent?.replace(/[↗→↓]/g,'').trim() || host.getAttribute('aria-label') || '';
  const root=createRoot(host);
  root.render(<MeadowCtaContents icon={host.dataset.ctaIcon === 'close' ? 'close' : 'arrow'}>{label}</MeadowCtaContents>);
  host.dataset.ctaMounted='true';ctas.push({root,host,fallback});
 });
 const host=document.querySelector<HTMLElement>('[data-string-tie-footer]');
 if(host && !footer) {
  const fallback=host.innerHTML;
  const root=createRoot(host);
  footer={root,host,fallback};
  root.render(<StringTieFooter
   meta={[]}
   title="Thank" titleAccent="You"
   tapes={['Looking forward to','Connecting with you']}
   email="shivasah@outlook.com" phone=""
   links={[
    {label:'LinkedIn',href:'https://linkedin.com/in/shivasah'},
    {label:'Medium',href:'https://medium.com/@shivasah'},
    {label:'Resume',href:'resume.html'},
   ]}
   regards="Warm regards," signature={[]}
   signatureImage="assets/shiva-wordmark-light-v125.svg"
   signatureLabel="Signed, Shiva Sah"
   note={{kicker:'From Shiva',text:'Have a complex product to untangle? Let’s talk design, systems or mentoring.',cta:'Write to me'}}
   paper="#f9f7f0" ink="#1b0803" bodyInk="#f9f7f0"
   accent="#ffd37d" cord="#d19e53"
   fontDisplay="League Gothic, Impact, sans-serif"
   fontSans="Manrope, Arial, sans-serif" height="100svh" grain={0.3}
  />);
 }
}
mount();
window.addEventListener('pagehide',()=>{
 ctas.splice(0).forEach(({root,host,fallback})=>{root.unmount();host.innerHTML=fallback;host.classList.remove('meadow-cta');delete host.dataset.ctaMounted;});
 roots.splice(0).forEach(({root,host,text})=>{root.unmount();host.textContent=text;delete host.dataset.highlightMounted;});
 if(footer){footer.root.unmount();footer.host.innerHTML=footer.fallback;footer=null;}
});
window.addEventListener('pageshow',event=>{if(event.persisted)mount();});
