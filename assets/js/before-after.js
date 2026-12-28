/* Before/after slider ({{< before-after >}}): drag, tap or use the arrow keys.
   Adapted from possantti.net by Iporã Possantti (github.com/iporepos/possantti, static/js/before-after.js),
   GPL-3.0. Changes (2026): horizontal only, box sized by the images' width and height, vertical swipes
   scroll the page on phones, Home/End keys, position spoken as text. */
document.querySelectorAll('.cf-ba-stage').forEach((stage) => {
  let pos = 50;
  const set = (p) => {
    pos = Math.max(0, Math.min(100, p));
    stage.style.setProperty('--cf-ba-pos', pos + '%');
    stage.setAttribute('aria-valuenow', Math.round(pos));
    stage.setAttribute('aria-valuetext', `${stage.dataset.before} ${Math.round(pos)}%, ${stage.dataset.after} ${Math.round(100 - pos)}%`);
  };
  const fromPointer = (e) => {
    const r = stage.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  let dragging = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  stage.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
  const end = () => { dragging = false; };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: pos - 5, ArrowDown: pos - 5, ArrowRight: pos + 5, ArrowUp: pos + 5, Home: 0, End: 100 }[e.key];
    if (to === undefined) return;
    set(to);
    e.preventDefault();
  });
  set(pos);
});
