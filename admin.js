/* GiftGuru admin page. The database rules decide who is an admin, not this file */
(async () => {
  const app = document.querySelector('#app');
  const say = text => { const m = document.querySelector('#msg'); m.textContent = text; clearTimeout(say.t); say.t = setTimeout(() => m.textContent = '', 3000); };
  // el('tag', {properties}, ...children): text is always added safely, never as HTML
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  // Read the URL and key from db.js, so they are written in one place only
  const config = await (await fetch('db.js', { cache: 'no-cache' })).text();
  const read = name => config.match(new RegExp(name + "\\s*=\\s*['\"]([^'\"]+)"))?.[1] || '';
  const URL_ = read('SUPABASE_URL').replace(/\/(rest\/v1\/?)?$/, ''), KEY = read('SUPABASE_KEY');

  let session = JSON.parse(localStorage.gg_session || 'null');

  const call = async (path, method = 'GET', body, token) => {
    const res = await fetch(URL_ + path, {
      method,
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(token && { Authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body)
    });
    const text = await res.text(), data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(data?.message || data?.msg || data?.error_description || 'Something went wrong');
    return data;
  };

  const keep = s => { session = { access_token: s.access_token, refresh_token: s.refresh_token, user: s.user }; localStorage.gg_session = JSON.stringify(session); };
  const renew = async () => keep(await call('/auth/v1/token?grant_type=refresh_token', 'POST', { refresh_token: session.refresh_token }));
  const db = async (path, method, body) => {
    let exp = 0;
    try { exp = JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp; } catch (e) {}
    if (exp * 1000 < Date.now() + 60000) await renew();
    return call('/rest/v1/' + path, method, body, session.access_token);
  };

  // A change that the database refuses returns no rows
  const change = async (path, method, body) => {
    const rows = await db(path, method, body);
    if (!rows?.length) throw new Error('Not saved: no permission');
  };
  const action = (button, job) => button.onclick = async () => {
    button.disabled = true;
    try { await job(); say('Saved'); } catch (error) { say(error.message); }
    button.disabled = false;
  };

  const loginScreen = () => {
    const email = el('input', { type: 'email', placeholder: 'Admin email' });
    const password = el('input', { type: 'password', placeholder: 'Password' });
    const button = el('button', { textContent: 'Sign in' });
    button.onclick = async () => {
      try {
        keep(await call('/auth/v1/token?grant_type=password', 'POST', { email: email.value, password: password.value }));
        start();
      } catch (error) { say(error.message); }
    };
    app.replaceChildren(el('div', { className: 'card' }, el('h2', { textContent: 'Sign in' }), email, password, button));
  };

  const input = (label, value, type = 'text') => {
    const field = el('input', { type, value: value ?? '' });
    return { field, box: el('label', {}, label, field) };
  };

  const orders = async () => {
    const list = await db('orders?select=*,order_items(product_name,quantity)&order=created_at.desc&limit=50');
    return list.length ? list.map(o => {
      const status = el('select');
      ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].forEach(s => status.append(el('option', { textContent: s, selected: s === o.order_status })));
      const save = el('button', { textContent: 'Update status' });
      action(save, () => change('orders?id=eq.' + o.id, 'PATCH', { order_status: status.value }));
      return el('div', { className: 'card' },
        el('h3', { textContent: `${o.order_number} · Rs. ${o.total}` }),
        el('p', { textContent: `${o.customer_name} · ${o.phone}` }),
        el('p', { textContent: `${o.address}, ${o.city}` }),
        ...o.order_items.map(i => el('p', { textContent: `${i.quantity} × ${i.product_name}` })),
        status, save);
    }) : [el('p', { textContent: 'No orders yet.' })];
  };

  const products = async () => {
    const [list, cats] = await Promise.all([db('products?select=*&order=name'), db('categories?select=id,name&order=name')]);

    const name = input('Name'), price = input('Price (Rs.)', '', 'number'), stock = input('Stock', 10, 'number');
    const image = input('Image link (https://… or images/products/…)'), about = input('Description');
    const category = el('select');
    cats.forEach(c => category.append(el('option', { value: c.id, textContent: c.name })));
    const add = el('button', { textContent: 'Add product' });
    add.onclick = async () => {
      if (!name.field.value.trim() || !(Number(price.field.value) > 0)) return say('Enter a name and price');
      add.disabled = true;
      try {
        await change('products', 'POST', {
          name: name.field.value.trim(),
          slug: name.field.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36),
          price: Number(price.field.value), stock: Number(stock.field.value) || 0,
          description: about.field.value, image_url: image.field.value, category_id: category.value || null, is_active: true
        });
        say('Product added');
        show('Products');
      } catch (error) { say(error.message); add.disabled = false; }
    };
    const form = el('div', { className: 'card' }, el('h3', { textContent: 'New product' }), name.box, price.box, stock.box, el('label', {}, 'Category', category), image.box, about.box, add);

    return [form, ...list.map(p => {
      const cost = input('Price', p.price, 'number'), left = input('Stock', p.stock, 'number');
      const live = el('select');
      live.append(el('option', { value: '1', textContent: 'Shown' }), el('option', { value: '', textContent: 'Hidden', selected: !p.is_active }));
      const save = el('button', { textContent: 'Save' });
      action(save, () => change('products?id=eq.' + p.id, 'PATCH', { price: Number(cost.field.value), stock: Number(left.field.value), is_active: !!live.value }));
      return el('div', { className: 'card' }, el('h3', { textContent: p.name }),
        el('div', { className: 'row' }, cost.box, left.box, el('label', {}, 'In shop', live)), save);
    })];
  };

  const show = async tab => {
    const tabs = el('div', { className: 'tabs' }, ...['Orders', 'Products', 'Log out'].map(t => {
      const b = el('button', { textContent: t, className: t === tab ? 'on' : '' });
      b.onclick = () => { if (t === 'Log out') { localStorage.removeItem('gg_session'); localStorage.removeItem('gg_user'); session = null; loginScreen(); } else show(t); };
      return b;
    }));
    app.replaceChildren(tabs, el('p', { textContent: 'Loading…' }));
    try { app.replaceChildren(tabs, ...await (tab === 'Orders' ? orders() : products())); }
    catch (error) { app.replaceChildren(tabs, el('p', { textContent: error.message })); }
  };

  async function start() {
    if (!session) return loginScreen();
    try {
      if (await db('rpc/is_admin', 'POST', {}) !== true) {
        const out = el('button', { textContent: 'Use another account' });
        out.onclick = () => { session = null; loginScreen(); };
        return app.replaceChildren(el('div', { className: 'card' }, el('p', { textContent: 'This account is not an admin.' }), out));
      }
      show('Orders');
    } catch (error) { say(error.message); loginScreen(); }
  }
  start();
})();
