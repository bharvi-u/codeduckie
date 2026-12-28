const API_BASE = "http://localhost:8000/api";

/* ===== Centralized API Helper ===== */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  // If token expired or was tampered with, reset auth cleanly
  if (res.status === 401 && token && !endpoint.startsWith("/auth/")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    updateAuthUI();
    openAuthModal();
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}

let tutorials = [];
let activeCategory = "all";
let currentTutorialId = null;
let currentChapterIndex = 0;

/* ===== Theme Toggle ===== */
function initTheme() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;

  const saved = localStorage.getItem("theme");
  if (saved === "dark") {
    document.body.classList.add("dark");
    btn.textContent = "☀️";
  }

  btn.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    btn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

/* ===== Categories Mega-Menu ===== */
function openCategoriesMenu() {
  document.getElementById("categoriesMenu")?.classList.remove("hidden");
}

function closeCategoriesMenu() {
  document.getElementById("categoriesMenu")?.classList.add("hidden");
}

function openTutorialFromMenu(id) {
  closeCategoriesMenu();
  openTutorial(id);
}

function navigateFromMenu(view) {
  closeCategoriesMenu();
  navigateTo(view);
}

function filterFromMenu(category) {
  closeCategoriesMenu();
  navigateTo("home");
  activeCategory = category;
  document.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.category === category);
  });
  renderCards();
  document.querySelector(".section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ===== Fetch Tutorials from Backend API ===== */
async function loadTutorials() {
  const grid = document.getElementById("tutorialGrid");
  if (grid) {
    grid.innerHTML = `<p class="empty-state">Loading tutorials...</p>`;
  }

  try {
    const res = await fetch(`${API_BASE}/tutorials`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    tutorials = await res.json();
    renderCards();
  } catch (err) {
    console.error("Failed to fetch tutorials:", err);
    if (grid) {
      grid.innerHTML = `<p class="empty-state">Could not connect to backend API. Make sure <code>node server.js</code> is running on port 8000.</p>`;
    }
  }
}

/* ===== Render Tutorials Grid (Home) ===== */
function renderCards() {
  const grid = document.getElementById("tutorialGrid");
  if (!grid) return;

  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();

  const filtered = tutorials.filter((tut) => {
    const matchCategory = activeCategory === "all" || tut.category === activeCategory;
    const matchQuery =
      tut.title.toLowerCase().includes(query) ||
      tut.description.toLowerCase().includes(query) ||
      tut.category.toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-state">No tutorials found for "${query}".</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (tut) => `
      <div class="card" onclick="openTutorial('${tut.id}')">
        <span class="badge">${tut.category.toUpperCase()}</span>
        <h3>${tut.title}</h3>
        <p>${tut.description}</p>
        <div class="card-footer">
          <span>${tut.chapters.length} ${tut.chapters.length === 1 ? "chapter" : "chapters"}</span>
          <span class="read-link">Start reading →</span>
        </div>
      </div>
    `
    )
    .join("");
}

/* ===== Reader View ===== */
function openTutorial(id, chapterIndex = 0) {
  const tutorial = tutorials.find((t) => t.id === id);
  if (!tutorial) return;

  currentTutorialId = id;
  currentChapterIndex = chapterIndex;
  navigateTo("reader");
  renderReader();
}

function renderReader() {
  const tutorial = tutorials.find((t) => t.id === currentTutorialId);
  if (!tutorial) return;

  const chapter = tutorial.chapters[currentChapterIndex] || tutorial.chapters[0];

  const sidebarTitle = document.getElementById("sidebarTitle");
  const chapterList = document.getElementById("chapterList");
  const readerCategory = document.getElementById("readerCategory");
  const chapterTitle = document.getElementById("chapterTitle");
  const chapterBody = document.getElementById("chapterBody");
  const prevBtn = document.getElementById("prevChapterBtn");
  const nextBtn = document.getElementById("nextChapterBtn");

  if (sidebarTitle) sidebarTitle.textContent = tutorial.title;
  if (readerCategory) readerCategory.textContent = tutorial.title;
  if (chapterTitle) chapterTitle.textContent = chapter.title;
  if (chapterBody) chapterBody.innerHTML = chapter.content || "";

  if (chapterList) {
    chapterList.innerHTML = tutorial.chapters
      .map(
        (ch, idx) => `
        <li class="${idx === currentChapterIndex ? "active" : ""}" onclick="openTutorial('${tutorial.id}', ${idx})">
          ${ch.title}
        </li>
      `
      )
      .join("");
  }

  if (prevBtn) {
    prevBtn.disabled = currentChapterIndex === 0;
    prevBtn.onclick = () => {
      if (currentChapterIndex > 0) openTutorial(tutorial.id, currentChapterIndex - 1);
    };
  }

  if (nextBtn) {
    nextBtn.disabled = currentChapterIndex === tutorial.chapters.length - 1;
    nextBtn.onclick = () => {
      if (currentChapterIndex < tutorial.chapters.length - 1) {
        openTutorial(tutorial.id, currentChapterIndex + 1);
      }
    };
  }
}

/* ===== Auth (Login / Register) ===== */
let isRegisterMode = false;

function updateAuthUI() {
  const loginBtn = document.getElementById("loginBtn");
  const userMenu = document.getElementById("userMenu");
  const userAvatar = document.getElementById("userAvatar");
  const logoutBtn = document.getElementById("logoutBtn");
  const savedUser = JSON.parse(localStorage.getItem("user") || "null");

  if (!loginBtn || !userMenu) return;

  if (savedUser) {
    loginBtn.classList.add("hidden");
    userMenu.classList.remove("hidden");

    const initial = (savedUser.name || savedUser.email || "U").charAt(0).toUpperCase();
    userAvatar.textContent = initial;
    userAvatar.title = `${savedUser.name} (${savedUser.email})`;

    logoutBtn.onclick = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      updateAuthUI();
    };
  } else {
    loginBtn.classList.remove("hidden");
    userMenu.classList.add("hidden");
    loginBtn.textContent = "Login";
    loginBtn.onclick = openAuthModal;
  }
}

function openAuthModal() {
  document.getElementById("authModal")?.classList.remove("hidden");
  document.getElementById("authError")?.classList.add("hidden");
}

function closeAuthModal() {
  document.getElementById("authModal")?.classList.add("hidden");
}

function setAuthMode(register) {
  isRegisterMode = register;
  document.getElementById("authModalTitle").textContent = register
    ? "Create a CodeDuckie account"
    : "Log in to CodeDuckie";
  document.getElementById("nameGroup").classList.toggle("hidden", !register);
  document.getElementById("authName").required = register;
  document.getElementById("authSubmitBtn").textContent = register ? "Register" : "Log In";
  document.getElementById("authSwitchText").textContent = register
    ? "Already have an account?"
    : "Don't have an account?";
  document.getElementById("authSwitchBtn").textContent = register ? "Log In" : "Register";
  document.getElementById("authError")?.classList.add("hidden");
}

function initAuth() {
  updateAuthUI();

  document.getElementById("authModalClose")?.addEventListener("click", closeAuthModal);
  document.getElementById("authSwitchBtn")?.addEventListener("click", () => {
    setAuthMode(!isRegisterMode);
  });

  document.getElementById("authModal")?.addEventListener("click", (e) => {
    if (e.target.id === "authModal") closeAuthModal();
  });

  document.getElementById("authForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("authError");
    errorEl.classList.add("hidden");

    const name = document.getElementById("authName").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    const endpoint = isRegisterMode ? "/auth/register" : "/auth/login";
    const payload = isRegisterMode ? { name, email, password } : { email, password };

    const submitBtn = document.getElementById("authSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = isRegisterMode ? "Creating account..." : "Logging in...";

    try {
      const data = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      document.getElementById("authForm").reset();
      closeAuthModal();
      updateAuthUI();
    } catch (err) {
      errorEl.textContent = err.message || "Could not connect to server on port 8000.";
      errorEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = isRegisterMode ? "Register" : "Log In";
    }
  });
}

/* ===== Initialize App ===== */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  loadTutorials();
  initAuth();
  if (typeof initIDE === "function") {
    initIDE();
  }

  // Navbar data-view links
  document.querySelectorAll("[data-view]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const view = el.dataset.view;
      if (view === "reader" && !currentTutorialId && tutorials.length > 0) {
        openTutorial(tutorials[0].id);
      } else {
        navigateTo(view);
      }
    });
  });

  // Categories Mega-Menu toggle
  const catBtn = document.getElementById("catMenuBtn");
  const catClose = document.getElementById("catMenuClose");
  catBtn?.addEventListener("click", () => {
    const menu = document.getElementById("categoriesMenu");
    if (menu) menu.classList.toggle("hidden");
  });
  catClose?.addEventListener("click", closeCategoriesMenu);

  // Filter pills
  document.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCategory = pill.dataset.category;
      document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      renderCards();
    });
  });

  // Search bar
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  searchInput?.addEventListener("input", renderCards);
  searchBtn?.addEventListener("click", () => {
    renderCards();
    document.querySelector(".section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});