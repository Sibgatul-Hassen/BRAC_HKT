/* TenderLens BD | Static, illustrative review workspace. */
(function tenderWorkspaceApp() {
  "use strict";

  const noticeUrl = "https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1355954";
  const guarantees = {
    initial: { name: "Guarantee A", amount: "Tk 1,00,000", gap: "Tk 15,000 short", tone: "red", next: "Ask the bank for a replacement covering the reviewed amount." },
    replacement: { name: "Guarantee B", amount: "Tk 1,15,000", gap: "Meets reviewed amount", tone: "green", next: "Amount matches. Verify the guarantee expiry separately." }
  };
  const symbols = {
    back: '<path d="m14 6-6 6 6 6"/>',
    external: '<path d="M13 5h6v6m0-6-9 9M9 7H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-3"/>',
    doc: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h5"/>',
    evidence: '<path d="M4 7h5l2 2h9v10H4zM5 7V5h7l2 2h5"/>',
    link: '<path d="M10 13a4 4 0 0 0 6 0l2-2a4 4 0 0 0-6-6l-1 1m3 5a4 4 0 0 0-6 0l-2 2a4 4 0 0 0 6 6l1-1"/>',
    warn: '<path d="m12 3 9 16H3zM12 9v4m0 3v.1"/>',
    tick: '<path d="m5 12 4 4L19 6"/>',
    open: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/>',
    reset: '<path d="M4 5v5h5M5 10a7 7 0 1 1 0 5"/>',
    print: '<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3m-10-3h10v6H7z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5 1c0 2-2.5 2-2.5 4m0 2v.1"/>',
    change: '<path d="M4 8h13m-3-3 3 3-3 3m6 5H7m3-3-3 3 3 3"/>',
    short: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12h8"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  // Translated text when the visitor switches to Bangla (assets/i18n.js).
  const T = (text) => (window.TL_I18N ? window.TL_I18N.tr(text) : text);
  const isBN = () => Boolean(window.TL_I18N && window.TL_I18N.lang === "bn");
  const D = (value) => (window.TL_I18N ? window.TL_I18N.digits(value) : String(value));
  function icon(key) {
    return `<svg class="tw-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
  }
  function pill(label, tone, glyph) {
    return `<span class="tw-pill tw-${tone}">${icon(glyph)}${T(label)}</span>`;
  }
  function control(action, label, glyph, style="secondary") {
    return `<button type="button" class="tw-btn tw-btn-${style}" data-tw-action="${action}">${glyph ? icon(glyph) : ""}${T(label)}</button>`;
  }
  function newReview() {
    return { version: "amendment", reviewed: false, evidence: "initial", scenario: false, scenarioAmount: "1,00,000", guide: null, modal: "", message: "", events: [] };
  }
  let mountCount=0;
  const mounts=new WeakMap();
  function mount(element, options = {}) {
    if (!element || typeof element.querySelector !== "function") throw new TypeError("TenderWorkspace.mount needs an element.");
    mounts.get(element)?.destroy();
    const uid=`tw-${++mountCount}`;
    let state = newReview();
    let returnAction = "";
    let disposed = false;
    const narrow = window.matchMedia("(max-width: 42rem)");
    let printSheet = null;
    let reopenAfterPrint = false;
    const stepNames = ["Conflict found","Working value reviewed","Evidence replaced"];
    const stepBanners = ["Source conflict · Needs review","Tk 15,000 short against reviewed amount","Meets reviewed amount"];
    const actualStep = () => !state.reviewed ? 1 : state.evidence === "initial" ? 2 : 3;
    const activeStep = () => state.guide ?? actualStep();
    const viewed = () => state.guide === null ? state : {...state, reviewed:state.guide >= 2, evidence:state.guide === 3 ? "replacement" : "initial"};
    const numberEN = new Intl.NumberFormat("en-IN");
    const numberBN = new Intl.NumberFormat("bn-BD");
    const escapeAttribute = value => value.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    function announce(text) {
      const live = document.getElementById("live-announcer") || select(".tw-a11y-live");
      if(live) live.textContent = T(text);
    }
    function stepSelector() {
      return `<div class="tw-stepper" role="tablist" aria-label="${T("Review steps")}">${stepNames.map((name,i)=>`<button id="${uid}-tab-${i+1}" role="tab" type="button" data-tw-action="step-${i+1}" aria-controls="${uid}-step" aria-selected="${activeStep()===i+1}" tabindex="${activeStep()===i+1 ? "0" : "-1"}"><span>${D(i+1)}</span>${T(name)}</button>`).join("")}</div>`;
    }
    function openStep(n) {
      state.guide = n === actualStep() ? null : n;
      state.version = "amendment";
      state.message = "";
      render("step-"+n);
      announce(T(state.guide === null ? "Current review. " : "Guided example. ")+T(stepBanners[n-1]));
    }
    function keydown(e) {
      const action = e.target.closest?.("[data-tw-action]")?.dataset.twAction || "";
      if (!/^step-[123]$/.test(action) || !["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return;
      e.preventDefault();
      const i=Number(action.slice(-1));
      openStep(e.key==="Home" ? 1 : e.key==="End" ? 3 : e.key==="ArrowRight" ? i%3+1 : (i+1)%3+1);
    }
    const select = s => element.querySelector(s);
    const getEvidence = () => guarantees[viewed().evidence];
    function activeResult() {
      return viewed().reviewed ? getEvidence().gap : "Needs source review";
    }
    function sourcePanel() {
      const old = state.version === "original";
      return `<section class="tw-card tw-source" aria-labelledby="${uid}-source"><div class="tw-card-head">${icon("doc")}<h3 id="${uid}-source">${T("Tender source")}</h3></div>
        <div class="tw-paper"><div class="tw-doc-label">${T("Tender data sheet")} <span>${T("ITT 30.1")}</span></div><h4>${T("Tender security")}</h4>
        <div class="tw-paper-money">${old ? T("Tk 1,00,000") : `<del>${T("Tk 1,00,000")}</del><mark>${T("Tk 1,15,000")}</mark>`}</div>
        <p>${T(old ? "The previous row records one lakh taka. The published lot amount already lists Tk 1,15,000." : "The correction paragraph states <span class=tw-citation>one lakh fifteen thousand</span>. The revised row still spells out <q>Taka One Lakh only</q>.")}</p>
        ${!old ? control("trace","Trace this amount","play") : ""}
        <small>${T(old ? "Prior row reconstructed from the corrigendum." : "Reconstruction from amendment 1, lot 1.")}</small></div>
        <a class="tw-text-link" href="${noticeUrl}" target="_blank" rel="noopener noreferrer">${T("Open official notice")} ${icon("external")}<span class="sr-only">${T(" (opens in new tab)")}</span></a></section>`;
    }
    function decisionPanel() {
      const view = viewed();
      const old = state.version === "original";
      return `<section class="tw-card" aria-labelledby="${uid}-decision"><div class="tw-card-head">${icon("link")}<h3 id="${uid}-decision">${T(narrow.matches ? "Action" : "Requirement")}</h3></div>
        ${pill("Source conflict","amber","warn")}<h4 class="tw-name">${T("Bid security amount")}</h4>
        <p>${T(old ? "The prior row and the lot table differ. Switch to Amendment 1 to review the correction." : "The revised digits and the wording in the same row disagree. Review the amount to use for this check.")}</p>
        <dl class="tw-dl"><div><dt>${T("Scope")}</dt><dd>${T("Lot 1 · Amount only")}</dd></div><div><dt>${T("Working value")}</dt><dd>${T(view.reviewed ? "Tk 1,15,000" : "Awaiting review")}</dd></div></dl>
        ${old ? control("amendment","View amendment","change") : view.reviewed ? `<p class="tw-confirm">${icon("tick")} ${T("Reviewed by bid lead using the correction paragraph and lot table.")}</p>${state.guide === null && view.evidence === "initial" ? control("replace","Request replacement","change","primary") : ""}` : state.guide === null ? control("open-review","Review working value",null,"primary") : ""}</section>`;
    }
    function evidencePanel() {
      const view = viewed();
      const record = getEvidence();
      const old = state.version === "original";
      const status = old ? pill("Historical source","neutral","open") : view.reviewed ? pill(record.gap, record.tone, record.tone === "green" ? "tick" : "short") : pill("Waiting for review","neutral","open");
      return `<section class="tw-card" aria-labelledby="${uid}-evidence"><div class="tw-card-head">${icon("evidence")}<h3 id="${uid}-evidence">${T("My evidence")}</h3></div>
        ${status}<h4 class="tw-name">${T(record.name)}</h4><p class="tw-meta">${T("Fictional bank document")}</p><div class="tw-figure">${T(record.amount)}</div>
        <p>${T(old ? "The active evidence belongs to the Amendment 1 review." : view.reviewed ? record.next : "Choose the source basis before comparing the guarantee.")}</p>
        ${!old && view.reviewed && view.evidence === "initial" ? `<p class="tw-local" lang="bn">আরও ১৫,০০০ টাকা প্রয়োজন</p>` : !old && view.reviewed ? `<p class="tw-confirm">${icon("tick")}${T("Replacement recorded")}</p>` : ""}
        </section>`;
    }
    function scenarioResult(raw) {
      const text=raw.trim().replace(/[০-৯]/g,ch=>String(ch.charCodeAt(0)-0x09e6));
      const grouped=/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+|[0-9]{1,2}(?:,[0-9]{2})*,[0-9]{3})$/;
      const digits=text.replace(/,/g,"");
      if(!grouped.test(text) || digits.length>12) return {error:"Enter a whole taka amount of up to 12 digits. Use commas only as digit groups."};
      const amount=Number(digits);
      if(amount===115000) return {label:"Meets reviewed amount",tone:"green",glyph:"tick"};
      if(amount>115000) return {label:"Above reviewed amount · check for an excess rule",tone:"amber",glyph:"warn"};
      const gap=115000-amount;
      return {label:isBN() ? numberBN.format(gap)+" টাকা কম" : "Tk "+numberEN.format(gap)+" short",bangla:"আরও "+numberBN.format(gap)+" টাকা প্রয়োজন",tone:"red",glyph:"short"};
    }
    function resultText(result) {
      if(result.error) return "";
      return pill(result.label,result.tone,result.glyph)+(result.bangla?`<p lang="bn" class="tw-local">${result.bangla}</p>`:"");
    }
    function scenario() {
      if (!state.scenario) return "";
      const result=scenarioResult(state.scenarioAmount);
      return `<section class="tw-scenario" aria-labelledby="${uid}-scenario-title"><div><span class="tw-overline">${T("Scenario copy · Demo · mock output")}</span><h3 id="${uid}-scenario-title">${T("Try an amount")}</h3><p>${T("The official notice and saved review stay unchanged. The scenario working value is <strong>Tk 1,15,000</strong>.")}</p>
        <label for="${uid}-amount">${T("Fictional guarantee amount in taka")}</label><div class="tw-amount-entry"><input type="text" id="${uid}-amount" data-tw-scenario-amount inputmode="numeric" autocomplete="off" maxlength="32" aria-invalid="${!!result.error}" aria-describedby="${uid}-scenario-hint ${uid}-scenario-error" value="${escapeAttribute(state.scenarioAmount)}">${control("scenario-reset","Reset","reset","secondary")}</div>
        <p class="tw-scenario-hint" id="${uid}-scenario-hint">${T("Try 1,14,999 or ১,১৪,৯৯৯. Bangla and English digits are supported.")}</p>
        <p class="tw-scenario-error" id="${uid}-scenario-error" aria-live="polite">${result.error ? T(result.error) : ""}</p></div>
        <div class="tw-scenario-result" data-tw-scenario-result role="status">${resultText(result)}</div></section>`;
    }
    function editScenario() {
      const field=select("[data-tw-scenario-amount]");
      if(!field) return;
      state.scenarioAmount=field.value;
      const r=scenarioResult(field.value);
      field.setAttribute("aria-invalid",String(!!r.error));
      select("#"+uid+"-scenario-error").textContent=r.error ? T(r.error) : "";
      select("[data-tw-scenario-result]").innerHTML=resultText(r);
    }
    function input(event) {
      if(event.target.hasAttribute("data-tw-scenario-amount")) editScenario();
    }
    function report() {
      const ev = getEvidence();
      return `<article class="tw-report"><span class="tw-overline">${isBN() ? "টেন্ডারলেন্স বিডি" : "TenderLens BD"} · ${T(state.guide === null ? "Sample report" : "Guided example report")}</span><h3>${T("Bid readiness review")}</h3>
        <p>${T("Department of Social Services · Tender 1355954 · Lot 1 · Amendment 1")}</p>
        <dl><div><dt>${T("Security amount")}</dt><dd>${T(activeResult())}</dd></div><div><dt>${T("Source discrepancy")}</dt><dd>${T("Open · revised figures and words differ")}</dd></div>
        <div><dt>${T("Guarantee expiry")}</dt><dd>${T("Unknown · expiry evidence required")}</dd></div><div><dt>${T("Bidder evidence")}</dt><dd>${T(ev.name)} · ${T(ev.amount)} · ${T("fictional")}</dd></div>
        <div><dt>${T("Review basis")}</dt><dd>${T(viewed().reviewed ? "Working amount Tk 1,15,000, supported by the correction paragraph and lot table." : "Awaiting reviewer selection.")}</dd></div>
        <div><dt>${T("Action history")}</dt><dd>${state.guide !== null ? T("Guided example snapshot · saved review unchanged") : state.events.length ? state.events.map(T).join(" &middot; ") : T("Sample opened")}</dd></div></dl>
        <p>${T("ITT 30.1. This report covers the recorded amount check. An expiry check and other tender obligations remain open.")}</p><p><a href="${noticeUrl}" target="_blank" rel="noopener noreferrer">${T("Official tender and amendment")}<span class="sr-only">${T(" (opens in new tab)")}</span></a></p>
        <small>${T("Demo · mock output. All bidder evidence and review actions are illustrative.")}</small></article>`;
    }
    function dialog() {
      if (!state.modal) return "";
      const title = T({review: "Review working value", report: "Report preview", reset: "Reset sample review?"}[state.modal]);
      let main = "";
      if (state.modal === "review") main = `<form data-tw-form="review"><p>${T("Choose how to handle the disagreement in ITT 30.1. The source conflict stays visible after the choice.")}</p>
        <fieldset><legend>${T("Working interpretation")}</legend><label class="tw-choice"><input required type="radio" name="basis" value="correction"><span><strong>${T("Use Tk 1,15,000 for the amount check")}</strong><small>${T("Basis: the amendment’s correction paragraph and the lot table agree.")}</small></span></label>
        <label class="tw-choice"><input required type="radio" name="basis" value="unresolved"><span><strong>${T("Leave the value unresolved")}</strong><small>${T("Seek clarification before comparing the guarantee.")}</small></span></label></fieldset>
        <button class="tw-btn tw-btn-primary" type="submit">${T("Save review choice")}</button></form>`;
      if (state.modal === "report") main = `${report()}${control("print","Print sample report","print","primary")}`;
      if (state.modal === "reset") main = `<p>${T("This clears the current sample choices and brings back Guarantee A.")}</p><div class="tw-actions">${control("confirm-reset","Reset review","reset","primary")}${control("close","Keep working",null)}</div>`;
      return `<dialog class="tw-dialog" aria-modal="true" aria-labelledby="${uid}-dlg-title"><div class="tw-dialog-pad"><button class="tw-close" type="button" data-tw-action="close" aria-label="${T("Close dialog")}">${icon("close")}</button><h2 id="${uid}-dlg-title">${title}</h2>${main}</div></dialog>`;
    }
    function render(focusAction = "") {
      if (disposed) return;
      const old = state.version === "original";
      element.innerHTML = `<div class="tw-root ${viewed().reviewed ? "tw-reviewed" : ""}"><span class="tw-a11y-live" role="status" aria-live="polite"></span><div class="tw-top"><div class="tw-top-left">${typeof options.home === "function" ? control("home","Overview","back","quiet") : ""}<span class="tw-overline">${T("Review workspace")}</span></div><span class="tw-demo">${T("Demo · mock output")}</span></div>
        <header class="tw-title"><div><span class="tw-overline">${T("Department of Social Services")}</span><h2>${T("Try the case")}</h2><p>${T("ICT goods · Tender 1355954 · Lot 1")}</p></div>
        <div class="tw-actions">${control("report","View report","print")}${typeof options.tour === "function" ? control("tour","How it works","play","quiet") : ""}${typeof options.help === "function" ? control("help","Help","help","quiet") : ""}</div></header>
        ${stepSelector()}<section class="tw-panel" id="${uid}-step" role="tabpanel" aria-labelledby="${uid}-tab-${activeStep()}">
        ${state.guide !== null ? `<div class="tw-guide"><p>${isBN() ? `<b>নির্দেশিত উদাহরণ</b> · আপনার পর্যালোচনা এখনও ধাপ ${D(actualStep())}-এ।` : `<b>Guided example</b> · Your review is still on step ${actualStep()}.`}</p>${control("return-review","Return to my review","back","quiet")}</div>` : ""}
        <div class="tw-banner">${old ? pill("Previous row · historical evidence","neutral","open") : pill(stepBanners[activeStep()-1],["amber","red","green"][activeStep()-1],["warn","short","tick"][activeStep()-1])}</div>
        <div class="tw-version"><div><strong>${T("Source version")}</strong><span>${T("ITT 30.1 · Tender security")}</span></div><div class="tw-switch" role="group" aria-label="${T("Source version")}"><button data-tw-action="original" type="button" aria-pressed="${old}">${T("Previous row")}</button><button data-tw-action="amendment" type="button" aria-pressed="${!old}">${T("Amendment 1")}</button></div></div>
        <div class="tw-evidence-line" aria-hidden="true"><svg viewBox="0 0 100 4" preserveAspectRatio="none"><path pathLength="1" d="M16 2H84"/></svg><i></i><i></i><i></i></div>
        <div class="tw-grid">${sourcePanel()}${narrow.matches ? evidencePanel()+decisionPanel() : decisionPanel()+evidencePanel()}</div></section>
        <section class="tw-pending"><div>${icon("open")}<div><h3>${T("Guarantee expiry")}</h3><p>${T("No expiry evidence is included in this sample.")}</p></div></div>${pill("Unknown","neutral","open")}</section>
        <div class="tw-end"><p class="tw-note">${T(state.message || "The tender is public. The guarantees and reviewer choices are fictional.")}</p><div class="tw-actions">${!old ? control("scenario",state.scenario ? "Hide scenario" : "Try a scenario","change","quiet") : ""}${control("reset","Reset sample","reset","quiet")}</div></div>
        ${scenario()}${dialog()}</div>`;
      const dlg = select(".tw-dialog");
      if (dlg) {
        if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open","");
        dlg.addEventListener("cancel", e => { e.preventDefault(); closeDialog(); }, {once:true});
      } else if (focusAction) {
        select(`[data-tw-action="${focusAction}"]`)?.focus({preventScroll:true});
      }
    }
    function openTrace() {
      const opener = select('[data-tw-action="trace"]') || select('[data-tw-action="amendment"]');
      window.TenderTrace.open({opener, review: () => {
        state.guide = null;
        state.version = "amendment";
        if (!state.reviewed) openDialog("review", "trace");
        else render(state.evidence === "initial" ? "replace" : "report");
      }});
    }
    function openDialog(type, trigger) {
      returnAction = trigger;
      state.modal = type;
      render();
    }
    function closeDialog() {
      state.modal = "";
      render(returnAction);
    }
    function preparePrint() {
      if(printSheet || !element.isConnected || element.closest("[hidden]")) return;
      const d=select(".tw-dialog");
      reopenAfterPrint=!!d?.open;
      if(reopenAfterPrint) d.close();
      printSheet=document.createElement("div");
      printSheet.className="tw-print-sheet";
      printSheet.innerHTML=report();
      document.body.append(printSheet);
      document.body.classList.add("tw-printing");
    }
    function finishPrint() {
      if(!printSheet) return;
      printSheet.remove();
      printSheet=null;
      document.body.classList.remove("tw-printing");
      const d=select(".tw-dialog");
      if(reopenAfterPrint && d && !d.open) { d.showModal(); select('[data-tw-action="print"]')?.focus(); }
      reopenAfterPrint=false;
    }
    function printReport() {
      preparePrint();
      try { window.print(); }
      catch { finishPrint(); announce("Printing could not be opened."); }
    }
    function click(event) {
      const btn = event.target.closest?.("[data-tw-action]");
      if (!btn || !element.contains(btn)) return;
      const a = btn.dataset.twAction;
      if(/^step-[123]$/.test(a)){openStep(Number(a.slice(-1)));return;}
      if(a==="trace"){openTrace();return;}
      if(a==="return-review"){openStep(actualStep());return;}
      if (a === "home" || a === "help" || a === "tour") { options[a]?.(); return; }
      if (a === "original" || a === "amendment") { state.guide=null; state.version=a; state.scenario=false; state.message=""; render(a); return; }
      if (a === "open-review" || a === "report" || a === "reset") { openDialog(a === "open-review" ? "review" : a, a); return; }
      if (a === "close") { closeDialog(); return; }
      if (a === "print") { printReport(); return; }
      if (a === "confirm-reset") { state=newReview(); state.message="Sample reset. The source is ready for review."; render("reset"); return; }
      if (a === "replace" && state.reviewed && state.version === "amendment" && state.evidence === "initial") {
        state.evidence="replacement";
        state.events.push("Replaced Guarantee A with Guarantee B");
        state.message="Replacement applied. The amount matches. Guarantee expiry is still unknown.";
        render("step-3"); announce(state.message); return;
      }
      if (a === "scenario") {
        state.scenario=!state.scenario;
        state.message=state.scenario ? "Scenario opened. The active evidence stays unchanged." : "Scenario closed.";
        render("scenario"); if(state.scenario)select("[data-tw-scenario-amount]")?.focus(); return;
      }
      if(a==="scenario-reset"){
        const field=select("[data-tw-scenario-amount]");
        if(field){field.value="1,00,000";editScenario();field.focus();announce("Scenario reset to Tk 1,00,000.");}
      }
    }
    function submit(event) {
      if (event.target.dataset.twForm !== "review") return;
      event.preventDefault();
      const choice = new FormData(event.target).get("basis");
      if (!["correction","unresolved"].includes(choice)) return;
      state.reviewed=choice === "correction";
      const update = state.reviewed ? "Selected Tk 1,15,000 from correction and lot table" : "Kept source unresolved";
      if (state.events[state.events.length-1] !== update) state.events.push(update);
      state.message=state.reviewed ? "Working value recorded. Guarantee A is Tk 15,000 short." : "Source remains unresolved. No amount result has been assigned.";
      state.modal=""; render(state.reviewed ? "replace" : "open-review"); announce(state.message);
    }
    const resizePanel = () => { if(!state.modal) render(); };
    // Language switch: redraw everything in the new language.
    const relabel = () => render();
    function destroy() {
      finishPrint();
      disposed = true;
      narrow.removeEventListener("change",resizePanel);
      window.removeEventListener("beforeprint",preparePrint);
      window.removeEventListener("afterprint",finishPrint);
      element.removeEventListener("input",input);
      element.removeEventListener("keydown",keydown);
      const d = select(".tw-dialog");
      if (d?.open && typeof d.close === "function") d.close();
      element.removeEventListener("click",click);
      element.removeEventListener("submit",submit);
      document.removeEventListener("tenderlens:lang",relabel);
      element.replaceChildren();
      mounts.delete(element);
    }
    element.addEventListener("input",input);
    element.addEventListener("keydown",keydown);
    narrow.addEventListener("change",resizePanel);
    window.addEventListener("beforeprint",preparePrint);
    window.addEventListener("afterprint",finishPrint);
    element.addEventListener("click",click);
    element.addEventListener("submit",submit);
    document.addEventListener("tenderlens:lang",relabel);
    const api = { destroy, openTrace };
    mounts.set(element,api);
    render();
    return api;
  }
  window.TenderWorkspace = Object.freeze({mount});
})();
