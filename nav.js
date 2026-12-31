/* GiftGuru: "back" returns to the previous page, with your choices still there */
(() => {
  const d = document.querySelector('#d');
  const proto = HTMLDialogElement.prototype;
  const stack = [];
  let pending = null, going = false, ignorePop = false;
  let shown = ''; // which list the open page shows ('cart', 'wish' or none)

  // A page is known by its title (and the step, on checkout)
  const keyOf = root => {
    const title = (root.querySelector('h2')?.textContent || '').replace('My account', 'Welcome');
    return title + '|' + (root.querySelector('.steps .now')?.textContent.replace(/\d/g, '') || '');
  };
  const snapshot = () => ({ key: keyOf(d), nodes: [...d.childNodes], cls: d.className, view: shown, top: d.scrollTop, modal: d.matches(':modal') });

  // Some pages close the panel just before opening the next one: remember what was there
  const close = d.close.bind(d);
  d.close = () => {
    if (d.open) { pending = snapshot(); queueMicrotask(() => pending = null); }
    close();
  };

  const render = modal;
  modal = (html, kind) => {
    const before = d.open ? snapshot() : pending;
    pending = null;
    render(html, kind);
    shown = view;
    if (going) return;
    const key = keyOf(d);
    if (key.startsWith('Order placed')) stack.length = 0;
    else if (before && before.key !== key) {
      const seen = stack.findIndex(page => page.key === key);
      if (seen > -1) stack.splice(seen);
      else stack.push(before);
    }
    if (!history.state?.gg) history.pushState({ gg: 1 }, '');
  };

  const goBack = () => {
    const page = stack.pop();
    if (!page) return close();
    going = true;
    if (d.open && d.matches(':modal') !== page.modal) close();
    if (!d.open) (page.modal ? proto.showModal : proto.show).call(d);
    d.className = page.cls;
    d.replaceChildren(...page.nodes);
    view = shown = page.view;
    if (view === 'cart' || view === 'wish') openList(view); // items may have changed
    d.scrollTop = page.top;
    sync();
    const tab = view === 'cart' ? 1 : view === 'wish' ? 2 : page.key.startsWith('Welcome') ? 3 : 0;
    document.querySelectorAll('.gp > :not(.ind)').forEach((b, i) => b.classList.toggle('on', i === tab));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.animate([{ transform: 'translateX(-45px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    going = false;
  };

  // The arrow on the page
  document.addEventListener('click', event => {
    if (!event.target.closest('#d .close button')) return;
    event.preventDefault();
    event.stopPropagation();
    goBack();
  }, true);

  // The phone's own back button or back swipe
  window.addEventListener('popstate', () => {
    if (ignorePop) { ignorePop = false; return; }
    if (!d.open) return;
    goBack();
    if (d.open) history.pushState({ gg: 1 }, '');
  });

  // The page was left completely: forget the old pages
  d.addEventListener('close', () => {
    if (d.open) return;
    stack.length = 0;
    if (history.state?.gg) { ignorePop = true; history.back(); }
  });
})();
