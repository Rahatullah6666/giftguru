
const $ = s => document.querySelector(s);

const money = n => "Rs " + Number(n).toLocaleString("en-US");

const tints = {
  Tech: "#E3EAFF",
  Home: "#FFF0D9",
  Fitness: "#DDF5E6",
  Books: "#F3E4FB",
  Treats: "#FFE4E1",
  Fashion: "#E0F3F7"
};

let products = [];
let cart = {};
let cat = "All";
let term = "";
let tt;

try {
  cart = JSON.parse(localStorage.getItem("gg-cart") || "{}");
  if (!cart || typeof cart !== "object" || Array.isArray(cart)) cart = {};
} catch (e) {
  cart = {};
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const byId = id => products.find(p => p.id === id);

/* PRODUCT IMAGE */

function tile(p) {
  const t = el("div", "tile");
  t.style.background = tints[p.cat] || "#F3EAE1";

  const fallback = () => {
    t.replaceChildren();
    t.textContent = p.emoji || "🎁";
  };

  const imagePath = p.image || p.img;

  if (imagePath) {
    const img = new Image();
    img.alt = p.name || "Gift product";
    img.loading = "lazy";
    img.onerror = fallback;
    img.src = imagePath;
    t.replaceChildren(img);
  } else {
    fallback();
  }

  return t;
}

/* PRODUCT CARD */

function card(p, why) {
  const c = el("div", "card");

  c.append(
    tile(p),
    el("h3", "", p.name),
    el("p", "price", money(p.price))
  );

  if (why) {
    c.append(el("p", "why", why));
  }

  const b = el("button", "add", "Add to cart");
  b.type = "button";
  b.onclick = () => add(p.id);

  c.append(b);

  return c;
}

/* TOAST MESSAGE */

function toast(msg) {
  const t = $("#toast");
  if (!t) return;

  t.textContent = msg;
  t.classList.add("show");

  clearTimeout(tt);

  tt = setTimeout(() => {
    t.classList.remove("show");
  }, 1800);
}

/* CART */

function saveCart() {
  try {
    localStorage.setItem("gg-cart", JSON.stringify(cart));
  } catch (e) {}

  drawCart();
}

function add(id) {
  const p = byId(id);
  if (!p) return;

  cart[id] = (cart[id] || 0) + 1;

  saveCart();
  toast(p.name + " added to cart");
}

function drawCart() {
  const list = $("#cartItems");
  if (!list) return;

  list.replaceChildren();

  let total = 0;
  let count = 0;

  Object.entries(cart).forEach(([id, n]) => {
    const p = byId(Number(id));

    if (!p || !Number.isInteger(n) || n <= 0) return;

    total += p.price * n;
    count += n;

    const li = el("li");
    const info = el("div");
    const qty = el("div", "qty");

    info.append(
      el("strong", "", p.name),
      el("small", "", money(p.price))
    );

    const minus = el("button", "", "−");
    const plus = el("button", "", "+");

    minus.type = "button";
    plus.type = "button";

    minus.setAttribute("aria-label", "Remove one");
    plus.setAttribute("aria-label", "Add one");

    minus.onclick = () => {
      if (cart[id] > 1) {
        cart[id]--;
      } else {
        delete cart[id];
      }

      saveCart();
    };

    plus.onclick = () => {
      cart[id]++;
      saveCart();
    };

    qty.append(
      minus,
      el("span", "", String(n)),
      plus
    );

    li.append(info, qty);
    list.append(li);
  });

  if (!count) {
    list.append(
      el("li", "empty", "Your cart is empty. Add a gift from the shop.")
    );
  }

  const totalEl = $("#cartTotal");
  const countEl = $("#cartCount");

  if (totalEl) totalEl.textContent = money(total);
  if (countEl) countEl.textContent = count;
}

/* PRODUCT GRID */

function drawGrid() {
  const g = $("#grid");
  if (!g) return;

  g.replaceChildren();

  const list = products.filter(p =>
    (cat === "All" || p.cat === cat) &&
    p.name.toLowerCase().includes(term)
  );

  if (!list.length) {
    g.append(
      el("p", "empty", "No products match. Try another word or category.")
    );
    return;
  }

  list.forEach(p => g.append(card(p)));
}

/* CATEGORY FILTER */

function drawCats() {
  const box = $("#cats");
  if (!box) return;

  box.replaceChildren();

  ["All", ...new Set(products.map(p => p.cat))].forEach(c => {
    const b = el("button", c === cat ? "on" : "", c);

    b.type = "button";

    b.onclick = () => {
      cat = c;
      drawCats();
      drawGrid();
    };

    box.append(b);
  });
}

/* AI GIFT FINDER */

const alias = {
  papa: "dad",
  abbu: "dad",
  father: "dad",
  dad: "dad",
  mama: "mom",
  ammi: "mom",
  mom: "mom",
  mother: "mom",
  behen: "women",
  sister: "women",
  bhai: "men",
  brother: "men",
  cricket: "cricket",
  gym: "gym",
  fitness: "fitness",
  student: "student",
  padhai: "study",
  study: "study",
  kitab: "books",
  kitabein: "books",
  books: "books",
  candle: "candles",
  candles: "candles",
  music: "music",
  tech: "tech",
  sweet: "sweet",
  chocolate: "sweet",
  dost: "friends",
  friend: "friends",
  friends: "friends",
  travel: "travel",
  yoga: "yoga",
  football: "football",
  eid: "eid",
  family: "family",
  office: "office",
  reading: "reading",
  watch: "watch",
  gadgets: "gadgets",
  luxury: "luxury",
  perfume: "fashion",
  wallet: "fashion",
  backpack: "travel"
};

function local(text) {
  const low = text.toLowerCase().replace(/,/g, "");

  const budgetMatch = low.match(/\d{3,6}/);
  const max = budgetMatch ? Number(budgetMatch[0]) : Infinity;

  const words = low.split(/[^a-z]+/);

  const want = new Set(
    words.map(w => alias[w] || w).filter(Boolean)
  );

  return products
    .filter(p => p.price <= max)
    .map(p => {
      const hits = p.tags.filter(t =>
        want.has(t) || want.has(alias[t])
      );

      return { p, hits };
    })
    .filter(x => x.hits.length > 0)
    .sort((a, b) =>
      b.hits.length - a.hits.length ||
      a.p.price - b.p.price
    )
    .slice(0, 3)
    .map(x => ({
      p: x.p,
      why: "Matches: " + x.hits.join(", ")
    }));
}

async function ask(text) {
  const out = $("#answer");
  if (!out || !text) return;

  out.replaceChildren(
    el("p", "think", "Finding the best gifts")
  );

  let picks = [];

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: text })
    });

    if (!r.ok) throw new Error("AI unavailable");

    const data = await r.json();

    picks = (Array.isArray(data.picks) ? data.picks : [])
      .map(x => ({
        p: byId(Number(x.id)),
        why: x.reason || "Recommended for you"
      }))
      .filter(x => x.p);

  } catch (e) {
    picks = local(text);
  }

  out.replaceChildren();

  if (!picks.length) {
    out.append(
      el(
        "p",
        "empty",
        'No match yet. Try "gym lover under 2500" or "gift for dad".'
      )
    );
    return;
  }

  out.append(el("p", "lead", "Top picks for you"));

  const row = el("div", "picks");

  picks.forEach(x => {
    row.append(card(x.p, x.why));
  });

  out.append(row);
}

/* EVENT LISTENERS */

const askForm = $("#askForm");

if (askForm) {
  askForm.addEventListener("submit", e => {
    e.preventDefault();
    ask($("#askInput").value.trim());
  });
}

document.querySelectorAll("#examples button").forEach(b => {
  b.addEventListener("click", () => {
    const input = $("#askInput");
    if (!input) return;

    input.value = b.textContent;
    ask(b.textContent);
  });
});

const search = $("#search");

if (search) {
  search.addEventListener("input", e => {
    term = e.target.value.trim().toLowerCase();
    drawGrid();
  });
}

/* CART PANEL */

const panel = $("#cart");

const cartBtn = $("#cartBtn");
const closeCart = $("#closeCart");

if (cartBtn && panel) {
  cartBtn.onclick = () => {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
  };
}

if (closeCart && panel) {
  closeCart.onclick = () => {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
  };
}

/* CHECKOUT */

const checkoutBtn = $("#checkoutBtn");

if (checkoutBtn) {
  checkoutBtn.onclick = () => {
    const msg = $("#orderMsg");
    if (!msg) return;

    if (!Object.values(cart).some(n => n > 0)) {
      msg.textContent = "Add something to the cart first.";
      return;
    }

    cart = {};
    saveCart();

    msg.textContent = "Demo order placed. No payment was taken.";
  };
}

/* LOAD PRODUCTS */

async function loadProducts() {
  const grid = $("#grid");

  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Products could not load");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid products data");
    }

    products = data.filter(p =>
      p &&
      Number.isFinite(Number(p.id)) &&
      p.name &&
      Number.isFinite(Number(p.price)) &&
      Array.isArray(p.tags)
    );

    drawCats();
    drawGrid();
    drawCart();

  } catch (error) {
    if (grid) {
      grid.replaceChildren(
        el("p", "empty", "Could not load products. Refresh the page.")
      );
    }

    console.error("GiftGuru loading error:", error);
  }
}

loadProducts();
