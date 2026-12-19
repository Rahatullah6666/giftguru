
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

function productImage(product, className = "") {
  const image = getImage(product);

  const safeImage = /^(https?:\/\/|data:|\/)/i.test(image)
    ? image
    : "./" + image.replace(/^\.?\//, "");

  return `
    <div class="product-image ${className}">
      <img
        src="${escapeHTML(safeImage)}"
        alt="${escapeHTML(product.name || "Gift product")}"
        loading="lazy"
        onerror="this.onerror=null;this.src='https://placehold.co/600x500/f8f5ef/49382f?text=GiftGuru';"
      >
    </div>
  `;
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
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
    class="wishlist-action ${liked ? "active" : ""}"
    data-wishlist="${id}"
    type="button"
    aria-label="Add to wishlist"
>
    <i data-lucide="heart"></i>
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
    class="quick-view-btn"
    type="button"
    data-detail="${id}"
    aria-label="View product details"
>
    <i data-lucide="eye"></i>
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
    } else {
        grid.innerHTML = filtered.map(productCard).join("");
    }

    // Refresh Lucide icons after rendering products
    if (window.lucide) {
        window.lucide.createIcons();
    }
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

  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(cartTotal());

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

  imageContainer.innerHTML = productImage(product, "detail-product-image");

  $("#detailName").textContent = product.name || "Gift Product";
  $("#detailPrice").textContent = money(getPrice(product));

  $("#detailDescription").textContent =
    product.description || "A thoughtful gift for someone special.";

  $("#productModal").classList.add("open");
  $("#productModal").setAttribute("aria-hidden", "false");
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

    setupEvents();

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

loadProducts();

document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        lucide.createIcons();
    }
});

/* GIFTGURU LIVE PRODUCT SEARCH */

const giftSearch = document.getElementById("giftSearch");
const searchSuggestions = document.getElementById("searchSuggestions");
const clearSearch = document.getElementById("clearSearch");

let searchProducts = [];

fetch("./products.json")
    .then(response => response.json())
    .then(data => {
        searchProducts = Array.isArray(data) ? data : data.products || [];
    })
    .catch(error => console.error("Search loading error:", error));

function filterGiftProducts(query) {
    const cards = document.querySelectorAll(".product-card");

    cards.forEach(card => {
        const match = card.textContent.toLowerCase().includes(query);
        card.style.display = !query || match ? "" : "none";
    });
}

giftSearch?.addEventListener("input", () => {
    const query = giftSearch.value.trim().toLowerCase();

    filterGiftProducts(query);
    searchSuggestions.innerHTML = "";

    if (!query) {
        searchSuggestions.classList.remove("active");
        return;
    }

    const matches = searchProducts
        .filter(product => product.name.toLowerCase().includes(query))
        .slice(0, 5);

    if (!matches.length) {
        searchSuggestions.innerHTML =
            '<div class="search-suggestion">No matching gifts found.</div>';
    } else {
        matches.forEach(product => {
            const item = document.createElement("div");
            item.className = "search-suggestion";
            item.textContent = product.name;

            item.addEventListener("click", () => {
                giftSearch.value = product.name;
                filterGiftProducts(product.name.toLowerCase());
                searchSuggestions.classList.remove("active");
                document.getElementById("shop")?.scrollIntoView({
                    behavior: "smooth"
                });
            });

            searchSuggestions.appendChild(item);
        });
    }

    searchSuggestions.classList.add("active");
});

clearSearch?.addEventListener("click", () => {
    giftSearch.value = "";
    filterGiftProducts("");
    searchSuggestions.classList.remove("active");
});

document.addEventListener("click", event => {
    if (!event.target.closest(".search-section")) {
        searchSuggestions?.classList.remove("active");
    }
});


/* GIFTGURU SMART SEARCH NAVIGATION */

(() => {
    const input = document.getElementById("giftSearch");
    const suggestions = document.getElementById("searchSuggestions");

    if (!input || !suggestions) return;

    let activeIndex = -1;

    input.addEventListener("keydown", event => {
        const items = suggestions.querySelectorAll(".search-suggestion");

        if (!items.length) return;

        if (event.key === "ArrowDown") {
            event.preventDefault();
            activeIndex = (activeIndex + 1) % items.length;
        }

        else if (event.key === "ArrowUp") {
            event.preventDefault();
            activeIndex = activeIndex <= 0
                ? items.length - 1
                : activeIndex - 1;
        }

        else if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            items[activeIndex].click();
            activeIndex = -1;
            return;
        }

        else if (event.key === "Escape") {
            suggestions.classList.remove("active");
            activeIndex = -1;
            return;
        }

        items.forEach((item, index) => {
            item.classList.toggle(
                "keyboard-active",
                index === activeIndex
            );
        });
    });

    input.addEventListener("input", () => {
        activeIndex = -1;
    });
})();

/* GIFTGURU VOICE SEARCH */

const voiceSearchBtn = document.getElementById("voiceSearchBtn");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (voiceSearchBtn && SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceSearchBtn.addEventListener("click", () => {
        recognition.start();
    });

    recognition.onstart = () => {
        voiceSearchBtn.classList.add("listening");
    };

    recognition.onresult = (event) => {
        giftSearch.value = event.results[0][0].transcript;
        giftSearch.dispatchEvent(new Event("input"));
    };

    recognition.onend = () => {
        voiceSearchBtn.classList.remove("listening");
    };

    recognition.onerror = () => {
        voiceSearchBtn.classList.remove("listening");
        alert("Voice search could not start. Please try again.");
    };
} else if (voiceSearchBtn) {
    voiceSearchBtn.addEventListener("click", () => {
        alert("Voice search is not supported by this browser.");
    });
}

// FOOTER SHOPPING CART LINK

const footerCartLink = document.getElementById("footerCartLink");
const cartBtn = document.getElementById("cartBtn");

if (footerCartLink && cartBtn) {
    footerCartLink.addEventListener("click", function (e) {
        e.preventDefault();
        cartBtn.click();
    });
}

/* GIFTGURU MOBILE HEADER */

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenuPanel = document.getElementById("mobileMenuPanel");
const mobileSearchBtn = document.getElementById("mobileSearchBtn");
const mobileSearchPanel = document.getElementById("mobileSearchPanel");
const closeMobileSearch = document.getElementById("closeMobileSearch");

const mobileSearchInput = document.getElementById("mobileSearchInput");
const mobileMenuSearch = document.getElementById("mobileMenuSearch");
const headerSearch = document.getElementById("headerSearch");
const shopSearch = document.getElementById("search");

function refreshHeaderIcons() {
    if (window.lucide) lucide.createIcons();
}

mobileMenuBtn?.addEventListener("click", () => {
    if (!mobileMenuPanel) return;

    const opened = mobileMenuPanel.classList.toggle("mobile-open");

    mobileMenuBtn.innerHTML = opened
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';

    mobileMenuBtn.setAttribute(
        "aria-label",
        opened ? "Close menu" : "Open menu"
    );

    mobileMenuBtn.setAttribute(
        "aria-expanded",
        String(opened)
    );

    refreshHeaderIcons();
});

mobileMenuPanel?.querySelectorAll(".mobile-nav a").forEach(link => {
    link.addEventListener("click", () => {
        mobileMenuPanel.classList.remove("mobile-open");

        mobileMenuBtn.innerHTML =
            '<i data-lucide="menu"></i>';

        mobileMenuBtn.setAttribute(
            "aria-label",
            "Open menu"
        );

        mobileMenuBtn.setAttribute(
            "aria-expanded",
            "false"
        );

        refreshHeaderIcons();
    });
});

mobileSearchBtn?.addEventListener("click", () => {
    mobileSearchPanel.classList.add("search-open");

    mobileMenuPanel?.classList.remove("mobile-open");

    mobileMenuBtn?.setAttribute(

/* GIFTGURU SMART SEARCH NAVIGATION */

(() => {
    const input = document.getElementById("giftSearch");
    const suggestions = document.getElementById("searchSuggestions");

    if (!input || !suggestions) return;

    let activeIndex = -1;

    input.addEventListener("keydown", event => {
        const items = suggestions.querySelectorAll(".search-suggestion");

        if (!items.length) return;

        if (event.key === "ArrowDown") {
            event.preventDefault();
            activeIndex = (activeIndex + 1) % items.length;
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            activeIndex = activeIndex <= 0
                ? items.length - 1
                : activeIndex - 1;
        } else if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            items[activeIndex].click();
            activeIndex = -1;
            return;
        } else if (event.key === "Escape") {
            suggestions.classList.remove("active");
            activeIndex = -1;
            return;
        }

        items.forEach((item, index) => {
            item.classList.toggle("keyboard-active", index === activeIndex);
        });
    });

    input.addEventListener("input", () => {
        activeIndex = -1;
    });
})();


/* GIFTGURU VOICE SEARCH */

const voiceSearchBtn = document.getElementById("voiceSearchBtn");
const giftSearch = document.getElementById("giftSearch");

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (voiceSearchBtn && SpeechRecognition && giftSearch) {
    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    voiceSearchBtn.addEventListener("click", () => {
        try {
            recognition.start();
        } catch (error) {
            console.warn("Voice search is already active.");
        }
    });

    recognition.onstart = () => {
        voiceSearchBtn.classList.add("listening");
    };

    recognition.onresult = event => {
        giftSearch.value = event.results[0][0].transcript;
        giftSearch.dispatchEvent(new Event("input", { bubbles: true }));
    };

    recognition.onend = () => {
        voiceSearchBtn.classList.remove("listening");
    };

    recognition.onerror = () => {
        voiceSearchBtn.classList.remove("listening");
        alert("Voice search could not start. Please try again.");
    };
} else if (voiceSearchBtn) {
    voiceSearchBtn.addEventListener("click", () => {
        alert("Voice search is not supported by this browser.");
    });
}


/* FOOTER SHOPPING CART LINK */

const footerCartLink = document.getElementById("footerCartLink");
const cartBtn = document.getElementById("cartBtn");

if (footerCartLink && cartBtn) {
    footerCartLink.addEventListener("click", event => {
        event.preventDefault();
        cartBtn.click();
    });
}


/* GIFTGURU MOBILE HEADER */

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenuPanel = document.getElementById("mobileMenuPanel");
const mobileSearchBtn = document.getElementById("mobileSearchBtn");
const mobileSearchPanel = document.getElementById("mobileSearchPanel");
const closeMobileSearch = document.getElementById("closeMobileSearch");

const mobileSearchInput = document.getElementById("mobileSearchInput");
const mobileMenuSearch = document.getElementById("mobileMenuSearch");
const headerSearch = document.getElementById("headerSearch");
const shopSearch = document.getElementById("search");


/* REFRESH ICONS */

function refreshHeaderIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}


/* CLOSE MOBILE MENU */

function closeMobileMenu() {
    mobileMenuPanel?.classList.remove("mobile-open");

    if (mobileMenuBtn) {
        mobileMenuBtn.innerHTML = '<i data-lucide="menu"></i>';
        mobileMenuBtn.setAttribute("aria-label", "Open menu");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
    }

    refreshHeaderIcons();
}


/* MOBILE MENU TOGGLE */

mobileMenuBtn?.addEventListener("click", () => {
    if (!mobileMenuPanel) return;

    const opened = mobileMenuPanel.classList.toggle("mobile-open");

    mobileMenuBtn.innerHTML = opened
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';

    mobileMenuBtn.setAttribute(
        "aria-label",
        opened ? "Close menu" : "Open menu"
    );

    mobileMenuBtn.setAttribute("aria-expanded", String(opened));

    refreshHeaderIcons();
});


/* CLOSE MENU AFTER NAVIGATION */

mobileMenuPanel?.querySelectorAll(".mobile-nav a").forEach(link => {
    link.addEventListener("click", closeMobileMenu);
});


/* OPEN MOBILE SEARCH */

mobileSearchBtn?.addEventListener("click", () => {
    if (!mobileSearchPanel) return;

    closeMobileMenu();

    mobileSearchPanel.classList.add("search-open");

    refreshHeaderIcons();

    mobileSearchInput?.focus();
});


/* CLOSE MOBILE SEARCH - CROSS BUTTON */

closeMobileSearch?.addEventListener("click", () => {
    mobileSearchPanel?.classList.remove("search-open");

    mobileSearchBtn?.focus();
});


/* PERFORM GIFT SEARCH */

function performGiftSearch(value) {
    if (!value || !value.trim() || !shopSearch) return;

    shopSearch.value = value.trim();

    shopSearch.dispatchEvent(
        new Event("input", { bubbles: true })
    );

    mobileSearchPanel?.classList.remove("search-open");

    closeMobileMenu();

    document.getElementById("shop")?.scrollIntoView({
        behavior: "smooth"
    });
}


/* SEARCH ON ENTER */

mobileSearchInput?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        performGiftSearch(mobileSearchInput.value);
    }
});

mobileMenuSearch?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        performGiftSearch(mobileMenuSearch.value);
    }
});


/* GIFTGURU SYNCHRONIZED SEARCH */

function syncGiftGuruSearch(source, target) {
    if (!source || !target) return;

    source.addEventListener("input", () => {
        target.value = source.value;

        target.dispatchEvent(
            new Event("input", { bubbles: true })
        );
    });
}

syncGiftGuruSearch(headerSearch, shopSearch);
syncGiftGuruSearch(mobileSearchInput, shopSearch);
syncGiftGuruSearch(mobileMenuSearch, shopSearch);


/* POPULAR SEARCHES */

document.querySelectorAll(".popular-searches button").forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.search;

        if (mobileSearchInput) {
            mobileSearchInput.value = value;
        }

        performGiftSearch(value);
    });
});


/* ESCAPE KEY CONTROLS */

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        mobileSearchPanel?.classList.remove("search-open");
        closeMobileMenu();
    }
});


/* CLOSE MENU WHEN CLICKING OUTSIDE */

document.addEventListener("click", event => {
    if (
        mobileMenuPanel?.classList.contains("mobile-open") &&
        !mobileMenuPanel.contains(event.target) &&
        !mobileMenuBtn?.contains(event.target)
    ) {
        closeMobileMenu();
    }
});


/* REFRESH ALL LUCIDE ICONS */

refreshHeaderIcons();

window.addEventListener("load", () => {
    refreshHeaderIcons();
});

/* GIFTGURU HEADER STATE SYNC */
(() => {
    const cartButton = document.getElementById("cartBtn");
    const cartDrawer = document.getElementById("cart");
    const wishlistButton = document.getElementById("wishlistBtn");
    const wishlistSection = document.getElementById("wishlist");

    // Cart active state follows the real drawer state
    if (cartButton && cartDrawer) {
        const syncCartState = () => {
            const isOpen = cartDrawer.classList.contains("open");
            cartButton.classList.toggle("active", isOpen);
            cartButton.setAttribute("aria-expanded", String(isOpen));
        };

        new MutationObserver(syncCartState).observe(cartDrawer, {
            attributes: true,
            attributeFilter: ["class"]
        });

        syncCartState();
    }

    // Wishlist active state follows wishlist section visibility
    if (wishlistButton && wishlistSection) {
        const wishlistObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                wishlistButton.classList.toggle(
                    "active",
                    entry.isIntersecting
                );
            });
        }, { threshold: 0.2 });

        wishlistObserver.observe(wishlistSection);
    }
})();

/* GIFTGURU SMART SCROLL NAVIGATION */

(() => {
    const header = document.querySelector(".top");
    const links = document.querySelectorAll(
        ".nav-links a, .mobile-nav a"
    );

    const sections = [...links]
        .map(link => {
            const target = link.getAttribute("href");

            if (!target || !target.startsWith("#")) return null;

            return document.querySelector(target);
        })
        .filter((section, index, array) =>
            section && array.indexOf(section) === index
        );

    const updateHeader = () => {
        header?.classList.toggle(
            "header-scrolled",
            window.scrollY > 20
        );
    };

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) =>
                    b.intersectionRatio - a.intersectionRatio
                );

            if (!visible.length) return;

            const currentId = "#" + visible[0].target.id;

            links.forEach(link => {
                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === currentId
                );
            });
        }, {
            rootMargin: "-20% 0px -60% 0px",
            threshold: [0, 0.2, 0.5]
        });

        sections.forEach(section => observer.observe(section));
    }

    links.forEach(link => {
        link.addEventListener("click", () => {
            document.getElementById("mobileMenuPanel")
                ?.classList.remove("mobile-open");
        });
    });
})();


/* GIFTGURU BADGE ANIMATION */

(() => {
    ["cartCount", "wishlistCount"].forEach(id => {
        const badge = document.getElementById(id);
        if (!badge) return;

        const observer = new MutationObserver(() => {
            badge.classList.remove("updated");
            void badge.offsetWidth;
            badge.classList.add("updated");
        });

        observer.observe(badge, {
            childList: true,
            characterData: true,
            subtree: true
        });
    });
})();


/* GIFTGURU MOBILE MENU ACCESSIBILITY */

document.addEventListener("click", event => {
    if (!mobileMenuPanel || !mobileMenuBtn) return;

    const clickedInsideMenu =
        mobileMenuPanel.contains(event.target);

    const clickedMenuButton =
        mobileMenuBtn.contains(event.target);

    const isMenuOpen =
        mobileMenuPanel.classList.contains("mobile-open");

    if (
        isMenuOpen &&
        !clickedInsideMenu &&
        !clickedMenuButton
    ) {
        mobileMenuPanel.classList.remove("mobile-open");

        mobileMenuBtn.innerHTML =
            '<i data-lucide="menu"></i>';

        mobileMenuBtn.setAttribute(
            "aria-label",
            "Open menu"
        );

        mobileMenuBtn.setAttribute(
            "aria-expanded",
            "false"
        );

        refreshHeaderIcons();
    }
});

/* GIFTGURU ESCAPE KEY CONTROLS */

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;

    if (mobileMenuPanel?.classList.contains("mobile-open")) {
        mobileMenuPanel.classList.remove("mobile-open");

        mobileMenuBtn.innerHTML =
            '<i data-lucide="menu"></i>';

        mobileMenuBtn.setAttribute(
            "aria-label",
            "Open menu"
        );

        mobileMenuBtn.setAttribute(
            "aria-expanded",
            "false"
        );

        refreshHeaderIcons();
    }

    if (mobileSearchPanel?.classList.contains("search-open")) {
        mobileSearchPanel.classList.remove("search-open");

        mobileSearchBtn?.focus();
    }
});
