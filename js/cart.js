function getCart() {
  const cartJson = localStorage.getItem("cart");
  return cartJson ? JSON.parse(cartJson) : [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(productId) {
  const cart = getCart();
  const product = window.products
    ? window.products.find((p) => p.id === productId)
    : null;

  if (!product) {
    console.error("Product not found:", productId);
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity += 1;
    } else {
      showToast(
        window.i18n ? window.i18n.t("product.out_of_stock") : "Out of stock"
      );
      return;
    }
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  }

  saveCart(cart);
  updateCartBadge();

  if (window.i18n) {
    showToast(window.i18n.t("cart.item_added"));
  } else {
    showToast("Item added to cart!");
  }
}

function removeFromCart(productId) {
  const cart = getCart();
  const updatedCart = cart.filter((item) => item.id !== productId);
  saveCart(updatedCart);
  updateCartBadge();

  if (window.renderCart) {
    window.renderCart();
  }
}

function updateQuantity(productId, quantity) {
  if (quantity < 1) {
    removeFromCart(productId);
    return;
  }

  const cart = getCart();
  const item = cart.find((item) => item.id === productId);

  if (item) {
    const product = window.products
      ? window.products.find((p) => p.id === productId)
      : null;
    if (product && quantity > product.stock) {
      quantity = product.stock;
    }
    item.quantity = quantity;
    saveCart(cart);
    updateCartBadge();

    if (window.renderCart) {
      window.renderCart();
    }
  }
}

function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function getCartCount() {
  const cart = getCart();
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartBadge() {
  const badges = document.querySelectorAll(".cart-badge");
  const count = getCartCount();
  badges.forEach((badge) => {
    badge.textContent = count;
    if (count > 0) {
      badge.style.display = "flex";
    } else {
      badge.style.display = "none";
    }
  });
}

function getProductNameForCart(item, lang = "en") {
  if (typeof item.name === "object") {
    return item.name[lang] || item.name.en || "Product";
  }
  return item.name || "Product";
}

function renderCart() {
  const cartContainer = document.getElementById("cart-items");
  const emptyCart = document.getElementById("empty-cart");
  const cartSummary = document.getElementById("cart-summary");
  const cart = getCart();
  const lang =
    window.i18n && window.i18n.currentLang ? window.i18n.currentLang : "en";

  if (cart.length === 0) {
    if (cartContainer) cartContainer.innerHTML = "";
    if (emptyCart) emptyCart.style.display = "block";
    if (cartSummary) cartSummary.style.display = "none";
    return;
  }

  if (emptyCart) emptyCart.style.display = "none";
  if (cartSummary) cartSummary.style.display = "block";

  if (cartContainer) {
    cartContainer.innerHTML = "";
    cart.forEach((item) => {
      const name = getProductNameForCart(item, lang);
      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";
      cartItem.innerHTML = `
                <img src="${
                  item.image
                }" alt="${name}" class="cart-item-image" loading="lazy">
                <div class="cart-item-info">
                    <h3 class="cart-item-name">${name}</h3>
                    <div class="cart-item-price">$${(
                      item.price * item.quantity
                    ).toFixed(2)}</div>
                    <div class="cart-item-controls">
                        <div class="quantity-control">
                            <button class="quantity-btn" onclick="window.updateQuantity(${
                              item.id
                            }, ${item.quantity - 1})">-</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn" onclick="window.updateQuantity(${
                              item.id
                            }, ${item.quantity + 1})">+</button>
                        </div>
                        <button class="remove-btn" onclick="window.removeFromCart(${
                          item.id
                        })">
                            ${
                              window.i18n
                                ? window.i18n.t("cart.remove")
                                : "Remove"
                            }
                        </button>
                    </div>
                </div>
            `;
      cartContainer.appendChild(cartItem);
    });
  }

  const subtotal = getCartTotal();
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");

  if (subtotalEl) {
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  }
  if (totalEl) {
    totalEl.textContent = `$${subtotal.toFixed(2)}`;
  }
}

function renderOrderSummary() {
  const orderItemsContainer = document.getElementById("order-items");
  const orderTotalEl = document.getElementById("order-total");
  const cart = getCart();
  const lang =
    window.i18n && window.i18n.currentLang ? window.i18n.currentLang : "en";

  if (orderItemsContainer) {
    orderItemsContainer.innerHTML = "";
    cart.forEach((item) => {
      const name = getProductNameForCart(item, lang);
      const orderItem = document.createElement("div");
      orderItem.className = "order-item";
      orderItem.innerHTML = `
                <span>${name} x${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            `;
      orderItemsContainer.appendChild(orderItem);
    });
  }

  const total = getCartTotal();
  if (orderTotalEl) {
    orderTotalEl.textContent = `$${total.toFixed(2)}`;
  }
}

function clearCart() {
  saveCart([]);
  updateCartBadge();
  if (window.renderCart) {
    window.renderCart();
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("hiding");
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

window.getCart = getCart;
window.saveCart = saveCart;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.getCartTotal = getCartTotal;
window.getCartCount = getCartCount;
window.updateCartBadge = updateCartBadge;
window.renderCart = renderCart;
window.renderOrderSummary = renderOrderSummary;
window.clearCart = clearCart;
window.showToast = showToast;
