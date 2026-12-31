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
  activeCategory = (category || "all").toLowerCase();
  document.querySelectorAll(".pill").forEach((p) => {
    p.classList.toggle("active", p.dataset.category === activeCategory);
  });
  renderCards();
  document.querySelector(".section")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ===== Sync Admin Categories onto index.html ===== */
function syncAdminCategories() {
  const customCats = JSON.parse(localStorage.getItem("customCategories") || "[]");
  const catCounts = {};

  tutorials.forEach((t) => {
    if (t.status && t.status !== "Active") return;
    const c = (t.category || "general").toLowerCase().trim();
    catCounts[c] = (catCounts[c] || 0) + 1;
  });

  customCats.forEach((c) => {
    const clean = (c || "").toLowerCase().trim();
    if (clean && !(clean in catCounts)) {
      catCounts[clean] = 0;
    }
  });

  const sortedCats = Object.keys(catCounts).sort();

  // 1. Update Filter Pills above #tutorialGrid
  const pillsWrap = document.querySelector(".filter-pills");
  if (pillsWrap) {
    pillsWrap.innerHTML =
      `<button class="pill ${activeCategory === "all" ? "active" : ""}" data-category="all">All</button>` +
      sortedCats
        .map(
          (cat) =>
            `<button class="pill ${activeCategory === cat ? "active" : ""}" data-category="${cat}">${cat.toUpperCase()}</button>`
        )
        .join("");

    pillsWrap.querySelectorAll(".pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        pillsWrap.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.category;
        renderCards();
      });
    });
  }

  // 2. Update "Top Categories" grid band on home view
  const topCatGrid = document.querySelector(".tp-cat-grid");
  if (topCatGrid) {
    topCatGrid.innerHTML =
      sortedCats
        .map((cat) => {
          const count = catCounts[cat] || 0;
          const label = cat.charAt(0).toUpperCase() + cat.slice(1);
          return `
            <div class="tp-cat-card" onclick="openCategoryShop('${cat}')">
              <div class="tp-cat-icon">${label.slice(0, 2).toUpperCase()}</div>
              <h4>${label}</h4>
              <span>${count} ${count === 1 ? "Tutorial" : "Tutorials"}</span>
            </div>
          `;
        })
        .join("") || `<p style="color:var(--text-secondary);">No categories added yet.</p>`;
  }

  // 3. Update "All Categories" view grid (#categoriesView)
  const catPageGrid = document.querySelector(".cat-page-grid");
  if (catPageGrid) {
    catPageGrid.innerHTML = sortedCats
      .map((cat) => {
        const label = cat.charAt(0).toUpperCase() + cat.slice(1);
        const matching = tutorials.filter((t) => (t.category || "").toLowerCase() === cat);
        const listHtml = matching.length
          ? matching.map((t) => `<li onclick="openTutorial('${t.id || t._id}')">${t.title}</li>`).join("")
          : `<li style="color:var(--text-muted);cursor:default;">No tutorials yet</li>`;
        return `
          <div class="cat-dir-card">
            <h3>${label}</h3>
            <ul>${listHtml}</ul>
          </div>
        `;
      })
      .join("");
  }

  // 4. Update horizontal sub-nav strip
  const subNav = document.querySelector(".sub-nav-inner");
  if (subNav) {
    subNav.innerHTML =
      sortedCats.map((cat) => `<button onclick="openCategoryShop('${cat}')">${cat.toUpperCase()}</button>`).join("") +
      `<button onclick="navigateTo('ide')">ONLINE IDE</button>`;
  }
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
    syncAdminCategories();
    renderCards();
  } catch (err) {
    console.error("Failed to fetch tutorials:", err);
    tutorials = [];
    syncAdminCategories();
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
    const tutCat = (tut.category || "general").toLowerCase().trim();
    const matchCategory = activeCategory === "all" || tutCat === activeCategory;
    const matchQuery =
      (tut.title || "").toLowerCase().includes(query) ||
      (tut.description || "").toLowerCase().includes(query) ||
      tutCat.includes(query);
    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="empty-state">No tutorials found${query ? ` for "${query}"` : ""}.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((tut) => {
      const cardId = tut.id || tut._id || "";
      const chapterCount = tut.chapters?.length || 0;
      const priceLabel = tut.price > 0 ? `₹${tut.price}` : "Free";
      return `
      <div class="card" data-category="${(tut.category || "general").toLowerCase()}" onclick="openTutorial('${cardId}')" style="cursor: pointer;">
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


/* ===== Purchased Courses Helper (temporary until POST /api/enrollments) ===== */
function getPurchasedKey() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return user?.email ? `purchased_${user.email}` : "purchased_guest";
}

function getPurchasedCourses() {
  return JSON.parse(localStorage.getItem(getPurchasedKey()) || "[]");
}

function markCoursePurchased(id) {
  const list = getPurchasedCourses();
  if (!list.includes(String(id))) {
    list.push(String(id));
    localStorage.setItem(getPurchasedKey(), JSON.stringify(list));
  }
}

/* ===== Buy Modal ===== */
function openBuyModal(tutorial) {
  const id = String(tutorial.id || tutorial._id);
  const price = Number(tutorial.price || 0);
  const sale =
    tutorial.discountPrice !== null &&
    tutorial.discountPrice !== undefined &&
    tutorial.discountPrice !== ""
      ? Number(tutorial.discountPrice)
      : null;

  const finalPrice = sale !== null && sale >= 0 && sale < price ? sale : price;

  document.getElementById("buyCategory").textContent = (tutorial.category || "GENERAL").toUpperCase();
  document.getElementById("buyTitle").textContent = tutorial.title || "Untitled Tutorial";
  document.getElementById("buyDesc").textContent = tutorial.description || "";

  document.getElementById("buyPriceDisplay").innerHTML =
    sale !== null && sale >= 0 && sale < price
      ? `<span style="font-size:15px;color:var(--text-muted);text-decoration:line-through;margin-right:8px;">₹${price.toFixed(2)}</span>₹${sale.toFixed(2)}`
      : `₹${finalPrice.toFixed(2)}`;

  const modal = document.getElementById("buyModal");
  modal.classList.remove("hidden");

  const close = () => modal.classList.add("hidden");
  document.getElementById("buyModalClose").onclick = close;
  document.getElementById("buyCancelBtn").onclick = close;

  document.getElementById("buyConfirmBtn").onclick = () => {
    // TODO: Wire to POST /api/enrollments on Spring Boot backend
    markCoursePurchased(id);
    close();
    currentTutorialId = id;
    currentChapterIndex = 0;
    navigateTo("reader");
    renderReader();
  };
}

/* ===== Reader View (with Login & Price Gate) ===== */
function openTutorial(id, chapterIndex = 0) {
  const tutorial = tutorials.find((t) => String(t.id || t._id) === String(id));
  if (!tutorial) {
    console.warn("Tutorial not found for id:", id);
    return;
  }

  const token = localStorage.getItem("token");
  const price = Number(tutorial.price || 0);
  const isPaid = price > 0;
  const isPurchased = getPurchasedCourses().includes(String(tutorial.id || tutorial._id));

  // 1. Not logged in → send to login
  if (!token) {
    alert(
      isPaid
        ? `Please log in to purchase "${tutorial.title}" (₹${price}).`
        : `Please log in to access "${tutorial.title}".`
    );
    window.location.href = "login.html";
    return;
  }

  // 2. Logged in + Paid + Not yet purchased → open Buy modal
  if (isPaid && !isPurchased) {
    openBuyModal(tutorial);
    return;
  }

  // 3. Free OR already purchased → open reader
  currentTutorialId = tutorial.id || tutorial._id;
  currentChapterIndex = chapterIndex;
  navigateTo("reader");
  renderReader();
}


function renderReader() {
  const tutorial = tutorials.find((t) => String(t.id || t._id) === String(currentTutorialId));
  if (!tutorial) return;

  const chapters = tutorial.chapters || [];
  const chapter = chapters[currentChapterIndex] || chapters[0] || { title: "Introduction", content: "" };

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
    chapterList.innerHTML = chapters
      .map(
        (ch, idx) => `
        <li class="${idx === currentChapterIndex ? "active" : ""}" onclick="openTutorial('${currentTutorialId}', ${idx})">
          ${ch.title}
        </li>
      `
      )
      .join("");
  }

  if (prevBtn) {
    prevBtn.disabled = currentChapterIndex === 0;
    prevBtn.onclick = () => {
      if (currentChapterIndex > 0) openTutorial(currentTutorialId, currentChapterIndex - 1);
    };
  }

  if (nextBtn) {
    nextBtn.disabled = currentChapterIndex >= chapters.length - 1;
    nextBtn.onclick = () => {
      if (currentChapterIndex < chapters.length - 1) {
        openTutorial(currentTutorialId, currentChapterIndex + 1);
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

/* ===== Scroll to Tutorials & Highlight Navbar Link ===== */
function initScrollSpy() {
  const homeView = document.getElementById("homeView");
  const tutorialsSection = document.querySelector("#homeView .section");
  const homeLink = document.querySelector('.nav-links a[data-view="home"]');
  const tutorialsLink =
    document.getElementById("tutorialsNavLink") ||
    document.querySelector('.nav-links a[href="#tutorialGrid"]');
  const navbar = document.querySelector(".navbar");

  if (!homeView || !tutorialsSection || !homeLink || !tutorialsLink) return;

  const getHeaderOffset = () => (navbar ? navbar.offsetHeight + 16 : 120);

  const updateActiveNav = () => {
    if (!homeView.classList.contains("active")) return;

    const triggerPoint =
      tutorialsSection.getBoundingClientRect().top +
      window.scrollY -
      getHeaderOffset() -
      20;

    if (window.scrollY >= triggerPoint && window.scrollY > 40) {
      homeLink.classList.remove("active");
      tutorialsLink.classList.add("active");
    } else {
      tutorialsLink.classList.remove("active");
      homeLink.classList.add("active");
    }
  };

  // Click handler: switch to home view if needed, then smoothly scroll down
  tutorialsLink.addEventListener("click", (e) => {
    e.preventDefault();
    if (typeof navigateTo === "function") navigateTo("home");

    setTimeout(() => {
      const targetY =
        tutorialsSection.getBoundingClientRect().top +
        window.scrollY -
        getHeaderOffset();
      window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
      homeLink.classList.remove("active");
      tutorialsLink.classList.add("active");
    }, 60);
  });

  // Also ensure clicking Home scrolls to top and highlights Home
  homeLink.addEventListener("click", () => {
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      tutorialsLink.classList.remove("active");
      homeLink.classList.add("active");
    }, 60);
  });

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav(); // Run once on initial load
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

  // Search bar
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  searchInput?.addEventListener("input", renderCards);
  searchBtn?.addEventListener("click", () => {
    renderCards();
    document.querySelector(".section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});


/* =========================================================
   E-Commerce Cart, Category Shop & Checkout Logic
   ========================================================= */
function getFinalPrice(t) {
  const price = Number(t.price || 0);
  const sale =
    t.discountPrice !== null && t.discountPrice !== undefined && t.discountPrice !== ""
      ? Number(t.discountPrice)
      : null;
  if (price <= 0) return 0;
  return sale !== null && sale >= 0 && sale < price ? sale : price;
}

function getCart() {
  return JSON.parse(localStorage.getItem("cd_cart") || "[]");
}

function saveCart(list) {
  localStorage.setItem("cd_cart", JSON.stringify(list));
  updateCartUI();
}

function getPurchasedKey() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return user?.email ? `purchased_${user.email}` : "purchased_guest";
}

function getPurchasedCourses() {
  return JSON.parse(localStorage.getItem(getPurchasedKey()) || "[]");
}

function addToCart(tutorialId) {
  const t = tutorials.find((x) => String(x.id || x._id) === String(tutorialId));
  if (!t) return;

  const id = String(t.id || t._id);
  const cart = getCart();
  if (!cart.includes(id)) {
    cart.push(id);
    saveCart(cart);
  }
  openCartDrawer();
}

function removeFromCart(tutorialId) {
  const cart = getCart().filter((id) => String(id) !== String(tutorialId));
  saveCart(cart);
}

function updateCartUI() {
  const cart = getCart();
  const countEl = document.getElementById("cartCount");
  const drawerCountEl = document.getElementById("cartDrawerCount");
  if (countEl) countEl.textContent = cart.length;
  if (drawerCountEl) drawerCountEl.textContent = `(${cart.length})`;

  const body = document.getElementById("cartItemsBody");
  const totalEl = document.getElementById("cartTotalPrice");
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!body || !totalEl) return;

  const items = cart
    .map((id) => tutorials.find((t) => String(t.id || t._id) === String(id)))
    .filter(Boolean);

  if (items.length === 0) {
    body.innerHTML = `<p style="color:var(--text-muted);text-align:center;margin-top:40px;">Your cart is empty.</p>`;
    totalEl.textContent = "₹0.00";
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  let total = 0;
  body.innerHTML = items
    .map((t) => {
      const id = String(t.id || t._id);
      const finalPrice = getFinalPrice(t);
      total += finalPrice;
      return `
        <div class="cart-item-row">
          <div>
            <strong style="font-size:14px;">${t.title}</strong>
            <div style="font-size:12px;color:var(--text-secondary);">
              ${(t.category || "general").toUpperCase()} · <strong>${finalPrice > 0 ? `₹${finalPrice.toFixed(2)}` : "Free"}</strong>
            </div>
          </div>
          <button type="button" class="cart-item-remove" onclick="removeFromCart('${id}')">Remove</button>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = `₹${total.toFixed(2)}`;
  if (checkoutBtn) checkoutBtn.disabled = false;
}

function openCartDrawer() {
  updateCartUI();
  document.getElementById("cartOverlay")?.classList.remove("hidden");
  document.getElementById("cartDrawer")?.classList.add("open");
}

function closeCartDrawer() {
  document.getElementById("cartOverlay")?.classList.add("hidden");
  document.getElementById("cartDrawer")?.classList.remove("open");
}

/* Open Category Shop Modal when clicking a category card or sub-nav item */
function openCategoryShop(category) {
  const cat = (category || "").toLowerCase();
  const matching = tutorials.filter(
    (t) => (t.category || "general").toLowerCase() === cat && (!t.status || t.status === "Active")
  );
  const purchased = getPurchasedCourses();

  document.getElementById("catShopTitle").textContent = `${cat.toUpperCase()} Courses`;
  document.getElementById("catShopSub").textContent = `${matching.length} ${matching.length === 1 ? "course" : "courses"} available`;

  const grid = document.getElementById("catShopGrid");
  if (matching.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);">No tutorials in this category yet.</p>`;
  } else {
    grid.innerHTML = matching
      .map((t) => {
        const id = String(t.id || t._id);
        const finalPrice = getFinalPrice(t);
        const isPaid = finalPrice > 0;
        const owned = purchased.includes(id);

        return `
          <div class="shop-course-card">
            <span class="badge">${(t.category || "GENERAL").toUpperCase()}</span>
            <h4>${t.title || "Untitled Tutorial"}</h4>
            <p>${t.description || ""}</p>
            <div style="font-size:18px;font-weight:800;color:var(--indigo-800);">
              ${isPaid ? `₹${finalPrice.toFixed(2)}` : `<span style="color:var(--accent-mint);">Free</span>`}
            </div>
            <div class="shop-course-actions">
              ${
                owned || !isPaid
                  ? `<button type="button" class="btn-primary" style="flex:1;" onclick="closeCategoryShopModal(); openTutorial('${id}')">
                      ${isPaid ? "Open Course →" : "Access Free →"}
                    </button>`
                  : `<button type="button" class="btn-soft" style="flex:1;" onclick="addToCart('${id}')">+ Add to Cart</button>
                     <button type="button" class="btn-primary" style="flex:1;" onclick="buyNow('${id}')">Buy Now</button>`
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  document.getElementById("categoryShopModal")?.classList.remove("hidden");
}

function closeCategoryShopModal() {
  document.getElementById("categoryShopModal")?.classList.add("hidden");
}

function buyNow(tutorialId) {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please log in first to buy this course.");
    window.location.href = "login.html";
    return;
  }
  const cart = getCart();
  if (!cart.includes(String(tutorialId))) {
    cart.push(String(tutorialId));
    saveCart(cart);
  }
  closeCategoryShopModal();
  checkoutCart();
}

function checkoutCart() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please log in to complete your purchase.");
    window.location.href = "login.html";
    return;
  }
  const items = getCart()
    .map((id) => tutorials.find((t) => String(t.id || t._id) === String(id)))
    .filter(Boolean);
  if (items.length === 0) return;

  const total = items.reduce((sum, t) => sum + getFinalPrice(t), 0);
  document.getElementById("paymentSummary").innerHTML =
    items
      .map(
        (t) =>
          `<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
            <span>${t.title}</span><strong>₹${getFinalPrice(t).toFixed(2)}</strong>
          </div>`
      )
      .join("") +
    `<div style="display:flex;justify-content:space-between;border-top:1px solid var(--border-light);padding-top:8px;margin-top:8px;font-size:15px;">
      <strong>Total Payable</strong><strong style="color:var(--indigo-800);">₹${total.toFixed(2)}</strong>
    </div>`;

  closeCartDrawer();
  document.getElementById("paymentModal")?.classList.remove("hidden");
}

function closePaymentModal() {
  document.getElementById("paymentModal")?.classList.add("hidden");
}

function confirmPayment() {
  const purchased = getPurchasedCourses();
  getCart().forEach((id) => {
    if (!purchased.includes(String(id))) purchased.push(String(id));
  });
  localStorage.setItem(getPurchasedKey(), JSON.stringify(purchased));
  saveCart([]);
  closePaymentModal();
  alert("Payment successful! Your courses are now unlocked.");
  renderCards();
}

/* Sync cart badge on load */
document.addEventListener("DOMContentLoaded", updateCartUI);