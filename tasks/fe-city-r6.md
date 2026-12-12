# Task: fe-city-r6 (one small new screen: the closing page)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda) and your notes `tasks/notes/fe-city-r5.md`. Same files as before (city.js / city.css, main.js / shell.css for the route); notes in `tasks/notes/fe-city-r6.md`. Touch nothing else and change no existing screen except where listed.

A presenter ends the demo on this page; a visitor reaches it from the end of a trip. It must be calm, warm and readable from the back of a room.

1. Route `#/closing` ("The last word"): a full-height page in the look of the story page (cream, the same big type). Centre: the line "Everyone deserves to stay until the final whistle." in the largest display size the layout allows on two or three lines. Above it, the eight travelers' round portraits in one row (from `GET /api/cases`, each `persona.portrait`; order as on the overview; each links to its trip; names not shown; `alt=""`, the link's name is the trip title). Under the line, one sentence: "After the Whistle reads the official pages before you leave home, and tells you what to settle." Then one quiet line: "Built in Seattle with Tavily and Claude." Then two buttons: "See all trips" (to `#/`) and "How it works" (to `#/sources`).
2. With full motion: the portraits arrive one after another (60 ms apart), then the line fades up; nothing loops. Calm motion: everything is simply there.
3. Each trip's own closing line belongs to its traveler: when the page is opened as `#/closing?trip=<id>` use that trip's `closing` (from `/api/cases`) and put that traveler's portrait first and slightly larger.
4. Ways in: on the "How it works" page, a link at the very bottom "The last word"; in the shell, pressing the End key while no field, dialog or slider has focus does nothing (no global shortcuts). Do not add it to the top bar.
5. One h1 (the line), landmarks as on other pages, visible focus, 44 px targets, works at 390 px (portraits wrap to two rows of four) and at Largest text; document title "The last word · After the Whistle".

Done means: route works; notes list what you added; nothing else changed.
