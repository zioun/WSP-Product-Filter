// ডাটা json.js ফাইলে আছে (index.html-এ এই ফাইলের আগে লোড হয়)

const BUTTON_TEXT = "Preview";
const PAGE_SIZE = 10;        // একবারে কয়টা কার্ড আসবে (Load More চাপলে আরও এতগুলো)
const FRAME_TIMEOUT = 15000; // ধীর নেটে একটা ফ্রেমের জন্য সর্বোচ্চ এত মিলিসেকেন্ড অপেক্ষা, তারপর পরেরটা শুরু
const FRAME_GAP = 150;       // এক ফ্রেম লোড হওয়ার পর পরেরটা শুরুর আগে বিরতি (ms)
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
    target.style.setProperty("--scale", contentRect.width / DESKTOP_WIDTH);
  });
});

const loadMoreWrap = document.getElementById("load-more-wrap");
const loadMoreBtn = document.getElementById("load-more");

let currentList = [];
let shown = 0;
let queue = [];
let session = 0; // ক্যাটাগরি বদলালে পুরনো লোডিং বাতিল করতে

function renderProjects(category) {
  currentList = category === "All"
    ? projects
    : projects.filter(p => p.category === category);

  titleEl.textContent = category;
  countEl.textContent = currentList.length + (currentList.length === 1 ? " project" : " projects");

  session++;
  queue = [];
  shown = 0;
  resizer.disconnect();
  grid.innerHTML = "";
  loadMoreWrap.hidden = true;

  renderNextBatch();
}

function renderNextBatch() {
  const batch = currentList.slice(shown, shown + PAGE_SIZE);
  loadMoreWrap.hidden = true;

  batch.forEach((p, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = (i * 0.05) + "s";
    card.innerHTML = `
      <div class="thumb">
        <div class="thumb-status"><i class="ring"></i><span>Waiting…</span></div>
      </div>
      <button type="button" class="btn">${BUTTON_TEXT}</button>
    `;
    card.querySelector(".btn").addEventListener("click", () => openModal(p.link));
    card.querySelector(".thumb").addEventListener("click", () => openModal(p.link));
    grid.appendChild(card);

    const thumb = card.querySelector(".thumb");
    resizer.observe(thumb);
    queue.push({ thumb, url: p.link });
  });

  shown += batch.length;
  loadQueue(session);
}

// একটার পর একটা ফ্রেম লোড — আগেরটা শেষ (বা টাইমআউট) হলে তবেই পরেরটা
function loadQueue(id) {
  if (id !== session) return;

  const item = queue.shift();
  if (!item) { showLoadMore(); return; }

  const { thumb, url } = item;
  const status = thumb.querySelector(".thumb-status");
  thumb.classList.add("loading");
  status.querySelector("span").textContent = "Loading…";

  let done = false;
  const next = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    setTimeout(() => loadQueue(id), FRAME_GAP);
  };
  const timer = setTimeout(next, FRAME_TIMEOUT);

  // iframe এখনই তৈরি হয় (আগে নয়), তাই খালি পেজের ভুয়া load ইভেন্ট আসে না
  const frame = document.createElement("iframe");
  frame.setAttribute("tabindex", "-1");
  frame.setAttribute("scrolling", "no");
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  frame.title = "Preview";
  frame.addEventListener("load", () => {
    thumb.classList.remove("loading");
    thumb.classList.add("loaded");
    status.remove();
    next();
  }, { once: true });
  frame.addEventListener("error", next, { once: true });
  frame.src = url;
  thumb.appendChild(frame);
}

function showLoadMore() {
  const left = currentList.length - shown;
  if (left > 0) {
    loadMoreBtn.textContent = "Load More";
    loadMoreWrap.hidden = false;
  }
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