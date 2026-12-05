/* TenderLens BD · 3D highlighter pen pointer.
   Desktop mice only. Text fields, touch, forced colours and high-contrast settings keep the system pointer. */
(() => {
  "use strict";

  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const highContrast = window.matchMedia("(forced-colors: active), (prefers-contrast: more)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fine.matches || highContrast.matches) return;

  // Shaded barrel, chisel felt tip, and the dark-green band from the logo. The tip is the hotspot.
  const PEN = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="tlp-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6bf"/><stop offset=".32" stop-color="#f6dc58"/><stop offset=".72" stop-color="#e6c13a"/><stop offset="1" stop-color="#b38c17"/></linearGradient>
      <linearGradient id="tlp-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b6660"/><stop offset=".45" stop-color="#173333"/><stop offset="1" stop-color="#0b1c1b"/></linearGradient>
    </defs>
    <g transform="translate(5 59) rotate(-45)">
      <polygon points="0,-1.6 8.5,-4.4 8.5,4.6 0,3.2" fill="#e8b81f"/>
      <polygon points="0,-1.6 8.5,-4.4 8.5,-1 0,.6" fill="#f7d653"/>
      <polygon points="8.5,-4.6 15,-6.2 15,6.2 8.5,4.8" fill="url(#tlp-c)"/>
      <rect x="15" y="-6.5" width="46" height="13" rx="2" fill="url(#tlp-b)"/>
      <rect x="27" y="-6.5" width="12" height="13" fill="url(#tlp-c)"/>
      <rect x="31.5" y="-6.5" width="2.6" height="13" fill="#f3d54b"/>
      <rect x="61" y="-6" width="10" height="12" rx="3" fill="url(#tlp-c)"/>
      <rect x="16.5" y="-4.9" width="43" height="1.8" rx=".9" fill="#fff" opacity=".7"/>
    </g></svg>`;
  const HX = 4, HY = 43; // tip position inside the 46px pen box

  const root = document.documentElement;
  const layer = document.createElement("div");
  layer.className = "tl-pen-layer";
  layer.setAttribute("aria-hidden", "true");
  // A manual popover sits in the top layer, so the pen also shows above native <dialog>s.
  const canPopover = typeof layer.showPopover === "function";
  if (canPopover) layer.setAttribute("popover", "manual");
  layer.innerHTML = `<div class="tl-pen"><div class="tl-pen-body">${PEN}</div></div>`;
  document.body.append(layer);
  const pen = layer.firstElementChild;
  const body = pen.firstElementChild;

  const NATIVE = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]):not([type="color"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
  const ACTIVE = 'a[href], button:not(:disabled), [role="tab"], label, summary, [data-open-modal], input[type="checkbox"], input[type="radio"]';

  let x = -100, y = -100, lastX = x, lastY = y;
  let rx = 0, ry = 0, rz = 0;
  let hover = false, down = false, visible = false, frameId = 0, raisedFor = null;

  function raise() {
    if (!canPopover) return;
    try {
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover(); // re-showing moves it above anything opened since
    } catch { /* not connected yet */ }
  }
  raise();

  function show(on) {
    if (visible === on) return;
    visible = on;
    pen.classList.toggle("is-visible", on);
  }

  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  function frame() {
    frameId = 0;
    const vx = x - lastX, vy = y - lastY;
    lastX = x; lastY = y;
    const still = reduce.matches;
    // The pen leans into the direction of travel, then settles.
    const k = 0.22;
    rz += ((still ? 0 : clamp(vx * 0.9, 18)) - rz) * k;
    ry += ((still ? 0 : clamp(vx * 1.4, 28)) - ry) * k;
    rx += ((still ? 0 : clamp(-vy * 1.4, 28)) - rx) * k;
    pen.style.transform = `translate3d(${x - HX}px, ${y - HY}px, 0)`;
    const scale = down ? 0.9 : hover ? 1.12 : 1;
    const lift = hover && !down ? -9 : 0;
    body.style.transform = `perspective(260px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(rz + lift).toFixed(2)}deg) scale(${scale})`;
    if (vx || vy || Math.abs(rx) + Math.abs(ry) + Math.abs(rz) > 0.05) frameId = requestAnimationFrame(frame);
  }
  const queue = () => { if (!frameId) frameId = requestAnimationFrame(frame); };

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") {
      show(false);
      root.classList.remove("tl-pen-on");
      return;
    }
    x = e.clientX; y = e.clientY;
    const modal = document.querySelector("dialog[open]");
    if (modal && raisedFor !== modal) { raisedFor = modal; raise(); }
    if (!modal) raisedFor = null;
    // Without popover support the pen would sit under a native dialog, so hand the pointer back there.
    const blocked = !canPopover && !!modal;
    const target = e.target instanceof Element ? e.target : null;
    const native = !!target?.closest(NATIVE);
    hover = !!target?.closest(ACTIVE);
    root.classList.toggle("tl-pen-on", !blocked);
    show(!native && !blocked);
    queue();
  }

  function swipe(px, py) {
    const mark = document.createElement("i");
    mark.className = "tl-swipe";
    mark.style.left = `${px - 3}px`;
    mark.style.top = `${py - 9}px`;
    layer.append(mark);
    window.setTimeout(() => mark.remove(), 1200);
  }

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { down = true; queue(); } }, { passive: true });
  document.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") return;
    down = false;
    queue();
    if (visible && e.button === 0 && !reduce.matches) swipe(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) show(false); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) show(false); });
  window.addEventListener("blur", () => show(false));
  highContrast.addEventListener("change", () => {
    if (!highContrast.matches) return;
    show(false);
    root.classList.remove("tl-pen-on");
    layer.remove();
  });
})();
