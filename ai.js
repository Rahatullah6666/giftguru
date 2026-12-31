/* GiftGuru AI Gift Finder: describe the person, get up to three gifts. Uses api/chat.js */
(() => {
  const examples = ['Ammi ke liye gift 3000 tak', 'Gift for a friend who loves music', 'Student books under 1500'];
  const clean = text => String(text).replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);

  const WHO = [['👩', 'Ammi', 'ammi'], ['👔', 'Abbu', 'abbu'], ['🤝', 'Friend', 'friend'], ['💞', 'Wife', 'wife'], ['🧔', 'Husband', 'husband']];
  const LIKES = [['🎧', 'music'], ['📚', 'books'], ['🏋️', 'fitness'], ['👜', 'fashion'], ['🕯️', 'home']];
  const state = { who: '', like: '', budget: '' };

  // Chips write the sentence for you
  window.aiPick = (button, key, value) => {
    state[key] = state[key] === value ? '' : value;
    button.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === button && state[key] !== ''));
    document.querySelector('#d form.order').q.value = ['Gift for', state.who || 'someone', state.like && 'who loves ' + state.like, state.budget && 'under ' + state.budget].filter(Boolean).join(' ');
  };
  const group = (title, key, list) => `<h4 class="lbl">${title}</h4><div class="aichips">${list.map(([label, value]) => `<button type="button" onclick="aiPick(this,'${key}','${value}')">${label}</button>`).join('')}</div>`;

  window.aiFinder = () => {
    Object.assign(state, { who: '', like: '', budget: '' });
    openPage(`<h2>AI Gift Finder</h2><div class="aihero"><i>✨</i><div><b>Your personal gift helper</b><small>Tap the chips or write in English or Roman Urdu</small></div></div>
      ${group('For', 'who', WHO.map(w => [w[0] + ' ' + w[1], w[2]]))}${group('Loves', 'like', LIKES.map(l => [l[0] + ' ' + l[1], l[1]]))}${group('Budget', 'budget', [1500, 2500, 3500].map(n => [rs(n), n]))}
      <form class="order" onsubmit="askAI(event)"><textarea name="q" rows="2" maxlength="300" required placeholder="e.g. Ammi ke liye gift 3000 tak" aria-label="Describe the gift"></textarea><button class="btn full">Find gifts ✨</button></form>
      <div id="airesult" role="status"></div><div id="aibar" hidden><span></span><button class="pill" onclick="openList('cart')">View cart →</button></div>`);
  };

  const showBar = () => {
    const bar = document.querySelector('#aibar'), count = Object.values(cart).reduce((a, b) => a + b, 0);
    if (!bar || !count) return;
    bar.querySelector('span').textContent = `🛒 ${count} item${count > 1 ? 's' : ''} in cart`;
    bar.hidden = false;
    bar.animate([{ transform: 'scale(.95)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 350);
  };

  // The photo flies into the cart bar and the button confirms
  window.aiAdd = (button, id) => {
    if (cart[id]) return openList('cart');
    addOnce(id);
    if (!cart[id]) return;
    button.textContent = '✓ Added';
    button.classList.add('in');
    showBar();
    const photo = button.closest('.aipick').querySelector('.thumb'), bar = document.querySelector('#aibar');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const from = photo.getBoundingClientRect(), to = bar.getBoundingClientRect(), fly = photo.cloneNode(true);
    fly.className = 'thumb aifly';
    fly.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
    document.querySelector('#d').append(fly);
    fly.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${to.left + 20 - from.left}px,${to.top - from.top - 20}px) scale(.2)`, opacity: .4 }],
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => fly.remove();
  };

  window.askAI = async event => {
    event.preventDefault();
    const form = event.target, button = form.querySelector('.btn'), out = document.querySelector('#airesult');
    button.disabled = true;
    button.textContent = 'Finding…';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: form.q.value })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const picks = (data.picks || []).map(x => ({ p: P.find(p => p.id == x.id), reason: x.reason })).filter(x => x.p && x.p.stock !== false);
      out.innerHTML = picks.length ? '<h4 class="lbl">Picked for you</h4>' + picks.map(({ p, reason }, i) => `<div class="aipick">${i ? '' : '<em>Top pick</em>'}${pimg(p)}<div><b>${p.name}</b><strong>${rs(p.price)}</strong><p>${clean(reason)}</p><button class="pill ${cart[p.id] ? 'in' : ''}" onclick="aiAdd(this,${p.id})">${cart[p.id] ? '✓ Added' : '+ Add to cart'}</button></div></div>`).join('')
        : `<p class="note">${clean(data.message || 'No matching gifts. Try another budget or interest.')}</p>`;
      [...out.querySelectorAll('.aipick')].forEach((card, i) => card.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: i * 110, easing: 'ease-out', fill: 'backwards' }));
      out.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showBar();
    } catch (error) {
      out.innerHTML = `<p class="note">${clean(error.message && error.message.length < 80 ? error.message : 'The finder is not reachable. Try again.')}</p>`;
    }
    button.disabled = false;
    button.textContent = 'Find gifts ✨';
  };

  // Entry points: the home card (phone) and the top menu (laptop)
  const card = document.querySelector('.finder');
  if (card) {
    card.setAttribute('onclick', 'aiFinder()');
    card.querySelector('b').textContent = 'AI Gift Finder';
    card.querySelector('small').textContent = 'Describe the person, get gift ideas';
    card.querySelector('i').textContent = '✨';
    card.insertAdjacentHTML('afterend', '<button class="alt full" onclick="finder()">Or browse by person, occasion and budget</button>');
  }
  document.querySelector('.nav')?.insertAdjacentHTML('beforeend', '<button onclick="aiFinder()">✨ AI Finder</button>');

  document.head.insertAdjacentHTML('beforeend', '<style>.aihero{display:flex;gap:12px;align-items:center;padding:16px;border-radius:22px;background:linear-gradient(120deg,#143d2e,#2f6048);color:#fff}.aihero i{font:28px system-ui}.aihero div{display:grid}.aihero small{opacity:.8}.aichips{display:flex;flex-wrap:wrap;gap:7px;margin-top:6px}.aichips button{padding:8px 13px;border-radius:30px;background:#fff;border:1px solid #dde1d6;font-size:12.5px;font-weight:600}.aichips button.on{background:var(--g);color:#fff;border-color:var(--g)}.aipick{position:relative;display:flex;gap:12px;background:#fff;border:1px solid #e9ebe3;border-radius:20px;padding:12px;margin-top:10px;box-shadow:0 8px 20px #143d2e12;scroll-margin-top:20px}.aipick em{position:absolute;right:10px;top:10px;font:700 10px Sora,sans-serif;background:var(--gold);border-radius:20px;padding:2px 9px}.aipick>div:last-child{flex:1;display:grid;gap:4px;justify-items:start;font-size:13px}.aipick b{padding-right:60px}.aipick strong{color:var(--g);font-size:15px}.aipick p{color:var(--mute);line-height:1.45}#airesult{scroll-margin-top:12px}#aibar{position:sticky;bottom:0;z-index:2;display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding:12px 14px;border-radius:40px;background:#143d2e;color:#fff;font-weight:600;font-size:13px;box-shadow:0 10px 24px #143d2e55}#aibar[hidden]{display:none}#aibar .pill{background:#fff;color:#143d2e}.aifly{position:fixed;z-index:60;pointer-events:none;margin:0}</style>');
})();
