Completed all three scripts in `video/rec/scenes/`. All pass Node 22 `--check`.

I also inspected the recordings produced by the parallel recording run. All 13 captions match the brief exactly, and all three scenes meet the timing tolerance.

| Scene | Target | Verified duration after speed-up |
|---|---:|---:|
| [05-keep.mjs](video/rec/scenes/05-keep.mjs) | 22 s | 22.93 s |
| [06-typed.mjs](video/rec/scenes/06-typed.mjs) | 30 s | 30.77 s |
| [07-comfort.mjs](video/rec/scenes/07-comfort.mjs) | 20 s | 21.23 s |

**Selectors used**

- **05** — `.take-card[lang="en"]`, `.take-languages button[lang="es"]`, `.take-card[lang="es"]`, `#plan-question`, `.shell-sources`, `.shell-counts small`, `.shell-counts`, `.shell-counts strong`, `.shell-sources .shell-page-list .shell-page`, `.shell-sources h2`.
- **06** — `#city-trip-text`, `.city-trip .voice-input`, `.city-trip button[type="submit"]`, `.anywhere-stages li:is([data-state="now"], [data-state="done"])`, `.anywhere-draft`, `.anywhere-problem:not([hidden])`, `.anywhere-gap`, `.anywhere-handoff`, `.anywhere-stretches`, `.anywhere-actions`, `dialog.anywhere[open]`.
- **07** — `#shell-comfort`, `.comfort[open]`, `.city-card:not(.is-hero) .city-card-body strong`, `.city-card.care-reading:hover`. The five `.comfort[open] input` selectors use `[name="text"][value="lg"]`, `[name="contrast"][value="high"]`, `[name="plainMap"]`, `[name="easierTaps"]`, and `[name="pointRead"]`, each also verified with `:checked`.

**Choices and limitations**

- Chose Large text, retained Full motion per the specified toggle sequence, and demonstrated Point to hear on the second card because the hero already has an outline.
- Anchored the counts zoom on the first total to preserve the heading. The rightmost counts are visible at full frame.
- Live API latency can affect repeat recordings. Translation timeout and speed restoration were tested in simulation.
- My independent Chrome launch was blocked by the sandbox, and approval failed. I verified the available shared recordings and their metadata instead. No microphone click or audible speech was introduced.