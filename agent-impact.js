/* The supplied SVG owns its animation; this controller only gates playback. */
(() => {
  const frame = document.querySelector('[data-impact-art] iframe');
  if (!frame) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  const sync = () => {
    const svg = frame.contentDocument?.documentElement;
    if (svg?.tagName.toLowerCase() !== 'svg') return;
    svg.style.setProperty('--impact-motion-state', visible && !document.hidden && !reduced.matches ? 'running' : 'paused');
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(frame);
  frame.addEventListener('load', sync);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    observer.disconnect();
    frame.removeEventListener('load', sync);
    document.removeEventListener('visibilitychange', sync);
    reduced.removeEventListener('change', sync);
  });
})();
