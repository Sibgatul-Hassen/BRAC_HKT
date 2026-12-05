/* TenderLens BD · header toggles: EN/BN language and light/dark theme. */
(() => {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "tenderlens-theme";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const themeButton = document.querySelector(".theme-toggle");
  const langGroup = document.querySelector(".lang-toggle");
  const langButtons = langGroup ? [...langGroup.querySelectorAll("[data-lang]")] : [];
  const mark = document.querySelector(".brand-mark");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  // ---------- Theme ----------
  function paintTheme(theme) {
    root.dataset.theme = theme;
    themeButton?.setAttribute("aria-checked", String(theme === "dark"));
    themeColor?.setAttribute("content", theme === "dark" ? "#0e1b1a" : "#f4f1e8");
  }
  // The intended theme. The view transition applies it a frame later, so quick repeat clicks read this, not the DOM.
  let currentTheme = root.dataset.theme === "dark" ? "dark" : "light";
  paintTheme(currentTheme);

  function turnMark() {
    if (!mark || reduce.matches) return;
    mark.classList.remove("is-turning");
    void mark.getBoundingClientRect(); // restart the animation
    mark.classList.add("is-turning");
  }
  mark?.addEventListener("animationend", () => mark.classList.remove("is-turning"));

  function setTheme(next) {
    currentTheme = next;
    themeButton?.setAttribute("aria-checked", String(next === "dark"));
    try { localStorage.setItem(THEME_KEY, next); } catch { /* storage blocked: this visit only */ }
    turnMark();
    const apply = () => paintTheme(next);
    if (reduce.matches) { apply(); return; } // reduced motion: switch instantly, no fade (CP-R3-4)
    if (typeof document.startViewTransition !== "function") {
      // Fallback: a short colour cross-fade.
      root.classList.add("theme-fade");
      apply();
      window.setTimeout(() => root.classList.remove("theme-fade"), 500);
      return;
    }
    // The new theme spreads out in a circle from the toggle.
    const box = themeButton.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(apply);
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(() => { /* the theme is already applied */ });
  }
  themeButton?.addEventListener("click", () => setTheme(currentTheme === "dark" ? "light" : "dark"));

  // Follow the system setting until the visitor picks a theme.
  systemDark.addEventListener("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch { /* none */ }
    if (saved !== "dark" && saved !== "light") { currentTheme = e.matches ? "dark" : "light"; paintTheme(currentTheme); }
  });

  // ---------- Language ----------
  function paintLang(lang) {
    langButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === lang)));
    langGroup?.classList.toggle("is-bn", lang === "bn");
  }
  paintLang(window.TL_I18N ? window.TL_I18N.lang : "en");
  langButtons.forEach((button) => button.addEventListener("click", () => {
    if (!window.TL_I18N || button.dataset.lang === window.TL_I18N.lang) return;
    if (!reduce.matches) {
      langGroup.classList.remove("is-squish");
      void langGroup.offsetWidth;
      langGroup.classList.add("is-squish");
    }
    window.TL_I18N.set(button.dataset.lang);
  }));
  langGroup?.addEventListener("animationend", () => langGroup.classList.remove("is-squish"));
  document.addEventListener("tenderlens:lang", (e) => paintLang(e.detail.lang));
})();
