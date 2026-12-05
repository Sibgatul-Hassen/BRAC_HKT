(() => {
  "use strict";

  const mounted = new WeakMap();
  // Translated text when the visitor switches to Bangla (assets/i18n.js).
  const T = (text) => (window.TL_I18N ? window.TL_I18N.tr(text) : text);
  const period = 2000;
  const icons = {
    source: '<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8 13h8m-8 3h6"/>',
    review: '<path d="m12 3 10 17H2z"/><path d="M12 9v5m0 2v1"/>',
    speech: '<path d="M3 4h18v12H9l-6 4z"/><path d="M7 9h10m-10 3h6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l4 2"/>',
    folder: '<path d="M2.5 6h7l2 2H21v11H2.5z"/><path d="M5 6V4h6l2 2h5"/>',
    report: '<path d="M5 3h13v17H5z"/><path d="M8 8h7m-7 3h7m-7 4 2 2 4-4"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    match: '<path d="m5 12 4 4L19 6"/>',
    short: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>'
  };
  const icon = (name) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">${icons[name]}</svg>`;
  const tiles = [
    { name: "Amendment", key: "amend", icon: "source", faces: [
      { line: "Tender 1355954 · Lot 1", title: "Tender security", old: "Tk 1,00,000", value: "Tk 1,15,000", note: "ITT 30.1 · revised figures" },
      { line: "Tender 1189652 · February 2026", title: "Security submission", old: "2 Feb · 15:30", value: "9 Feb · 15:30", note: "Security-submission cutoff" },
      { line: "Tender 1189652 · February 2026", title: "Tender closing", old: "2 Feb · 16:30", value: "9 Feb · 16:30", note: "Bid closing time" }
    ]},
    { name: "Review state", key: "state", icon: "review", faces: [
      { value: "Source conflict", note: "Needs review", badge: "review" },
      { value: "Tk 15,000 short", note: "Fictional guarantee A · reviewed Tk 1,15,000", badge: "short" },
      { value: "Meets reviewed amount", note: "Fictional guarantee B · expiry open", badge: "match" }
    ]},
    // The plain-language next step. English mode leads with English and keeps the Bangla line the product shows bidders.
    { name: "Next step", key: "bangla", icon: "speech", faces: [
      { value: "Tk 15,000 more needed", note: "Fictional guarantee A", bn: "আরও ১৫,০০০ টাকা প্রয়োজন" },
      { value: "Check the guarantee expiry separately", note: "The amount alone is not enough", bn: "ব্যাংক গ্যারান্টির মেয়াদ আলাদাভাবে যাচাই করুন" }
    ]},
    { name: "Validity", key: "dates", icon: "clock", faces: [
      { value: "9 June 2026", note: "Tender validity · 1189652" },
      { value: "7 July 2026", note: "Security validity · 1189652" }
    ]},
    { name: "My evidence", key: "evidence", icon: "folder", faces: [
      { value: "Tk 1,00,000", note: "Guarantee A · fictional" },
      { value: "Tk 1,15,000", note: "Guarantee B · fictional" }
    ]},
    { name: "Handoff report", key: "report", icon: "report", faces: [
      { value: "Review basis", note: "Keeps the source discrepancy and reviewer’s reason." },
      { value: "Source of record", note: "The official notice stays linked." }
    ]}
  ];

  function buildFace(face, index) {
    return `<div class="tlx-face${index ? "" : " tlx-face-on"}" aria-hidden="${Boolean(index)}">
      ${face.line ? `<span class="tlx-kicker">${T(face.line)}</span>` : ""}
      ${face.title ? `<span class="tlx-casename">${T(face.title)}</span>` : ""}
      ${face.old ? `<del class="tlx-old">${T(face.old)}</del>` : ""}
      ${face.badge ? `<span class="tlx-seal tlx-seal-${face.badge}">${icon(face.badge)}</span>` : ""}
      <strong class="tlx-value">${T(face.value)}</strong>
      ${face.bn && T(face.value) !== face.bn ? `<span class="tlx-bn" lang="bn">${face.bn}</span>` : ""}
      <span class="tlx-note">${T(face.note)}</span>
    </div>`;
  }
  function buildTile(tile) {
    return `<article class="tlx-tile tlx-${tile.key}">
      <div class="tlx-label">${icon(tile.icon)}<h3>${T(tile.name)}</h3></div>
      <div class="tlx-faces">${tile.faces.map(buildFace).join("")}</div>
      <span class="tlx-disclosure">${T("Demo · mock output")}</span>
    </article>`;
  }

  function mount(heroHost, collageHost) {
    const owner = collageHost || heroHost;
    if (!(owner instanceof Element)) return null;
    if (mounted.has(owner)) return mounted.get(owner);
    const abort = new AbortController();
    const opts = {signal: abort.signal};
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const observers = [];
    let userPaused = preference.matches;
    let heroPaused = preference.matches;
    let hovering = false;
    let focusing = false;
    let collageVisible = false;
    let heroVisible = false;
    let running = false;
    let controls, heroControl, jacket, paperStack, paperSway, paper, frame = 0;
    let cards = [];
    const backdrop = document.querySelector(".intro-backdrop");
    const positions = tiles.map(() => 0);
    const timers = tiles.map(() => 0);

    function onScreen(node, callback) {
      if (!node) return;
      if (!("IntersectionObserver" in window)) { callback(true); return; }
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) callback(entry.isIntersecting);
      }, { threshold: .01 });
      observers.push(observer);
      observer.observe(node);
    }

    function setButton(button, paused, scope, iconOnly = false) {
      if (!button) return;
      // The label itself carries the state, so no aria-pressed (CL-R2-3).
      const label = T((paused ? "Play " : "Pause ") + scope);
      button.setAttribute("aria-label", label);
      button.title = label;
      // Replacing the children retains the button and its focus.
      button.innerHTML = icon(paused ? "play" : "pause") + (iconOnly ? "" : `<span>${label}</span>`);
    }

    function switchFace(i) {
      const faces = cards[i].querySelectorAll(".tlx-face");
      const prior = positions[i];
      const next = (prior + 1) % faces.length;
      faces[prior].classList.remove("tlx-face-on");
      faces[prior].setAttribute("aria-hidden", "true");
      faces[next].classList.add("tlx-face-on");
      faces[next].setAttribute("aria-hidden", "false");
      positions[i] = next;
    }

    function schedule(i, delay) {
      timers[i] = window.setTimeout(() => {
        if (!running) return;
        switchFace(i);
        schedule(i, period);
      }, delay);
    }

    function sync() {
      const play = Boolean(cards.length && collageVisible && !document.hidden && !userPaused && !hovering && !focusing);
      if (running !== play) {
        running = play;
        timers.forEach(clearTimeout);
        if (running) tiles.forEach((_, i) => schedule(i, period + i * 330));
      }
      if (paperStack) {
        const motion = heroVisible && !document.hidden && !heroPaused && !preference.matches;
        heroHost.classList.toggle("tlx-hero-stopped", !motion);
        // The intro backdrop behind the headline follows the same pause control.
        backdrop?.classList.toggle("is-still", !motion);
        if (!motion) resetTilt();
      }
    }

    function resetTilt() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!paperStack) return;
      paperStack.style.removeProperty("--tlx-tx");
      paperStack.style.removeProperty("--tlx-ty");
    }

    function tilt(event) {
      if (!heroVisible || heroPaused || preference.matches || !finePointer.matches || document.hidden) return;
      const bounds = heroHost.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, 2 * (event.clientX - bounds.left) / bounds.width - 1));
      const dy = Math.max(-1, Math.min(1, 2 * (event.clientY - bounds.top) / bounds.height - 1));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        paperStack.style.setProperty("--tlx-tx", (dy * -7).toFixed(2) + "deg");
        paperStack.style.setProperty("--tlx-ty", (dx * 7).toFixed(2) + "deg");
      });
    }

    function prepareHero() {
      if (paperStack || !heroHost) return;
      paper = heroHost.querySelector(".paper-sheet");
      jacket = heroHost.querySelector(".jacket");
      if (!paper || !jacket) return;
      // Two layers: .tlx-sway carries the endless idle sway, .tlx-stack the cursor tilt,
      // so both motions add up instead of competing for one transform.
      paperSway = document.createElement("div");
      paperSway.className = "tlx-sway";
      paperStack = document.createElement("div");
      paperStack.className = "tlx-stack";
      paper.before(paperSway);
      paperSway.append(paperStack);
      paperStack.append(paper);
      heroHost.classList.add("tlx-hero");
      heroControl = document.createElement("button");
      heroControl.type = "button";
      heroControl.className = "tlx-hero-control";
      jacket.append(heroControl);
      setButton(heroControl, heroPaused, "hero animation", true);
      heroControl.addEventListener("click", () => {
        heroPaused = !heroPaused;
        setButton(heroControl, heroPaused, "hero animation", true);
        sync();
      }, opts);
      heroHost.addEventListener("pointermove", tilt, opts);
      heroHost.addEventListener("pointerleave", resetTilt, opts);
    }

    let collage = null;
    function gridHTML() {
      return `<div class="tlx-grid">
        ${tiles.map(buildTile).join("")}
        <div class="tlx-controls">
          <button type="button" class="tlx-toggle"></button>
          <div class="tlx-source-links"><span>${T("Public notices")}</span>
            <a href="https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1355954" target="_blank" rel="noopener noreferrer">${T("Tender 1355954")}<span class="sr-only">${T(" (opens in new tab)")}</span></a>
            <a href="https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1189652" target="_blank" rel="noopener noreferrer">${T("Tender 1189652")}<span class="sr-only">${T(" (opens in new tab)")}</span></a>
          </div>
        </div>
      </div>`;
    }
    // Builds (or rebuilds, after a language switch) the tiles inside the persistent .tlx-collage wrapper.
    function renderGrid() {
      const toggleHadFocus = document.activeElement === controls;
      collage.innerHTML = gridHTML();
      cards = [...collage.querySelectorAll(".tlx-tile")];
      positions.fill(0);
      controls = collage.querySelector(".tlx-toggle");
      setButton(controls, userPaused, "collage");
      controls.addEventListener("click", () => {
        userPaused = !userPaused;
        setButton(controls, userPaused, "collage");
        sync();
      }, opts);
      if (toggleHadFocus) controls.focus();
      timers.forEach(clearTimeout);
      running = false;
      sync();
    }
    if (collageHost) {
      collageHost.innerHTML = `<div class="tlx-collage"></div>`;
      collage = collageHost.querySelector(".tlx-collage");
      renderGrid();
      collage.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") { hovering = true; sync(); }
      }, opts);
      collage.addEventListener("pointerleave", () => { hovering = false; sync(); }, opts);
      collage.addEventListener("focusin", () => { focusing = true; sync(); }, opts);
      collage.addEventListener("focusout", (event) => {
        focusing = collage.contains(event.relatedTarget);
        sync();
      }, opts);
      onScreen(collage, (visible) => { collageVisible = visible; sync(); });
    }
    document.addEventListener("tenderlens:lang", () => {
      if (collage) renderGrid();
      setButton(heroControl, heroPaused, "hero animation", true);
    }, opts);
    onScreen(heroHost, (visible) => {
      heroVisible = visible;
      if (visible) prepareHero();
      sync();
    });
    preference.addEventListener("change", () => {
      userPaused = preference.matches;
      heroPaused = preference.matches;
      setButton(controls, userPaused, "collage");
      setButton(heroControl, heroPaused, "hero animation", true);
      sync();
    }, opts);
    document.addEventListener("visibilitychange", sync, opts);
    const api = {
      pause(paused = true) {
        userPaused = Boolean(paused);
        heroPaused = Boolean(paused);
        setButton(controls, userPaused, "collage");
        setButton(heroControl, heroPaused, "hero animation", true);
        sync();
      },
      destroy() {
        abort.abort();
        observers.forEach((observer) => observer.disconnect());
        timers.forEach(clearTimeout);
        resetTilt();
        if (paperStack) {
          paperSway.before(paper);
          paperSway.remove();
          heroControl.remove();
          heroHost.classList.remove("tlx-hero", "tlx-hero-stopped");
        }
        if (collageHost) collageHost.replaceChildren();
        mounted.delete(owner);
      }
    };
    mounted.set(owner, api);
    return api;
  }
  window.TenderExhibit = Object.freeze({mount});
})();