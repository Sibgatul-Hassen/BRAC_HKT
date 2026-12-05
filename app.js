"use strict";

(() => {
  const helpContent = {
    "bidder": {
      "title": "For an SME owner or bidder",
      "text": "Start with the case preview. Open the official notice and compare the amended row with the correction paragraph. Mark which company document would need a second look."
    },
    "first": {
      "title": "For a first-time bidder",
      "text": "A corrigendum is an official change to a tender. Read the changed line, identify which amount or date it names, then ask your bid lead about any mismatch before arranging a replacement."
    },
    "consultant": {
      "title": "For a tender consultant",
      "text": "Keep each client’s guarantee separate. Record the tender ID, lot, amendment and open questions for the client’s dated checklist. This preview takes you to the public source."
    },
    "reviewer": {
      "title": "For a reviewer or bid lead",
      "text": "Inspect the figures, the words and the lot table. Record a working amount and the passage that supports it. Recheck the replacement’s amount and expiry independently."
    },
    "visitor": {
      "title": "For a judge or visitor",
      "text": "Open “Demo case”. A short tutorial shows the steps. Compare both readings, review the working amount, and switch to a fictional replacement. In the scenario, enter 1,14,999, inspect the one-taka shortfall, then reset."
    }
  };
  const tabs = Array.from(document.querySelectorAll("[data-help]"));
  // Translated text when the visitor switches to Bangla (assets/i18n.js).
  const T = (text) => (window.TL_I18N ? window.TL_I18N.tr(text) : text);
  const digits = (text) => (window.TL_I18N ? window.TL_I18N.digits(text) : text);

  function selectHelp(tab) {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    const copy = helpContent[tab.dataset.help];
    document.getElementById("help-content").setAttribute("aria-labelledby", tab.id);
    document.getElementById("help-number").textContent = digits(String(tabs.indexOf(tab) + 1).padStart(2, "0"));
    document.getElementById("help-content-title").textContent = T(copy.title);
    document.getElementById("help-content-text").textContent = T(copy.text);
  }
  document.addEventListener("tenderlens:lang", () => {
    selectHelp(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
  });
  if (tabs.length) selectHelp(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectHelp(tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0
        : event.key === "End" ? tabs.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      selectHelp(tabs[next]);
    });
  });

  let active = null;
  let opener = null;
  let closeTimer = 0;
  const background = [...document.querySelectorAll(".site-header, main, .site-footer, .skip-link")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function setBackground(inert) {
    for (const element of background) element.inert = inert;
    document.body.classList.toggle("modal-open", inert);
  }
  function show(name, trigger) {
    const modal = document.getElementById(name + "-modal");
    if (!modal || active === modal && modal.classList.contains("is-open")) return;
    window.clearTimeout(closeTimer);
    if (active && active !== modal) { active.hidden = true; active.classList.remove("is-open"); }
    opener = trigger;
    active = modal;
    modal.hidden = false;
    setBackground(true);
    modal.querySelector(".modal-close").focus();
    modal.getBoundingClientRect();
    modal.classList.add("is-open");
  }
  function close() {
    if (!active) return;
    const modal = active;
    window.clearTimeout(closeTimer);
    modal.classList.remove("is-open");
    const finish = () => {
      if (active !== modal) return;
      modal.hidden = true;
      active = null;
      setBackground(false);
      opener?.focus();
      opener = null;
    };
    if (reducedMotion.matches) finish();
    else closeTimer = window.setTimeout(finish, 210);
  }
  document.addEventListener("tenderlens:help", () => show("help", document.activeElement));

  // Skip link: move focus to the content without changing the hash, which would close the workbench.
  document.querySelector(".skip-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("main")?.focus();
  });

  // Header tabs: mark the section in view, or "Try the case" while the workbench is open.
  const navLinks = [...document.querySelectorAll(".site-header [data-nav]")];
  function setCurrent(id) {
    for (const link of navLinks) {
      if (link.dataset.nav === id) link.setAttribute("aria-current", id === "workbench" ? "page" : "location");
      else link.removeAttribute("aria-current");
    }
  }
  const inCase = () => ["#workbench", "#ai-trace"].includes(location.hash);
  const sections = navLinks.map((l) => document.getElementById(l.dataset.nav)).filter((s) => s && s.id !== "workbench");
  const header = document.querySelector(".site-header");
  // The current section is the last one whose top has passed just below the sticky header.
  function spy() {
    ticking = false;
    if (inCase()) { setCurrent("workbench"); return; }
    if (!sections.length) return;
    const line = header.getBoundingClientRect().bottom + 48;
    let current = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section;
    setCurrent(current.id);
  }
  let ticking = false;
  const queueSpy = () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } };
  window.addEventListener("scroll", queueSpy, { passive: true });
  window.addEventListener("resize", queueSpy);
  window.addEventListener("hashchange", () => setTimeout(spy, 0));
  spy();
  for (const trigger of document.querySelectorAll("[data-open-modal]")) {
    trigger.addEventListener("click", (e) => { e.preventDefault(); show(trigger.dataset.openModal, trigger); });
  }
  for (const modal of document.querySelectorAll(".modal-backdrop")) {
    modal.querySelector(".modal-close").addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  }
  document.addEventListener("keydown", (e) => {
    if (!active) return;
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const targets = [...active.querySelectorAll("button, a[href], [tabindex]")].filter(
      el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length > 0
    );
    const first = targets[0], last = targets[targets.length - 1];
    if (first && e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (last && !e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();