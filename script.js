// ---------- Products ----------
const products = [
  { id: 1, name: "Cricket Bat Grip Kit", price: 1200, emoji: "🏏", tags: ["cricket", "sports", "men", "dad"] },
  { id: 2, name: "Wireless Earbuds", price: 3500, emoji: "🎧", tags: ["music", "tech", "gadgets"] },
  { id: 3, name: "Leather Wallet", price: 1800, emoji: "👛", tags: ["dad", "men", "fashion", "daily"] },
  { id: 4, name: "Study Desk Lamp", price: 1500, emoji: "💡", tags: ["study", "student", "home"] },
  { id: 5, name: "Scented Candle Set", price: 900, emoji: "🕯️", tags: ["candles", "home", "mom", "women", "relax"] },
  { id: 6, name: "Fitness Water Bottle", price: 800, emoji: "🥤", tags: ["gym", "fitness", "sports"] },
  { id: 7, name: "Atomic Habits (Book)", price: 1100, emoji: "📘", tags: ["books", "reading", "study", "self-improvement"] },
  { id: 8, name: "Smart Watch Band", price: 2500, emoji: "⌚", tags: ["tech", "fitness", "gym", "watch"] },
  { id: 9, name: "Chocolate Gift Hamper", price: 1400, emoji: "🍫", tags: ["sweet", "mom", "women", "friends"] },
  { id: 10, name: "Everyday Backpack", price: 2800, emoji: "🎒", tags: ["student", "travel", "office"] }
];

// Words people type (English + Roman Urdu) mapped to product tags
const aliases = {
  papa: "dad", father: "dad", abbu: "dad", dad: "dad",
  mama: "mom", ammi: "mom", mom: "mom", mother: "mom",
  cricket: "cricket", gym: "gym", fitness: "fitness", exercise: "fitness",
  student: "student", padhai: "study", study: "study", kitab: "books", books: "books", book: "books", reading: "books",
  candle: "candles", candles: "candles", music: "music", gaane: "music", tech: "tech", gadget: "gadgets",
  sweet: "sweet", chocolate: "sweet", meethai: "sweet", travel: "travel", office: "office",
  friend: "friends", dost: "friends", watch: "watch", sports: "sports"
};

const money = n => "Rs " + n.toLocaleString("en-US");

// ---------- Cart ----------
let cart = [];
try { cart = JSON.parse(localStorage.getItem("cart") || "[]"); } catch (e) { cart = []; }

function saveCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) { /* storage blocked */ }
  renderCart();
}
function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (p) { cart.push(p.id); saveCart(); }
}
function removeFromCart(index) { cart.splice(index, 1); saveCart(); }

function renderCart() {
  document.getElementById("cartCount").textContent = cart.length;
  const list = document.getElementById("cartItems");
  list.innerHTML = "";
  let total = 0;
  cart.forEach((id, i) => {
    const p = products.find(x => x.id === id);
    total += p.price;
    const li = document.createElement("li");
    li.innerHTML = `<span>${p.emoji} ${p.name}<br><small>${money(p.price)}</small></span>`;
    const rm = document.createElement("button");
    rm.textContent = "Remove";
    rm.onclick = () => removeFromCart(i);
    li.appendChild(rm);
    list.appendChild(li);
  });
  if (!cart.length) list.innerHTML = "<li>Your cart is empty. Add something from the store.</li>";
  document.getElementById("cartTotal").textContent = money(total);
}

// ---------- Product grid ----------
function renderGrid() {
  const grid = document.getElementById("grid");
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<div class="emoji">${p.emoji}</div><h3>${p.name}</h3><div class="price">${money(p.price)}</div>`;
    const btn = document.createElement("button");
    btn.textContent = "Add to cart";
    btn.onclick = () => addToCart(p.id);
    card.appendChild(btn);
    grid.appendChild(card);
  });
}

// ---------- AI shopper ----------
// Version 1 runs locally with keyword matching.
// Later: set USE_API = true and add /api/chat (Vercel function) to call a real LLM.
const USE_API = true;

function localShopper(text) {
  const lower = text.toLowerCase();
  const budgetMatch = lower.replace(/,/g, "").match(/(\d{3,6})/);
  const budget = budgetMatch ? parseInt(budgetMatch[1], 10) : Infinity;

  const wanted = new Set();
  lower.split(/[^a-z-]+/).forEach(w => { if (aliases[w]) wanted.add(aliases[w]); });

  const scored = products
    .filter(p => p.price <= budget)
    .map(p => {
      const hits = p.tags.filter(t => wanted.has(t));
      return { p, hits, score: hits.length };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, 3);

  return { budget, wanted: [...wanted], picks: scored };
}

async function askShopper(text) {
  if (USE_API) {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });
      if (!res.ok) throw new Error("API error " + res.status);
      const data = await res.json();
      const picks = (data.picks || [])
        .map(x => ({ p: products.find(pr => pr.id === x.id), reason: x.reason }))
        .filter(x => x.p);
      return { budget: Infinity, picks };
    } catch (err) {
      console.warn("AI unavailable, using local matcher:", err);
      return localShopper(text);
    }
  }
  return localShopper(text);
}

async function handleAsk(text) {
  const box = document.getElementById("answer");
  box.innerHTML = '<p class="msg">Looking through the store...</p>';
  const result = await askShopper(text);
  box.innerHTML = "";
  if (!result.picks.length) {
    box.innerHTML = '<p class="msg">No match yet. Try adding a budget and an interest, like "gym lover under 2500".</p>';
    return;
  }
  const budgetNote = isFinite(result.budget) ? ` within ${money(result.budget)}` : "";
  const intro = document.createElement("p");
  intro.className = "msg";
  intro.textContent = `Top picks${budgetNote}:`;
  box.appendChild(intro);

  result.picks.forEach(({ p, hits, reason }) => {
    const row = document.createElement("div");
    row.className = "pick";
    row.innerHTML = `<div class="emoji">${p.emoji}</div>
      <div><strong>${p.name}</strong> (${money(p.price)})<p class="why"></p></div>`;
    row.querySelector(".why").textContent = reason || `Matches: ${hits.join(", ")}`;
    const btn = document.createElement("button");
    btn.textContent = "Add";
    btn.onclick = () => addToCart(p.id);
    row.appendChild(btn);
    box.appendChild(row);
  });
}

// ---------- Wiring ----------
document.getElementById("askForm").addEventListener("submit", e => {
  e.preventDefault();
  handleAsk(document.getElementById("askInput").value.trim());
});
document.querySelectorAll("#chips button").forEach(b => {
  b.addEventListener("click", () => {
    document.getElementById("askInput").value = b.textContent;
    handleAsk(b.textContent);
  });
});
const cartEl = document.getElementById("cart");
document.getElementById("cartBtn").onclick = () => { cartEl.classList.add("open"); cartEl.setAttribute("aria-hidden", "false"); };
document.getElementById("closeCart").onclick = () => { cartEl.classList.remove("open"); cartEl.setAttribute("aria-hidden", "true"); };
document.getElementById("checkoutBtn").onclick = () => {
  const msg = document.getElementById("orderMsg");
  if (!cart.length) { msg.textContent = "Add something to the cart first."; return; }
  cart = []; saveCart();
  msg.textContent = "Demo order placed. No payment was taken.";
};

renderGrid();
renderCart();
