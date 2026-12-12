# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, dependency-free clinical reference toolkit for Emergency Medicine (calculators + emergency algorithm quick references). Plain HTML/CSS/vanilla JS: no build step, no bundler, no package.json, no frameworks. Open `index.html` directly in a browser, or serve the folder (e.g. `python3 -m http.server`).

## Tests

No test runner — three standalone scripts, run from the repo root (CI runs them on every push via `.github/workflows/tests.yml`):

```bash
python3 tests/smoke-test.py              # structural checks on index.html
node tests/abg-oxygenation-test.js       # ABG calculator regression tests
node tests/infusions-test.js             # infusion calculator numeric-safety tests
```

- `smoke-test.py` checks that every `<script src>` in `index.html` exists, every `onclick="openX()"` resolves to a `function openX(` somewhere in `js/`, and there are no duplicate `id`s in `index.html`. Run it after adding, renaming or wiring up any module.
- `abg-oxygenation-test.js` loads `js/calculators/acid-base.js` into a `node:vm` context with a hand-rolled fake `document`, then calls the global functions (`calculateABG`, `openABGCalculator`). New calculator tests should follow the same pattern since modules are browser globals, not importable modules.

## Architecture

- **Everything is a global.** Each file in `js/calculators/` and `js/algorithms/` is a classic script loaded via `<script>` tags at the bottom of `index.html` and exposes top-level `function openXxx()` entry points. `js/app.js` is loaded **last** and defines shared helpers (`setupAccessibleModal`) that the modules call at runtime.
- **Two ways cards are wired:**
  - Calculator cards GCS / NEWS2 / Shock Index / ABG have no `onclick`; `app.js` uses a delegated click handler that matches the card's `<strong>` text and calls the opener. Renaming those card titles breaks them.
  - All algorithm cards and the Infusions card use inline `onclick="openXxx()"` (this is what the smoke test verifies).
- **Modal pattern (every module):** the `openXxx()` function removes any existing `#xxxModal`, builds the whole modal via a template-literal `innerHTML` (overlay → `role="dialog" aria-modal` container → header with close button → body), appends it to `document.body`, then calls `setupAccessibleModal(modal, { closeButton, onEscape })`. The returned cleanup function must be called by the module's single close function, which is used by the close button, Escape, and overlay click. Recent commits ("Fix … modal cleanup", "Improve … modal accessibility") are about bringing every module to this pattern — keep new/edited modules consistent with it.
- **CSS:** one file, `css/style.css` (~5.7k lines), split into per-module sections with module-prefixed class names (e.g. `.sepsis-overlay`, `.sepsis-modal`, `.sepsis-section`). Dark mode is a `body.dark-mode` class toggled in `app.js`; each module needs matching `body.dark-mode .xxx-*` overrides (grouped near the end of the file).
- **Adding a module:** new `js/algorithms/<name>.js` with `function open<Name>()`, a `<script>` tag before `app.js` in `index.html`, a `tool-card` button with `onclick`, a CSS section with prefixed classes + dark-mode overrides, then run the smoke test. Also update the feature lists in `README.md` and `CHANGELOG.md`.

## Clinical content

- Each algorithm file names its guideline source in the header comment and the modal subtitle (e.g. `cardiac-arrest.js`: "ERC Guidelines 2025"; others cite RCUK 2025, SSC 2026, ESC). Keep source attribution in sync when changing content; `CHANGELOG.md` records which guideline version each module was updated to.
- Every modal ends with a safety/disclaimer block (point-of-care reference, not a substitute for local protocols). Do not remove these.

## Branches

Development happens on versioned branches (`v1.1-development`, `v1.2-development`, `v1.3-development`), merged to `main` for release.
