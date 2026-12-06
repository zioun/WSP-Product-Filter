// ====== আপনার ডাটা এখানে বদলান ======
// category: ক্যাটাগরি | title: কার্ডের টাইটেল | image: ছবির লিঙ্ক | link: বাটনের লিঙ্ক
const projects = [
  { category: "Grocery", title: "FreshMart - Online Grocery Store", image: "https://picsum.photos/seed/g1/600/450", link: "https://example.com" },
  { category: "Grocery", title: "Organic Basket - Daily Needs", image: "https://picsum.photos/seed/g2/600/450", link: "https://example.com" },
  { category: "Grocery", title: "SuperShop - Full Grocery Website", image: "https://picsum.photos/seed/g3/600/450", link: "https://example.com" },
  { category: "Fashion", title: "Trendy - Fashion Ecommerce Website", image: "https://picsum.photos/seed/f1/600/450", link: "https://example.com" },
  { category: "Fashion", title: "Urban Wear - Clothing Store", image: "https://picsum.photos/seed/f2/600/450", link: "https://example.com" },
  { category: "Fashion", title: "Lenzo - Premium Fashion Brand", image: "https://picsum.photos/seed/f3/600/450", link: "https://example.com" },
  { category: "Fashion", title: "Style Hub - Men & Women Fashion", image: "https://picsum.photos/seed/f4/600/450", link: "https://example.com" },
  { category: "Electronics", title: "TechNest - Gadget Shop Website", image: "https://picsum.photos/seed/e1/600/450", link: "https://example.com" },
  { category: "Electronics", title: "VoltX - Electronics Ecommerce", image: "https://picsum.photos/seed/e2/600/450", link: "https://example.com" },
  { category: "Furniture", title: "Woodly - Furniture Store", image: "https://picsum.photos/seed/h1/600/450", link: "https://example.com" },
  { category: "Furniture", title: "HomeNest - Modern Interior Shop", image: "https://picsum.photos/seed/h2/600/450", link: "https://example.com" },
  { category: "Grocery", title: "DailyBazar - Fresh Food Delivery", image: "https://picsum.photos/seed/g4/600/450", link: "https://example.com" },
  { category: "Fashion", title: "Elegance - Women's Collection", image: "https://picsum.photos/seed/f5/600/450", link: "https://example.com" },
  { category: "Electronics", title: "GadgetZone - Mobile & Accessories", image: "https://picsum.photos/seed/e3/600/450", link: "https://example.com" },
  { category: "Furniture", title: "CozyLiving - Home Decor Store", image: "https://picsum.photos/seed/h3/600/450", link: "https://example.com" },
  { category: "Electronics", title: "SmartHub - Smart Home Devices", image: "https://picsum.photos/seed/e4/600/450", link: "https://example.com" },
];

const BUTTON_TEXT = "Preview";
// =====================================

const categoryList = document.getElementById("category-list");
const grid = document.getElementById("project-grid");
const titleEl = document.getElementById("current-title");
const countEl = document.getElementById("current-count");

const categories = ["All", ...new Set(projects.map(p => p.category))];

const countOf = cat =>
  cat === "All" ? projects.length : projects.filter(p => p.category === cat).length;

function renderCategories(active) {
  categoryList.innerHTML = "";
  categories.forEach(cat => {
    const li = document.createElement("li");
    li.innerHTML = `${cat} <span>${countOf(cat)}</span>`;
    if (cat === active) li.classList.add("active");
    li.addEventListener("click", () => {
      renderCategories(cat);
      renderProjects(cat);
    });
    categoryList.appendChild(li);
  });
}

function renderProjects(category) {
  const list = category === "All"
    ? projects
    : projects.filter(p => p.category === category);

  titleEl.textContent = category;
  countEl.textContent = list.length + (list.length === 1 ? " project" : " projects");

  grid.innerHTML = "";
  list.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = (i * 0.05) + "s";
    card.innerHTML = `
      <div class="thumb"><img src="${p.image}" alt="${p.title}" loading="lazy"></div>
      <div class="card-foot">
        <h3>${p.title}</h3>
        <a class="btn" href="${p.link}" target="_blank" rel="noopener">${BUTTON_TEXT}</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

renderCategories("All");
renderProjects("All");