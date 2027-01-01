/* GiftGuru product gallery: up to 5 photos, swipe and thumbnails on the photo. Uses db.js */
(() => {
  const extra = new Map(); // product database id -> more photo links

  const load = async () => {
    if (!SUPABASE_URL.startsWith('https://')) return;
    try {
      const base = SUPABASE_URL.replace(/\/(rest\/v1\/?)?$/, '');
      const res = await fetch(base + '/rest/v1/product_images?select=product_id,image_url&order=created_at', { headers: { apikey: SUPABASE_KEY } });
      if (!res.ok) return;
      extra.clear();
      (await res.json()).forEach(r => extra.set(r.product_id, [...(extra.get(r.product_id) || []), r.image_url]));
    } catch (e) {}
  };
  load();

  const make = (tag, cls, props = {}) => Object.assign(document.createElement(tag), { className: cls, ...props });

  const gallery = p => {
    const photos = [p.image, ...(extra.get(p.dbid) || [])].filter(Boolean).slice(0, 5);
    const box = make('div', 'gal'), track = make('div', 'gtrack');
    photos.forEach((src, i) => {
      const figure = make('figure', '');
      const img = make('img', '', { src, alt: `${p.name}, photo ${i + 1}`, draggable: false });
      img.onerror = () => { img.onerror = null; if (p.local) img.src = p.local; };
      figure.append(img);
      track.append(figure);
    });
    box.append(track);
    // Swiping the photos must not drag the whole panel down
    track.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    if (photos.length < 2) return box;

    const count = make('span', 'gcount'), thumbs = make('div', 'gthumbs');
    const current = () => Math.round(track.scrollLeft / (track.clientWidth || 1));
    const go = i => track.scrollTo({ left: (i + photos.length) % photos.length * track.clientWidth, behavior: 'smooth' });
    const mark = () => {
      const i = current();
      count.textContent = `${i + 1} / ${photos.length}`;
      [...thumbs.children].forEach((t, k) => t.classList.toggle('on', k === i));
    };
    photos.forEach((src, i) => {
      const t = make('button', '', { type: 'button' });
      t.setAttribute('aria-label', 'Photo ' + (i + 1));
      t.append(make('img', '', { src, alt: '' }));
      t.onclick = () => go(i);
      thumbs.append(t);
    });
    track.addEventListener('scroll', mark, { passive: true });
    box.append(count, thumbs);
    mark();
    return box;
  };

  const openProduct = show;
  show = id => {
    openProduct(id);
    const p = P.find(x => x.id == id), old = document.querySelector('#d .pv > .pic');
    if (p && old && p.image) old.replaceWith(gallery(p));
  };
})();
