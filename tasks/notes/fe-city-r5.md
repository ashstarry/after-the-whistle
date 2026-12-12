# City and reading, round five

## Audit decisions

1. **Fixed the overview pin names.** Removed both `aria-label` overrides. The place and any distance tag precede the visually hidden trip question. The question is present even if the case details never load. The pins keep `tabindex="-1"` and the matching cards remain keyboard links. This addresses the 8 desktop, 8 phone and 1 large-text findings in the previous run.
2. **Fixed heading order.** The reading panel and its trip question now come before the conclusion in the document. The question is the first heading.
3. **Fixed Tab order.** The panel, page list and actions precede the scene, map credit and watch controls. The existing grid already places each part explicitly at both breakpoints. I kept those positions, including the scene above the panel on phones.
4. **Fixed spoken glyphs.** The marks for Read, Older copy caught, Clash, Alert and Disagree are hidden from assistive technology. The step check and the disclosure plus and minus signs have empty CSS alternatives. The raw control names included a trailing plus. The native disclosure still conveys its state. Only the extra disagreement line hides when collapsed, so the mark stays visible inline.
5. **Fixed the overview and reading portions.** The two MapLibre canvases have descriptive names and reference their matching trip or page lists with `aria-describedby`. The stage canvas belongs to the stage owner. No shared map changes needed.

The audit listed no separate shell findings. The lead’s story image selection and the entire city stylesheet are unchanged.

## Checked for access

I placed the optional section before Pages for each trip on How it works. It uses the page’s existing request cancellation and renders the counts, tool, date and list items as text. The date and tool must be nonblank strings. Counts must be nonnegative integers with clean no greater than screens. Notes must be an array of strings. An empty array omits the list. Missing, unreadable or malformed reports leave no section or placeholder. The lead supplies `app/web/a11y-report.json` after the audit. I did not create a report or change the audit output.

## Verification

From the project root with Node 22.23.5, all 18 engine tests, syntax checks and the whitespace check passed.

```sh
node --version
node --test app/web/engine.test.js
for file in app/web/main.js app/web/city.js app/web/reading.js; do node --check "$file" || exit 1; done
git diff --check -- app/web/city.js app/web/reading.js app/web/reading.css app/web/main.js app/web/shell.css
```

In-memory Node checks with a minimal DOM, stubbed maps and requests, and the eight case files passed for eight pin/card pairs, 16 restored readings with saved or live flags, and 15 report scenarios including late responses, bad data and literal markup in notes. A comparison against HEAD confirmed the reading template contents apart from the order and list ID, all 36 grid declarations, and the story code and CSS stayed the same.

The single preview attempt `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with Operation not permitted. I could not verify pixels, browser accessibility trees, keyboard behavior or a fresh axe result here.

For the lead’s browser pass, start `tools/run.sh` and run the full replay audit from another terminal at the project root. This writes the audit output.

```sh
node tasks/_probe/a11y/run.mjs --skip-live
```

- Check the three overview runs for zero label mismatches. Focus the cards and verify their pins still highlight. Inspect both canvas names and descriptions.
- On the completed whistle read, confirm the h1 precedes the h2. Tab from Trip details through the page list and actions, then attribution and watch controls. Expand the clash row and check the glyph stays visible and silent. Compare at 1440 × 900, 1280 × 720 and 390 px, including Largest text and high contrast.
- Open `#/sources` before and after the lead adds the report. Check that the section appears only with valid data, matches the file and leaves counters and source disclosures working.
