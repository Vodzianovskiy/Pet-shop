let products = [];

async function loadProducts() {
  try {
    const response = await fetch("data/products.json");
    if (!response.ok) {
      throw new Error("Failed to load products");
    }
    const data = await response.json();
    products = data.products;
    window.products = products;
    return products;
  } catch (error) {
    console.error("Error loading products:", error);
    return [];
  }
}

function getProductName(product, lang = "en") {
  if (typeof product.name === "object") {
    return product.name[lang] || product.name.en || "Product";
  }
  return product.name || "Product";
}

function getProductDescription(product, lang = "en") {
  if (typeof product.description === "object") {
    return product.description[lang] || product.description.en || "";
  }
  return product.description || "";
}

function getProductAlt(product, lang = "en") {
  if (product.alt && typeof product.alt === "object") {
    return (
      product.alt[lang] ||
      product.alt.en ||
      product.name[lang] ||
      product.name.en ||
      "Product"
    );
  }
  return product.alt || product.name[lang] || product.name.en || "Product";
}

function createProductCard(product) {
  const lang =
    window.i18n && window.i18n.currentLang ? window.i18n.currentLang : "en";
  const name = getProductName(product, lang);
  const description = getProductDescription(product, lang);
  const altText = getProductAlt(product, lang);
  const price = product.price || 0;
  const stock = product.stock || 0;
  const inStock = stock > 0;

  const card = document.createElement("div");
  card.className = "product-card";
  card.innerHTML = `
        <img src="${
          product.image
        }" alt="${altText}" class="product-image" loading="lazy">
        <div class="product-info">
            <h3 class="product-name">${name}</h3>
            <p class="product-description">${description}</p>
            <div class="product-price">$${price.toFixed(2)}</div>
            <div class="product-stock ${inStock ? "in-stock" : "out-of-stock"}">
                ${
                  inStock
                    ? window.i18n
                      ? window.i18n.t("product.in_stock")
                      : "In Stock"
                    : window.i18n
                    ? window.i18n.t("product.out_of_stock")
                    : "Out of Stock"
                }
            </div>
            <button class="add-to-cart-btn" data-product-id="${product.id}" ${
    !inStock ? "disabled" : ""
  }>
                ${
                  window.i18n
                    ? window.i18n.t("product.add_to_cart")
                    : "Add to Cart"
                }
            </button>
        </div>
    `;

  const productImage = card.querySelector(".product-image");
  if (productImage) {
    if (productImage.complete) {
      productImage.classList.add("loaded");
    } else {
      productImage.addEventListener("load", () => {
        productImage.classList.add("loaded");
      });
      productImage.addEventListener("error", () => {
        productImage.style.opacity = "1";
      });
    }
  }

  const addToCartBtn = card.querySelector(".add-to-cart-btn");
  if (addToCartBtn && inStock) {
    addToCartBtn.addEventListener("click", () => {
      if (window.addToCart) {
        window.addToCart(product.id);
      }
    });
  }

  return card;
}

function renderProducts(category = "all", containerId = "catalog-products") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const filteredProducts =
    category === "all"
      ? products
      : products.filter((p) => p.category === category);

  container.innerHTML = "";

  if (filteredProducts.length === 0) {
    const emptyState = document.getElementById("empty-state");
    if (emptyState) {
      emptyState.style.display = "block";
    }
    return;
  }

  if (document.getElementById("empty-state")) {
    document.getElementById("empty-state").style.display = "none";
  }

  filteredProducts.forEach((product) => {
    const card = createProductCard(product);
    container.appendChild(card);
  });
}

function filterByCategory(category) {
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    if (btn.getAttribute("data-category") === category) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  renderProducts(category);
}

function setupCategoryFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.getAttribute("data-category");
      filterByCategory(category);
    });
  });
}

function renderFeaturedProducts() {
  const featuredContainer = document.getElementById("featured-products");
  if (!featuredContainer) return;

  const featuredProducts = products.slice(0, 6);
  featuredContainer.innerHTML = "";

  featuredProducts.forEach((product) => {
    const card = createProductCard(product);
    featuredContainer.appendChild(card);
  });
}

window.products = products;
window.loadProducts = loadProducts;
window.renderProducts = renderProducts;
window.filterByCategory = filterByCategory;
window.setupCategoryFilters = setupCategoryFilters;
window.renderFeaturedProducts = renderFeaturedProducts;
