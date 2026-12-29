/* GiftGuru: keep cart and wishlist with the account. Uses db.js, auth.js and orders.js */
(() => {
  if (!SUPABASE_URL.startsWith('https://')) return;
  const base = SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, '');
  const session = () => get('gg_session', null);

  const token = async () => {
    const s = session();
    let exp = 0;
    try { exp = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp; } catch (e) {}
    if (exp * 1000 > Date.now() + 60000) return s.access_token;
    const res = await fetch(base + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    if (!res.ok) throw new Error('Please log in again');
    const n = await res.json();
    localStorage.gg_session = JSON.stringify({ access_token: n.access_token, refresh_token: n.refresh_token, user: n.user });
    return n.access_token;
  };

  const api = async (path, method = 'GET', body, prefer) => {
    const res = await fetch(base + '/rest/v1/' + path, {
      method,
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }) },
      body: body && JSON.stringify(body)
    });
    const text = await res.text();
    if (!res.ok) throw new Error(text);
    return text ? JSON.parse(text) : null;
  };

  const UPSERT = 'resolution=merge-duplicates,return=representation';
  const cartId = async uid => (await api('carts?on_conflict=user_id', 'POST', { user_id: uid }, UPSERT))[0].id;
  const byDb = dbid => P.find(p => p.dbid === dbid);

  // Phone -> database
  const push = async uid => {
    const id = await cartId(uid);
    const inCart = P.filter(p => p.dbid && cart[p.id]);
    const saved = P.filter(p => p.dbid && wish.includes(p.id));
    const except = list => list.length ? `&product_id=not.in.(${list.map(p => p.dbid)})` : '';
    if (inCart.length) await api('cart_items?on_conflict=cart_id,product_id', 'POST', inCart.map(p => ({ cart_id: id, product_id: p.dbid, quantity: cart[p.id] })), UPSERT);
    await api(`cart_items?cart_id=eq.${id}${except(inCart)}`, 'DELETE');
    if (saved.length) await api('wishlist_items?on_conflict=user_id,product_id', 'POST', saved.map(p => ({ user_id: uid, product_id: p.dbid })), 'resolution=ignore-duplicates');
    await api(`wishlist_items?user_id=eq.${uid}${except(saved)}`, 'DELETE');
  };

  const store = save;

  // Database -> phone. With merge, items added before logging in are kept
  const pull = async (uid, merge) => {
    const id = await cartId(uid);
    const [items, saved] = await Promise.all([
      api(`cart_items?cart_id=eq.${id}&select=product_id,quantity`),
      api(`wishlist_items?user_id=eq.${uid}&select=product_id`)
    ]);
    const next = merge ? { ...cart } : {};
    items.forEach(i => { const p = byDb(i.product_id); if (p) next[p.id] = Math.max(next[p.id] || 0, i.quantity); });
    const hearts = saved.map(i => byDb(i.product_id)?.id).filter(Boolean);
    cart = next;
    wish = [...new Set([...(merge ? wish : []), ...hearts])];
    store();
  };

  // One job at a time, so quick taps cannot overtake each other
  let queue = Promise.resolve();
  const run = job => queue = queue.then(job).catch(error => console.error('Cart sync:', error));

  let timer;
  save = () => {
    store();
    const uid = session()?.user?.id;
    if (!uid) return;
    localStorage.gg_dirty = '1';
    clearTimeout(timer);
    timer = setTimeout(() => run(async () => { await push(uid); delete localStorage.gg_dirty; }), 600);
  };

  const start = uid => run(async () => {
    const first = localStorage.gg_synced !== uid;
    if (!first && localStorage.gg_dirty) await push(uid);
    await pull(uid, first);
    if (first) await push(uid);
    localStorage.gg_synced = uid;
    delete localStorage.gg_dirty;
  });

  // Notice login and logout
  let current = null;
  const watch = () => {
    if (!P.some(p => p.dbid)) return; // wait for database products
    const uid = session()?.user?.id || null;
    if (uid === current) return;
    current = uid;
    if (uid) return start(uid);
    if (localStorage.gg_synced) {
      // Logged out: do not leave this person's items on the phone
      delete localStorage.gg_synced;
      delete localStorage.gg_dirty;
      cart = {};
      wish = [];
      store();
    }
  };
  setInterval(watch, 700);

  // Show changes made on another device when you come back to the website
  document.addEventListener('visibilitychange', () => { if (!document.hidden && current) start(current); });
})();
