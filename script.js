// ডাটা json.js ফাইলে আছে (index.html-এ এই ফাইলের আগে লোড হয়)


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