
"use strict";

/* GIFTGURU — APP.JS */

const STORAGE = {
  cart: "gg-cart",
  wishlist: "gg-wishlist",
  orders: "gg-demo-orders"
};

let products = [];
let cart = [];
let wishlist = [];
let activeProduct = null;
let selectedCategory = "All";
let eventsInitialized = false;

const $ = (selector) => document.querySelector(selector);
const money = (value) => "Rs. " + Number(value || 0).toLocaleString("en-PK");

function readStorage(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("GiftGuru storage unavailable:", error);
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function byId(id) {
  return products.find((product) => String(product.id) === String(id));
}

function getPrice(product) {
  return Number(product?.price || product?.amount || 0);
}

function getCategory(product) {
  return product?.category || product?.cat || product?.type || "Gifts";
}

function getImage(product) {
  return product?.image || product?.img || "";
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.innerHTML = `
    <span class="toast-icon">✓</span>
    <span class="toast-message">${escapeHTML(message)}</span>
  `;

  toast.classList.remove("show");
  void toast.offsetWidth;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}

function productImage(product, className = "", eager = false) {
  const image = getImage(product);
  const src = image
    ? (/^(https?:\/\/|data:|\/)/i.test(image) ? image : "./" + image.replace(/^\.?\//, ""))
    : "https://placehold.co/600x500/f8f5ef/49382f?text=GiftGuru";

  return `<div class="product-image ${className}">
    <img src="${escapeHTML(src)}" alt="${escapeHTML(product?.name || "Gift product")}"
      loading="${eager ? "eager" : "lazy"}"
      onerror="this.onerror=null;this.src='https://placehold.co/600x500/f8f5ef/49382f?text=GiftGuru';">
  </div>`;
}

function productCard(product, reason = "") {
  if (!product) return "";
  const id = escapeHTML(product.id);
  const liked = wishlist.some((item) => String(item.id) === String(product.id));

  return `<article class="product-card">
    <div class="product-card-image" data-detail="${id}">
      ${productImage(product)}
      ${product.badge ? `<span class="product-badge">${escapeHTML(product.badge)}</span>` : ""}
      <button class="wishlist-action${liked ? " active" : ""}" type="button"
        data-wishlist="${id}" aria-label="${liked ? "Remove from wishlist" : "Add to wishlist"}"
        aria-pressed="${liked}">♡</button>
    </div>
    <div class="product-info">
      <span class="product-category">${escapeHTML(getCategory(product))}</span>
      <h3 data-detail="${id}">${escapeHTML(product.name || "Gift Product")}</h3>
      ${reason ? `<p class="ai-reason">${escapeHTML(reason)}</p>` : ""}
      <p class="product-description">${escapeHTML(product.description || "A thoughtful gift for someone special.")}</p>
      <div class="product-price"><strong>${money(getPrice(product))}</strong>
        ${product.originalPrice ? `<del>${money(product.originalPrice)}</del>` : ""}
      </div>
      <div class="product-actions">
        <button class="add-cart" type="button" data-add="${id}">Add to Cart</button>
        <button class="view-btn" type="button" data-detail="${id}" aria-label="View product details">View</button>
      </div>
    </div>
  </article>`;
}

/* PRODUCTS, SEARCH AND CATEGORIES */

function getFilteredProducts() {
  const query = ($("#search")?.value || "").toLowerCase().trim();

  return products.filter((product) => {
    const category = String(getCategory(product));
    const categoryMatch = selectedCategory === "All" ||
      category.toLowerCase() === selectedCategory.toLowerCase();

    const searchable = [
      product.name, getCategory(product), product.description,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    return categoryMatch && searchable.includes(query);
  });
}

function renderProducts() {
  const grid = $("#grid");
  if (!grid) return;
  const filtered = getFilteredProducts();

  grid.innerHTML = filtered.length
    ? filtered.map((product) => productCard(product)).join("")
    : `<div class="empty-state"><h3>No gifts found</h3><p>Try another search or category.</p></div>`;
}

function renderCategories() {
  const container = $("#cats");
  if (!container) return;

  const categories = ["All", ...new Set(products.map(getCategory).filter(Boolean))];
  container.innerHTML = categories.map((category) => `
    <button type="button" class="category-btn ${category === selectedCategory ? "active" : ""}"
      data-category="${escapeHTML(category)}" aria-pressed="${category === selectedCategory}">
      ${escapeHTML(category)}
    </button>`).join("");
}

/* CART */

function addToCart(id) {
  const product = byId(id);
  if (!product) return;

  const existing = cart.find((item) => String(item.id) === String(id));
  if (existing) existing.quantity = Math.max(1, Number(existing.quantity) || 1) + 1;
  else cart.push({ id: product.id, quantity: 1 });

  saveStorage(STORAGE.cart, cart);
  renderCart();
  showToast("Added to Cart");
}

function changeQuantity(id, amount) {
  const item = cart.find((entry) => String(entry.id) === String(id));
  if (!item) return;

  item.quantity = Math.max(0, Number(item.quantity) || 0) + amount;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => String(entry.id) !== String(id));
  }
  saveStorage(STORAGE.cart, cart);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => String(item.id) !== String(id));
  saveStorage(STORAGE.cart, cart);
  renderCart();
  showToast("Item removed from cart.");
}

function cartTotal() {
  return cart.reduce((total, item) => {
    const product = byId(item.id);
    return total + (product ? getPrice(product) * Math.max(0, Number(item.quantity) || 0) : 0);
  }, 0);
}

function renderCart() {
  cart = cart.filter((item) => byId(item.id));
  const count = cart.reduce((total, item) => total + Math.max(0, Number(item.quantity) || 0), 0);

  if ($("#cartCount")) $("#cartCount").textContent = count;
  if ($("#cartTotal")) $("#cartTotal").textContent = money(cartTotal());

  const container = $("#cartItems");
  if (!container) {
    saveStorage(STORAGE.cart, cart);
    return;
  }

  if (!cart.length) {
    container.innerHTML = `<div class="empty-state"><h3>Your cart is empty</h3><p>Discover something special for someone you love.</p></div>`;
    saveStorage(STORAGE.cart, cart);
    return;
  }

  container.innerHTML = cart.map((item) => {
    const product = byId(item.id);
    return `<div class="cart-item">
      ${productImage(product)}
      <div class="cart-item-info">
        <h3>${escapeHTML(product.name)}</h3><p>${money(getPrice(product))}</p>
        <div class="quantity-control">
          <button type="button" data-minus="${escapeHTML(item.id)}">−</button>
          <span>${Math.max(1, Number(item.quantity) || 1)}</span>
          <button type="button" data-plus="${escapeHTML(item.id)}">+</button>
          <button type="button" data-remove="${escapeHTML(item.id)}">Remove</button>
        </div>
      </div>
    </div>`;
  }).join("");

  saveStorage(STORAGE.cart, cart);
}

/* WISHLIST */

function toggleWishlist(id) {
  const product = byId(id);
  if (!product) return;

  const exists = wishlist.some((item) => String(item.id) === String(id));
  wishlist = exists
    ? wishlist.filter((item) => String(item.id) !== String(id))
    : [...wishlist, { id: product.id }];

  saveStorage(STORAGE.wishlist, wishlist);
  renderWishlist();
  renderProducts();
  showToast(exists ? "Removed from Wishlist" : "Added to Wishlist");
}

function renderWishlist() {
  wishlist = wishlist.filter((item) => byId(item.id));
  if ($("#wishlistCount")) $("#wishlistCount").textContent = wishlist.length;

  const grid = $("#wishlistGrid");
  if (!grid) {
    saveStorage(STORAGE.wishlist, wishlist);
    return;
  }

  grid.innerHTML = wishlist.length
    ? wishlist.map((item) => productCard(byId(item.id))).join("")
    : `<div class="empty-state"><h3>Your wishlist is empty ♡</h3><p>Save your favourite gifts here.</p></div>`;

  saveStorage(STORAGE.wishlist, wishlist);
}

/* PRODUCT DETAILS AND PANELS */

function openProduct(id) {
  const product = byId(id);
  const modal = $("#productModal");
  if (!product || !modal) return;

  activeProduct = product;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  if ($("#detailImage")) $("#detailImage").innerHTML = productImage(product, "detail-product-image", true);
  if ($("#detailName")) $("#detailName").textContent = product.name || "Gift Product";
  if ($("#detailPrice")) $("#detailPrice").textContent = money(getPrice(product));
  if ($("#detailDescription")) $("#detailDescription").textContent =
    product.description || "A thoughtful gift for someone special.";
}

function closeProduct() {
  $("#productModal")?.classList.remove("open");
  $("#productModal")?.setAttribute("aria-hidden", "true");
  activeProduct = null;
}

function openCart() {
  $("#cart")?.classList.add("open");
  $("#cart")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
  $("#cart")?.classList.remove("open");
  $("#cart")?.setAttribute("aria-hidden", "true");
}

function openCheckout() {
  if (!cart.length) return showToast("Your cart is empty!");

  if ($("#checkoutItems")) {
    $("#checkoutItems").innerHTML = cart.map((item) => {
      const product = byId(item.id);
      if (!product) return "";
      return `<p>${escapeHTML(product.name)} × ${item.quantity} — ${money(getPrice(product) * item.quantity)}</p>`;
    }).join("");
  }

  if ($("#checkoutTotal")) $("#checkoutTotal").textContent = money(cartTotal());
  if ($("#checkoutMessage")) $("#checkoutMessage").textContent = "";
  closeCart();
  $("#checkoutModal")?.classList.add("open");
  $("#checkoutModal")?.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  $("#checkoutModal")?.classList.remove("open");
  $("#checkoutModal")?.setAttribute("aria-hidden", "true");
}

function placeOrder(event) {
  event.preventDefault();
  if (!cart.length) return showToast("Your cart is empty!");

  const name = $("#customerName")?.value.trim() || "";
  const phone = $("#customerPhone")?.value.trim() || "";
  const city = $("#customerCity")?.value.trim() || "";
  const address = $("#customerAddress")?.value.trim() || "";
  const payment = $("#paymentMethod")?.value || "";

  if (!name || !phone || !city || !address) {
    if ($("#checkoutMessage")) $("#checkoutMessage").textContent = "Please complete all required fields.";
    return;
  }

  const order = {
    orderId: "GG-" + Date.now(), customer: name, phone, city, address, payment,
    items: cart.map((item) => ({ ...item, name: byId(item.id)?.name || "Gift product" })),
    total: cartTotal(), date: new Date().toISOString()
  };

  const orders = readStorage(STORAGE.orders);
  orders.push(order);
  saveStorage(STORAGE.orders, orders);
  cart = [];
  saveStorage(STORAGE.cart, cart);
  renderCart();

  if ($("#checkoutMessage")) {
    $("#checkoutMessage").textContent =
      "Thank you! Your demo order has been placed successfully. Order ID: " + order.orderId;
  }
  $("#checkoutForm")?.reset();
  showToast("Demo order placed successfully!");
  setTimeout(closeCheckout, 3500);
}

/* AI GIFT FINDER */

function localGiftSuggestions(query) {
  const words = String(query).toLowerCase().split(/\s+/).filter((word) => word.length > 2);

  return products.map((product) => {
    const text = [
      product.name, getCategory(product), product.description,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    return { product, score: words.reduce((score, word) => score + (text.includes(word) ? 1 : 0), 0) };
  }).filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.product);
}

async function findGift(query) {
  const answer = $("#answer");
  if (!answer) return;

  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) {
    answer.textContent = "Please describe who the gift is for and your budget.";
    return;
  }

  answer.innerHTML = '<p class="think">Finding thoughtful gift ideas...</p>';
  let picks = [];

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: cleanQuery })
    });

    if (!response.ok) throw new Error("AI request failed: " + response.status);
    const data = await response.json();

    picks = (Array.isArray(data.picks) ? data.picks : [])
      .map((item) => ({ product: byId(item.id), reason: item.reason || "" }))
      .filter((item) => item.product);
  } catch (error) {
    console.warn("AI unavailable; using local suggestions:", error);
    picks = localGiftSuggestions(cleanQuery).map((product) => ({ product, reason: "" }));
  }

  if (!picks.length) {
    answer.textContent = "No exact match yet. Try adding a budget and an interest, like gym lover under 2500.";
    return;
  }

  answer.innerHTML = `<p class="ai-lead">GiftGuru picks for you</p>
    <div class="grid ai-grid">${picks.map((item) => productCard(item.product, item.reason)).join("")}</div>`;
}

/* MOBILE MENU AND SEARCH */

function setMenu(open) {
  const button = $("#mobileMenuBtn");
  const panel = $("#mobileMenuPanel");
  if (!button || !panel) return;

  panel.classList.toggle("open", open);
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  button.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
  if (window.lucide) window.lucide.createIcons();
}

function setSearchPanel(open) {
  const panel = $("#mobileSearchPanel");
  if (!panel) return;
  panel.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
  if (open) $("#mobileSearchInput")?.focus();
}

function applyShopSearch(value, scroll = false) {
  const input = $("#search");
  if (!input) return;
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  if (scroll) $("#shop")?.scrollIntoView({ behavior: "smooth" });
}

/* EVENT SETUP — RUNS BEFORE PRODUCTS LOAD */

function setupEvents() {
  if (eventsInitialized) return;
  eventsInitialized = true;

  $("#search")?.addEventListener("input", renderProducts);

  $("#cats")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    renderCategories();
    renderProducts();
  });

  $("#cartBtn")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  $("#wishlistBtn")?.addEventListener("click", () => $("#wishlist")?.scrollIntoView({ behavior: "smooth" }));
  $("#closeProduct")?.addEventListener("click", closeProduct);
  $("#closeCheckout")?.addEventListener("click", closeCheckout);
  $("#checkoutBtn")?.addEventListener("click", openCheckout);
  $("#checkoutForm")?.addEventListener("submit", placeOrder);

  $("#detailAdd")?.addEventListener("click", () => {
    if (!activeProduct) return;
    addToCart(activeProduct.id);
    closeProduct();
  });

  $("#detailWishlist")?.addEventListener("click", () => {
    if (activeProduct) toggleWishlist(activeProduct.id);
  });

  $("#askForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = $("#askInput")?.value.trim() || "";
    if (query) findGift(query);
  });

  $("#examples")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-prompt]");
    if (!button) return;
    if ($("#askInput")) $("#askInput").value = button.dataset.prompt;
    findGift(button.dataset.prompt);
  });

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (add) return addToCart(add.dataset.add);

    const aiAdd = event.target.closest("[data-ai-add]");
    if (aiAdd) return addToCart(aiAdd.dataset.aiAdd);

    const heart = event.target.closest("[data-wishlist]");
    if (heart) return toggleWishlist(heart.dataset.wishlist);

    const detail = event.target.closest("[data-detail]");
    if (detail) return openProduct(detail.dataset.detail);

    const plus = event.target.closest("[data-plus]");
    if (plus) return changeQuantity(plus.dataset.plus, 1);

    const minus = event.target.closest("[data-minus]");
    if (minus) return changeQuantity(minus.dataset.minus, -1);

    const remove = event.target.closest("[data-remove]");
    if (remove) removeFromCart(remove.dataset.remove);
  });

  $("#productModal")?.addEventListener("click", (event) => {
    if (event.target.id === "productModal") closeProduct();
  });

  $("#checkoutModal")?.addEventListener("click", (event) => {
    if (event.target.id === "checkoutModal") closeCheckout();
  });

  $("#mobileMenuBtn")?.addEventListener("click", () => {
    setMenu(!$("#mobileMenuPanel")?.classList.contains("open"));
  });

  $("#mobileMenuPanel")?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  $("#mobileSearchBtn")?.addEventListener("click", () => setSearchPanel(true));
  $("#closeMobileSearch")?.addEventListener("click", () => setSearchPanel(false));

  ["headerSearch", "mobileMenuSearch", "mobileSearchInput"].forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener("input", () => applyShopSearch(input.value.trim()));
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      applyShopSearch(input.value.trim(), true);
      setMenu(false);
      setSearchPanel(false);
    });
  });

  document.querySelectorAll("[data-search]").forEach((button) => {
    button.addEventListener("click", () => {
      const text = button.dataset.search;
      const ask = $("#askInput");
      setSearchPanel(false);
      if (!ask) return;
      ask.value = text;
      findGift(text);
      $("#ai-shopper")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-ai-prompt]").forEach((tile) => {
    tile.addEventListener("click", () => {
      const text = tile.dataset.aiPrompt;
      const input = $("#askInput");
      if (!input) return;
      input.value = text;
      findGift(text);
      $("#ai-shopper")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const chip = [...document.querySelectorAll("#cats button")]
        .find((button) => button.textContent.trim() === link.dataset.filter);
      chip?.click();
      $("#shop")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  $("#newsletterForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast("Thanks! This is a demo form, so no email was saved.");
    event.target.reset();
  });

  const footerCartLink = $("#footerCartLink");
  const cartButton = $("#cartBtn");
  if (footerCartLink && cartButton) {
    footerCartLink.addEventListener("click", (event) => {
      event.preventDefault();
      cartButton.click();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProduct();
      closeCheckout();
      closeCart();
      setMenu(false);
      setSearchPanel(false);
    }
  });
}

/* LOAD PRODUCT DATA */

async function loadProducts() {
  const grid = $("#grid");

  try {
    const response = await fetch("./products.json");
    if (!response.ok) throw new Error("Could not load products.json (HTTP " + response.status + ")");

    const data = await response.json();
    products = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : []);
    if (!products.length) throw new Error("No products found in products.json.");

    cart = readStorage(STORAGE.cart);
    wishlist = readStorage(STORAGE.wishlist);

    renderCategories();
    renderProducts();
    renderCart();
    renderWishlist();
  } catch (error) {
    console.error("GiftGuru:", error);
    if (grid) {
      grid.innerHTML = `<div class="empty-state">
        <h3>Unable to load products</h3>
        <p>Please check that products.json exists and contains valid product data.</p>
      </div>`;
    }
  }
}

/* START APP: EVENTS ARE REGISTERED BEFORE FETCH */

setupEvents();
loadProducts();

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) window.lucide.createIcons();
});

// GiftGuru - Supabase product connection
async function loadSupabaseProducts() {
  try {
    const { data, error } = await supabaseClient
      .from("products")
      .select("*")
      .eq("is_active", true);

    if (error) throw error;

    console.log("Supabase products loaded:", data);
    return data || [];
  } catch (error) {
    console.error("Supabase error:", error.message);
    return [];
  }
}
