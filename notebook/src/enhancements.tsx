import { createRoot, type Root } from 'react-dom/client';
import { HighlightText } from '@/components/ui/highlight-text';
import { MeadowCtaContents } from '@/components/ui/meadow-cta';
import './index.css';
const roots: Array<{root: Root; host: HTMLElement; text: string}> = [];
const ctas: Array<{root: Root; host: HTMLElement; fallback: string}> = [];
let footer: {root: Root; host: HTMLElement; fallback: string} | null = null;
function mount() {
 document.querySelectorAll<HTMLElement>('[data-highlight]').forEach(host => {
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

}
mount();
window.addEventListener('pagehide',()=>{
 ctas.splice(0).forEach(({root,host,fallback})=>{root.unmount();host.innerHTML=fallback;host.classList.remove('meadow-cta');delete host.dataset.ctaMounted;});
 roots.splice(0).forEach(({root,host,text})=>{root.unmount();host.textContent=text;delete host.dataset.highlightMounted;});
 if(footer){footer.root.unmount();footer.host.innerHTML=footer.fallback;footer=null;}
});
window.addEventListener('pageshow',event=>{if(event.persisted)mount();});
