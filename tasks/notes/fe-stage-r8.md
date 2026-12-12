# Stage and card changes for demo day

I edited only `app/web/stage.js`, `app/web/stage.css`, `app/web/takeaway.js`, `app/web/takeaway.css` and this note.

## Changed pages

Both screens use one helper in `takeaway.js` and the shell's `ctx.lastRead(trip)`. The notice sits above the stage verdict and above both phones on the card page. It fills one atomic `role="status"` once per mount, outside the changing verdict and translated phone content. No new requests or storage. Without a change, the helper inserts nothing.

- I used the first two distinct IDs with live findings in the order of `summary.changed`. Replays, archived summaries and individual archived pages are excluded. The title and the saved date come from the case source, the finding from the latest completed read. I used the first displayed source's saved date in Seattle time. All eight trips' saved sources are dated Dec 11, 2026.
- The compact desktop layout keeps the tag and link together when they fit and allows two lines for findings, one per page if there are two. The reading link returns to the completed read. The card and narrow layout keep the full findings.
- In a fresh tab with no live read, open [stage](http://127.0.0.1:4174/?r=8#/trip/whistle/play?changed=st-alerts) or [card](http://127.0.0.1:4174/?r=8#/trip/whistle/card?changed=st-alerts). The hash query `?changed=st-alerts` shows “Sound Transit alerts: this page changed since the plan was made.” This preview is local to each URL. It also works after an archived replay. A live read, even an unchanged one, takes precedence. Remove the query for the normal screen.

## Round 7 QA

- **301** Both Play again controls restore the actual pre-comparison value before restarting. Back still restores it immediately. Editing the compared dial keeps the new manual value. Editing another dial ends the preview and preserves that edit.
- **302** The case unknowns are prose without dial IDs. I matched the six duration questions explicitly by trip and dial (Whistle detour, Show end, Market garageTime, Ferry help, Clinic desk, Airport chair). Other guesses get only the condition sentence. This includes the published Dim Sum streetcar interval and Market ticket line.
- **303** The existing fit check drops the success condition if the compact ending still overflows, before removing art or pinning the actions. It retries on resize and comfort changes. The what-if button stays available.
- **304** The what-if miss shows the worst-value condition above the fallback. The spoken outcome starts “Misses the last train by 5 min.” Ordinary misses have no what-if assumption.
- **306** The generated Clinic subject now says “getting from the Terrace stop to the clinic desk.” The dial label in the case is unchanged.

## Verification

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
node --check app/web/takeaway.js
git diff --check -- app/web/stage.js app/web/stage.css app/web/takeaway.js app/web/takeaway.css
```

Node 22.23.5 passed all 19 tests. Additional in-memory checks with a simulated DOM and no map passed 22 stage/card notice scenarios, 360 dial combinations and 108 comparisons with Back and replay. I also checked a manually selected 13-minute detour, editing the preview to 23 minutes, and simulated overflow on Show and Airport. No harness files were added.

The one preview attempt, `app/.venv/bin/python -B -m http.server 4197 --bind 127.0.0.1 --directory app`, failed on bind with `PermissionError`. Browser layout and actual screen reader speech remain unverified. No live reads were run.

On the running app, check the links above at 1280 × 720, 1440 × 900 and 390 px wide. Repeat with `?comfort=text-xl,contrast-high` before the hash. Check the verdict and number remain in view, the link has visible keyboard focus and the notice is announced once even when changing dials or card languages. At Largest text, check `#/trip/show/play?t=76` and `#/trip/airport/play?t=56` for any partial line behind the actions. At `#/trip/whistle/play?t=45`, compare 10 to 25 minutes, check the assumption and bus 594, then press Play again and confirm the detour returns to 10. Check `#/trip/dimsum/play?streetcar=true&t=30` for the single sentence.
