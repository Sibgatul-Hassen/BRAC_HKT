/* TenderLens BD · animated, hand-authored AI workflow examples. */
(() => {
  "use strict";

  const official = "https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1355954";
  const T = text => window.TL_I18N?.tr(text) || text;
  const digits = value => window.TL_I18N?.digits(value) || String(value);
  const button = (action, text, cls = "", attrs = "") =>
    `<button type="button" class="at-btn ${cls}" data-at="${action}" ${attrs}>${text}</button>`;
  const phases = ["locate", "extract", "review"];
  const titles = ["Locate the security clause","Compare the two readings","Choose the review basis"];
  let instance;

  function open({opener, review}) {
    if (instance) return;
    const dialog = document.createElement("dialog");
    dialog.className = "ai-trace";
    dialog.setAttribute("aria-labelledby", "at-title");
    document.body.append(dialog);
    let scene = 0, mode = "notice", citation = "digits", unclear = false;

    function close(continueReview = false) {
      if (instance !== api) return;
      instance = null;
      document.removeEventListener("tenderlens:lang", relabel);
      if (dialog.open) dialog.close();
      dialog.remove();
      if (continueReview) review();
      else if (opener?.isConnected && !opener.closest("[hidden]")) opener.focus();
    }
    const api = {close: () => close()};
    instance = api;

    function sourceLine(key, label, quote) {
      const selected = scene === 0 || citation === key;
      return `<p class="at-source-line"><span class="at-meta">${label}</span>
        <mark class="at-span ${selected ? "at-picked" : ""}" data-citation="${key}" tabindex="-1" lang="en">${quote}</mark></p>`;
    }
    function notice() {
      const source = scene === 2
        ? `<p><span class="at-meta">${T("S-14 · Correction paragraph")}</span><mark class="at-span at-picked" lang="en">One Lakh Fifteen Thousand Taka only</mark></p>
           <p><span class="at-meta">${T("S-15 · Published lot table")}</span><strong class="at-amount" lang="en">115000</strong></p>`
        : sourceLine("digits", T("S-12 · Revised row · digits"), "Tk. 1,15,000")
        + sourceLine("words", T("S-13 · Same row · words"), "Taka One Lakh only");
      let output;
      if (scene === 0) {
        output = `<p class="at-unit">${T("Illustrated AI extraction")}</p>
          <h4>${T("Tender security amount")}</h4>
          <p>${T("The selected field belongs to Lot 1, clause ITT 30.1. Keep both pieces of source text with the field.")}</p>
          <div class="at-rail">${T("Lot 1 · ITT 30.1 · BDT")}</div>`;
      } else if (scene === 1) {
        const candidate = (key, label, value) => button(key,
          `<span>${label}</span><strong>${digits(value)} ${T("BDT")}</strong>`, "at-row",
          `aria-pressed="${citation === key}" aria-controls="at-source"`);
        output = `<p class="at-unit">${T("Normalized readings")}</p>
          ${candidate("digits", T("S-12 · From digits"), "115000")}
          ${candidate("words", T("S-13 · From words"), "100000")}
          <p class="at-meta">${T("Quote located · Lot 1 matches")}</p><p class="at-warning">${T("Source conflict · Select either reading to see its cited wording.")}</p>`;
      } else {
        output = `<p class="at-unit">${T("Human review")}</p>
          <h4>${T("The discrepancy stays open.")}</h4>
          <p>${T("The correction and lot table support Tk 1,15,000. A bid lead can record that working amount or leave the item unresolved.")}</p>
          <div class="at-rail">${T("Next, the amount rule compares the chosen value with the fictional guarantee. Expiry is a separate check.")}</div>`;
      }
      return `<div class="at-grid"><div class="at-paper" id="at-source"><p class="at-unit">${T("Official excerpts · sample span IDs")}</p>
        <h4>${T("Tender 1355954 · Lot 1")}</h4><p class="at-meta">${T("Amendment 1 · ITT 30.1")}</p>${source}
        <a class="at-footnote" href="${official}" target="_blank" rel="noopener noreferrer">${T("Official notice (new tab)")}</a></div>
        <div class="at-output">${output}</div></div>`;
    }
    function scan() {
      return `<div class="at-grid"><div class="at-paper"><p class="at-unit">${T("Fictional scan · separate example")}</p>
        <div class="at-scan" lang="bn"><span>ব্যাংক গ্যারান্টি</span><strong class="at-amount">${unclear ? "১,□৫,০০০" : "১,১৫,০০০"} টাকা</strong></div>
        <div class="at-rail">${button("clear",T("Clear scan"),"",'aria-pressed="'+!unclear+'"')}
        ${button("unclear",T("Damaged digit"),"",'aria-pressed="'+unclear+'"')}</div></div>
        <div class="at-output"><p class="at-unit">${T("Illustrated OCR output")}</p>
        <h4 class="at-ocr-result" tabindex="-1">${unclear ? T("Needs review") : T("115000 BDT")}</h4>
        <p>${unclear ? T("One digit is unreadable. The amount stays unknown until someone checks the original.") : T("The Bangla digits are transcribed and normalized into a numeric amount. The real tender notice in this demo is HTML.")}</p></div></div>`;
    }
    function progress() {
      return mode === "ocr" ? T("OCR example") :
        T("Step ") + digits(scene + 1) + " / " + digits(3);
    }
    function render(focus) {
      const isScan = mode === "ocr";
      const title = isScan ? T("Read a Bangla amount") : T(titles[scene]);
      dialog.innerHTML = `<div class="at-shell"><div class="at-header">
        ${button("close",'×',"at-close",'aria-label="'+T("Close AI trace")+'"')}
        <span class="at-demo">${T("Demo · mock output")}</span></div>
        <h2 id="at-title">${T("Trace this amount")}</h2>
        <p class="at-footnote"><strong>${T("Simulated · no AI runs in this mockup")}</strong><br>${T("An animated preview of how the planned AI finds evidence for a bidder to review.")}</p>
        <div class="at-tabs" role="group" aria-label="${T("Choose a trace")}">
        ${button("notice",T("Tender clause"),"",'aria-pressed="'+!isScan+'"')}${button("ocr",T("Bangla scan"),"",'aria-pressed="'+isScan+'"')}</div>
        <section class="at-stage" data-phase="${isScan ? "ocr" : phases[scene]}"><span class="at-progress">${progress()}</span>
        <h3 class="at-step-title" tabindex="-1">${title}</h3>${isScan ? scan() : notice()}</section>
        <div class="at-nav">${button("replay",T("Replay motion"),"at-replay")}
        ${!isScan && scene > 0 ? button("back",T("Back")) : ""}
        ${isScan ? button("notice",T("Return to clause"),"at-primary") : scene < 2 ? button("next",T("Next"),"at-primary") : button("handoff",T("Continue to my review"),"at-primary")}</div></div>`;
      if (focus) dialog.querySelector(focus)?.focus({preventScroll:false});
    }
    function relabel() {render(".at-step-title");}
    dialog.addEventListener("cancel", e => {e.preventDefault();close();});
    dialog.addEventListener("click", e => {
      if (e.target === dialog) {close();return;}
      const action = e.target.closest("button[data-at]")?.dataset.at;
      if (!action) return;
      if (action === "close") {close();return;}
      if (action === "handoff") {close(true);return;}
      if (action === "digits" || action === "words") {
        citation = action;
        dialog.querySelectorAll("[data-citation]").forEach(mark => mark.classList.toggle("at-picked",mark.dataset.citation === action));
        dialog.querySelectorAll(".at-row").forEach(row => row.setAttribute("aria-pressed",String(row.dataset.at === action)));
        dialog.querySelector('[data-citation="'+action+'"]').focus();
        return;
      }
      if (action === "next") scene = Math.min(2, scene + 1);
      else if (action === "back") scene = Math.max(0, scene - 1);
      else if (action === "ocr" || action === "notice") mode = action;
      else if (action === "unclear" || action === "clear") unclear = action === "unclear";
      if (action === "replay") render('[data-at="replay"]');
      else if (action === "unclear" || action === "clear") render(".at-ocr-result");
      else render(".at-step-title");
    });
    document.addEventListener("tenderlens:lang", relabel);
    render();
    dialog.showModal();
    dialog.querySelector(".at-close").focus();
  }
  window.TenderTrace = Object.freeze({open, close: () => instance?.close()});
})();