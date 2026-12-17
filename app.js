
"use strict";

/* =================================
   GIFTGURU - MAIN APP
================================= */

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

/* =================================
   STORAGE HELPERS
================================= */

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    console.warn("Storage read error:", key, error);
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Storage save error:", error);
  }
}

function normalizeCart() {
  if (!Array.isArray(cart)) {
    cart = [];
  }

  cart = cart
    .filter((item) =>
      item &&
      typeof item === "object" &&
      byId(item.id)
    )
    .map((item) => ({
      id: item.id,
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1))
    }));

  return cart;
}

function normalizeWishlist() {
  if (!Array.isArray(wishlist)) {
    wishlist = [];
  }

  wishlist = [...new Set(
    wishlist.map(String).filter((id) => byId(id))
  )];

  return wishlist;
}

function saveCart() {
  normalizeCart();
  saveStorage(STORAGE.cart, cart);
}

function saveWishlist() {
  normalizeWishlist();
  saveStorage(STORAGE.wishlist, wishlist);
}

/* =================================
   GENERAL HELPERS
================================= */

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function money(value) {
  return "Rs. " + Number(value || 0).toLocaleString("en-PK");
}

function byId(id) {
  return products.find(
    (product) => String(product.id) === String(id)
  );
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =================================
   PRODUCT IMAGE
================================= */

function productImage(product, className = "") {
  const image = product.image || product.img || "";
  const safeImage = escapeHTML(image);

  if (!safeImage) {
    return `
      <div class="product-image ${className}">
        ${escapeHTML(product.emoji || "🎁")}
      </div>
    `;
  }

  return `
    <div class="product-image ${className}">
      <img
        src="./${safeImage.replace(/^\.?\//, "")}"
        alt="${escapeHTML(product.name)}"
        loading="lazy"
        onerror="this.style.display='none';this.parentElement.innerHTML='<span>🎁</span>';"
      >
    </div>
  `;
}

/* =================================
   PRODUCT CARD
================================= */



function productCard(product) {
  const isLiked = wishlist.includes(String(product.id));

  return `
    <article class="product-card">

      <div
        class="product-card-image"
        data-detail="${escapeHTML(product.id)}"
      >
        ${productImage(product)}

        <span class="product-badge">SPECIAL PICK</span>

        <button
          class="wishlist-action ${isLiked ? "active" : ""}"
          data-wishlist="${escapeHTML(product.id)}"
          aria-label="Add to wishlist"
          type="button"
        >${isLiked ? "♥" : "♡"}</button>
      </div>

      <div class="product-card-content">

        <span class="product-category">
          ${escapeHTML(product.cat || product.category || "Gift")}
        </span>

        <h3 data-detail="${escapeHTML(product.id)}">
          ${escapeHTML(product.name)}
        </h3>

        <p class="product-description">
          ${escapeHTML(
            product.description ||
            `A thoughtful ${product.name} gift for someone special.`
          )}
        </p>

        <div class="product-card-bottom">
          <div class="product-price">
            <small>PRICE</small>
            <strong>${money(product.price)}</strong>
          </div>
        </div>

        <button
          class="add-cart"
          data-add="${escapeHTML(product.id)}"
          type="button"
        >
          <span>＋</span> Add to Cart
        </button>

      </div>
    </article>
  `;
}



/* =================================
   RENDER PRODUCTS
================================= */

function renderProducts(list = products) {
  const grid = $("#grid");
  if (!grid) return;

  if (!Array.isArray(list) || !list.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No gifts found</h3>
        <p>Try another search or category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(productCard).join("");
}

/* =================================
   CATEGORY FILTERS
================================= */

function setupCategories() {
  const cats = $("#cats");
  if (!cats) return;

  const categories = [
    "All",
    ...new Set(
      products
        .map((p) => p.cat || p.category)
        .filter(Boolean)
    )
  ];

  cats.innerHTML = categories.map((category, index) => `
    <button
      class="category-btn ${index === 0 ? "active" : ""}"
      data-category="${escapeHTML(category)}"
      type="button"
    >
      ${escapeHTML(category)}
    </button>
  `).join("");
}

function filterProducts() {
  const search = ($("#search")?.value || "")
    .trim()
    .toLowerCase();

  const filtered = products.filter((product) => {
    const category = product.cat || product.category || "";

    const matchesCategory =
      selectedCategory === "All" ||
      category === selectedCategory;

    const searchable = [
      product.name,
      category,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    return matchesCategory && searchable.includes(search);
  });

  renderProducts(filtered);
}

/* =================================
   CART FUNCTIONS
================================= */

function addToCart(id) {
  normalizeCart();

  const product = byId(id);
  if (!product) return;

  const existing = cart.find(
    (item) => String(item.id) === String(id)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      quantity: 1
    });
  }

  saveCart();
  renderCart();

  showToast("Added to your cart!");
}

function changeQuantity(id, amount) {
  normalizeCart();

  const item = cart.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!item) return;

  item.quantity += Number(amount);

  if (item.quantity <= 0) {
    cart = cart.filter(
      (entry) => String(entry.id) !== String(id)
    );
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  normalizeCart();

  cart = cart.filter(
    (item) => String(item.id) !== String(id)
  );

  saveCart();
  renderCart();

  showToast("Item removed from cart");
}

function cartTotal() {
  normalizeCart();

  return cart.reduce((total, item) => {
    const product = byId(item.id);

    return total + (
      product
        ? Number(product.price || 0) * item.quantity
        : 0
    );
  }, 0);
}

function renderCart() {
  normalizeCart();

  const cartItems = $("#cartItems");
  const cartCount = $("#cartCount");
  const cartTotalElement = $("#cartTotal");

  const count = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = count;
  }

  if (cartTotalElement) {
    cartTotalElement.textContent = money(cartTotal());
  }

  if (!cartItems) return;

  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="empty-state">
        <p>Your cart is empty 🛒</p>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart.map((item) => {
    const product = byId(item.id);
    if (!product) return "";

    return `
      <div class="cart-item">

        ${productImage(product)}

        <div class="cart-item-info">

          <h4>${escapeHTML(product.name)}</h4>

          <p>${money(product.price)}</p>

          <div class="quantity-control">

            <button
              type="button"
              data-minus="${escapeHTML(product.id)}"
            >−</button>

            <span>${item.quantity}</span>

            <button
              type="button"
              data-plus="${escapeHTML(product.id)}"
            >+</button>

          </div>
        </div>

        <button
          type="button"
          data-remove="${escapeHTML(product.id)}"
          aria-label="Remove"
        >×</button>

      </div>
    `;
  }).join("");
}

/* =================================
   WISHLIST
================================= */

function toggleWishlist(id) {
  normalizeWishlist();

  const product = byId(id);
  if (!product) return;

  const key = String(id);

  if (wishlist.includes(key)) {
    wishlist = wishlist.filter((item) => item !== key);
    showToast("Removed from wishlist");
  } else {
    wishlist.push(key);
    showToast("Added to wishlist!");
  }

  saveWishlist();
  renderWishlist();
  renderProducts();
}

function renderWishlist() {
  normalizeWishlist();

  const grid = $("#wishlistGrid");
  const count = $("#wishlistCount");

  if (count) {
    count.textContent = wishlist.length;
  }

  if (!grid) return;

  const items = wishlist
    .map(byId)
    .filter(Boolean);

  if (!items.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>Your wishlist is empty ♡</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(productCard).join("");
}

/* =================================
   PRODUCT DETAILS
================================= */

function openProduct(id) {
  const product = byId(id);
  if (!product) return;

  activeProduct = product;

  const modal = $("#productModal");
  if (!modal) return;

  const image = $("#detailImage");
  const name = $("#detailName");
  const price = $("#detailPrice");
  const description = $("#detailDescription");

  if (image) {
    image.innerHTML = productImage(product);
  }

  if (name) name.textContent = product.name;

  if (price) {
    price.textContent = money(product.price);
  }

  if (description) {
    description.textContent =
      `${product.name} is a thoughtful gift choice. Perfect for making someone's day special.`;
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeProduct() {
  const modal = $("#productModal");
  if (!modal) return;

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

/* =================================
   CART PANEL
================================= */

function openCart() {
  normalizeCart();
  renderCart();
  $("#cart")?.classList.add("open");
}

function closeCart() {
  $("#cart")?.classList.remove("open");
}

/* =================================
   CHECKOUT
================================= */

function openCheckout() {
  normalizeCart();

  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  const modal = $("#checkoutModal");

  if (!modal) {
    showToast("Checkout form is unavailable.");
    return;
  }

  const items = $("#checkoutItems");
  const total = $("#checkoutTotal");

  if (items) {
    items.innerHTML = cart.map((item) => {
      const product = byId(item.id);

      return product
        ? `<p>${escapeHTML(product.name)} × ${item.quantity} — ${money(product.price * item.quantity)}</p>`
        : "";
    }).join("");
  }

  if (total) {
    total.textContent = money(cartTotal());
  }

  const message = $("#checkoutMessage");
  if (message) message.textContent = "";

  closeCart();

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeCheckout() {
  const modal = $("#checkoutModal");
  if (!modal) return;

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function placeOrder(event) {
  event.preventDefault();
  normalizeCart();

  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  const name = $("#customerName")?.value.trim();
  const phone = $("#customerPhone")?.value.trim();
  const city = $("#customerCity")?.value.trim();
  const address = $("#customerAddress")?.value.trim();
  const payment = $("#paymentMethod")?.value;

  const message = $("#checkoutMessage");

  if (!name || !phone || !city || !address || !payment) {
    if (message) {
      message.textContent = "Please complete all fields.";
    }
    return;
  }

  const order = {
    orderId: "GG" + Date.now(),
    customer: {
      name,
      phone,
      city,
      address
    },
    payment,
    items: cart.map((item) => ({
      id: item.id,
      quantity: item.quantity
    })),
    total: cartTotal(),
    createdAt: new Date().toISOString()
  };

  const savedOrders = readStorage(STORAGE.orders, []);
  const orders = Array.isArray(savedOrders)
    ? savedOrders
    : [];

  orders.push(order);
  saveStorage(STORAGE.orders, orders);

  cart = [];
  saveCart();
  renderCart();

  if (message) {
    message.textContent =
      "Demo order placed successfully! Order ID: " + order.orderId;
  }

  $("#checkoutForm")?.reset();

  showToast("Demo order placed!");
}

/* =================================
   AI GIFT FINDER
================================= */

function localGiftSuggestions(query) {
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const ranked = products.map((product) => {
    const searchable = [
      product.name,
      product.cat || product.category,
      ...(Array.isArray(product.tags) ? product.tags : [])
    ].join(" ").toLowerCase();

    const score = words.reduce((total, word) => {
      return total + (searchable.includes(word) ? 1 : 0);
    }, 0);

    return { product, score };
  });

  return ranked
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.product);
}

async function findGift(query) {
  const answer = $("#answer");
  if (!answer) return;

  if (!query.trim()) {
    answer.textContent =
      "Tell me who you're shopping for and what they like.";
    return;
  }

  answer.innerHTML = "<p>Finding thoughtful gift ideas...</p>";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: query
      })
    });

    if (response.ok) {
      const data = await response.json();

      const reply = data.reply || data.message || data.answer;

      if (reply) {
        answer.textContent = reply;
        return;
      }
    }
  } catch (error) {
    console.log("AI service unavailable. Using local suggestions.");
  }

  const suggestions = localGiftSuggestions(query);

  if (!suggestions.length) {
    answer.innerHTML = `
      <p>
        Try searching for gifts like books, fitness, tech,
        fashion or home.
      </p>
    `;
    return;
  }

  answer.innerHTML = `
    <p>Here are some gift ideas for you:</p>

    <div class="gift-suggestions">

      ${suggestions.map((product) => `
        <div class="gift-suggestion">

          <strong>${escapeHTML(product.name)}</strong>

          <span>${money(product.price)}</span>

          <button
            type="button"
            data-add="${escapeHTML(product.id)}"
          >
            Add to Cart
          </button>

        </div>
      `).join("")}

    </div>
  `;
}

/* =================================
   EVENT LISTENERS
================================= */

function setupEvents() {
  $("#search")?.addEventListener("input", filterProducts);

  $("#cats")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;

    $("#cats").querySelectorAll("[data-category]").forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    filterProducts();
  });

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");

    if (addButton) {
      addToCart(addButton.dataset.add);
      return;
    }

    const wishlistButton = event.target.closest("[data-wishlist]");

    if (wishlistButton) {
      event.stopPropagation();
      toggleWishlist(wishlistButton.dataset.wishlist);
      return;
    }

    const detailButton = event.target.closest("[data-detail]");

    if (detailButton) {
      openProduct(detailButton.dataset.detail);
      return;
    }

    const plus = event.target.closest("[data-plus]");

    if (plus) {
      changeQuantity(plus.dataset.plus, 1);
      return;
    }

    const minus = event.target.closest("[data-minus]");

    if (minus) {
      changeQuantity(minus.dataset.minus, -1);
      return;
    }

    const remove = event.target.closest("[data-remove]");

    if (remove) {
      removeFromCart(remove.dataset.remove);
    }
  });

  $("#cartBtn")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);
  $("#checkoutBtn")?.addEventListener("click", openCheckout);

  $("#wishlistBtn")?.addEventListener("click", () => {
    $("#wishlist")?.scrollIntoView({
      behavior: "smooth"
    });
  });

  $("#closeProduct")?.addEventListener("click", closeProduct);
  $("#closeCheckout")?.addEventListener("click", closeCheckout);

  $("#detailAdd")?.addEventListener("click", () => {
    if (!activeProduct) return;

    addToCart(activeProduct.id);
    closeProduct();
  });

  $("#detailWishlist")?.addEventListener("click", () => {
    if (!activeProduct) return;

    toggleWishlist(activeProduct.id);
  });

  $("#checkoutForm")?.addEventListener("submit", placeOrder);

  $("#askForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    findGift($("#askInput")?.value || "");
  });

  $("#examples")?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const text = button.dataset.prompt ||
      button.textContent.trim();

    const input = $("#askInput");

    if (input) {
      input.value = text;
      findGift(text);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
      closeProduct();
      closeCheckout();
    }
  });
}

/* =================================
   LOAD PRODUCTS
================================= */

async function loadProducts() {
  const grid = $("#grid");

  if (grid) {
    grid.innerHTML = `
      <div class="loading-state">
        <p>Loading gifts...</p>
      </div>
    `;
  }

  try {
    const response = await fetch(
      "./products.json?v=" + Date.now(),
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(
        "products.json returned HTTP " + response.status
      );
    }

    const data = await response.json();

    products = Array.isArray(data)
      ? data
      : Array.isArray(data.products)
        ? data.products
        : [];

    if (!products.length) {
      throw new Error("No products found inside products.json");
    }

    products = products.filter((product) =>
      product &&
      product.id !== undefined &&
      product.name &&
      Number.isFinite(Number(product.price))
    );

    if (!products.length) {
      throw new Error("Product data is invalid. Check products.json");
    }

    console.log(
      "GiftGuru products loaded:",
      products.length
    );

    /* Restore saved data safely */

    const savedCart = readStorage(STORAGE.cart, []);
    const savedWishlist = readStorage(STORAGE.wishlist, []);

    cart = Array.isArray(savedCart) ? savedCart : [];

    wishlist = Array.isArray(savedWishlist)
      ? savedWishlist
      : [];

    normalizeCart();
    normalizeWishlist();

    saveCart();
    saveWishlist();

    setupCategories();
    setupEvents();

    renderProducts();
    renderCart();
    renderWishlist();

  } catch (error) {
    console.error("GiftGuru loading error:", error);

    if (grid) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Products could not load</h3>
          <p>${escapeHTML(error.message)}</p>

          <button
            type="button"
            onclick="location.reload()"
          >
            Try Again
          </button>
        </div>
      `;
    }
  }
}

/* =================================
   START APP
================================= */

loadProducts();
