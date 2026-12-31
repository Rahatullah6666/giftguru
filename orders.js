/* GiftGuru: save orders in Supabase and show "My orders". Uses db.js and auth.js */
(() => {
  if (!SUPABASE_URL.startsWith('https://')) return;
  const base = SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, '');

  // Returns a valid login token, renewing it when it is about to expire
  const token = async () => {
    const s = get('gg_session', null);
    if (!s) return null;
    let exp = 0;
    try { exp = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp; } catch (e) {}
    if (exp * 1000 > Date.now() + 60000) return s.access_token;
    const res = await fetch(base + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    if (!res.ok) return null;
    const n = await res.json();
    localStorage.gg_session = JSON.stringify({ access_token: n.access_token, refresh_token: n.refresh_token, user: n.user });
    return n.access_token;
  };

  const api = async (path, key, body) => {
    const res = await fetch(base + '/rest/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  };

  const askLogin = () => { account('in'); toast('Log in to place or see orders', 'info'); };

  // Checkout covers the whole screen, so the bottom bar cannot hide its buttons
  const openCheckout = checkout;
  checkout = () => {
    const d = document.querySelector('#d');
    if (d.open && !d.matches(':modal')) d.close();
    openCheckout();
  };

  const openReview = review;
  review = e => {
    openReview(e);
    const button = document.querySelector('#d [onclick="place()"]');
    if (button) button.textContent = 'Place order →';
  };

  place = async () => {
    const button = document.querySelector('#d [onclick="place()"]');
    const items = P.filter(p => cart[p.id]);
    if (!items.length || !button || button.disabled) return;
    button.disabled = true;
    try {
      const key = await token();
      if (!key) return askLogin();
      if (items.some(p => !p.dbid)) throw new Error('Database not reached. Refresh and try again');
      const result = await api('rpc/place_order', key, {
        p_items: items.map(p => ({ id: p.dbid, qty: cart[p.id] })),
        p_name: order.n, p_phone: order.p, p_address: order.a, p_city: order.c
      });
      const message = ['Order ' + result.order_number,
        ...items.map(p => `${cart[p.id]} x ${p.name}`),
        'Total: ' + rs(Number(result.total)),
        'Name: ' + order.n, 'Phone: ' + order.p, 'Address: ' + order.a + ', ' + order.c,
        'Payment: Cash on delivery'].join('\n');
      localStorage.gg_order = JSON.stringify({
        date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        total: Number(result.total), items: items.map(p => ({ n: p.name, q: cart[p.id], id: p.id }))
      });
      cache = null;
      cart = {};
      save();
      warm();
      openPage(`<h2>Order placed</h2><div class="empty"><i class="big">✅</i><h3>${result.order_number}</h3><p>Your order is saved. Total ${rs(Number(result.total))}, cash on delivery.</p><a class="btn full chat" target="_blank" rel="noopener" href="https://wa.me/923417764028?text=${encodeURIComponent(message)}">Send on WhatsApp</a><button class="alt full" onclick="track()">My orders</button></div>`);
    } catch (error) {
      toast(error.message, 'info');
      button.disabled = false;
    }
  };

  const STATUS = ['pending', 'confirmed', 'packed', 'shipped', 'delivered'];
  const LABEL = ['Order placed', 'Confirmed', 'Packed and wrapped', 'Out for delivery', 'Delivered'];
  const esc = text => String(text).replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);

  // Orders are fetched early, so "My orders" opens at once
  let cache = null;
  const fetchOrders = async key => {
    const user = get('gg_session', {}).user.id;
    const data = await api('orders?select=*,order_items(product_name,quantity)&order=created_at.desc&limit=10&user_id=eq.' + user, key);
    cache = { user, data };
    return data;
  };
  const warm = () => { if (get('gg_session', null)) token().then(key => key && fetchOrders(key)).catch(() => {}); };
  warm();

  track = async () => {
    try {
      const key = await token();
      if (!key) return askLogin();
      const ready = cache && cache.user === get('gg_session', {}).user.id;
      const orders = ready ? cache.data : await fetchOrders(key);
      const card = o => {
        const step = STATUS.indexOf(String(o.order_status).toLowerCase());
        return `<div class="box"><h4>${esc(o.order_number)} <b>${rs(Number(o.total))}</b></h4><p>${new Date(o.created_at).toLocaleDateString('en-GB')} · ${esc(o.order_status)}</p>${o.order_items.map(i => `<p>${i.quantity} × ${esc(i.product_name)}</p>`).join('')}${step < 0 ? '' : `<ol class="tl">${LABEL.map((l, i) => `<li class="${i <= step ? 'done' : ''}">${l}</li>`).join('')}</ol>`}</div>`;
      };
      const page = list => `<h2>My orders</h2>${list.map(card).join('') || '<div class="empty"><i class="big">📦</i><h3>No order yet</h3></div>'}`;
      openPage(page(orders));
      // Show a newer status quietly if it changed
      if (ready) {
        const fresh = await fetchOrders(key);
        const title = document.querySelector('#d[open] h2');
        if (title?.textContent === 'My orders' && JSON.stringify(fresh) !== JSON.stringify(orders)) openPage(page(fresh));
      }
    } catch (error) {
      toast(error.message, 'info');
    }
  };

  // "My orders" button on the account page
  const openAccount = account;
  account = mode => {
    openAccount(mode);
    warm();
    const wishButton = document.querySelector('#d .acc .btn');
    if (get('gg_session', null) && wishButton) wishButton.insertAdjacentHTML('beforebegin', '<button class="btn full" onclick="track()">My orders</button>');
    // Only the admin sees a button to the admin page
    if (get('gg_session', null) && wishButton) token().then(key => key && api('rpc/is_admin', key, {})).then(isAdmin => {
      if (isAdmin === true && wishButton.isConnected && !document.querySelector('#d .adm'))
        wishButton.parentElement.insertAdjacentHTML('beforeend', '<a class="alt full adm" href="admin.html" style="display:block;text-align:center">Admin panel</a>');
    }).catch(() => {});
  };

  // Show clearly which products are out of stock
  const soldOut = id => P.find(p => p.id == id)?.stock === false;
  const syncButtons = sync;
  sync = () => {
    syncButtons();
    document.querySelectorAll('[data-add]').forEach(b => {
      const out = soldOut(b.dataset.add);
      b.classList.toggle('out', out);
      if (out) { b.textContent = 'Sold out'; b.setAttribute('aria-label', 'Out of stock'); }
    });
  };
  document.head.insertAdjacentHTML('beforeend', '<style>.card .add.out,.rail .add.out{width:auto!important;padding:0 10px;border-radius:20px;background:#d9dcd4!important;color:#5f6861!important;font:600 11px Sora,sans-serif;box-shadow:none}.add.out:after{content:none!important}</style>');

  // Name the sold out product before sending the order
  const sendOrder = place;
  place = () => {
    const gone = P.find(p => cart[p.id] && p.stock === false);
    if (gone) return toast(gone.name + ' is out of stock. Remove it from your cart', 'info');
    return sendOrder();
  };
  sync();
})();
