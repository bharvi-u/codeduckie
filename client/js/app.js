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
let editingTutorialId = null;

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
      grid.innerHTML = `<p class="empty-state">Could not connect to backend API. Make sure the Spring Boot server is running on port 8000.</p>`;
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
      (tut.title || "").toLowerCase().includes(query) ||
      (tut.description || "").toLowerCase().includes(query) ||
      (tut.category || "").toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-state">No tutorials found for "${query}".</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((tut) => {
      const cardId = tut.id || tut._id || "";
      const chapterCount = tut.chapters?.length || 0;
      const priceLabel = tut.price > 0 ? `₹${tut.price}` : "Free";
      return `
      <div class="card" onclick="openTutorial('${cardId}')" style="cursor: pointer;">
        <span class="badge">${(tut.category || "GENERAL").toUpperCase()}</span>
        <h3>${tut.title || "Untitled Tutorial"}</h3>
        <p>${tut.description || ""}</p>
        <div class="card-footer">
          <span>${chapterCount} ${chapterCount === 1 ? "chapter" : "chapters"} · <strong>${priceLabel}</strong></span>
          <span class="read-link">Start reading →</span>
        </div>
      </div>
    `;
    })
    .join("");
}

/* ===== Reader View ===== */
function openTutorial(id, chapterIndex = 0) {
  const tutorial = tutorials.find((t) => String(t.id || t._id) === String(id));
  if (!tutorial) {
    console.warn("Tutorial not found for id:", id, "Available:", tutorials);
    return;
  }

  currentTutorialId = tutorial.id || tutorial._id;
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
  const registerBtn = document.getElementById("registerBtn");
  const userMenu = document.getElementById("userMenu");
  const userAvatar = document.getElementById("userAvatar");
  const logoutBtn = document.getElementById("logoutBtn");
  const savedUser = JSON.parse(localStorage.getItem("user") || "null");

  if (!loginBtn || !userMenu) return;

  if (savedUser) {
    loginBtn.classList.add("hidden");
    registerBtn?.classList.add("hidden");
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
    registerBtn?.classList.remove("hidden");
    userMenu.classList.add("hidden");
    loginBtn.textContent = "Login";
    loginBtn.onclick = () => { window.location.href = "login.html"; };
    if (registerBtn) registerBtn.onclick = () => { window.location.href = "register.html"; };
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

/* ===== Highlight Navbar Link on Scroll ===== */
function initScrollSpy() {
  const homeView = document.getElementById("homeView");
  const tutorialsSection = document.querySelector("#homeView .section");
  const homeLink = document.querySelector('.nav-links a[data-view="home"]');
  const tutorialsLink = document.querySelector('.nav-links a[href="#tutorialGrid"]');

  if (!homeView || !tutorialsSection || !homeLink || !tutorialsLink) return;

  window.addEventListener("scroll", () => {
    if (!homeView.classList.contains("active")) return;

    const sectionTop = tutorialsSection.offsetTop - 120;

    if (window.scrollY >= sectionTop) {
      homeLink.classList.remove("active");
      tutorialsLink.classList.add("active");
    } else {
      tutorialsLink.classList.remove("active");
      homeLink.classList.add("active");
    }
  });
}

/* ===== Auto-Scrolling Hero Carousel ===== */
function initCarousel() {
  const carousel = document.getElementById("heroCarousel");
  const track = document.getElementById("carouselTrack");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");

  if (!track || !prevBtn || !nextBtn) return;

  const slideNext = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 5) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: track.clientWidth, behavior: "smooth" });
    }
  };

  const slidePrev = () => {
    if (track.scrollLeft <= 5) {
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    } else {
      track.scrollBy({ left: -track.clientWidth, behavior: "smooth" });
    }
  };

  nextBtn.addEventListener("click", slideNext);
  prevBtn.addEventListener("click", slidePrev);

  let autoTimer = setInterval(slideNext, 3500);

  carousel?.addEventListener("mouseenter", () => clearInterval(autoTimer));
  carousel?.addEventListener("mouseleave", () => {
    autoTimer = setInterval(slideNext, 3500);
  });
}

/* ===== Create & Edit Tutorial Modal ===== */
function openEditTutorialModal(tut) {
  editingTutorialId = tut.id;
  const modal = document.getElementById("tutorialModal");
  const titleEl = modal.querySelector("h2");
  const idInput = document.getElementById("tutId");
  const submitBtn = document.getElementById("tutorialSubmitBtn");
  const errorEl = document.getElementById("tutorialError");

  if (titleEl) titleEl.textContent = "Edit Tutorial";
  if (submitBtn) submitBtn.textContent = "Save Changes";
  errorEl?.classList.add("hidden");

  idInput.value = tut.id;
  idInput.disabled = true;
  document.getElementById("tutTitle").value = tut.title || "";
  document.getElementById("tutCategory").value = tut.category || "";
  document.getElementById("tutDescription").value = tut.description || "";

  modal.classList.remove("hidden");
}

function initTutorialModal() {
  const openBtn = document.getElementById("newTutorialBtn");
  const modal = document.getElementById("tutorialModal");
  const closeBtn = document.getElementById("closeTutorialModal");
  const form = document.getElementById("tutorialForm");
  const errorEl = document.getElementById("tutorialError");
  const submitBtn = document.getElementById("tutorialSubmitBtn");

  if (!modal || !form) return;

  const openModal = () => {
    editingTutorialId = null;
    const titleEl = modal.querySelector("h2");
    const idInput = document.getElementById("tutId");
    if (titleEl) titleEl.textContent = "Add New Tutorial";
    if (submitBtn) submitBtn.textContent = "Create Tutorial";
    if (idInput) idInput.disabled = false;
    errorEl?.classList.add("hidden");
    modal.classList.remove("hidden");
  };

  const closeModal = () => {
    editingTutorialId = null;
    const idInput = document.getElementById("tutId");
    if (idInput) idInput.disabled = false;
    modal.classList.add("hidden");
    form.reset();
    errorEl?.classList.add("hidden");
  };

  openBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl?.classList.add("hidden");

    const title = document.getElementById("tutTitle").value.trim();
    const category = document.getElementById("tutCategory").value.trim();
    const description = document.getElementById("tutDescription").value.trim();

    const payload = {
      id: document.getElementById("tutId").value.trim().toLowerCase(),
      title,
      category,
      description,
      chapters: [
        {
          title: "Introduction",
          content: description,
          code: `// Welcome to ${title}!`,
        },
      ],
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = editingTutorialId ? "Saving..." : "Creating...";
    }

    try {
      if (editingTutorialId) {
        await apiFetch(`/tutorials/${editingTutorialId}`, {
          method: "PUT",
          body: JSON.stringify({ title, category, description }),
        });
      } else {
        await apiFetch("/tutorials", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      closeModal();
      await loadTutorials();
    } catch (err) {
      if (errorEl) {
        errorEl.textContent = err.message || "Could not save tutorial.";
        errorEl.classList.remove("hidden");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = editingTutorialId
          ? "Save Changes"
          : "Create Tutorial";
      }
    }
  });
}

/* ===== Initialize App ===== */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  loadTutorials();
  initAuth();
  initScrollSpy();
  initCarousel();
  initTutorialModal();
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