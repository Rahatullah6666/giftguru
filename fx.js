/* GiftGuru: feedback when something is tapped, and a slide animation on "back" */
(() => {
  const TARGET = 'button,a.btn,a.alt,summary';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('pointerdown', event => {
    const el = event.target.closest(TARGET);
    if (!el || el.disabled) return;
    el.classList.add('tap');
    setTimeout(() => el.classList.remove('tap'), 260);
  }, { passive: true });

  // Back arrow: the page slides out to the right, then closes
  const dialog = document.querySelector('#d');
  dialog.addEventListener('click', event => {
    const back = event.target.closest('.close button');
    if (!back || calm) return;
    event.preventDefault();
    const slide = dialog.animate(
      [{ transform: 'none', opacity: 1 }, { transform: 'translateX(60px)', opacity: 0 }],
      { duration: 220, easing: 'ease-in', fill: 'forwards' });
    slide.onfinish = () => { dialog.close(); slide.cancel(); };
  });

  // Buttons that fetch from the database show a loading circle
  document.addEventListener('click', event => {
    const el = event.target.closest('[onclick="track()"],[onclick="logOut()"]');
    if (!el) return;
    el.classList.add('busy');
    setTimeout(() => el.classList.remove('busy'), 4000);
  });
})();
