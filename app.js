"use strict";

/* GiftGuru storefront interactions. Product catalogue is loaded from products.json. */
const STORAGE={cart:"gg-cart",wishlist:"gg-wishlist",orders:"gg-demo-orders",users:"gg-demo-users"};
let products=[],cart=[],wishlist=[],activeProduct=null,selectedCategory="All";
const $=s=>document.querySelector(s);
const money=n=>"Rs. "+Number(n||0).toLocaleString("en-PK");
const read=(key,fallback=[])=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const escapeHTML=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const byId=id=>products.find(p=>String(p.id)===String(id));
const price=p=>Number(p.price||p.amount||0);
const category=p=>p.category||p.cat||p.type||"Gifts";
const image=p=>{const raw=p.image||p.img||"";return /^(https?:\/\/|data:|\/)/i.test(raw)?raw:"./"+raw.replace(/^\.?\//,"")};
function toast(message){const el=$("#toast");if(!el)return;el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2600)}
function productImage(p){return `<div class="product-image"><img src="${escapeHTML(image(p))}" alt="${escapeHTML(p.name||"Gift")}" loading="lazy" onerror="this.onerror=null;this.src='https://images.pexels.com/photos/1229180/pexels-photo-1229180.jpeg?auto=compress&cs=tinysrgb&w=600'"></div>`}
function productCard(p,reason=""){const id=escapeHTML(p.id),liked=wishlist.some(x=>String(x.id)===String(p.id));return `<article class="product-card"><div class="product-card-image" data-detail="${id}">${productImage(p)}${p.badge?`<span class="product-badge">${escapeHTML(p.badge)}</span>`:""}<button class="wishlist-action ${liked?"active":""}" type="button" data-wishlist="${id}" aria-label="Toggle wishlist" aria-pressed="${liked}"><i data-lucide="heart"></i></button></div><div class="product-info"><span class="product-category">${escapeHTML(category(p))}</span><h3 data-detail="${id}">${escapeHTML(p.name||"Gift")}</h3>${reason?`<p class="ai-reason">${escapeHTML(reason)}</p>`:""}<p class="product-description">${escapeHTML(p.description||"A thoughtful gift for someone special.")}</p><div class="product-price"><strong>${money(price(p))}</strong>${p.originalPrice?`<del>${money(p.originalPrice)}</del>`:""}</div><div class="product-actions"><button class="add-cart" data-add="${id}" type="button">Add to bag</button><button class="view-btn" data-detail="${id}" type="button" aria-label="View details"><i data-lucide="eye"></i></button></div></div></article>`}
function refreshIcons(){if(window.lucide)window.lucide.createIcons()}
function renderProducts(){const grid=$("#grid");if(!grid)return;const q=($("#search")?.value||"").toLowerCase().trim();const list=products.filter(p=>(selectedCategory==="All"||category(p).toLowerCase()===selectedCategory.toLowerCase())&&[p.name,category(p),p.description,...(Array.isArray(p.tags)?p.tags:[])].join(" ").toLowerCase().includes(q));grid.innerHTML=list.length?list.map(p=>productCard(p)).join(""):'<div class="empty">No gifts found. Try another search or category.</div>';refreshIcons()}
function renderCategories(){const el=$("#cats");if(!el)return;const cats=["All",...new Set(products.map(category).filter(Boolean))];el.innerHTML=cats.map(c=>`<button type="button" class="${c===selectedCategory?"active":""}" data-category="${escapeHTML(c)}" aria-pressed="${c===selectedCategory}">${escapeHTML(c)}</button>`).join("")}
function renderCart(){
  cart=cart.filter(item=>byId(item.id));
  save(STORAGE.cart,cart);
  const count=cart.reduce((n,item)=>n+item.qty,0);
  const total=cart.reduce((n,item)=>n+price(byId(item.id))*item.qty,0);
  document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);
  const list=$("#cart-items");
  if(list)list.innerHTML=cart.length?cart.map(item=>{
    const p=byId(item.id);
    return `<div class="cart-item">${productImage(p)}<div class="cart-item-info"><h4>${escapeHTML(p.name)}</h4><strong>${money(price(p))}</strong><div class="quantity"><button data-qty="${p.id}" data-change="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1">+</button></div></div><button data-remove="${p.id}" aria-label="Remove item">×</button></div>`;
  }).join(""):'<div class="empty">Your bag is empty.</div>';
  if($("#cart-total"))$("#cart-total").textContent=money(total);
  if($("#checkout-btn"))$("#checkout-btn").disabled=!cart.length;
}
function renderWishlist(){
  wishlist=wishlist.filter(item=>byId(item.id));
  save(STORAGE.wishlist,wishlist);
  document.querySelectorAll("[data-wishlist-count]").forEach(el=>el.textContent=wishlist.length);
  const list=$("#wishlist-items");
  if(list)list.innerHTML=wishlist.length?wishlist.map(p=>productCard(byId(p.id))).join(""):'<div class="empty">No saved gifts yet.</div>';
  refreshIcons();
}
function addToCart(id){
  const p=byId(id);if(!p)return;
  const found=cart.find(item=>String(item.id)===String(id));
  if(found)found.qty++;
  else cart.push({id:p.id,qty:1});
  save(STORAGE.cart,cart);renderCart();toast("Added to your bag");
}
function changeQty(id,change){
  const item=cart.find(x=>String(x.id)===String(id));if(!item)return;
  item.qty+=Number(change);
  if(item.qty<=0)cart=cart.filter(x=>String(x.id)!==String(id));
  save(STORAGE.cart,cart);renderCart();
}
function toggleWishlist(id){
  const p=byId(id);if(!p)return;
  const exists=wishlist.some(x=>String(x.id)===String(id));
  wishlist=exists?wishlist.filter(x=>String(x.id)!==String(id)):[...wishlist,{id:p.id}];
  save(STORAGE.wishlist,wishlist);renderWishlist();renderProducts();
  toast(exists?"Removed from wishlist":"Saved to wishlist");
}
function openProduct(id){
  const p=byId(id);if(!p)return;
  activeProduct=p;
  const modal=$("#product-modal");if(!modal)return;
  modal.innerHTML=`<div class="modal-backdrop" data-close-modal></div><div class="modal-panel"><button class="modal-close" data-close-modal aria-label="Close">×</button>${productImage(p)}<div class="modal-content"><span>${escapeHTML(category(p))}</span><h2>${escapeHTML(p.name)}</h2><h3>${money(price(p))}</h3><p>${escapeHTML(p.description||"A thoughtful gift for someone special.")}</p><button class="add-cart" data-add="${escapeHTML(p.id)}">Add to bag</button></div></div>`;
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");
}
function closeModal(){
  const modal=$("#product-modal");if(!modal)return;
  modal.classList.remove("open");modal.setAttribute("aria-hidden","true");
}
function openPanel(id){
  const panel=$(id);if(!panel)return;
  panel.classList.add("open");panel.setAttribute("aria-hidden","false");
  document.body.classList.add("panel-open");
}
function closePanels(){
  document.querySelectorAll(".drawer.open,.mobile-menu.open").forEach(el=>{
    el.classList.remove("open");el.setAttribute("aria-hidden","true");
  });
  document.body.classList.remove("panel-open");
}
function localGiftSuggestions(query){
  const words=query.toLowerCase().split(/\s+/).filter(Boolean);
  return products.map(p=>{
    const searchable=[p.name,category(p),p.description,...(Array.isArray(p.tags)?p.tags:[])].join(" ").toLowerCase();
    const score=words.reduce((total,word)=>total+(searchable.includes(word)?1:0),0);
    return {product:p,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
}
async function findGifts(query){
  const results=$("#gift-results");
  if(!results)return;
  results.innerHTML='<p>Finding thoughtful gifts...</p>';
  try{
    const response=await fetch("/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message:query})
    });
    if(!response.ok)throw new Error("API unavailable");
    const data=await response.json();
    results.innerHTML=escapeHTML(data.reply||data.message||"No suggestions available.");
  }catch{
    const matches=localGiftSuggestions(query);
    results.innerHTML=matches.length?matches.map(x=>productCard(x.product)).join(""):"<p>No matching gifts found. Try different words.</p>";
    refreshIcons();
  }
}
function checkout(){
  if(!cart.length)return;
  const orders=read(STORAGE.orders);
  orders.push({
    id:"GG-"+Date.now(),
    date:new Date().toISOString(),
    items:cart.map(item=>({...item})),
    total:cart.reduce((n,item)=>n+price(byId(item.id))*item.qty,0),
    status:"Demo order"
  });
  save(STORAGE.orders,orders);
  cart=[];save(STORAGE.cart,cart);renderCart();
  closePanels();toast("Demo order placed successfully");
}
function setupEvents(){
  document.addEventListener("click",event=>{
    const target=event.target.closest("button,[data-detail],[data-close-modal]");
    if(!target)return;
    if(target.dataset.add){addToCart(target.dataset.add);return}
    if(target.dataset.wishlist){toggleWishlist(target.dataset.wishlist);return}
    if(target.dataset.detail){openProduct(target.dataset.detail);return}
    if(target.dataset.category){
      selectedCategory=target.dataset.category;
      renderCategories();renderProducts();return;
    }
    if(target.dataset.qty){changeQty(target.dataset.qty,target.dataset.change);return}
    if(target.dataset.remove){
      cart=cart.filter(x=>String(x.id)!==String(target.dataset.remove));
      save(STORAGE.cart,cart);renderCart();return;
    }
    if(target.dataset.closeModal!==undefined){closeModal();return}
    if(target.matches("[data-open-cart]")){openPanel("#cart-drawer");return}
    if(target.matches("[data-open-wishlist]")){openPanel("#wishlist-drawer");return}
    if(target.matches("[data-close-panel]")){closePanels();return}
    if(target.matches("[data-menu-toggle]")){openPanel("#mobile-menu");return}
    if(target.matches("[data-checkout]")){checkout();return}
  });
  $("#search")?.addEventListener("input",renderProducts);
  $("#gift-form")?.addEventListener("submit",event=>{
    event.preventDefault();
    const query=$("#gift-query")?.value.trim();
    if(query)findGifts(query);
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"){closeModal();closePanels()}
  });
}
async function init(){
  cart=read(STORAGE.cart);
  wishlist=read(STORAGE.wishlist);
  setupEvents();
  try{
    const response=await fetch("./products.json");
    if(!response.ok)throw new Error("Products file unavailable");
    const data=await response.json();
    products=Array.isArray(data)?data:(data.products||[]);
  }catch(error){
    console.error("GiftGuru products could not load:",error);
    products=[];
  }
  renderCategories();
  renderProducts();
  renderCart();
  renderWishlist();
  refreshIcons();
}
document.addEventListener("DOMContentLoaded",init);
