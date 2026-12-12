# Anywhere accessibility fixes

**Finding 9 (polish) fixed.** The audit’s stage section explicitly includes `anywhere.css:67`. I used its suggested `content: "✓" / "";` for completed stages and per-page steps. The check mark stays visible with the same weight and spacing. Its empty alternative text keeps the decorative glyph out of spoken labels. The existing step text, current step and live status remain unchanged, so no JavaScript change was needed. No other findings name Anywhere.

## Verification

Run from the project root with Node 22 on PATH.

```sh
node --test app/web/engine.test.js
node --check app/web/anywhere.js
git diff --check -- app/web/anywhere.css app/web/anywhere.js
git diff -- app/web/anywhere.css app/web/anywhere.js
```

All 18 tests passed on Node 22.23.5. Syntax and whitespace checks passed. An in-memory comparison against HEAD confirmed the empty alternative text was the only stylesheet change.

The sandbox denied the local HTTP server bind. I could not verify rendering or speech in a browser. On the running app, open `#/?anywhere`, run an example and expand “How we read it.” Check that completed stages and page steps still show the check marks in place and that a screen reader reads the labels without saying “check mark.”
