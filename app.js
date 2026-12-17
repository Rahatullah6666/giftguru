const $ = s => document.querySelector(s);
const money = n => "Rs " + n.toLocaleString("en-US");
const tints = { Tech: "#E3EAFF", Home: "#FFF0D9", Fitness: "#DDF5E6", Books: "#F3E4FB", Treats: "#FFE4E1", Fashion: "#E0F3F7" };
let products = [], cart = {}, cat = "All", term = "", tt;
try { cart = JSON.parse(localStorage.getItem("gg-cart") || "{}"); } catch (e) { cart = {}; }

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const byId = id => products.find(p => p.id === id);

function tile(p) {
  const t = el("div", "tile");
  t.style.background = tints[p.cat] || "#eee";

  const fallback = () => {
    t.replaceChildren();
    t.textContent = p.emoji || "🎁";
  };

  const imagePath = p.image || p.img;

  if (imagePath) {
    const i = new Image();
    i.alt = p.name || "Gift product";
    i.loading = "lazy";
    i.onerror = fallback;
    i.src = imagePath;
    t.replaceChildren(i);
  } else {
    fallback();
  }

  return t;
}
function card(p, why) {
  const c = el("div", "card");
  c.append(tile(p), el("h3", "", p.name), el("p", "price", money(p.price)));
  if (why) c.append(el("p", "why", why));
  const b = el("button", "add", "Add to cart");
  b.onclick = () => add(p.id);
  c.append(b);
  return c;
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("show"), 1800);
}
function saveCart() {
  try { localStorage.setItem("gg-cart", JSON.stringify(cart)); } catch (e) {}
  drawCart();
}
function add(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  toast(byId(id).name + " added to cart");
}
function drawCart() {
  const list = $("#cartItems");
  list.replaceChildren();
  let total = 0, count = 0;
  Object.entries(cart).forEach(([id, n]) => {
    const p = byId(+id);
    if (!p) return;
    total += p.price * n;
    count += n;
    const li = el("li"), info = el("div"), qty = el("div", "qty");
    info.append(el("strong", "", p.name), el("small", "", money(p.price)));
    const minus = el("button", "", "−"), plus = el("button", "", "+");
    minus.setAttribute("aria-label", "Remove one");
    plus.setAttribute("aria-label", "Add one");
    minus.onclick = () => { if (cart[id] > 1) cart[id]--; else delete cart[id]; saveCart(); };
    plus.onclick = () => { cart[id]++; saveCart(); };
    qty.append(minus, el("span", "", String(n)), plus);
    li.append(info, qty);
    list.append(li);
  });
  if (!count) list.append(el("li", "empty", "Your cart is empty. Add a gift from the shop."));
  $("#cartTotal").textContent = money(total);
  $("#cartCount").textContent = count;
}

function drawGrid() {
  const g = $("#grid");
  g.replaceChildren();
  const list = products.filter(p => (cat === "All" || p.cat === cat) && p.name.toLowerCase().includes(term));
  if (!list.length) g.append(el("p", "empty", "No products match. Try another word or category."));
  list.forEach(p => g.append(card(p)));
}
function drawCats() {
  const box = $("#cats");
  box.replaceChildren();
  ["All", ...new Set(products.map(p => p.cat))].forEach(c => {
    const b = el("button", c === cat ? "on" : "", c);
    b.type = "button";
    b.onclick = () => { cat = c; drawCats(); drawGrid(); };
    box.append(b);
  });
}

const alias = { papa: "dad", abbu: "dad", father: "dad", dad: "dad", mama: "mom", ammi: "mom", mom: "mom", behen: "women", sister: "women", bhai: "men", brother: "men", cricket: "cricket", gym: "gym", fitness: "fitness", student: "student", padhai: "study", study: "study", kitab: "books", kitabein: "books", books: "books", candle: "candles", candles: "candles", music: "music", tech: "tech", sweet: "sweet", chocolate: "sweet", dost: "friends", friend: "friends", friends: "friends", travel: "travel", yoga: "yoga", football: "football" };
function local(text) {
  const low = text.toLowerCase().replace(/,/g, ""), m = low.match(/\d{3,6}/), max = m ? +m[0] : Infinity;
  const want = new Set(low.split(/[^a-z]+/).map(w => alias[w]).filter(Boolean));
  return products.filter(p => p.price <= max)
    .map(p => ({ p, hits: p.tags.filter(t => want.has(t)) }))
    .filter(x => x.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length || a.p.price - b.p.price)
    .slice(0, 3)
    .map(x => ({ p: x.p, why: "Matches: " + x.hits.join(", ") }));
}
async function ask(text) {
  const out = $("#answer");
  out.replaceChildren(el("p", "think", "Thinking"));
  let picks;
  try {
    const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
    if (!r.ok) throw new Error(r.status);
    picks = (await r.json()).picks.map(x => ({ p: byId(x.id), why: x.reason })).filter(x => x.p);
  } catch (e) { picks = local(text); }
  out.replaceChildren();
  if (!picks.length) { out.append(el("p", "empty", 'No match yet. Add a budget and an interest, like "gym lover under 2500".')); return; }
  out.append(el("p", "lead", "Top picks for you"));
  const row = el("div", "picks");
  picks.forEach(x => row.append(card(x.p, x.why)));
  out.append(row);
}

$("#askForm").addEventListener("submit", e => { e.preventDefault(); ask($("#askInput").value.trim()); });
document.querySelectorAll("#examples button").forEach(b => b.addEventListener("click", () => { $("#askInput").value = b.textContent; ask(b.textContent); }));
$("#search").addEventListener("input", e => { term = e.target.value.trim().toLowerCase(); drawGrid(); });
const panel = $("#cart");
$("#cartBtn").onclick = () => { panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); };
$("#closeCart").onclick = () => { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); };
$("#checkoutBtn").onclick = () => {
  const msg = $("#orderMsg");
  if (!Object.keys(cart).length) { msg.textContent = "Add something to the cart first."; return; }
  cart = {};
  saveCart();
  msg.textContent = "Demo order placed. No payment was taken.";
};

fetch("products.json").then(r => r.json()).then(d => { products = d; drawCats(); drawGrid(); drawCart(); })
  .catch(() => $("#grid").append(el("p", "empty", "Could not load products. Refresh the page.")));
