/* GiftGuru: ripple and bounce on tap, slide on "back" */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'cubic-bezier(.2,.8,.2,1)';

  // A wave spreads from the finger. Buttons with a number badge only bounce, so the badge is not cut
  const ripple = (el, event) => {
    if (el.querySelector('b') && el.closest('.gp,.gb,.acts')) return;
    const box = el.getBoundingClientRect();
    const size = Math.hypot(box.width, box.height) * 2;
    const style = getComputedStyle(el);
    const before = { position: el.style.position, overflow: el.style.overflow };
    if (style.position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden';
    const wave = document.createElement('span');
    wave.className = 'rip';
    wave.style.cssText = `width:${size}px;height:${size}px;left:${event.clientX - box.left - size / 2}px;top:${event.clientY - box.top - size / 2}px`;
    el.append(wave);
    wave.animate([{ transform: 'scale(0)', opacity: .28 }, { transform: 'scale(1)', opacity: 0 }], { duration: 520, easing: 'ease-out' })
      .onfinish = () => { wave.remove(); Object.assign(el.style, before); };
  };

  document.addEventListener('pointerdown', event => {
    const el = event.target.closest('button,a.btn,a.alt');
    if (!el || el.disabled || calm || el.querySelector('.rip')) return;
    // The large product photo only shrinks a little
    const photo = el.matches('.card>button:first-child,.banners button,.occ button');
    el.animate([{ scale: 1 }, { scale: photo ? .97 : .9 }, { scale: photo ? 1.01 : 1.05 }, { scale: 1 }], { duration: 380, easing: ease });
    if (!photo) ripple(el, event);
  }, { passive: true });

  // Back arrow: it moves left, the page slides right, then closes
  const dialog = document.querySelector('#d');
  dialog.addEventListener('click', event => {
    const back = event.target.closest('.close button');
    if (!back || calm) return;
    event.preventDefault();
    back.animate([{ translate: '0' }, { translate: '-7px' }, { translate: '0' }], { duration: 240, easing: ease });
    const slide = dialog.animate(
      [{ transform: 'none', opacity: 1 }, { transform: 'translateX(55px)', opacity: 0 }],
      { duration: 240, easing: 'ease-in', fill: 'forwards' });
    slide.onfinish = () => { dialog.close(); slide.cancel(); };
  });

  // Visitors do not need the version and database notes in the footer
  const legal = document.querySelector('.legal');
  const tidy = () => legal.querySelectorAll('span').forEach(s => { if (/^(Design v|Products:)/.test(s.textContent)) s.remove(); });
  if (legal) { new MutationObserver(tidy).observe(legal, { childList: true }); tidy(); }
})();
