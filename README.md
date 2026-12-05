# TenderLens BD

**Start with what changed.** TenderLens BD helps small suppliers in Bangladesh see what a tender amendment changed, which of their own documents it affects, and what to fix before the deadline.

- **Live demo:** _add the GitHub Pages link here_
- **Video pitch (3 minutes):** _add the YouTube link here_

This repository is the static frontend mockup for the Aethermind 2026 Round 1 submission. Open `index.html` in a modern browser. There is no installation or build step, and the page makes no runtime API requests.

## The problem

Public tenders change after they are published. An amendment can raise a security amount or move a deadline. A supplier who prepared documents for the original notice then needs to find out, before closing, which document no longer fits.

Real public example, Department of Social Services tender **1355954**, lot 1, ITT 30.1 ([official notice](https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1355954)):

- The amendment raises the tender security from **Tk 1,00,000 to Tk 1,15,000**.
- The revised row still spells out **"Taka One Lakh only"**, so the notice itself contains two readings.
- A bidder holding a Tk 1,00,000 bank guarantee would be **Tk 15,000 short** if the reviewer settles on Tk 1,15,000.

Dates change too. In tender **1189652**, the amendment moves both the security-submission cutoff (15:30) and the closing time (16:30) from 2 to 9 February 2026. Tender validity (9 June) and security validity (7 July) are separate fields with their own checks ([official notice](https://www.eprocure.gov.bd/resources/common/ViewTender.jsp?id=1189652)).

## UN SDG target

**SDG 8, Target 8.3:** "…encourage the formalization and growth of micro-, small- and medium-sized enterprises…" ([UN Goal 8](https://sdgs.un.org/goals/goal8)).

TenderLens aims to give first-time and small bidders a fairer way to compete for public contracts. The planned pilot metric: the share of first-time SME bidders who complete a reviewed checklist before their tender closes. Numerator, denominator and period will be published. This pilot metric is distinct from the UN national indicator.

## The solution

An amendment-first review desk:

1. **Find the change.** Show the amended clause beside the original and the correction, with their sources.
2. **Review the source.** A bid lead picks a working value and cites the passage that supports it. A conflict stays visible instead of being silently resolved.
3. **Compare with the evidence.** The working value is checked against the bidder's own document, such as a bank guarantee, and the exact gap is shown, with the next action in plain Bangla (for example, আরও ১৫,০০০ টাকা প্রয়োজন).
4. **Hand off.** A dated checklist records what was reviewed and what is still open.

TenderLens supports a human decision. It does not replace e-GP, and it does not give legal advice.

## Business model

These are hypotheses to test in a pilot, not results:

- **Subscription:** Tk 999 per SME per month for five tender packs, including amendments.
- **Occasional bidders:** a per-pack price, to be explored in interviews.
- **Consultants** who manage several SMEs are a second customer group.
- **Unit cost:** at an illustrative model cost of Tk 35 per pack, Tk 999 − 5 × Tk 35 leaves Tk 824 before other costs. The real figure will come from measured usage on actual tender packs.
- **Competition:** existing services offer tender alerts and eligibility checks ([TenderPulse](https://tenderpulse.com.bd/en/features), [Tenderytics](https://tenderytics.com/)). TenderLens focuses on the step from a changed clause to the affected evidence.

## What to try in this mockup

- **Demo case** (header) or **Try the case** opens the review workspace. A short animated tutorial explains the four steps first. Tick "Don't show again" to skip it, and use **How it works** to see it again.
  1. **Conflict found:** both readings of the amount, with their sources.
  2. **Working value reviewed:** fictional Guarantee A is **Tk 15,000 short**.
  3. **Evidence replaced:** fictional Guarantee B meets the reviewed amount. Its expiry still needs its own check.
- **Try a scenario:** enter `1,14,999` (or `১,১৪,৯৯৯`) to see **Tk 1 short**, then Reset.
- **Case files:** review tiles that change every 2 seconds, with a pause button.
- **AI** (header tab): "How the AI reads a tender" is an animated, **simulated** walkthrough. The planned AI reads the amendment, quotes each candidate amount with its source ID, code checks the quote and lot, the digits-versus-words conflict goes to a person, and a rule computes the Tk 15,000 gap. It loops for as long as the section is on screen. Use **Pause**, **Replay**, or **Finish?** to jump straight to the completed final scene. **Trace this amount** opens a step-by-step trace, including a Bangla scan example where a damaged digit is sent for review. No AI model runs in this mockup. The real extractor is built after 11 December 2026, 12:00.
- **Header toggles:** **EN / BN** switches the whole site, demo and tutorial included, between English and Bangla. The theme switch toggles light and dark, and the first visit follows your system setting. Both choices are remembered.
- **Footer:** About explains the goal, and Help has a guide for each type of user.

The tenders are public. Every bidder, guarantee and review choice is fictional and labelled **Demo · mock output**.

## Run it locally

Open `index.html` directly, or serve the folder:

```
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Built with

Plain HTML, CSS and JavaScript, with no framework and no build step. The fonts are self-hosted (DM Sans, Instrument Serif, Noto Sans Bengali). The full interface is in English and Bangla, with light and dark themes. The page works by keyboard, respects reduced-motion settings, meets WCAG AA text contrast, and fits screens from 360 px wide.

Under the competition rules, backend, database, API and AI code is built only after the official build window opens on 11 December 2026 at 12:00. This mockup contains none of it.

## AI tools used (rulebook 7.2)

- **Codex (OpenAI):** main builder. Wrote the HTML, CSS and JavaScript, the SVG logo and the fictional example text.
- **Claude (Anthropic):** final reviewer. Also built the later fixes and features while Codex was unavailable on 5 December 2026: the tutorial, the header navigation, the pen pointer, the intro animation, the Bangla translation, the dark theme, and the looping AI walkthrough with its Finish button.
- **GitHub Copilot:** first reviewer.
- **Gemini (Google)** and **GitHub Copilot:** suggestions while the idea was being refined.

The product itself makes no runtime model or API calls.

## Repository layout

```
index.html, styles.css, app.js   landing page, header, footer, About and Help
assets/                          collage, quotes, workspace, tutorial, pen pointer, logo, fonts,
                                 English/Bangla text (i18n.js), theme and toggles (theme.css, prefs.js)
```

## License

Code and original artwork: MIT (see `LICENSE`). Fonts: SIL Open Font License, with each license text beside its font in `assets/fonts/`. The public notices remain attributed to their issuer.
