"use strict";
(() => {
  const entry = document.getElementById("landing-view");
  const caseView = document.getElementById("workbench");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scripts = new Map();
  // Version tag for scripts loaded on demand. Bump it with the tags in index.html so browsers fetch fresh copies.
  const VERSION = "r4j";
  const T = (text) => (window.TL_I18N ? window.TL_I18N.tr(text) : text);
  function loadScript(src) {
    if (!scripts.has(src)) scripts.set(src, new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => { scripts.delete(src); script.remove(); reject(new Error("Module unavailable")); };
      document.head.append(script);
    }));
    return scripts.get(src);
  }
  let workbench;
  let originalOpener;
  // The tutorial opens each time the demo case opens, unless the visitor chose "Don't show again".
  // It is optional: if it fails to load, the workspace still works.
  async function openTour(opener, auto) {
    try {
      await loadScript(`assets/tour.js?v=${VERSION}`);
      if (caseView.hidden || location.hash === "#ai-trace" || (auto && !window.TenderTour.shouldAutoOpen())) return;
      window.TenderTour.open({opener});
    } catch { /* no tutorial */ }
  }
  async function route() {
    const traceEntry = location.hash === "#ai-trace";
    const inCase = traceEntry || location.hash === "#workbench";
    const wasInCase = !caseView.hidden;
    entry.hidden = inCase;
    caseView.hidden = !inCase;
    document.body.classList.toggle("in-case", inCase);
    if (!inCase) {
      window.TenderTrace?.close();
      window.TenderTour?.close();
      if (wasInCase) {
        // A header tab chosen inside the workbench lands on its section.
        // The workbench's own Overview button returns to the top and to the link that opened it.
        const id = location.hash.slice(1);
        const target = id && id !== "intro" ? document.getElementById(id) : null;
        if (target && entry.contains(target)) target.scrollIntoView({block:"start"});
        else {
          window.scrollTo({top:0,behavior:"instant"});
          (originalOpener || document.querySelector("[href='#workbench']")).focus({preventScroll:true});
        }
      }
      return;
    }
    window.scrollTo({top:0,behavior:"instant"});
    caseView.focus({preventScroll:true});
    try {
      await loadScript(`assets/workspace.js?v=${VERSION}`);
      if (caseView.hidden) return;
      if (!workbench) workbench = window.TenderWorkspace.mount(caseView, {
        home: () => { location.hash = "intro"; },
        help: () => { document.dispatchEvent(new CustomEvent("tenderlens:help")); },
        tour: () => { openTour(document.activeElement, false); }
      });
      if (traceEntry && location.hash === "#ai-trace") {
        window.TenderTour?.close();
        workbench.openTrace();
      } else if (location.hash === "#workbench") openTour(caseView, true);
    } catch {
      const message = document.createElement("p");
      message.className="page-shell";
      message.textContent=T("The workbench could not open. ");
      const retry=document.createElement("button");
      retry.type="button"; retry.textContent=T("Try again"); retry.addEventListener("click",route);
      message.append(retry); caseView.replaceChildren(message);
    }
  }
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href='#workbench'],a[href='#ai-trace']");
    if (link && entry.contains(link)) originalOpener=link;
  });
  window.addEventListener("hashchange", route);
  // A direct visit to #workbench gets the browser's own fragment jump after route() ran,
  // which hides the site header. Return to the top once loading finishes.
  window.addEventListener("load", () => { if (location.hash === "#workbench") window.scrollTo(0, 0); }, {once:true});
  route();

  const aiHost = document.getElementById("ai-stage");
  async function mountAI() {
    try {
      await loadScript(`assets/ai.js?v=${VERSION}`);
      window.TenderAI.mount(aiHost);
    } catch { /* the static section still links to the workbench trace */ }
  }
  if ("IntersectionObserver" in window) {
    const aiObserver = new IntersectionObserver(entries => {
      if (entries.some(item => item.isIntersecting)) { aiObserver.disconnect(); mountAI(); }
    }, {rootMargin:"100px"});
    aiObserver.observe(aiHost);
  } else mountAI();

  const hero=document.querySelector(".case-plate"), collage=document.getElementById("review-collage");
  async function openExhibit() {
    try { await loadScript(`assets/exhibit.js?v=${VERSION}`); window.TenderExhibit.mount(hero,collage); }
    catch { collage.textContent=T("See the static source preview above or open the case to inspect its evidence."); }
  }
  if ("IntersectionObserver" in window) {
    const watch=new IntersectionObserver(entries => {
      if(entries.some(item=>item.isIntersecting)){watch.disconnect();openExhibit();}
    },{rootMargin:"100px"});
    watch.observe(hero);watch.observe(collage);
  } else openExhibit();

  const quotes=[
    ["Trust, but verify.","Ronald Reagan, quoting a Russian proverb · 1987","https://www.presidency.ucsb.edu/documents/remarks-signing-the-intermediate-range-nuclear-forces-treaty"],
    ["Sunlight is said to be the best of disinfectants; electric light the most efficient policeman.","Louis D. Brandeis · What Publicity Can Do","https://www.gutenberg.org/cache/epub/57819/pg57819-images.html"],
    ["…encourage the formalization and growth of micro-, small- and medium-sized enterprises…","United Nations · SDG Target 8.3","https://sdgs.un.org/goals/goal8"]
  ];
  const region=document.querySelector(".reading-room"),copy=region.querySelector(".quote-copy");
  const dots=[...region.querySelectorAll("[data-quote]")],toggle=document.getElementById("quote-motion");
  let index=0,timer=0,paused=reduce.matches,onScreen=true,hovered=false;
  function change(next, animate=true) {
    index=next;const [body,author,url]=quotes[index];document.getElementById("case-quote").textContent=T(body);
    const src=document.getElementById("case-quote-source");src.href=url;src.textContent=T(author);
    dots.forEach((dot,i)=>dot.setAttribute("aria-pressed",String(i===index)));
    if (animate && !reduce.matches && copy.animate) copy.animate([{opacity:.3,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],{duration:370,easing:"ease-out"});
  }
  function reschedule() {
    clearTimeout(timer);
    toggle.textContent=T(paused?"Play quotes":"Pause quotes");
    if(!paused && !document.hidden && onScreen && !hovered && !region.contains(document.activeElement) && !entry.hidden) {
      timer=setTimeout(()=>{change((index+1)%quotes.length);reschedule();},4500);
    }
  }
  dots.forEach((dot,i)=>dot.addEventListener("click",()=>{change(i);reschedule();}));
  toggle.addEventListener("click",()=>{paused=!paused;reschedule();});
  region.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){hovered=true;reschedule();}});
  region.addEventListener("pointerleave",()=>{hovered=false;reschedule();});
  region.addEventListener("focusin",reschedule);
  region.addEventListener("focusout",()=>setTimeout(reschedule,0));
  document.addEventListener("visibilitychange",reschedule);
  window.addEventListener("hashchange",reschedule);
  reduce.addEventListener("change",()=>{paused=reduce.matches;reschedule();});
  if("IntersectionObserver" in window) new IntersectionObserver(([r])=>{onScreen=r.isIntersecting;reschedule();}).observe(region);
  // Language switch: show the current quote and labels in the new language.
  document.addEventListener("tenderlens:lang",()=>{change(index,false);reschedule();});
  change(0,false);
  reschedule();
})();