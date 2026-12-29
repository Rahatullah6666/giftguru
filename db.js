/* GiftGuru: products from Supabase. Fill in the two lines below. */
const SUPABASE_URL = 'https://jaacxbccwabdsbsnzwhc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EMPOHRSpxqQVdbTKUSAwHQ_lHW-MJ-F';

(async () => {
  const note = text => document.querySelector('.legal')?.insertAdjacentHTML('beforeend', `<span>${text}</span>`);
  if (!SUPABASE_URL.startsWith('https://')) return note('Products: local list');

  // A secret key must never be in website code
  let role = '';
  try { role = JSON.parse(atob(SUPABASE_KEY.split('.')[1])).role; } catch (e) {}
  if (SUPABASE_KEY.startsWith('sb_secret_') || role === 'service_role') return note('Wrong key: use the publishable key');

  const get = async path => {
    const res = await fetch(`${SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, '')}/rest/v1/${path}`, {
      headers: { apikey: SUPABASE_KEY }
    });
    if (!res.ok) throw new Error(res.status + ' ' + await res.text());
    return res.json();
  };

  try {
    const [rows, cats] = await Promise.all([
      get('products?select=*&is_active=eq.true&order=name'),
      get('categories?select=id,name'),
      window.jsonReady
    ]);
    if (!rows.length) return note('Products: local list (database is empty)');

    const clean = text => String(text ?? '').replace(/[<>"]/g, '');
    const key = text => clean(text).toLowerCase().replace(/[^a-z0-9]/g, '');
    const old = new Map(P.map(p => [key(p.name), p]));
    const catName = new Map(cats.map(c => [c.id, clean(c.name)]));
    // The website uses number ids; new database products get a stable number from their uuid
    const number = uuid => 1000 + parseInt(uuid.replace(/-/g, '').slice(0, 8), 16);

    const list = rows.map(r => {
      const o = old.get(key(r.name)) || {};
      const dbImage = /^(https:\/\/|\/?images\/)/.test(r.image_url || '') ? r.image_url : '';
      return {
        emoji: '🎁', color: '', ...o,
        id: o.id ?? number(r.id),
        dbid: r.id,
        name: clean(r.name),
        price: Number(r.price),
        description: clean(r.description || o.description),
        cat: o.cat || catName.get(r.category_id) || 'Gifts',
        stock: r.stock > 0,
        tags: [...new Set([...(o.tags || []), ...(r.tags || []).map(clean)])],
        image: dbImage || o.image || '',
        local: o.local || o.image || dbImage
      };
    });

    P.splice(0, P.length, ...list);
    Object.keys(cart).forEach(id => { if (!P.some(p => p.id == id)) delete cart[id]; });
    wish = wish.filter(id => P.some(p => p.id == id));
    draw();
    rail();
    const more = document.querySelector('.more');
    if (more) more.textContent = `Show all ${P.length} gifts`;
    note(`Products: database (${P.length})`);
  } catch (error) {
    console.error('Supabase:', error);
    note('Products: local list (database not reached)');
  }
})();

// Do not add a product that is out of stock
const addInStock = addOnce;
addOnce = (id, n) => {
  if (P.find(p => p.id == id)?.stock === false) return toast('Out of stock', 'info');
  addInStock(id, n);
};
