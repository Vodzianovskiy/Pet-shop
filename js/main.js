document.addEventListener("DOMContentLoaded", async () => {
  await window.i18n.init();

  updateCartBadge();

  if (window.loadProducts) {
    await window.loadProducts();
  }

  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  if (currentPage === "index.html" || currentPage === "") {
    if (window.renderFeaturedProducts) {
      window.renderFeaturedProducts();
    }

    const categoryCards = document.querySelectorAll(".category-card");
    categoryCards.forEach((card) => {
      card.addEventListener("click", () => {
        const category = card.getAttribute("data-category");
        window.location.href = `catalog.html?category=${category}`;
      });
    });
  }

  if (currentPage === "catalog.html") {
    if (window.setupCategoryFilters) {
      window.setupCategoryFilters();
    }

    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get("category") || "all";
    if (window.filterByCategory) {
      window.filterByCategory(category);
    }
  }

  if (currentPage === "cart.html") {
    if (window.renderCart) {
      window.renderCart();
    }
  }

  if (currentPage === "order.html") {
    if (window.renderOrderSummary) {
      window.renderOrderSummary();
    }

    const cart = window.getCart();
    if (cart.length === 0) {
      window.location.href = "cart.html";
    }
  }

  setupSmoothScrolling();
  setupBackToTop();
  setupHamburgerMenu();
});

function setupHamburgerMenu() {
  const hamburger = document.querySelector(".hamburger");
  const navMenu = document.querySelector(".nav-menu");
  const navOverlay = document.querySelector(".nav-overlay");
  const navLinks = document.querySelectorAll(".nav-links a");

  if (!hamburger || !navMenu || !navOverlay) return;

  function toggleMenu() {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
    navOverlay.classList.toggle("active");
    document.body.style.overflow = navMenu.classList.contains("active")
      ? "hidden"
      : "";
  }

  function closeMenu() {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
    navOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  hamburger.addEventListener("click", toggleMenu);
  navOverlay.addEventListener("click", closeMenu);

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMenu();
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      closeMenu();
    }
  });
}

function setupSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href !== "#") {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    });
  });
}

function setupBackToTop() {
  const backToTopBtn = document.createElement("button");
  backToTopBtn.innerHTML = "↑";
  backToTopBtn.className = "back-to-top";
  backToTopBtn.setAttribute("aria-label", "Back to top");
  backToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        background: var(--primary);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        display: none;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        transition: all 0.3s ease;
        min-width: 50px;
        min-height: 50px;
    `;

  document.body.appendChild(backToTopBtn);

  function updateButtonPosition() {
    if (window.innerWidth <= 768) {
      backToTopBtn.style.bottom = "90px";
    } else {
      backToTopBtn.style.bottom = "30px";
    }
  }

  window.addEventListener("scroll", () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.style.display = "block";
    } else {
      backToTopBtn.style.display = "none";
    }
  });

  window.addEventListener("resize", updateButtonPosition);
  updateButtonPosition();

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  backToTopBtn.addEventListener("mouseenter", () => {
    if (window.matchMedia("(hover: hover)").matches) {
      backToTopBtn.style.transform = "scale(1.1)";
    }
  });

  backToTopBtn.addEventListener("mouseleave", () => {
    backToTopBtn.style.transform = "scale(1)";
  });

  backToTopBtn.addEventListener("touchstart", () => {
    backToTopBtn.style.opacity = "0.8";
  });

  backToTopBtn.addEventListener("touchend", () => {
    setTimeout(() => {
      backToTopBtn.style.opacity = "1";
    }, 100);
  });
}

function formatPrice(price) {
  return `$${price.toFixed(2)}`;
}

function showLoadingSpinner() {
  const spinner = document.createElement("div");
  spinner.id = "loading-spinner";
  spinner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
  spinner.innerHTML = `
        <div class="spinner" style="
            width: 50px;
            height: 50px;
            border: 5px solid #f3f3f3;
            border-top: 5px solid var(--primary);
            border-radius: 50%;
        "></div>
    `;
  document.body.appendChild(spinner);
}

function hideLoadingSpinner() {
  const spinner = document.getElementById("loading-spinner");
  if (spinner) {
    document.body.removeChild(spinner);
  }
}

window.formatPrice = formatPrice;
window.showLoadingSpinner = showLoadingSpinner;
window.hideLoadingSpinner = hideLoadingSpinner;
