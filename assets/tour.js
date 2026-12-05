/* TenderLens BD · tutorial pop-up shown when the demo case opens. Static, no network calls. */
(() => {
  "use strict";

  const STORAGE_KEY = "tenderlens-tour-hidden";
  const paths = {
    warn: '<path d="m12 3 9 16H3zM12 9v4m0 3v.1"/>',
    short: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
    tick: '<path d="m5 12 4 4L19 6"/>',
    reset: '<path d="M4 5v5h5M5 10a7 7 0 1 1 0 5"/>'
  };
  const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
  // The same 3D highlighter pen as the site pointer (assets/pen.js), with its own gradient ids.
  const pen = `<span class="tt-pen"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ttp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6bf"/><stop offset=".32" stop-color="#f6dc58"/><stop offset=".72" stop-color="#e6c13a"/><stop offset="1" stop-color="#b38c17"/></linearGradient>
        <linearGradient id="ttp-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6660"/><stop offset=".45" stop-color="#173333"/><stop offset="1" stop-color="#0b1c1b"/></linearGradient>
      </defs>
      <g transform="translate(5 59) rotate(-45)">
        <polygon points="0,-1.6 8.5,-4.4 8.5,4.6 0,3.2" fill="#e8b81f"/>
        <polygon points="0,-1.6 8.5,-4.4 8.5,-1 0,.6" fill="#f7d653"/>
        <polygon points="8.5,-4.6 15,-6.2 15,6.2 8.5,4.8" fill="url(#ttp-c)"/>
        <rect x="15" y="-6.5" width="46" height="13" rx="2" fill="url(#ttp-b)"/>
        <rect x="27" y="-6.5" width="12" height="13" fill="url(#ttp-c)"/>
        <rect x="31.5" y="-6.5" width="2.6" height="13" fill="#f3d54b"/>
        <rect x="61" y="-6" width="10" height="12" rx="3" fill="url(#ttp-c)"/>
        <rect x="16.5" y="-4.9" width="43" height="1.8" rx=".9" fill="#fff" opacity=".7"/>
      </g></svg></span>`;

  // Minimal text: one title and one line per step. The stage does the explaining.
  const steps = [
    {
      title: "Spot the change",
      text: "One amendment, two readings. The demo starts at the conflict.",
      stage: `<div class="tt-paper">
          <span class="tt-meta">ITT 30.1 · TENDER SECURITY</span>
          <span class="tt-old">Tk 1,00,000</span>
          <span class="tt-new">Tk 1,15,000</span>
          <span class="tt-words">“Taka One Lakh only”</span>
          <span class="tt-pill tt-amber tt-pop">${icon("warn")}Source conflict</span>
        </div>`
    },
    {
      title: "Review the amount",
      text: "Pick the working value. Guarantee A comes up Tk 15,000 short.",
      stage: `<div class="tt-paper">
          <span class="tt-meta">REQUIREMENT · WORKING VALUE</span>
          <span class="tt-btn">Review working value${pen}</span>
          <span class="tt-radio"><i></i>Use Tk 1,15,000</span>
          <span class="tt-pill tt-red tt-banner">${icon("short")}Tk 15,000 short</span>
          <span class="tt-bn" lang="bn">আরও ১৫,০০০ টাকা প্রয়োজন</span>
        </div>`
    },
    {
      title: "Replace the evidence",
      text: "Swap in Guarantee B. The amount now matches.",
      stage: `<div class="tt-flipwrap"><div class="tt-flip">
          <div class="tt-face tt-face-a"><span class="tt-meta">MY EVIDENCE · FICTIONAL</span><b>Guarantee A</b><span class="tt-amt">Tk 1,00,000</span><span class="tt-pill tt-red">${icon("short")}Tk 15,000 short</span></div>
          <div class="tt-face tt-face-b"><span class="tt-meta">MY EVIDENCE · FICTIONAL</span><b>Guarantee B</b><span class="tt-amt">Tk 1,15,000</span><span class="tt-pill tt-green">${icon("tick")}Meets reviewed amount</span></div>
        </div></div>`
    },
    {
      title: "Try any amount",
      text: "Open a scenario, type 1,14,999, then reset whenever you like.",
      stage: `<div class="tt-paper">
          <span class="tt-meta">SCENARIO COPY · TRY AN AMOUNT</span>
          <span class="tt-field"><span class="tt-type">1,14,999</span></span>
          <span class="tt-pill tt-red tt-result">${icon("short")}Tk 1 short</span>
          <span class="tt-bn" lang="bn">আরও ১ টাকা প্রয়োজন</span>
          <span class="tt-reset">${icon("reset")}Reset</span>
        </div>`
    }
  ];

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let dialog, slides, dots, prev, next, count, live, hide;
  let index = 0, opener = null, closeTimer = 0;

  function isHidden() { try { return localStorage.getItem(STORAGE_KEY) === "1"; } catch { return false; } }
  function remember(hidden) {
    try { hidden ? localStorage.setItem(STORAGE_KEY, "1") : localStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked: show again next time */ }
  }

  function build() {
    if (dialog) return;
    dialog = document.createElement("dialog");
    dialog.className = "tt";
    dialog.setAttribute("aria-labelledby", "tt-title");
    dialog.innerHTML = `<div class="tt-panel">
      <button class="modal-close tt-close" type="button" aria-label="Close tutorial">×</button>
      <h2 class="eyebrow tt-kicker" id="tt-title"><span aria-hidden="true"></span> HOW THE DEMO WORKS · <b class="tt-count">1 / ${steps.length}</b></h2>
      <div class="tt-slides">${steps.map((s, i) => `<section class="tt-slide" aria-labelledby="tt-step-${i}">
        <div class="tt-stagewrap">
          <div class="tt-stage tt-s${i + 1}" aria-hidden="true"><span class="tt-num">0${i + 1}</span>${s.stage}</div>
          <button type="button" class="tt-replay" aria-label="Replay animation">${icon("reset")}</button>
        </div>
        <h3 id="tt-step-${i}">${s.title}</h3><p>${s.text}</p></section>`).join("")}</div>
      <p class="sr-only" aria-live="polite"></p>
      <div class="tt-foot">
        <label class="tt-check"><input type="checkbox"> Don’t show again</label>
        <div class="tt-dots">${steps.map((s, i) => `<button type="button" data-tt-go="${i}" aria-label="Step ${i + 1} of ${steps.length}: ${s.title}"></button>`).join("")}</div>
        <div class="tt-nav"><button type="button" class="tt-prev">Back</button><button type="button" class="button tt-next">Next</button></div>
      </div></div>`;
    document.body.append(dialog);

    slides = [...dialog.querySelectorAll(".tt-slide")];
    dots = [...dialog.querySelectorAll("[data-tt-go]")];
    prev = dialog.querySelector(".tt-prev");
    next = dialog.querySelector(".tt-next");
    count = dialog.querySelector(".tt-count");
    live = dialog.querySelector("[aria-live]");
    hide = dialog.querySelector(".tt-check input");

    dialog.querySelector(".tt-close").addEventListener("click", close);
    prev.addEventListener("click", () => go(index - 1));
    next.addEventListener("click", () => (index === steps.length - 1 ? close() : go(index + 1)));
    dots.forEach((dot) => dot.addEventListener("click", () => go(Number(dot.dataset.ttGo))));
    dialog.querySelectorAll(".tt-replay").forEach((button) => button.addEventListener("click", () => play(slides[index])));
    hide.addEventListener("change", () => remember(hide.checked));
    // Esc closes with the same transition as the other buttons.
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    // A click on the dimmed backdrop lands on the dialog element itself.
    dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    });
  }

  function play(slide) {
    if (reduce.matches) return;
    const stage = slide.querySelector(".tt-stage");
    stage.classList.remove("tt-play");
    void stage.offsetWidth; // restart the CSS animations
    stage.classList.add("tt-play");
  }

  function go(target) {
    const nextIndex = Math.max(0, Math.min(steps.length - 1, target));
    const changed = nextIndex !== index || !slides[nextIndex].classList.contains("is-active");
    index = nextIndex;
    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === index);
      slide.classList.toggle("is-before", i < index);
    });
    dots.forEach((dot, i) => (i === index ? dot.setAttribute("aria-current", "step") : dot.removeAttribute("aria-current")));
    count.textContent = `${index + 1} / ${steps.length}`;
    const first = index === 0;
    if (first && document.activeElement === prev) next.focus();
    prev.disabled = first;
    prev.classList.toggle("is-hidden", first);
    next.textContent = index === steps.length - 1 ? "Start the demo" : "Next";
    live.textContent = `Step ${index + 1} of ${steps.length}. ${steps[index].title}. ${steps[index].text}`;
    if (changed) play(slides[index]);
  }

  function open(options = {}) {
    build();
    if (dialog.open) return;
    window.clearTimeout(closeTimer);
    opener = options.opener || document.activeElement;
    hide.checked = isHidden();
    index = 0;
    slides.forEach((slide) => slide.classList.remove("is-active", "is-before"));
    dialog.showModal();
    dialog.getBoundingClientRect(); // start the opening transition from the closed state
    dialog.classList.add("is-open");
    go(0);
    next.focus();
  }

  function close() {
    if (!dialog || !dialog.open) return;
    window.clearTimeout(closeTimer);
    dialog.classList.remove("is-open");
    const finish = () => {
      if (!dialog.open) return;
      dialog.close();
      const target = opener && opener.isConnected && !opener.closest("[hidden]") ? opener : null;
      target?.focus({ preventScroll: true });
      opener = null;
    };
    if (reduce.matches) finish();
    else closeTimer = window.setTimeout(finish, 230);
  }

  window.TenderTour = Object.freeze({ open, close, shouldAutoOpen: () => !isHidden() });
})();
