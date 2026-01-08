class I18n {
  constructor() {
    this.currentLang = localStorage.getItem("language") || "en";
    this.translations = {};
    this.langNames = {
      en: "English",
      uk: "Українська",
      ru: "Русский",
      nl: "Nederlands",
    };
    this.langFlags = {
      en: "🇬🇧",
      uk: "🇺🇦",
      ru: "🇷🇺",
      nl: "🇳🇱",
    };
  }

  async init() {
    await this.loadLanguage(this.currentLang);
    this.updatePageContent();
    this.setupLanguageSwitcher();
    this.updateLanguageDisplay();
  }

  async loadLanguage(lang) {
    try {
      const response = await fetch(`languages/${lang}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load language: ${lang}`);
      }
      this.translations = await response.json();
      this.currentLang = lang;
      localStorage.setItem("language", lang);
    } catch (error) {
      console.error("Error loading language:", error);
      if (lang !== "en") {
        await this.loadLanguage("en");
      }
    }
  }

  t(key) {
    const keys = key.split(".");
    let value = this.translations;

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return key;
      }
    }

    return typeof value === "string" ? value : key;
  }

  updatePageContent() {
    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach((element) => {
      const key = element.getAttribute("data-i18n");
      const translation = this.t(key);

      if (element.tagName === "INPUT" && element.type === "submit") {
        element.value = translation;
      } else if (
        element.tagName === "INPUT" ||
        element.tagName === "TEXTAREA"
      ) {
        element.placeholder = translation;
      } else {
        element.textContent = translation;
      }
    });
  }

  updateLanguageDisplay() {
    const currentFlag = this.langFlags[this.currentLang];
    const currentName = this.langNames[this.currentLang];

    const langCurrent = document.querySelector(".lang-current");
    if (langCurrent) {
      const flagSpan = langCurrent.querySelector(".lang-flag");
      const nameSpan = langCurrent.querySelector(".lang-name");
      if (flagSpan) flagSpan.textContent = currentFlag;
      if (nameSpan) nameSpan.textContent = currentName;
    }

    const langOptions = document.querySelectorAll(".lang-option");
    langOptions.forEach((option) => {
      const lang = option.getAttribute("data-lang");
      if (lang === this.currentLang) {
        option.classList.add("active");
      } else {
        option.classList.remove("active");
      }
    });

    const mobileCurrent = document.querySelector(".lang-mobile-current");
    if (mobileCurrent) {
      const flagSpan = mobileCurrent.querySelector(".lang-mobile-flag");
      if (flagSpan) flagSpan.textContent = currentFlag;
    }

    const mobileOptions = document.querySelectorAll(".lang-mobile-option");
    mobileOptions.forEach((option) => {
      const lang = option.getAttribute("data-lang");
      if (lang === this.currentLang) {
        option.classList.add("active");
      } else {
        option.classList.remove("active");
      }
    });
  }

  async switchLanguage(lang) {
    await this.loadLanguage(lang);
    this.updatePageContent();
    this.updateLanguageDisplay();

    const dropdown = document.querySelector(".lang-dropdown");
    if (dropdown) {
      dropdown.classList.remove("open");
    }

    const mobileDropdown = document.querySelector(".lang-mobile-dropdown");
    if (mobileDropdown) {
      mobileDropdown.classList.remove("open");
    }

    if (window.renderProducts) {
      const currentCategory =
        document
          .querySelector(".filter-btn.active")
          ?.getAttribute("data-category") ||
        new URLSearchParams(window.location.search).get("category") ||
        "all";
      const containerId = document.getElementById("catalog-products")
        ? "catalog-products"
        : "featured-products";
      window.renderProducts(currentCategory, containerId);
    }
    if (window.renderFeaturedProducts) {
      window.renderFeaturedProducts();
    }
    if (window.renderCart) {
      window.renderCart();
    }
    if (window.renderOrderSummary) {
      window.renderOrderSummary();
    }
  }

  setupLanguageSwitcher() {
    const langCurrent = document.querySelector(".lang-current");
    const langOptions = document.querySelectorAll(".lang-option");
    const mobileCurrent = document.querySelector(".lang-mobile-current");
    const mobileOptions = document.querySelectorAll(".lang-mobile-option");
    const langDropdown = document.querySelector(".lang-dropdown");
    const mobileDropdown = document.querySelector(".lang-mobile-dropdown");

    if (langCurrent && langDropdown) {
      langCurrent.addEventListener("click", (e) => {
        e.stopPropagation();
        langDropdown.classList.toggle("open");
      });
    }

    langOptions.forEach((option) => {
      option.addEventListener("click", async (e) => {
        e.stopPropagation();
        const lang = option.getAttribute("data-lang");
        await this.switchLanguage(lang);
      });
    });

    if (mobileCurrent && mobileDropdown) {
      mobileCurrent.addEventListener("click", (e) => {
        e.stopPropagation();
        mobileDropdown.classList.toggle("open");
      });
    }

    mobileOptions.forEach((option) => {
      option.addEventListener("click", async (e) => {
        e.stopPropagation();
        const lang = option.getAttribute("data-lang");
        await this.switchLanguage(lang);
      });
    });

    document.addEventListener("click", (e) => {
      if (langDropdown && !langDropdown.contains(e.target)) {
        langDropdown.classList.remove("open");
      }
      if (mobileDropdown && !mobileDropdown.contains(e.target)) {
        mobileDropdown.classList.remove("open");
      }
    });

    this.updateLanguageDisplay();
  }
}

window.i18n = new I18n();
