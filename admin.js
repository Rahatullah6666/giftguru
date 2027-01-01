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

  // The admin moves and zooms the photo inside a 4:5 frame. What you see is what the shop shows
  const frame = bitmap => new Promise(done => {
    const canvas = el('canvas', { width: 960, height: 1200 });
    const ctx = canvas.getContext('2d');
    const fill = Math.max(960 / bitmap.width, 1200 / bitmap.height);
    const fit = Math.min(960 / bitmap.width, 1200 / bitmap.height);
    let scale = fill, x = 480, y = 600, last = null;
    const draw = () => {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 960, 1200);
      const w = bitmap.width * scale, h = bitmap.height * scale;
      ctx.drawImage(bitmap, x - w / 2, y - h / 2, w, h);
    };
    const zoom = el('input', { type: 'range', min: fit / fill, max: 3, step: 0.01, value: 1 });
    zoom.setAttribute('aria-label', 'Zoom');
    zoom.oninput = () => { scale = fill * zoom.value; draw(); };
    canvas.onpointerdown = e => { last = e; canvas.setPointerCapture(e.pointerId); };
    canvas.onpointerup = canvas.onpointercancel = () => last = null;
    canvas.onpointermove = e => {
      if (!last) return;
      const ratio = 960 / canvas.clientWidth;
      x += (e.clientX - last.clientX) * ratio;
      y += (e.clientY - last.clientY) * ratio;
      last = e;
      draw();
    };
    const use = el('button', { textContent: 'Use this photo' });
    const box = el('div', { className: 'cropper' }, el('div', {},
      el('p', { textContent: 'Drag to centre the product. Use the slider to zoom.' }), canvas, zoom, use));
    use.onclick = () => { box.remove(); done(canvas); };
    draw();
    document.body.append(box);
  });

  // Upload the framed photo and return its public link
  const upload = async file => {
    const bitmap = await createImageBitmap(file);
    const canvas = await frame(bitmap);
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.85));
    await db('categories?select=id&limit=1'); // renews the login if needed
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const res = await fetch(`${URL_}/storage/v1/object/${path}`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'image/jpeg' },
      body: blob
    });
    if (!res.ok) throw new Error('Photo not uploaded: ' + ((await res.json()).message || res.status));
    return `${URL_}/storage/v1/object/public/${path}`;
  };
  const picker = () => el('input', { type: 'file', accept: 'image/*' });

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
    const [list, cats, more] = await Promise.all([db('products?select=*&order=name'), db('categories?select=id,name&order=name'),
      db('product_images?select=*&order=created_at').catch(() => null)]);

    const name = input('Name'), price = input('Price (Rs.)', '', 'number'), stock = input('Stock', 10, 'number');
    const image = picker(), about = input('Description');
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
          image_url: image.files[0] ? await upload(image.files[0]) : null,
          price: Number(price.field.value), stock: Number(stock.field.value) || 0,
          description: about.field.value, category_id: category.value || null, is_active: true
        });
        say('Product added');
        show('Products');
      } catch (error) { say(error.message); add.disabled = false; }
    };
    const form = el('div', { className: 'card' }, el('h3', { textContent: 'New product' }), name.box, price.box, stock.box, el('label', {}, 'Category', category), el('label', {}, 'Photo', image), about.box, add);

    return [form, ...list.map(p => {
      const cost = input('Price', p.price, 'number'), left = input('Stock', p.stock, 'number');
      const live = el('select');
      live.append(el('option', { value: '1', textContent: 'Shown' }), el('option', { value: '', textContent: 'Hidden', selected: !p.is_active }));
      const save = el('button', { textContent: 'Save' });
      action(save, () => change('products?id=eq.' + p.id, 'PATCH', { price: Number(cost.field.value), stock: Number(left.field.value), is_active: !!live.value }));
      const shot = el('img', { className: 'shot', alt: p.name, src: p.image_url || `images/products/${p.slug}.jpg` });
      shot.onerror = () => shot.hidden = true;
      const photo = picker();
      photo.onchange = async () => {
        if (!photo.files[0]) return;
        photo.disabled = true;
        say('Uploading…');
        try {
          const link = await upload(photo.files[0]);
          await change('products?id=eq.' + p.id, 'PATCH', { image_url: link });
          shot.src = link;
          shot.hidden = false;
          say('Photo changed');
        } catch (error) { say(error.message); }
        photo.disabled = false;
      };
      // Up to 4 extra photos (back, side, top, close up)
      const extra = el('div', { className: 'extra' });
      const mine = (more || []).filter(x => x.product_id === p.id);
      const many = el('input', { type: 'file', accept: 'image/*', multiple: true });
      const addThumb = row => {
        const del = el('button', { textContent: '✕', title: 'Remove photo' });
        const box = el('span', {}, el('img', { src: row.image_url, alt: '' }), del);
        del.onclick = async () => {
          try { await change('product_images?id=eq.' + row.id, 'DELETE'); box.remove(); mine.splice(mine.indexOf(row), 1); say('Removed'); }
          catch (error) { say(error.message); }
        };
        extra.append(box);
      };
      mine.forEach(addThumb);
      many.onchange = async () => {
        const files = [...many.files].slice(0, 7 - mine.length);
        if (!files.length) return say('Maximum 8 photos');
        many.disabled = true;
        try {
          for (const [i, file] of files.entries()) {
            say(`Uploading ${i + 1} of ${files.length}…`);
            const [row] = await db('product_images', 'POST', { product_id: p.id, image_url: await upload(file) });
            mine.push(row);
            addThumb(row);
          }
          say('Photos added');
        } catch (error) { say(error.message); }
        many.value = '';
        many.disabled = false;
      };
      const moreBox = more ? [el('label', {}, 'More photos (up to 7): back, side, top, close up', many), extra] : [el('p', { textContent: 'Run gallery.sql to add more photos.' })];
      return el('div', { className: 'card' }, el('h3', { textContent: p.name }), shot, el('label', {}, 'Change photo', photo), ...moreBox,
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
