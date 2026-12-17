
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
let wishlist = [];
let cat = "All";
let term = "";
let tt;
let selectedProduct = null;

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
    return value ?? fallback;
  } catch (e) {
    return fallback;
  }
}

cart = readStorage("gg-cart", {});
wishlist = readStorage("gg-wishlist", []);

if (!cart || typeof cart !== "object" || Array.isArray(cart)) cart = {};
if (!Array.isArray(wishlist)) wishlist = [];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const byId = id => products.find(p => p.id === Number(id));

/* STORAGE */

function saveCart() {
  try {
    localStorage.setItem("gg-cart", JSON.stringify(cart));
  } catch (e) {}

  drawCart();
}

function saveWishlist() {
  try {
    localStorage.setItem("gg-wishlist", JSON.stringify(wishlist));
  } catch (e) {}

  drawWishlist();
  updateWishlistCount();
}

/* TOAST */

function toast(msg) {
  const t = $("#toast");
  if (!t) return;

  t.textContent = msg;
  t.classList.add("show");

  clearTimeout(tt);

  tt = setTimeout(() => {
    t.classList.remove("show");
  }, 2000);
}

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

/* PRODUCT DESCRIPTION */

function description(p) {
  const descriptions = {
    Tech: "A useful tech gift for everyday convenience and entertainment.",
    Home: "A thoughtful addition to make any home feel more special.",
    Fitness: "A practical gift for sports, fitness and active lifestyles.",
    Books: "A lovely choice for readers, students and creative minds.",
    Treats: "A delightful treat to make someone's day sweeter.",
    Fashion: "A stylish gift that combines everyday use with elegance."
  };

  return descriptions[p.cat] || "A thoughtful gift for someone special.";
}

/* PRODUCT DETAIL */

function openProduct(id) {
  const p = byId(id);
  if (!p) return;

  selectedProduct = p;

  const modal = $("#productModal");
  const image = $("#detailImage");

  if (!modal || !image) return;

  image.replaceChildren(tile(p));

  $("#detailName").textContent = p.name;
  $("#detailPrice").textContent = money(p.price);
  $("#detailDescription").textContent = description(p);

  updateDetailWishlistButton();

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeProduct() {
  const modal = $("#productModal");
  if (!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");

  selectedProduct = null;
}

$("#closeProduct")?.addEventListener("click", closeProduct);

$("#productModal")?.addEventListener("click", e => {
  if (e.target.id === "productModal") closeProduct();
});

/* WISHLIST */

function isWishlisted(id) {
  return wishlist.includes(Number(id));
}

function updateWishlistCount() {
  const count = $("#wishlistCount");
  if (count) count.textContent = wishlist.length;
}

function updateDetailWishlistButton() {
  const button = $("#detailWishlist");
  if (!button || !selectedProduct) return;

  button.textContent = isWishlisted(selectedProduct.id)
    ? "♥ Saved to Wishlist"
    : "♡ Add to Wishlist";
}

function toggleWishlist(id) {
  id = Number(id);

  if (!byId(id)) return;

  if (isWishlisted(id)) {
    wishlist = wishlist.filter(x => x !== id);
    toast("Removed from wishlist");
  } else {
    wishlist.push(id);
    toast("Added to wishlist ♥");
  }

  saveWishlist();

  if (selectedProduct && selectedProduct.id === id) {
    updateDetailWishlistButton();
  }
}

function wishlistCard(p) {
  const c = el("div", "card");

  const image = tile(p);
  image.addEventListener("click", () => openProduct(p.id));

  const name = el("h3", "", p.name);
  name.style.cursor = "pointer";
  name.addEventListener("click", () => openProduct(p.id));

  const price = el("p", "price", money(p.price));

  const details = el("button", "add", "View Details");
  details.type = "button";
  details.onclick = () => openProduct(p.id);

  const remove = el("button", "wishlist-action", "♥ Remove");
  remove.type = "button";
  remove.onclick = () => toggleWishlist(p.id);

  c.append(image, name, price, details, remove);

  return c;
}

function drawWishlist() {
  const grid = $("#wishlistGrid");
  if (!grid) return;

  grid.replaceChildren();

  const items = wishlist
    .map(id => byId(id))
    .filter(Boolean);

  if (!items.length) {
    grid.append(
      el("p", "empty", "Your wishlist is waiting for some love. ♡")
    );
    return;
  }

  items.forEach(p => grid.append(wishlistCard(p)));
}

$("#wishlistBtn")?.addEventListener("click", () => {
  $("#wishlist")?.scrollIntoView({ behavior: "smooth" });
});

/* PRODUCT CARD */

function card(p, why) {
  const c = el("div", "card");

  const image = tile(p);
  image.style.cursor = "pointer";
  image.addEventListener("click", () => openProduct(p.id));

  const name = el("h3", "", p.name);
  name.style.cursor = "pointer";
  name.addEventListener("click", () => openProduct(p.id));

  const price = el("p", "price", money(p.price));

  const details = el("button", "detail-btn", "View Details");
  details.type = "button";
  details.onclick = () => openProduct(p.id);

  const actions = el("div", "product-actions");

  const addButton = el("button", "add", "Add to Cart");
  addButton.type = "button";
  addButton.onclick = () => add(p.id);

  const wishButton = el(
    "button",
    "wishlist-action",
    isWishlisted(p.id) ? "♥" : "♡"
  );

  wishButton.type = "button";
  wishButton.setAttribute("aria-label", "Toggle wishlist");

  wishButton.onclick = () => toggleWishlist(p.id);

  actions.append(addButton, wishButton);

  c.append(image, name, price);

  if (why) c.append(el("p", "why", why));

  c.append(details, actions);

  return c;
}

/* CART */

function add(id) {
  const p = byId(id);
  if (!p) return;

  cart[id] = (Number(cart[id]) || 0) + 1;

  saveCart();
  toast(p.name + " added to cart");
}

function drawCart() {
  const list = $("#cartItems");
  if (!list) return;

  list.replaceChildren();

  let total = 0;
  let count = 0;

  Object.entries(cart).forEach(([id, quantity]) => {
    const p = byId(id);
    const n = Number(quantity);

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

    qty.append(minus, el("span", "", String(n)), plus);
    li.append(info, qty);
    list.append(li);
  });

  if (!count) {
    list.append(
      el("li", "empty", "Your cart is empty. Add a gift from the shop.")
    );
  }

  if ($("#cartTotal")) $("#cartTotal").textContent = money(total);
  if ($("#cartCount")) $("#cartCount").textContent = count;
}

function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, quantity]) => {
    const p = byId(id);
    return p ? sum + p.price * Number(quantity) : sum;
  }, 0);
}

/* PRODUCT GRID */

function drawGrid() {
  const grid = $("#grid");
  if (!grid) return;

  grid.replaceChildren();

  const list = products.filter(p =>
    (cat === "All" || p.cat === cat) &&
    p.name.toLowerCase().includes(term)
  );

  if (!list.length) {
    grid.append(
      el("p", "empty", "No products match. Try another word or category.")
    );
    return;
  }

  list.forEach(p => grid.append(card(p)));
}

/* CATEGORIES */

function drawCats() {
  const box = $("#cats");
  if (!box) return;

  box.replaceChildren();

  ["All", ...new Set(products.map(p => p.cat))].forEach(c => {
    const button = el("button", c === cat ? "on" : "", c);

    button.type = "button";

    button.onclick = () => {
      cat = c;
      drawCats();
      drawGrid();
    };

    box.append(button);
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
  perfume: "fashion"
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
    .map(p => ({
      p,
      hits: p.tags.filter(t => want.has(t))
    }))
    .filter(x => x.hits.length)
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

  out.replaceChildren(el("p", "think", "Finding the best gifts"));

  let picks = [];

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: text })
    });

    if (!response.ok) throw new Error("AI unavailable");

    const data = await response.json();

    picks = (Array.isArray(data.picks) ? data.picks : [])
      .map(x => ({
        p: byId(x.id),
        why: x.reason || "Recommended for you"
      }))
      .filter(x => x.p);

  } catch (e) {
    picks = local(text);
  }

  out.replaceChildren();

  if (!picks.length) {
    out.append(
      el("p", "empty", 'No match yet. Try "gym lover under 2500".')
    );
    return;
  }

  out.append(el("p", "lead", "Top picks for you"));

  const row = el("div", "picks");

  picks.forEach(x => row.append(card(x.p, x.why)));

  out.append(row);
}

/* CHECKOUT */

function openCheckout() {
  if (!Object.values(cart).some(n => Number(n) > 0)) {
    toast("Your cart is empty");
    return;
  }

  const modal = $("#checkoutModal");
  if (!modal) return;

  drawCheckoutSummary();

  $("#checkoutMessage").textContent = "";

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  const modal = $("#checkoutModal");
  if (!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

function drawCheckoutSummary() {
  const box = $("#checkoutItems");
  if (!box) return;

  box.replaceChildren();

  Object.entries(cart).forEach(([id, quantity]) => {
    const p = byId(id);
    if (!p) return;

    const row = el("div", "checkout-item");

    row.append(
      el("span", "", p.name + " × " + quantity),
      el("strong", "", money(p.price * quantity))
    );

    box.append(row);
  });

  if ($("#checkoutTotal")) {
    $("#checkoutTotal").textContent = money(cartTotal());
  }
}

$("#checkoutBtn")?.addEventListener("click", openCheckout);

$("#closeCheckout")?.addEventListener("click", closeCheckout);

$("#checkoutModal")?.addEventListener("click", e => {
  if (e.target.id === "checkoutModal") closeCheckout();
});

$("#checkoutForm")?.addEventListener("submit", e => {
  e.preventDefault();

  const form = e.currentTarget;

  if (!form.reportValidity()) return;

  if (!Object.values(cart).some(n => Number(n) > 0)) {
    $("#checkoutMessage").textContent = "Your cart is empty.";
    return;
  }

  const customer = {
    name: $("#customerName").value.trim(),
    phone: $("#customerPhone").value.trim(),
    city: $("#customerCity").value.trim(),
    address: $("#customerAddress").value.trim(),
    payment: $("#paymentMethod").value
  };

  const order = {
    orderNumber: "GG-" + Date.now(),
    customer,
    items: Object.entries(cart).map(([id, quantity]) => {
      const p = byId(id);

      return p ? {
        id: p.id,
        name: p.name,
        price: p.price,
        quantity: Number(quantity)
      } : null;
    }).filter(Boolean),
    total: cartTotal(),
    date: new Date().toISOString()
  };

  try {
    const oldOrders = readStorage("gg-demo-orders", []);
    const orders = Array.isArray(oldOrders) ? oldOrders : [];

    orders.push(order);

    localStorage.setItem("gg-demo-orders", JSON.stringify(orders));
  } catch (error) {
    console.warn("Demo order could not be saved locally.");
  }

  cart = {};
  saveCart();

  wishlist = wishlist.filter(id => byId(id));
  saveWishlist();

  form.reset();

  $("#checkoutMessage").textContent =
    "Thank you! Your demo order " + order.orderNumber + " has been placed.";

  toast("Demo order placed successfully!");

  setTimeout(() => {
    closeCheckout();
    $("#orderMsg").textContent =
      "Demo order placed. No payment was taken.";
  }, 2200);
});

/* CART PANEL */

const panel = $("#cart");

$("#cartBtn")?.addEventListener("click", () => {
  if (!panel) return;

  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
});

$("#closeCart")?.addEventListener("click", () => {
  if (!panel) return;

  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
});

/* SEARCH */

$("#search")?.addEventListener("input", e => {
  term = e.target.value.trim().toLowerCase();
  drawGrid();
});

/* AI FORM */

$("#askForm")?.addEventListener("submit", e => {
  e.preventDefault();
  ask($("#askInput").value.trim());
});

document.querySelectorAll("#examples button").forEach(button => {
  button.addEventListener("click", () => {
    const input = $("#askInput");
    if (!input) return;

    input.value = button.textContent;
    ask(button.textContent);
  });
});

/* ESCAPE KEY */

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeProduct();
    closeCheckout();

    if (panel) {
      panel.classList.remove("open");
      panel.setAttribute("aria-hidden", "true");
    }
  }
});

/* LOAD PRODUCTS */

async function loadProducts() {
  const grid = $("#grid");

  try {
    const response = await fetch("products.json");

    if (!response.ok) throw new Error("Products could not load");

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

    wishlist = wishlist
      .map(Number)
      .filter(id => products.some(p => p.id === id));

    drawCats();
    drawGrid();
    drawCart();
    drawWishlist();
    updateWishlistCount();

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
