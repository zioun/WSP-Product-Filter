// ডাটা json.js ফাইলে আছে (index.html-এ এই ফাইলের আগে লোড হয়)

const BUTTON_TEXT = "Preview";
const DESKTOP_WIDTH = 1280; // কার্ডের আইফ্রেম এই প্রস্থে রেন্ডার হয়ে ছোট হয়ে দেখায়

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
const resizer = new ResizeObserver(entries => {
  entries.forEach(({ target, contentRect }) => {
    const frame = target.querySelector("iframe");
    if (frame) frame.style.transform = `scale(${contentRect.width / DESKTOP_WIDTH})`;
  });
});

function renderProjects(category) {
  const list = category === "All"
    ? projects
    : projects.filter(p => p.category === category);

  titleEl.textContent = category;
  countEl.textContent = list.length + (list.length === 1 ? " project" : " projects");

  resizer.disconnect();
  grid.innerHTML = "";

  list.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = (i * 0.05) + "s";
    card.innerHTML = `
      <div class="thumb">
        <iframe src="${p.link}" loading="lazy" tabindex="-1" scrolling="no"
                sandbox="allow-scripts allow-same-origin" title="Preview"></iframe>
      </div>
      <button type="button" class="btn">${BUTTON_TEXT}</button>
    `;
    card.querySelector(".btn").addEventListener("click", () => openModal(p.link));
    card.querySelector(".thumb").addEventListener("click", () => openModal(p.link));
    grid.appendChild(card);
    resizer.observe(card.querySelector(".thumb"));
  });
}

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