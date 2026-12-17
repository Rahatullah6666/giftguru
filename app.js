
const $ = (selector) => document.querySelector(selector);

const STORAGE = {
  cart: "gg-cart",
  wishlist: "gg-wishlist",
  orders: "gg-demo-orders"
};

let products = [];
let cart = [];
let wishlist = [];
let selectedProduct = null;
let activeCategory = "All";

const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const saveCart = () => {
  localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
};

const saveWishlist = () => {
  localStorage.setItem(STORAGE.wishlist, JSON.stringify(wishlist));
};

const money = (amount) =>
  "Rs. " + Number(amount || 0).toLocaleString("en-PK");

const byId = (id) =>
  products.find((product) => String(product.id) === String(id));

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

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function productImage(product) {
  const image = product.image || product.img;

  if (!image) {
    return `<div class="tile">${escapeHTML(product.emoji || "🎁")}</div>`;
  }

  return `
    <div class="tile">
      <img
        src="${escapeHTML(image)}"
        alt="${escapeHTML(product.name)}"
        loading="lazy"
        onerror="this.parentElement.innerHTML='🎁'"
      >
    </div>
  `;
}

function productDescription(product) {
  if (product.description) return product.description;

  const descriptions = {
    Fitness: "A thoughtful gift for someone who loves fitness and an active lifestyle.",
    Tech: "A smart and useful gift for someone who enjoys technology.",
    Fashion: "A stylish gift for someone who loves fashion and personal style.",
    Home: "A lovely gift to make someone's home feel more special.",
    Books: "A thoughtful choice for readers and book lovers.",
    Treats: "A delightful treat to make someone's day sweeter."
  };

  return descriptions[product.cat] ||
    "A special gift selected to make someone's day memorable.";
}

/* PRODUCT CARD */

function productCard(product) {
  const id = escapeHTML(product.id);
  const isSaved = wishlist.some(
    (item) => String(item) === String(product.id)
  );

  return `
    <article class="card">
      <div
        class="product-image"
        data-view="${id}"
        role="button"
        tabindex="0"
        aria-label="View ${escapeHTML(product.name)}"
      >
        ${productImage(product)}
      </div>

      <h3>${escapeHTML(product.name)}</h3>

      <p class="price">${money(product.price)}</p>

      <p class="why">
        ${escapeHTML(product.why || productDescription(product))}
      </p>

      <button
        class="detail-btn"
        type="button"
        data-view="${id}"
      >
        View Details
      </button>

      <div class="product-actions">
        <button
          class="add"
          type="button"
          data-add="${id}"
        >
          Add to Cart
        </button>

        <button
          class="wishlist-action"
          type="button"
          data-wish="${id}"
          aria-label="Add to wishlist"
        >
          ${isSaved ? "♥" : "♡"}
        </button>
      </div>
    </article>
  `;
}

/* PRODUCT RENDERING */

function renderProducts(list = products) {
  const grid = $("#grid");
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = `<p class="empty">No products found. Try another search.</p>`;
    return;
  }

  grid.innerHTML = list.map(productCard).join("");
}

function filterProducts() {
  const searchText = ($("#search")?.value || "")
    .trim()
    .toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      activeCategory === "All" ||
      String(product.cat).toLowerCase() === activeCategory.toLowerCase();

    const searchable = [
      product.name,
      product.cat,
      product.tags,
      product.description
    ].join(" ").toLowerCase();

    return matchesCategory && searchable.includes(searchText);
  });

  renderProducts(filtered);
}

/* CATEGORY FILTERS */

function setupCategories() {
  const container = $("#cats");
  if (!container) return;

  const categories = [
    "All",
    ...new Set(products.map((product) => product.cat).filter(Boolean))
  ];

  container.innerHTML = categories.map((category) => `
    <button
      type="button"
      class="${category === activeCategory ? "on" : ""}"
      data-category="${escapeHTML(category)}"
    >
      ${escapeHTML(category)}
    </button>
  `).join("");
}

/* CART */

function addToCart(id) {
  const product = byId(id);
  if (!product) return;

  const existing = cart.find(
    (item) => String(item.id) === String(id)
  );

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  showToast(`${product.name} added to cart!`);
}

function updateQuantity(id, change) {
  const item = cart.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    cart = cart.filter(
      (entry) => String(entry.id) !== String(id)
    );
  }

  saveCart();
  renderCart();
}

function cartTotal() {
  return cart.reduce((total, item) => {
    const product = byId(item.id);
    return total + (product ? product.price * item.qty : 0);
  }, 0);
}

function renderCart() {
  const count = cart.reduce(
    (total, item) => total + item.qty,
    0
  );

  if ($("#cartCount")) {
    $("#cartCount").textContent = count;
  }

  const list = $("#cartItems");
  if (!list) return;

  if (!cart.length) {
    list.innerHTML = `<li class="empty">Your cart is empty.</li>`;
  } else {
    list.innerHTML = cart.map((item) => {
      const product = byId(item.id);
      if (!product) return "";

      return `
        <li>
          <div>
            <strong>${escapeHTML(product.name)}</strong>
            <small>${money(product.price)} × ${item.qty}</small>
          </div>

          <div class="qty">
            <button type="button" data-qty="${escapeHTML(item.id)}" data-change="-1">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="${escapeHTML(item.id)}" data-change="1">+</button>
          </div>
        </li>
      `;
    }).join("");
  }

  if ($("#cartTotal")) {
    $("#cartTotal").textContent = money(cartTotal());
  }
}

function openCart() {
  $("#cart")?.classList.add("open");
}

function closeCart() {
  $("#cart")?.classList.remove("open");
}

/* WISHLIST */

function toggleWishlist(id) {
  const product = byId(id);
  if (!product) return;

  const exists = wishlist.some(
    (item) => String(item) === String(id)
  );

  if (exists) {
    wishlist = wishlist.filter(
      (item) => String(item) !== String(id)
    );
    showToast("Removed from wishlist");
  } else {
    wishlist.push(product.id);
    showToast("Added to wishlist!");
  }

  saveWishlist();
  renderWishlist();
  filterProducts();

  if (selectedProduct) {
    updateDetailWishlistButton();
  }
}

function renderWishlist() {
  const count = $("#wishlistCount");

  if (count) {
    count.textContent = wishlist.length;
  }

  const grid = $("#wishlistGrid");
  if (!grid) return;

  const savedProducts = wishlist
    .map((id) => byId(id))
    .filter(Boolean);

  if (!savedProducts.length) {
    grid.innerHTML = `<p class="empty">Your wishlist is empty. Save your favourite gifts here!</p>`;
    return;
  }

  grid.innerHTML = savedProducts
    .map(productCard)
    .join("");
}

/* PRODUCT DETAILS MODAL */

function openProduct(id) {
  const product = byId(id);
  if (!product) return;

  selectedProduct = product;

  const imageContainer = $("#detailImage");

  if (imageContainer) {
    imageContainer.innerHTML = productImage(product);
  }

  if ($("#detailName")) {
    $("#detailName").textContent = product.name;
  }

  if ($("#detailPrice")) {
    $("#detailPrice").textContent = money(product.price);
  }

  if ($("#detailDescription")) {
    $("#detailDescription").textContent =
      productDescription(product);
  }

  updateDetailWishlistButton();

  $("#productModal")?.classList.add("show");
}

function closeProduct() {
  $("#productModal")?.classList.remove("show");
  selectedProduct = null;
}

function updateDetailWishlistButton() {
  const button = $("#detailWishlist");
  if (!button || !selectedProduct) return;

  const saved = wishlist.some(
    (id) => String(id) === String(selectedProduct.id)
  );

  button.textContent = saved
    ? "♥ Saved to Wishlist"
    : "♡ Add to Wishlist";
}

/* AI GIFT FINDER */

function findLocalRecommendations(query) {
  const words = query.toLowerCase().split(/\s+/);

  const scored = products.map((product) => {
    const text = [
      product.name,
      product.cat,
      product.tags,
      product.description
    ].join(" ").toLowerCase();

    let score = 0;

    words.forEach((word) => {
      if (word.length > 2 && text.includes(word)) {
        score += 1;
      }
    });

    return { product, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.product);
}

function showRecommendations(list, query) {
  const answer = $("#answer");
  if (!answer) return;

  if (!list.length) {
    answer.innerHTML = `
      <p class="lead">No exact match found.</p>
      <p>Try searching for tech, fitness, fashion, books, home or treats.</p>
    `;
    return;
  }

  answer.innerHTML = `
    <p class="lead">Gift ideas for "${escapeHTML(query)}"</p>
    <div class="picks">
      ${list.map(productCard).join("")}
    </div>
  `;
}

async function getGiftIdeas(query) {
  const answer = $("#answer");
  if (!answer || !query.trim()) return;

  answer.innerHTML = `<p class="think">Finding thoughtful gift ideas</p>`;

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: query })
    });

    if (!response.ok) {
      throw new Error("AI service unavailable");
    }

    const data = await response.json();

    if (data.products && Array.isArray(data.products)) {
      const recommendations = data.products
        .map((item) => byId(item.id) || item)
        .filter(Boolean);

      showRecommendations(recommendations, query);
      return;
    }

    throw new Error("No product list returned");
  } catch {
    const recommendations = findLocalRecommendations(query);
    showRecommendations(recommendations, query);
  }
}

/* CHECKOUT */

function renderCheckoutSummary() {
  const container = $("#checkoutItems");
  if (!container) return;

  container.innerHTML = cart.map((item) => {
    const product = byId(item.id);
    if (!product) return "";

    return `
      <div class="checkout-item">
        <span>${escapeHTML(product.name)} × ${item.qty}</span>
        <strong>${money(product.price * item.qty)}</strong>
      </div>
    `;
  }).join("");

  if ($("#checkoutTotal")) {
    $("#checkoutTotal").textContent = money(cartTotal());
  }
}

function openCheckout() {
  if (!cart.length) {
    showToast("Your cart is empty!");
    return;
  }

  closeCart();
  renderCheckoutSummary();
  $("#checkoutMessage")?.replaceChildren();
  $("#checkoutModal")?.classList.add("show");
}

function closeCheckout() {
  $("#checkoutModal")?.classList.remove("show");
}

function placeDemoOrder(event) {
  event.preventDefault();

  if (!cart.length) {
    showToast("Your cart is empty!");
    closeCheckout();
    return;
  }

  const name = $("#customerName")?.value.trim();
  const phone = $("#customerPhone")?.value.trim();
  const city = $("#customerCity")?.value.trim();
  const address = $("#customerAddress")?.value.trim();
  const payment = $("#paymentMethod")?.value;

  if (!name || !phone || !city || !address || !payment) {
    showToast("Please complete all fields.");
    return;
  }

  const order = {
    orderId: "GG" + Date.now(),
    customer: {
      name,
      phone,
      city,
      address,
      payment
    },
    items: cart.map((item) => ({
      ...item,
      product: byId(item.id)?.name || "Product"
    })),
    total: cartTotal(),
    date: new Date().toISOString(),
    status: "Demo order"
  };

  const orders = readStorage(STORAGE.orders, []);
  orders.push(order);

  localStorage.setItem(
    STORAGE.orders,
    JSON.stringify(orders)
  );

  cart = [];
  saveCart();
  renderCart();

  const message = $("#checkoutMessage");

  if (message) {
    message.innerHTML = `
      <p class="order-msg">
        Thank you, ${escapeHTML(name)}!
        Your demo order ${escapeHTML(order.orderId)}
        has been created on this device.
      </p>
      <p>This is a demo only. No real order or payment was submitted.</p>
    `;
  }

  $("#checkoutForm")?.reset();
  showToast("Demo order created!");
}

/* EVENT LISTENERS */

function setupEvents() {
  $("#search")?.addEventListener("input", filterProducts);

  $("#cats")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    activeCategory = button.dataset.category;

    $("#cats").querySelectorAll("[data-category]")
      .forEach((item) => {
        item.classList.toggle(
          "on",
          item.dataset.category === activeCategory
        );
      });

    filterProducts();
  });

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      addToCart(addButton.dataset.add);
      return;
    }

    const wishButton = event.target.closest("[data-wish]");
    if (wishButton) {
      toggleWishlist(wishButton.dataset.wish);
      return;
    }

    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      openProduct(viewButton.dataset.view);
      return;
    }

    const quantityButton = event.target.closest("[data-qty]");
    if (quantityButton) {
      updateQuantity(
        quantityButton.dataset.qty,
        Number(quantityButton.dataset.change)
      );
    }
  });

  document.addEventListener("keydown", (event) => {
    const viewButton = event.target.closest("[data-view]");

    if (
      viewButton &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      openProduct(viewButton.dataset.view);
    }
  });

  $("#cartBtn")?.addEventListener("click", openCart);
  $("#closeCart")?.addEventListener("click", closeCart);

  $("#wishlistBtn")?.addEventListener("click", () => {
    $("#wishlist")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  $("#detailAdd")?.addEventListener("click", () => {
    if (!selectedProduct) return;

    addToCart(selectedProduct.id);
    closeProduct();
  });

  $("#detailWishlist")?.addEventListener("click", () => {
    if (selectedProduct) {
      toggleWishlist(selectedProduct.id);
    }
  });

  $("#closeProduct")?.addEventListener("click", closeProduct);
  $("#closeCheckout")?.addEventListener("click", closeCheckout);

  $("#productModal")?.addEventListener("click", (event) => {
    if (event.target.id === "productModal") {
      closeProduct();
    }
  });

  $("#checkoutModal")?.addEventListener("click", (event) => {
    if (event.target.id === "checkoutModal") {
      closeCheckout();
    }
  });

  $("#checkoutBtn")?.addEventListener("click", openCheckout);

  $("#checkoutForm")?.addEventListener(
    "submit",
    placeDemoOrder
  );

  $("#askForm")?.addEventListener("submit", (event) => {
    event.preventDefault();

    const query = $("#askInput")?.value.trim();
    if (query) getGiftIdeas(query);
  });

  $("#examples")?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const query =
      button.dataset.query ||
      button.textContent.trim();

    if ($("#askInput")) {
      $("#askInput").value = query;
    }

    getGiftIdeas(query);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCart();
      closeProduct();
      closeCheckout();
    }
  });
}

/* INITIALIZATION */

async function initializeApp() {
  cart = readStorage(STORAGE.cart, []);
  wishlist = readStorage(STORAGE.wishlist, []);

  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Products could not be loaded");
    }

    const data = await response.json();

    products = Array.isArray(data)
      ? data
      : data.products || [];

    if (!Array.isArray(products)) {
      products = [];
    }

  } catch (error) {
    console.error("Product loading error:", error);
    showToast("Unable to load products. Please refresh.");
  }

  cart = cart.filter((item) => byId(item.id));
  wishlist = wishlist.filter((id) => byId(id));

  saveCart();
  saveWishlist();

  setupCategories();
  setupEvents();

  renderProducts();
  renderCart();
  renderWishlist();
}

initializeApp();
