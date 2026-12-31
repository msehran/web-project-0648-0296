import { heroSection } from "../components/hero-section.js";
import { renderProductCard } from "../components/product-cart.js";
import productData from "../Json/products.json" with { type: "json" };

const hero = document.querySelector(".hero");
hero.innerHTML = heroSection(
  "Shop All Products",
  "Timeless fashion for Every You",
  "Explore our complete collection of modern, versatile and sustainable fashion essentials.",
  false,
  "",
  "mv-image.png",
  "",
);

const filterPanel = document.querySelector(".products-filter");
const categoryOptions = document.querySelector(".filter-options");
const typeOptions = document.querySelector(".type-options");
const sizeOptions = document.querySelector(".size-options");
const colorOptions = document.querySelector(".color-options");
const priceSlider = document.querySelector(".price-slider input");
const priceLabels = document.querySelectorAll(".price-labels span");
const sortSelect = document.querySelector("#sort-products");
const productsGrid = document.querySelector(".products-grid");
const resultsCount = document.querySelector(".products-toolbar > p");
const pagination = document.querySelector(".pagination");
const filterToggle = document.querySelector(".filter-toggle");
const pageSize = 12;

const categories = [...new Set(productData.map(({ category }) => category))];
const types = [...new Set(productData.map(({ type }) => type))];
const sizes = [...new Set(productData.flatMap(({ sizes }) => sizes))];
const colors = [...new Set(productData.flatMap(({ colors }) => colors))];
const maxPrice = Math.ceil(Math.max(...productData.map(({ price }) => price)));

categoryOptions.innerHTML = [
  `<label><input type="radio" name="category" value="all" checked> All <span>(${productData.length})</span></label>`,
  ...categories.map((category) => {
    const count = productData.filter(
      (product) => product.category === category,
    ).length;
    return `<label><input type="radio" name="category" value="${category}"> ${category} <span>(${count})</span></label>`;
  }),
].join("");

typeOptions.innerHTML = types
  .map((type) => {
    const count = productData.filter((product) => product.type === type).length;
    return `<label><input type="checkbox" value="${type}"> ${type} <span>(${count})</span></label>`;
  })
  .join("");

sizeOptions.innerHTML = sizes
  .map(
    (size) =>
      `<label><input type="checkbox" value="${size}"><span>${size}</span></label>`,
  )
  .join("");

colorOptions.innerHTML = colors
  .map(
    (color) =>
      `<label><input type="checkbox" value="${color}" aria-label="${color}"><span style="--swatch:${color}" title="${color}"></span></label>`,
  )
  .join("");

priceSlider.max = String(maxPrice);
priceSlider.value = String(maxPrice);
priceLabels[1].textContent = `$${maxPrice}`;

let currentPage = 1;

function getFilteredProducts() {
  const category =
    filterPanel.querySelector('input[name="category"]:checked')?.value ?? "all";
  const selectedTypes = [...typeOptions.querySelectorAll("input:checked")].map(
    (input) => input.value,
  );
  const selectedSizes = [...sizeOptions.querySelectorAll("input:checked")].map(
    (input) => input.value,
  );
  const selectedColors = [
    ...colorOptions.querySelectorAll("input:checked"),
  ].map((input) => input.value);
  const priceLimit = Number(priceSlider.value);

  const filtered = productData.filter((product) => {
    return (
      (category === "all" || product.category === category) &&
      (!selectedTypes.length || selectedTypes.includes(product.type)) &&
      (!selectedSizes.length ||
        selectedSizes.some((size) => product.sizes.includes(size))) &&
      (!selectedColors.length ||
        selectedColors.some((color) => product.colors.includes(color))) &&
      product.price <= priceLimit
    );
  });

  switch (sortSelect.value) {
    case "newest":
      return filtered.sort((a, b) => b.id - a.id);
    case "low":
      return filtered.sort((a, b) => a.price - b.price);
    case "high":
      return filtered.sort((a, b) => b.price - a.price);
    default:
      return filtered.sort((a, b) => a.id - b.id);
  }
}

function render() {
  const products = getFilteredProducts();
  const pageCount = Math.ceil(products.length / pageSize);
  currentPage = Math.min(currentPage, Math.max(pageCount, 1));

  const start = (currentPage - 1) * pageSize;
  const visibleProducts = products.slice(start, start + pageSize);

  productsGrid.innerHTML = visibleProducts.length
    ? visibleProducts.map(renderProductCard).join("")
    : "<p>No products match your filters.</p>";

  const firstItem = products.length ? start + 1 : 0;
  const lastItem = Math.min(start + pageSize, products.length);
  resultsCount.innerHTML = `Showing <strong>${firstItem}-${lastItem}</strong> of <strong>${products.length}</strong> products`;

  pagination.innerHTML =
    pageCount <= 1
      ? ""
      : [
          `<button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""} aria-label="Previous page">←</button>`,
          ...Array.from({ length: pageCount }, (_, index) => {
            const page = index + 1;
            return `<button type="button" data-page="${page}" class="${page === currentPage ? "current-page" : ""}" ${page === currentPage ? 'aria-current="page"' : ""}>${page}</button>`;
          }),
          `<button type="button" data-page="${currentPage + 1}" ${currentPage === pageCount ? "disabled" : ""} aria-label="Next page">→</button>`,
        ].join("");
}

filterPanel.addEventListener("change", () => {
  currentPage = 1;
  render();
});

priceSlider.addEventListener("input", () => {
  priceLabels[1].textContent = `$${priceSlider.value}`;
  currentPage = 1;
  render();
});

sortSelect.addEventListener("change", () => {
  currentPage = 1;
  render();
});

pagination.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;

  currentPage = Number(button.dataset.page);
  render();
});

document.querySelector(".clear-filters").addEventListener("click", (event) => {
  event.preventDefault();
  filterPanel.querySelector('input[name="category"][value="all"]').checked =
    true;
  filterPanel.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.checked = false;
  });
  priceSlider.value = String(maxPrice);
  priceLabels[1].textContent = `$${maxPrice}`;
  sortSelect.value = "featured";
  currentPage = 1;
  render();
});

filterToggle.addEventListener("click", () => {
  const isOpen = getComputedStyle(filterPanel).display !== "none";
  filterPanel.style.display = isOpen ? "none" : "block";
  filterToggle.setAttribute("aria-expanded", String(!isOpen));
});

render();
