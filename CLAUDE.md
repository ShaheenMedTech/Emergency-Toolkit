# CLAUDE.md — Emergency Toolkit

Browser-based emergency medicine reference: clinical calculators and algorithm quick references. Public, MIT, educational use; it does not replace local protocols or clinical judgement.
Repo: `ShaheenMedTech/Emergency-Toolkit`, branch `main`. Live demo: https://shaheenmedtech.github.io/Emergency-Toolkit/

## Stack and layout
Plain HTML, CSS and JavaScript. No framework, package manager or build step.
- `index.html` — the page; loads every script with a `<script>` tag. A new module needs its tag here.
- `js/app.js` — shared app code: theme, search, and the open tool. From 1100px wide a tool opens beside the list; below that it covers the page. `js/calculators/` — GCS, NEWS2, Shock Index, ABG (`acid-base.js`), infusions. `js/algorithms/` — one file per topic.
- `css/style.css` — all styles, light and dark (dark is the default). `fonts/` holds Barlow (SIL OFL), served locally.
- `docs/clinical-safety/` — ABG and infusion specs and decisions. Read the relevant one before touching those calculators.

## Checks
```bash
python3 tests/smoke-test.py                              # structure, onclick handlers, duplicate ids
for t in tests/*-test.js; do node "$t" || break; done    # JavaScript regressions
python3 tests/chromium-runner-test.py                    # needs Chrome/Chromium
python3 tests/chromium-ci-test.py                        # ABG browser tests, needs Chrome/Chromium
```
`.claude/settings.json` runs the first two after each Edit/Write. Run the Chromium tests yourself after ABG or layout changes (see `tests/CHROMIUM-CI.md`).

## Clinical rules
- Never change a dose, threshold, formula, unit, score or algorithm step without the author's explicit approval and a named source. Propose the changes as a list (old → new, source) first.
- This applies to every way of editing, including shell commands; the permission prompts cover only the edit tools.
- Never change a test's expected clinical value just to make it pass. Report the mismatch.
- Changes to clinical behaviour need tests for normal values, boundaries, invalid inputs and units.
- Passing tests are not clinical approval. Do not describe a change as clinically validated.

## Working rules
- Work on a branch and open a focused PR; do not push to `main`.
- Changing an input must clear any result that depended on it.
- Check UI changes on desktop and mobile widths, in light and dark modes.
- Synthetic data only: no patient data, credentials or confidential hospital information.
- Add notable changes to `CHANGELOG.md` under Unreleased.
