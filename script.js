// ডাটা json.js ফাইলে আছে (index.html-এ এই ফাইলের আগে লোড হয়)

const BUTTON_TEXT = "Preview";
const PAGE_SIZE = 10;                 // একবারে কয়টা কার্ড আসবে (Load More চাপলে আরও এতগুলো)
const SHOTS_DIR = "assets/shots/";    // স্ক্রিনশট ছবির ফোল্ডার (make_shots.py এখানে সেভ করে)

// লিঙ্ক থেকে ফাইলের নাম বানানোর নিয়ম — make_shots.py-র slugify-র সাথে হুবহু এক
function slugify(url) {
  return url.trim().toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const categoryList = document.getElementById("category-list");
const grid = document.getElementById("project-grid");
const titleEl = document.getElementById("current-title");
const countEl = document.getElementById("current-count");

const categories = ["All", ...new Set(projects.map(p => p.category))];
const countOf = cat =>
  cat === "All" ? projects.length : projects.filter(p => p.category === cat).length;

/* ---------- Sidebar ---------- */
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

/* ---------- Cards ---------- */
const loadMoreWrap = document.getElementById("load-more-wrap");
const loadMoreBtn = document.getElementById("load-more");

let currentList = [];
let shown = 0;

function renderProjects(category) {
  currentList = category === "All"
    ? projects
    : projects.filter(p => p.category === category);

  titleEl.textContent = category;
  countEl.textContent = currentList.length + (currentList.length === 1 ? " project" : " projects");

  shown = 0;
  grid.innerHTML = "";
  renderNextBatch();
}

function renderNextBatch() {
  const batch = currentList.slice(shown, shown + PAGE_SIZE);

  batch.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = (i * 0.05) + "s";
    card.innerHTML = `
      <div class="thumb">
        <img src="${SHOTS_DIR}${slugify(p.link)}.webp" alt="" loading="lazy" decoding="async">
      </div>
      <button type="button" class="btn">${BUTTON_TEXT}</button>
    `;

    const thumb = card.querySelector(".thumb");
    const img = card.querySelector("img");
    img.addEventListener("load", () => thumb.classList.add("loaded"));
    img.addEventListener("error", () => { img.remove(); thumb.classList.add("missing"); });

    card.querySelector(".btn").addEventListener("click", () => openModal(p.link));
    thumb.addEventListener("click", () => openModal(p.link));
    grid.appendChild(card);
  });

  shown += batch.length;
  loadMoreWrap.hidden = shown >= currentList.length;
}

loadMoreBtn.addEventListener("click", renderNextBatch);

/* ---------- Popup ---------- */
const modal = document.getElementById("modal");
const modalFrame = document.getElementById("modal-frame");
const modalSpinner = document.getElementById("modal-spinner");
const deviceBtns = document.querySelectorAll(".device");

function setDevice(type) {
  modal.dataset.device = type;
  deviceBtns.forEach(b => b.classList.toggle("active", b.dataset.device === type));
}

function openModal(url) {
  setDevice("desktop");
  modalSpinner.classList.remove("hidden");
  modalFrame.src = url;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  setTimeout(() => { if (!modal.classList.contains("open")) modalFrame.src = "about:blank"; }, 250);
}

modalFrame.addEventListener("load", () => {
  if (modalFrame.src !== "about:blank") modalSpinner.classList.add("hidden");
});
modal.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
deviceBtns.forEach(b => b.addEventListener("click", () => setDevice(b.dataset.device)));
document.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

/* ---------- Start ---------- */
renderCategories("All");
renderProjects("All");