/* Reviewed sample passages from e-GP notice 1355954. The stage loops a fixed sequence while it is on screen. */
(() => {
  "use strict";
  const instances = new WeakMap();
  const timeline = [0, 1500, 3200, 4900, 6600];
  const duration = 8300;
  const bn = () => document.documentElement.lang === "bn";
  const t = (english, bangla) => bn() ? bangla : english;
  const icons = {
    ai:'<path d="M4 3h11l4 4v14H4zM15 3v5h4M7 12h5m-5 4h8"/>',
    rules:'<path d="m2 7 2 2 4-5m3 3h10M2 15l2 2 4-5m3 3h10"/>',
    you:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
    pause:'<path d="M8 5v14m8-14v14"/>',
    play:'<path d="m7 4 12 8-12 8z"/>',
    end:'<path d="m5 5 9 7-9 7zM18 5v14"/>',
    replay:'<path d="M4 6v5h5M5 10a7.5 7.5 0 1 1 0 5"/>'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
  const snippets = [
    ["S-12","Tk. 1,15,000","Revised row · digits","সংশোধিত সারি · অঙ্কে"],
    ["S-13","Taka One Lakh only","Revised row · words","সংশোধিত সারি · কথায়"],
    ["S-14","One Lakh Fifteen Thousand Taka only","Correction paragraph","সংশোধনী অনুচ্ছেদ"],
    ["S-15","115000","Lot table · security","লটের সারণি · জামানত"]
  ];
  function scenes() {
    return [
      [t("Read the amendment","সংশোধনীটি পড়ুন"),t("Keep the location of each quoted passage.","উদ্ধৃত প্রতিটি অংশের অবস্থান সংরক্ষণ করুন।")],
      [t("Extract the amount","অঙ্কটি শনাক্ত করুন"),t("The sample AI output pairs each candidate value with its exact words and span ID.","এআই-এর নমুনা ফলাফলে প্রতিটি সম্ভাব্য মানের সঙ্গে মূল উদ্ধৃতি ও উৎসের আইডি থাকে।")],
      [t("Check the citation","উদ্ধৃতি যাচাই করুন"),t("The verifier checks the quote, lot and field before the value can be used.","মান ব্যবহারের আগে যাচাইকারী কোড উদ্ধৃতি, লট ও তথ্যের ধরন পরীক্ষা করে।")],
      [t("Flag the disagreement","অমিলটি দেখুন"),t("The digits and the words refer to different amounts. Both readings stay visible.","অঙ্ক ও কথায় লেখা পরিমাণ ভিন্ন। দুটি মানই দেখানো হয়।")],
      [t("Review, then compare","পর্যালোচনার পর তুলনা করুন"),t("In this example a bidder chooses Tk 1,15,000 using the correction and lot table. The amount rule then finds the gap.","এই উদাহরণে দরদাতা সংশোধনী ও লটের সারণি দেখে ১,১৫,০০০ টাকা বেছে নেন। এরপর তুলনার নিয়মটি ঘাটতি দেখায়।")]
    ];
  }
  const heroLink = () => '<a class="aiv-more" href="#ai-trace">'+t("Trace this amount in the workbench","কর্মক্ষেত্রে অঙ্কটির উৎস দেখুন")+'</a>';
  function markup() {
    const text=scenes();
    return `<div class="aiv"><div class="aiv-top"><span class="aiv-disclosure">${t("Simulated · no AI runs in this mockup","সিমুলেশন · এই নমুনায় কোনো এআই চলে না")}</span><span class="aiv-note">${t("Demo · mock output","ডেমো · নমুনা ফলাফল")}</span></div>
    <div class="aiv-desk"><article class="aiv-paper"><div class="aiv-meta">${t("Tender 1355954 · Lot 1","দরপত্র ১৩৫৫৯৫৪ · লট ১")}</div><h3>${t("Amendment 1","সংশোধনী ১")}</h3><p class="aiv-tag">${t("ITT 30.1 · Tender security","আইটিটি ৩০.১ · দরপত্র জামানত")}</p>
    <div class="aiv-source">${snippets.map(([id,value,en,bengali],i)=>`<div class="aiv-src" style="--aiv-n:${i}"><span class="aiv-id">${id}</span><div><small>${t(en,bengali)}</small><mark lang="en">${value}</mark></div></div>`).join("")}<i class="aiv-scan" aria-hidden="true"></i></div></article>
    <div class="aiv-bridge" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="aiv-results"><div class="aiv-meta">${t("Illustrated extraction","নমুনা নিষ্কাশন")}</div><h3>${t("Security amount","জামানতের পরিমাণ")}</h3>
    <div class="aiv-values">${[["S-12","115000","১১৫০০০"],["S-13","100000","১০০০০০"],["S-14","115000","১১৫০০০"]].map(([id,en,localized],i)=>`<div class="aiv-value" style="--aiv-n:${i}"><span class="aiv-id">${id}</span><span>${t(en+" BDT",localized+" টাকা")}</span></div>`).join("")}</div>
    <div class="aiv-checks"><span>✓ ${t("Verbatim quote found","হুবহু উদ্ধৃতি পাওয়া গেছে")}</span><span>✓ ${t("Lot 1 matches","লট ১ মিলেছে")}</span></div>
    <div class="aiv-conflict">≠ &nbsp;${t("Source conflict · needs human review","উৎসে অমিল · মানুষের পর্যালোচনা প্রয়োজন")}</div></div></div>
    <div class="aiv-story"><span class="aiv-roles">${icon("ai")}${t("AI","এআই")} <span>·</span> ${icon("rules")}${t("Rules","নিয়ম")} <span>·</span> ${icon("you")}${t("You","আপনি")}</span><div class="aiv-stagecopy"><h3></h3><p></p></div>
    <div class="aiv-result"><span>${t("Reviewed amount Tk 1,15,000 − fictional Guarantee A Tk 1,00,000","পর্যালোচিত অঙ্ক ১,১৫,০০০ টাকা − কাল্পনিক গ্যারান্টি ক ১,০০,০০০ টাকা")}</span><strong>${t("Tk 15,000 short","১৫,০০০ টাকা কম")}</strong><span lang="bn">আরও ১৫,০০০ টাকা প্রয়োজন</span></div></div>
    <div class="aiv-footer"><div class="aiv-actions"><button type="button" data-aiv="pause"></button><button type="button" data-aiv="replay">${icon("replay")}${t("Replay","আবার দেখুন")}</button><button type="button" data-aiv="finish"></button></div>${heroLink()}</div>
    <ol class="sr-only">${text.map(([heading,body])=>"<li>"+heading+". "+body+"</li>").join("")}</ol></div>`;
  }
  function mount(host) {
    if (!host || instances.has(host)) return instances.get(host);
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let stage, title, narration, pause, finishButton, observer, active = false, elapsed = motion.matches ? duration : 0;
    // Reduced motion opens on the final scene, held and finished.
    let held = motion.matches, finished = motion.matches, visible = false, last = 0, nextTick = 0, phase = -1;
    function update() {
      let i = timeline.length-1;
      while (timeline[i] > elapsed && i>0) i--;
      if(i !== phase) {
        phase=i;stage.dataset.phase=String(i);const [heading,body]=scenes()[i];title.textContent=heading;narration.textContent=body;
      }
      pause.innerHTML=icon(held?"play":"pause")+"<span>"+(held ? t("Play","চালান") : t("Pause","বিরতি"))+"</span>";
      // "Finish?" jumps to the completed final scene. Once there it reads "Finished" and does nothing more.
      // aria-disabled, not disabled, so keyboard focus stays on the button after it is pressed.
      stage.classList.toggle("aiv-finished",finished);
      finishButton.setAttribute("aria-disabled",String(finished));
      finishButton.innerHTML=finished
        ? icon("pause")+"<span>"+t("Finished","সম্পন্ন")+"</span>"
        : icon("end")+"<span>"+t("Finish?","শেষ করবেন?")+"</span>";
    }
    // Start the CSS motion over from the first frame.
    function restart() {
      elapsed=0;phase=-1;finished=false;stage.style.setProperty("--aiv-seek","0ms");
      stage.classList.remove("aiv-run");stage.getBoundingClientRect();stage.classList.add("aiv-run");
    }
    function sync() {
      if(active) elapsed+=performance.now()-last;
      // The sequence loops: a pass that reaches the end begins again at once.
      // A held stage (reduced motion) keeps showing the final scene until the visitor presses Play.
      if(elapsed>=duration && !held) restart();
      window.clearTimeout(nextTick);
      active=visible&&!document.hidden&&!held;
      if(active) {
        last=performance.now();
        const next=timeline.find(time=>time>elapsed) ?? duration;
        nextTick=window.setTimeout(sync,Math.max(1,Math.ceil(next-elapsed)));
      }
      stage.classList.toggle("aiv-paused",!active);
      update();
    }
    function reset() {
      active=false;held=motion.matches;restart();
      if(motion.matches) {elapsed=duration;finished=true;}
      sync();
    }
    // End at once, from any point in the pass. Play or Replay starts the loop again.
    function finish() {
      if(finished) return;
      active=false;held=true;finished=true;elapsed=duration;sync();
    }
    function render() {
      host.innerHTML=markup();stage=host.querySelector(".aiv");title=stage.querySelector(".aiv-stagecopy h3");narration=stage.querySelector(".aiv-stagecopy p");pause=stage.querySelector('[data-aiv="pause"]');finishButton=stage.querySelector('[data-aiv="finish"]');
      stage.classList.add("aiv-run");
      stage.style.setProperty("--aiv-seek",(-Math.round(elapsed))+"ms");phase=-1;sync();
    }
    function onClick(e){
      const button=e.target.closest("button[data-aiv]");if(!button)return;
      // Replay always plays from the start, also for a visitor who prefers reduced motion and asks for it.
      if(button.dataset.aiv==="replay"){active=false;held=false;restart();sync();}
      else if(button.dataset.aiv==="finish") finish();
      else{held=!held;sync();}
    }
    render();host.addEventListener("click",onClick);
    if("IntersectionObserver" in window){observer=new IntersectionObserver(([item])=>{visible=item.isIntersecting;sync();});observer.observe(host);}
    else {visible=true;sync();}
    function onMotion(){reset();}
    function onLanguage(){render();}
    motion.addEventListener("change",onMotion);document.addEventListener("visibilitychange",sync);document.addEventListener("tenderlens:lang",onLanguage);
    const api={destroy(){clearTimeout(nextTick);observer?.disconnect();motion.removeEventListener("change",onMotion);document.removeEventListener("visibilitychange",sync);document.removeEventListener("tenderlens:lang",onLanguage);host.removeEventListener("click",onClick);instances.delete(host);host.replaceChildren();}};
    instances.set(host,api);return api;
  }
  window.TenderAI=Object.freeze({mount});
})();