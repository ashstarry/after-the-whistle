# Care screens, round seven

1. **Card copy box.** Renamed the button to “Copy for a text message.” Its text also supplies its accessible name. No separate announcement named the old action. Opening the box still focuses and selects the card text. At 1280 × 720 the longer label would add a third row of actions. I let this label wrap to two lines in the existing 44 px button at the narrow laptop breakpoint.
2. **Text plan.** The plan calls `ctx.lastRead` once on mount. Each live source uses its own timestamp in Pacific time, including the underlying `time` element’s `datetime`. I chose the requested short date for live reads and kept the year on saved dates. Replay, archived pages, missing or invalid times and trips without a read retain their case dates. No case data changes or new reads.
3. **Six-step card.** The local whistle case still has five steps. I appended the judge’s suggested bus 594 step with owner `transit` in memory only. The sixth row and its owner appeared in both the card and the copy box. The phone grows with its content, so the page can scroll through the call button and closing line. I kept the phone layout and picture crops unchanged.

## Verification

Run from the project root.

```sh
node --version
node --check app/web/takeaway.js
node --check app/web/textplan.js
node --test app/web/engine.test.js
git diff --check -- app/web/takeaway.js app/web/takeaway.css app/web/textplan.js
node -p "require('./app/data/cases/whistle/case.json').card.steps.length"
```

Node 22.23.5 passed all 19 engine tests on the final run. Syntax and whitespace checks passed. An in-memory DOM test mounted the modules using the shell’s cache lookup and the recorded whistle findings. All 17 citations passed for mixed live and saved pages, replay, alerts only, an invalid time, an incomplete read, a changed URL, no read and the standalone screen. Live pages showed “Read 2:59 am, Dec 12.” No network requests ran.

The sandbox denied the preview server’s loopback bind. I checked the earlier screenshots, CSS widths and bundled Atkinson font metrics at standard and 150% text. At standard size the sixth step should wrap to about four lines at 1440 px and five at 1280 and 390 px. These are estimates.

## Remaining demo checks for the lead

- Confirm the case owner has added step 6 and refreshed the whistle translations. The card rejects translations with a different step count.
- Open `/#/trip/whistle/card` at 1440 × 900, 1280 × 720 and 390 × 844. Scroll to check the bus step, call link and closing line for clipping or horizontal overflow. Check that laptop actions stay on two rows. On mobile open Share and listen. Activate “Copy for a text message” and check that the selection includes step 6.
- In a tab with a completed live trip read, open `/#/trip/whistle/plan`. Compare repeated citations and All sources with the expanded reading rows. In a fresh tab open the plan directly and check that saved dates retain the year.
