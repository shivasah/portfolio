/* Run the slowed GIF in view, with a still counterpart for reduced motion. */
(() => {
  const figure = document.querySelector('[data-glance-animation]');
  if (!figure) return;
  const image = figure.querySelector('img');
  const source = figure.querySelector('source');
  const animated = image.getAttribute('src');
  const still = source.getAttribute('srcset');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  // JS owns playback from here; the picture source remains the no-JS fallback.
  source.remove();
  const sync = () => {
    const next = reduced.matches || !visible || document.hidden ? still : animated;
    if (image.getAttribute('src') !== next) image.setAttribute('src', next);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0 });
  observer.observe(figure);
  const onPreference = sync;
  reduced.addEventListener('change', onPreference);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    observer.disconnect();
    reduced.removeEventListener('change', onPreference);
    document.removeEventListener('visibilitychange', sync);
  });
  sync();
})();
