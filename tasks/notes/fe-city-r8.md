# Reading and demo walk, round 8

1. **Headline.** The reading screen removes a leading “Nothing changed:” and capitalizes the next word, including in older snapshots. The small line above the headline uses `done.changed` and `done.previousAt` in Seattle time. Without a usable date it counts every page sent to the judge, including saved findings. Offline reads keep the saved-copy notice. A failed comparison with only an error note gets no Opus line.
2. **Quote checks.** Ordinary verified rows say “✓ Quote checked”. The server checks the primary quote and returns an archived finding on failure. I require a nonempty primary quote and a non-archived result. Saved copy, Clash and Alert keep their existing labels. Both Disagree cards show the primary quote with single-line ellipsis and both quotation marks. Only verified quotes get the check and the source URL’s hostname without `www.`. The full text stays in the DOM and in the expandable row. I tightened card type and spacing in the existing short-desktop rule to leave room for the map and watch controls.
3. **Tavily.** The cached row says “Tavily Extract got the page” while waiting. It adds “· checked against the live site” when the comparison arrives. A PDF or failed direct fetch cannot support that claim. The server uses the same flags for some mismatches and unavailable comparisons, so the mismatch case also recognizes its “We read the page itself.” note. The new two-copy explanation keeps “Older copy caught”.
4. **How it works.** Step one distinguishes typed trips from the eight prepared lists. Nine counters put totals above “this session”. “Pages Claude read” uses `pages` because reader calls include translations and retries. The API supplies cumulative totals starting today and no daily breakdown. If the start date predates today in Seattle, the heading shows the actual start date instead of labeling multiple days “Today”.
5. **Closing.** I kept both existing actions in order and appended a quiet “Try your own trip” link to `#/?anywhere`, confirmed in the dialog notes and `anywhere.js`. It opens the form without starting a search.
6. **Story.** “See if they can” adds `?live=1` to the trip hash. The reader consumes it with `replaceState` and starts a full live stream, even with a previous result in the tab. Normal links, reload and Back still restore complete reads. An interrupted request leaves the prior saved result intact.

## Verification

Run from the project root with Node 22.23.5.

```sh
node --check app/web/city.js
node --check app/web/main.js
node --check app/web/reading.js
node --test app/web/engine.test.js
git diff --check -- app/web/city.js app/web/main.js app/web/reading.js app/web/reading.css
```

All 19 engine tests passed in the final run. In-memory Node checks used all eight cases and available saved event streams with a minimal DOM and mock EventSource. They covered both comparison outcomes, missing dates, archived and verified quotes, older copies, PDF wording, session restoration, story navigation, closing links and both counter periods. No live calls. The backend’s new event fields match `tasks/notes/backend-r6.md`.

The one preview attempt with `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with “Operation not permitted”. Pillow estimates using the bundled font and judge screenshots left about 351 px and 273 px of map for the whistle live snapshot at 1440 × 900 and 1280 × 720. These are estimates. Browser rendering and actual live timing remain unverified.

For visual verification, run `tools/run.sh` and open `http://127.0.0.1:4174/?r=8#/story`. At both sizes check the following.

- With a read already in the tab, click “See if they can”. Confirm fresh progress, the date above the headline, quote checks, both closing quotation marks, the full watch bar and the Play button. Reload the completed read to check restoration.
- Check long cards on `#/trip/encore`, `#/trip/ferry` and `#/trip/airport`, including saved mode. Check wrapping at 390 px and Largest text.
- Open `#/sources`, compare the nine counters with `/api/stats`, then follow “The last word” and “Try your own trip”. Confirm the empty dialog opens.
