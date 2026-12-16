/**
 * store.js
 * Fetches products.json and renders product cards into #product-grid.
 * To add a product: edit products.json only. No changes needed here.
 */

(function () {
  const GRID_SELECTOR = "#product-grid";
  const DATA_URL = "products.json";

  function formatPrice(amount, currency) {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency || "USD",
      }).format(amount);
    } catch (e) {
      return `$${amount.toFixed(2)}`;
    }
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    const img = document.createElement("img");
    img.className = "product-card__image";
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";

    const body = document.createElement("div");
    body.className = "product-card__body";

    const title = document.createElement("h3");
    title.className = "product-card__title";
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.className = "product-card__description";
    desc.textContent = product.description;

    const price = document.createElement("p");
    price.className = "product-card__price";
    price.textContent = formatPrice(product.price, product.currency);

    const button = document.createElement("a");
    button.className = "product-card__buy-button";
    if (product.inStock) {
      button.href = product.stripePaymentLink;
      button.textContent = "Buy Now";
      button.target = "_blank";
      button.rel = "noopener noreferrer";
    } else {
      button.href = "#";
      button.textContent = "Sold Out";
      button.classList.add("product-card__buy-button--disabled");
      button.addEventListener("click", (e) => e.preventDefault());
    }

    body.append(title, desc, price, button);
    card.append(img, body);
    return card;
  }

  async function loadProducts() {
    const grid = document.querySelector(GRID_SELECTOR);
    if (!grid) {
      console.warn(`store.js: no element found for selector "${GRID_SELECTOR}"`);
      return;
    }

    grid.innerHTML = '<p class="store-loading">Loading products&hellip;</p>';

    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const products = await response.json();

      grid.innerHTML = "";
      if (!Array.isArray(products) || products.length === 0) {
        grid.innerHTML = '<p class="store-empty">No products available right now.</p>';
        return;
      }

      const fragment = document.createDocumentFragment();
      products.forEach((p) => fragment.appendChild(createProductCard(p)));
      grid.appendChild(fragment);
    } catch (err) {
      console.error("store.js: failed to load products.json", err);
      grid.innerHTML =
        '<p class="store-error">Could not load products. Please try again later.</p>';
    }
  }

  document.addEventListener("DOMContentLoaded", loadProducts);
})();
