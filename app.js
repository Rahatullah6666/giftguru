
"use strict";

/* =========================================
   GIFTGURU — COMPLETE APP.JS
   Compatible with supplied index.html
========================================= */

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

const $ = (selector) => document.querySelector(selector);

const money = (amount) =>
  "Rs. " + Number(amount || 0).toLocaleString("en-PK");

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
  } catch {
    /* storage unavailable */
  }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function byId(id) {
  return products.find(
    product => String(product.id) === String(id)
  );
}

function getPrice(product) {
  return Number(product.price || product.amount || 0);
}

function getCategory(product) {
  return product.category || product.cat || product.type || "Gifts";
}

function getImage(product) {
  return product.image || product.img || "";
}

const ICONS = {
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>'
};

function icon(name, size = 20) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function productImage(product, className = "", eager = false) {
  const image = getImage(product);

  const safeImage = /^(https?:\/\/|data:|\/)/i.test(image)
    ? image
    : "./" + image.replace(/^\.?\//, "");

  return `
    <div class="product-image ${className}">
      <img
        src="${escapeHTML(safeImage)}"
        alt="${escapeHTML(product.name || "Gift product")}"
        loading="${eager ? "eager" : "lazy"}"
        onerror="this.onerror=null;this.src='https://placehold.co/600x500/f8f5ef/49382f?text=GiftGuru';"
      >
    </div>
  `;
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.innerHTML = icon("check", 20) + "<span></span>";
  toast.querySelector("span").textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* ---------- PRODUCT CARDS ---------- */

function productCard(product, reason = "") {
  const id = escapeHTML(product.id);
  const liked = wishlist.some(
    item => String(item.id) === String(product.id)
  );

  return `
    <article class="product-card">

      <div class="product-card-image" data-detail="${id}">

        ${productImage(product)}

        ${product.badge ? `
          <span class="product-badge">
            ${escapeHTML(product.badge)}
          </span>
        ` : ""}

        <button
          class="wishlist-action${liked ? " active" : ""}"
          type="button"
          data-wishlist="${id}"
          aria-label="${liked ? "Remove from wishlist" : "Add to wishlist"}"
          aria-pressed="${liked}"
        >
          ${icon("heart")}
        </button>

      </div>

      <div class="product-info">

        <span class="product-category">
          ${escapeHTML(getCategory(product))}
        </span>

        <h3 data-detail="${id}">
          ${escapeHTML(product.name || "Gift Product")}
        </h3>

        ${reason ? `<p class="ai-reason">${escapeHTML(reason)}</p>` : ""}

        <p class="product-description">
          ${escapeHTML(product.description || "A thoughtful gift for someone special.")}
        </p>

        <div class="product-price">
          <strong>${money(getPrice(product))}</strong>

          ${product.originalPrice ? `
            <del>${money(product.originalPrice)}</del>
          ` : ""}
        </div>

        <div class="product-actions">

          <button
            class="add-cart"
            type="button"
            data-add="${id}"
          >
            Add to Cart
          </button>

          <button
            class="view-btn"
            type="button"
            data-detail="${id}"
            aria-label="View product details"
          >
            ${icon("eye")}
          </button>

        </div>

      </div>

    </article>
  `;
}

/* ---------- SEARCH + FILTER ---------- */

function getFilteredProducts() {
  const query = ($("#search")?.value || "").toLowerCase().trim();

  return products.filter(product => {
    const category = String(getCategory(product));

    const categoryMatch =
      selectedCategory === "All" ||
      category.toLowerCase() === selectedCategory.toLowerCase();

    const searchable = [
      product.name,
      getCategory(product),
      product.description,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    return categoryMatch && searchable.includes(query);
  });
}

function renderProducts() {
  const grid = $("#grid");
  if (!grid) return;

  const filtered = getFilteredProducts();

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No gifts found</h3>
        <p>Try another search or category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(product => productCard(product)).join("");
}

function renderCategories() {
  const container = $("#cats");
  if (!container) return;

  const categories = [
    "All",
    ...new Set(
      products
        .map(getCategory)
        .filter(Boolean)
    )
  ];

  container.innerHTML = categories.map(category => `
    <button
      type="button"
      class="category-btn ${category === selectedCategory ? "active" : ""}"
      data-category="${escapeHTML(category)}"
      aria-pressed="${category === selectedCategory}"
    >
      ${escapeHTML(category)}
    </button>
  `).join("");
}

/* ---------- CART ---------- */

function addToCart(id) {
  const product = byId(id);
  if (!product) return;

  const existing = cart.find(
    item => String(item.id) === String(id)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      quantity: 1
    });
  }

  saveStorage(STORAGE.cart, cart);
  renderCart();
  showToast("Gift added to your cart!");
}

function changeQuantity(id, amount) {
  const item = cart.find(
    item => String(item.id) === String(id)
  );

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(
      product => String(product.id) !== String(id)
    );
  }

  saveStorage(STORAGE.cart, cart);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(
    item => String(item.id) !== String(id)
  );

  saveStorage(STORAGE.cart, cart);
  renderCart();
  showToast("Item removed from cart.");
}

function cartTotal() {
  return cart.reduce((total, item) => {
    const product = byId(item.id);
    return total + (product ? getPrice(product) * item.quantity : 0);
  }, 0);
}

function renderCart() {
  const container = $("#cartItems");
  if (!container) return;

  cart = cart.filter(item => byId(item.id));

  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

    if ($("#cartCount")) {
    $("#cartCount").textContent = count;
  }

  if ($("#cartTotal")) {
    $("#cartTotal").textContent = money(cartTotal());
  }

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Discover something special for someone you love.</p>
      </div>
    `;
    saveStorage(STORAGE.cart, cart);
    return;
  }

  container.innerHTML = cart.map(item => {
    const product = byId(item.id);

    return `
      <div class="cart-item">

        ${productImage(product)}

        <div class="cart-item-info">

          <h3>${escapeHTML(product.name)}</h3>

          <p>${money(getPrice(product))}</p>

          <div class="quantity-control">

            <button type="button" data-minus="${item.id}">−</button>

            <span>${item.quantity}</span>

            <button type="button" data-plus="${item.id}">+</button>

            <button type="button" data-remove="${item.id}">
              Remove
            </button>

          </div>

        </div>

      </div>
    `;
  }).join("");

  saveStorage(STORAGE.cart, cart);
}

/* ---------- WISHLIST ---------- */

function toggleWishlist(id) {
  const product = byId(id);
  if (!product) return;

  const exists = wishlist.some(
    item => String(item.id) === String(id)
  );

  if (exists) {
    wishlist = wishlist.filter(
      item => String(item.id) !== String(id)
    );
    showToast("Removed from wishlist.");
  } else {
    wishlist.push({ id: product.id });
    showToast("Added to wishlist!");
  }

  saveStorage(STORAGE.wishlist, wishlist);
  renderWishlist();
  renderProducts();
}

function renderWishlist() {
  const grid = $("#wishlistGrid");
  if (!grid) return;

  wishlist = wishlist.filter(item => byId(item.id));

  $("#wishlistCount").textContent = wishlist.length;

  if (!wishlist.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>Your wishlist is empty ♡</h3>
        <p>Save your favourite gifts here.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = wishlist
    .map(item => productCard(byId(item.id)))
    .join("");
}

/* ---------- PRODUCT DETAILS ---------- */

function openProduct(id) {
  const product = byId(id);
  if (!product) return;

  activeProduct = product;

  const imageContainer = $("#detailImage");

  $("#productModal").classList.add("open");
  $("#productModal").setAttribute("aria-hidden", "false");

  imageContainer.innerHTML = productImage(product, "detail-product-image", true);

  $("#detailName").textContent = product.name || "Gift Product";
  $("#detailPrice").textContent = money(getPrice(product));

  $("#detailDescription").textContent =
    product.description || "A thoughtful gift for someone special.";

}

function closeProduct() {
  $("#productModal")?.classList.remove("open");
  $("#productModal")?.setAttribute("aria-hidden", "true");
  activeProduct = null;
}

/* ---------- CART PANEL ---------- */

function openCart() {
  $("#cart")?.classList.add("open");
  $("#cart")?.setAttribute("aria-hidden", "false");
}

function closeCart() {
  $("#cart")?.classList.remove("open");
  $("#cart")?.setAttribute("aria-hidden", "true");
}

/* ---------- CHECKOUT ---------- */

function openCheckout() {
  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  $("#checkoutItems").innerHTML = cart.map(item => {
    const product = byId(item.id);

    return `
      <p>
        ${escapeHTML(product.name)}
        × ${item.quantity}
        — ${money(getPrice(product) * item.quantity)}
      </p>
    `;
  }).join("");

  $("#checkoutTotal").textContent = money(cartTotal());

  $("#checkoutMessage").textContent = "";

  closeCart();

  $("#checkoutModal").classList.add("open");
  $("#checkoutModal").setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  $("#checkoutModal")?.classList.remove("open");
  $("#checkoutModal")?.setAttribute("aria-hidden", "true");
}

function placeOrder(event) {
  event.preventDefault();

  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const city = $("#customerCity").value.trim();
  const address = $("#customerAddress").value.trim();
  const payment = $("#paymentMethod").value;

  if (!name || !phone || !city || !address) {
    $("#checkoutMessage").textContent =
      "Please complete all required fields.";
    return;
  }

  const order = {
    orderId: "GG-" + Date.now(),
    customer: name,
    phone,
    city,
    address,
    payment,
    items: cart.map(item => ({
      ...item,
      name: byId(item.id)?.name
    })),
    total: cartTotal(),
    date: new Date().toISOString()
  };

  const orders = readStorage(STORAGE.orders);
  orders.push(order);
  saveStorage(STORAGE.orders, orders);

  cart = [];
  saveStorage(STORAGE.cart, cart);

  renderCart();

  $("#checkoutMessage").textContent =
    "Thank you! Your demo order has been placed successfully. Order ID: " + order.orderId;

  $("#checkoutForm").reset();

  showToast("Demo order placed successfully!");

  setTimeout(closeCheckout, 3500);
}

/* ---------- LOCAL AI GIFT FINDER ---------- */

function localGiftSuggestions(query) {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 2);

  const ranked = products.map(product => {
    const searchable = [
      product.name,
      getCategory(product),
      product.description,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    const score = words.reduce((total, word) => {
      return total + (searchable.includes(word) ? 1 : 0);
    }, 0);

    return { product, score };
  });

  return ranked
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(item => item.product);
}

async function findGift(query) {
  const answer = $("#answer");
  if (!answer) return;

  answer.innerHTML = '<p class="think">Finding thoughtful gift ideas</p>';

  let picks = [];

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: query })
    });

    if (!response.ok) throw new Error("AI " + response.status);

    const data = await response.json();

    picks = (data.picks || [])
      .map(item => ({ product: byId(item.id), reason: item.reason }))
      .filter(item => item.product);
  } catch (error) {
    console.warn("AI unavailable, using local matcher:", error);
    picks = localGiftSuggestions(query).map(product => ({ product, reason: "" }));
  }

  if (!picks.length) {
    answer.textContent =
      "No exact match yet. Try adding a budget and an interest, like gym lover under 2500.";
    return;
  }

  answer.innerHTML = `
    <p class="ai-lead">GiftGuru picks for you</p>
    <div class="grid ai-grid">
      ${picks.map(item => productCard(item.product, item.reason)).join("")}
    </div>
  `;
}

/* ---------- EVENT LISTENERS ---------- */

function setupEvents() {

  $("#search")?.addEventListener("input", renderProducts);

  $("#cats")?.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;

    renderCategories();
    renderProducts();
  });

  $("#cartBtn")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);

  $("#wishlistBtn")?.addEventListener("click", () => {
    document.querySelector("#wishlist")?.scrollIntoView({
      behavior: "smooth"
    });
  });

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
    if (!activeProduct) return;
    toggleWishlist(activeProduct.id);
  });

  $("#askForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const query = $("#askInput").value.trim();
    if (!query) return;

    findGift(query);
  });

  $("#examples")?.addEventListener("click", event => {
    const button = event.target.closest("[data-prompt]");
    if (!button) return;

    $("#askInput").value = button.dataset.prompt;
    findGift(button.dataset.prompt);
  });

  document.addEventListener("click", event => {

    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      addToCart(addButton.dataset.add);
      return;
    }

    const aiAddButton = event.target.closest("[data-ai-add]");
    if (aiAddButton) {
      addToCart(aiAddButton.dataset.aiAdd);
      return;
    }

    const wishlistButton = event.target.closest("[data-wishlist]");
    if (wishlistButton) {
      toggleWishlist(wishlistButton.dataset.wishlist);
      return;
    }

    const detailButton = event.target.closest("[data-detail]");
    if (detailButton) {
      openProduct(detailButton.dataset.detail);
      return;
    }

    const plusButton = event.target.closest("[data-plus]");
    if (plusButton) {
      changeQuantity(plusButton.dataset.plus, 1);
      return;
    }

    const minusButton = event.target.closest("[data-minus]");
    if (minusButton) {
      changeQuantity(minusButton.dataset.minus, -1);
      return;
    }

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) {
      removeFromCart(removeButton.dataset.remove);
    }
  });

  $("#productModal")?.addEventListener("click", event => {
    if (event.target.id === "productModal") closeProduct();
  });

  $("#checkoutModal")?.addEventListener("click", event => {
    if (event.target.id === "checkoutModal") closeCheckout();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeProduct();
      closeCheckout();
      closeCart();
    }
  });
}

/* ---------- LOAD PRODUCTS ---------- */

async function loadProducts() {
  const grid = $("#grid");

  try {
    const response = await fetch("./products.json");

    if (!response.ok) {
      throw new Error("Could not load products.json");
    }

    const data = await response.json();

    products = Array.isArray(data)
      ? data
      : Array.isArray(data.products)
        ? data.products
        : [];

    if (!products.length) {
      throw new Error("No products found.");
    }

    cart = readStorage(STORAGE.cart);
    wishlist = readStorage(STORAGE.wishlist);

    renderCategories();
    renderProducts();
    renderCart();
    renderWishlist();

  } catch (error) {
    console.error("GiftGuru:", error);

    if (grid) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Unable to load products</h3>
          <p>Please check that products.json exists and contains valid product data.</p>
        </div>
      `;
    }
  }
}

setupEvents();
loadProducts();

document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        lucide.createIcons();
    }
});
// MOBILE MENU, MOBILE SEARCH AND HEADER SEARCH
const menuBtn = document.getElementById("mobileMenuBtn");
const menuPanel = document.getElementById("mobileMenuPanel");
const searchPanel = document.getElementById("mobileSearchPanel");

function setMenu(open) {
  if (!menuBtn || !menuPanel) return;
  menuPanel.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuBtn.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
  if (window.lucide) lucide.createIcons();
}

function setSearchPanel(open) {
  if (!searchPanel) return;
  searchPanel.classList.toggle("open", open);
  document.body.classList.toggle("no-scroll", open);
  if (open) document.getElementById("mobileSearchInput")?.focus();
}

menuBtn?.addEventListener("click", () => setMenu(!menuPanel.classList.contains("open")));
menuPanel?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
document.getElementById("mobileSearchBtn")?.addEventListener("click", () => setSearchPanel(true));
document.getElementById("closeMobileSearch")?.addEventListener("click", () => setSearchPanel(false));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    setMenu(false);
    setSearchPanel(false);
  }
});

// Every search box feeds the shop search, so the product grid filters live.
function applyShopSearch(value, scroll = false) {
  const shopSearch = document.getElementById("search");
  if (!shopSearch) return;
  shopSearch.value = value;
  shopSearch.dispatchEvent(new Event("input", { bubbles: true }));
  if (scroll) document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
}

["headerSearch", "mobileMenuSearch", "mobileSearchInput"].forEach(id => {
  const input = document.getElementById(id);
  if (!input) return;

  input.addEventListener("input", () => applyShopSearch(input.value.trim()));

  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    applyShopSearch(input.value.trim(), true);
    setMenu(false);
    setSearchPanel(false);
  });
});

// Popular searches go to the AI gift finder.
document.querySelectorAll("[data-search]").forEach(button => {
  button.addEventListener("click", () => {
    const text = button.dataset.search;
    const ask = document.getElementById("askInput");
    setSearchPanel(false);
    if (!ask) return;
    ask.value = text;
    findGift(text);
    document.getElementById("ai-shopper")?.scrollIntoView({ behavior: "smooth" });
  });
});

// FOOTER SHOPPING CART LINK

const footerCartLink = document.getElementById("footerCartLink");
const cartBtn = document.getElementById("cartBtn");

if (footerCartLink && cartBtn) {
    footerCartLink.addEventListener("click", function (e) {
        e.preventDefault();
        cartBtn.click();
    });
}


/* OCCASION TILES, FOOTER SHOP LINKS AND NEWSLETTER */
document.querySelectorAll("[data-ai-prompt]").forEach(tile => {
  tile.addEventListener("click", () => {
    const text = tile.dataset.aiPrompt;
    const input = document.getElementById("askInput");
    if (!input) return;
    input.value = text;
    findGift(text);
    document.getElementById("ai-shopper")?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("[data-filter]").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const chip = [...document.querySelectorAll("#cats button")]
      .find(button => button.textContent.trim() === link.dataset.filter);
    chip?.click();
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("newsletterForm")?.addEventListener("submit", event => {
  event.preventDefault();
  showToast("Thanks! This is a demo form, so no email was saved.");
  event.target.reset();
});
