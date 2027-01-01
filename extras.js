/* GiftGuru product page extras: buy bar, share, free delivery meter, recently viewed */
(() => {
  const d = document.querySelector('#d');
  const node = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  const share = async p => {
    const url = location.origin + location.pathname + '?p=' + p.id;
    try {
      if (navigator.share) await navigator.share({ title: p.name, text: `${p.name} - ${rs(p.price)}`, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch (e) {
      if (e.name !== 'AbortError') toast('Could not share', 'info');
    }
  };

  const meter = () => {
    const total = P.reduce((a, p) => a + p.price * (cart[p.id] || 0), 0);
    const text = total > 3000 ? '🚚 You have free delivery' : total ? `🚚 Add ${rs(3001 - total)} more for free delivery` : '🚚 Free delivery above Rs. 3,000';
    return `<div class="freeship">${text}<progress max="3001" value="${Math.min(total, 3001)}"></progress></div>`;
  };

  const openProduct = show;
  show = id => {
    openProduct(id);
    const p = P.find(x => x.id == id), info = d.querySelector('.pv > div:last-child');
    if (!p || !info) return;

    // Blurred background behind each gallery photo
    d.querySelectorAll('.gtrack img').forEach(img => img.parentElement.style.setProperty('--bg-photo', `url("${img.getAttribute('src')}")`));

    const button = node('<button type="button" class="share">↗ Share this gift</button>');
    button.onclick = () => share(p);
    info.querySelector('strong')?.after(button);

    const delivery = node(meter());
    (info.querySelector('.qt') || info.lastElementChild).before(delivery);

    let recent = get('gg_recent', []).filter(x => x != p.id);
    const seen = recent.map(x => P.find(q => q.id == x)).filter(Boolean).slice(0, 6);
    if (seen.length) {
      d.append(node(`<div class="recent"><h3>Recently viewed</h3><div>${seen.map(q => `<button onclick="show(${q.id})">${pimg(q)}${q.name}</button>`).join('')}</div></div>`));
    }
    try { localStorage.gg_recent = JSON.stringify([p.id, ...recent].slice(0, 8)); } catch (e) {}

    // The buy bar replaces the old "Add to cart" button and stays at the bottom
    info.querySelector('.btn.full')?.remove();
    const bar = node(`<div class="buybar"><span>Price<b>${rs(p.price)}</b></span><button type="button" class="btn"></button></div>`);
    const buy = bar.querySelector('.btn');
    const label = () => {
      buy.textContent = p.stock === false ? 'Sold out' : cart[p.id] ? '✓ In cart · View' : 'Add to cart';
      buy.disabled = p.stock === false;
    };
    buy.onclick = () => {
      if (cart[p.id]) return openList('cart');
      addOnce(p.id, Number(d.querySelector('#n')?.value) || 1);
      label();
      delivery.outerHTML = meter();
      bar.animate([{ transform: 'translateY(8px)' }, { transform: 'none' }], 250);
    };
    label();
    d.append(bar);
    d.scrollTop = 0;
  };

  // A shared link opens that product
  const shared = new URLSearchParams(location.search).get('p');
  if (shared) (window.jsonReady || Promise.resolve()).then(() => setTimeout(() => { if (P.some(p => p.id == shared)) show(Number(shared)); }, 1200));
})();
