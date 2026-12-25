/* Keep the supplied animation running in view, and pause its offscreen work. */
(() => {
  const frame = document.querySelector('.agent-role-art iframe');
  if (!frame) return;
  let visible = false;
  const sync = () => {
    const svg = frame.contentDocument?.documentElement;
    if (svg?.tagName.toLowerCase() === 'svg') {
      svg.style.setProperty('--illustration-motion-state', visible && !document.hidden ? 'running' : 'paused');
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold:0});
  observer.observe(frame);
  frame.addEventListener('load', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      frame.removeEventListener('load', sync);
    }
  });
})();
