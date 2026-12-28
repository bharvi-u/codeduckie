function navigateTo(view) {
  // 1. Hide every view
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));

  // 2. Find the target section (e.g., "home" -> #homeView, "categories" -> #categoriesView)
  const target = document.getElementById(`${view}View`);

  // 3. If it doesn't exist, fall back to homeView so the page is never blank
  if (!target) {
    console.warn(`Section #${view}View not found — falling back to #homeView`);
    const home = document.getElementById("homeView");
    if (home) home.classList.add("active");
    return;
  }

  target.classList.add("active");

  // 4. Highlight the active link in the navbar
  document.querySelectorAll(".nav-links a").forEach((a) => {
    a.classList.toggle("active", a.dataset.view === view);
  });

  // 5. Scroll to the top of the new view
  window.scrollTo({ top: 0, behavior: "smooth" });
}