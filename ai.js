/* GiftGuru AI Gift Finder: describe the person, get up to three gifts. Uses api/chat.js */
(() => {
  const examples = ['Ammi ke liye gift 3000 tak', 'Gift for a friend who loves music', 'Student books under 1500'];
  const clean = text => String(text).replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);

  window.aiFinder = () => {
    openPage(`<h2>AI Gift Finder</h2><p class="note">Tell us who the gift is for, what they like and your budget. English or Roman Urdu.</p>
      <form class="order" onsubmit="askAI(event)"><textarea name="q" rows="3" maxlength="300" required placeholder="e.g. ${examples[0]}" aria-label="Describe the gift"></textarea><button class="btn full">Find gifts ✨</button></form>
      <div class="aichips">${examples.map(t => `<button class="alt" onclick="const f=document.querySelector('#d form.order');f.q.value=this.textContent;f.requestSubmit()">${t}</button>`).join('')}</div>
      <div id="airesult" role="status"></div>`);
  };

  window.askAI = async event => {
    event.preventDefault();
    const form = event.target, button = form.querySelector('.btn'), out = document.querySelector('#airesult');
    button.disabled = true;
    out.innerHTML = '<p class="note">Looking for gifts…</p>';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: form.q.value })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const picks = (data.picks || []).map(x => ({ p: P.find(p => p.id == x.id), reason: x.reason })).filter(x => x.p && x.p.stock !== false);
      out.innerHTML = picks.map(({ p, reason }) => `<div class="aipick">${pimg(p)}<div><b>${p.name}</b><strong>${rs(p.price)}</strong><p>${clean(reason)}</p><button class="pill" onclick="addOnce(${p.id})">Add to cart</button></div></div>`).join('')
        || `<p class="note">${clean(data.message || 'No matching gifts. Try another budget or interest.')}</p>`;
    } catch (error) {
      out.innerHTML = `<p class="note">${clean(error.message && error.message.length < 80 ? error.message : 'The finder is not reachable. Try again.')}</p>`;
    }
    button.disabled = false;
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

  document.head.insertAdjacentHTML('beforeend', '<style>.aichips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.aipick{display:flex;gap:12px;background:#fff;border:1px solid #e9ebe3;border-radius:18px;padding:10px;margin-top:10px}.aipick>div{flex:1;display:grid;gap:4px;justify-items:start;font-size:13px}.aipick strong{color:var(--g)}</style>');
})();
