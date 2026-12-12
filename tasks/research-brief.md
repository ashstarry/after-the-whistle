# Research brief: one real Seattle trip

You research ONE trip for "After the Whistle". Read `docs/BUILD-PLAN.md` (product, hero case as the model to match) and `docs/SPEC.md` (case.json shape) first. Today is Friday 2026-12-11, late evening Pacific. The product is shown Saturday 2026-12-12; trips should be ones a person could take this weekend or next week.

## What makes a good case (the hero case has all four)
1. A chain of stretches, each looked after by a different organisation (venue, transit agency, city, port, private building), each backed by an official page.
2. A handoff where one organisation's help stops and the next has not started: the stretch nobody is responsible for.
3. Something official that clashes or is out of date right now (a station listing that says accessible while a live alert says a lift is out; two pages that disagree; a page with no date).
4. One number nobody publishes that decides the outcome (a detour time, a wait for assistance), and ideally a deadline it is measured against (last train, last sailing, doors closing, appointment time) plus a fallback if missed.
If your assigned trip does not have real material for this, say so early and propose the nearest trip that does (same area, same kind of traveller). A weaker but true case beats an invented one. Never invent a fact, a quote, a time or a phone number.

## How to read the web
- Tavily CLI: `PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH" tvly search "<query>" --json` and `tvly extract <url> --extract-depth advanced --json`. Use advanced depth; basic drops text. Tavily sometimes returns an old copy of a fast-changing page, so for anything time-sensitive (alerts, hours, schedules) also fetch the page directly with `curl -sL` and compare; trust the page's own timestamp.
- Sound Transit lift and service alerts: page https://www.soundtransit.org/ride-with-us/service-alerts and the copy already saved at `evidence/2026-12-11/st-alerts-feed.json` (look there for how the feed looks; re-fetch what you need).
- Prefer primary sources: the venue's accessibility page, the transit agency's station page and alerts, city / port / ferry pages, official timetables (PDFs are fine, Tavily extracts them). News and forums only as leads.
- Save every page you rely on under `app/data/cases/<id>/evidence/` (HTML or the extracted text as .txt, plus the time you fetched it). Do not put personal details, local paths or the founder's name in any request.

## Geometry (OpenStreetMap)
- Find coordinates for the key points (entrance, lift, stop, platform, dock) with Nominatim or Overpass. Use `https://maps.mail.ru/osm/tools/overpass/api/interpreter` (the main Overpass servers were failing tonight); be gentle, one request at a time.
- Save one Overpass dump of the walking network for the area as `app/data/cases/<id>/osm.json`: all `highway` ways usable on foot (footway, path, pedestrian, steps, service, living_street, residential, crossing) with `out geom` and tags, all `kerb`, `barrier`, `highway=elevator`, `entrance` nodes with tags, building outlines of the venue and station, and the rail / ferry / tram line the person rides away on. Bounding box: the whole walk plus 150 m. `tools/ref/route.py` and `tools/ref/build.py` show how the hero case used such a dump.
- Note what OSM says about steps, kerbs, inclines and lifts along the likely step-free way, and what it does not record.

## What to hand back (files in `app/data/cases/<id>/`)
1. `sources.json`: list of `{id, title, publisher, url, read (ISO time with -08:00), via ('tavily'|'direct'|'both'), quote (exact words from the page), finding (one plain sentence), flag ('ok'|'clash'|'alert'), clashesWith, archive (file under evidence/), pinAt [lng,lat] if it belongs to a place}`.
2. `research.md`, at most 150 lines: the trip in one paragraph; the traveller (a fictional person, one line; pick someone the trip is genuinely hard for: wheelchair or power chair user, walker, cane, stroller, blind or low-vision, deaf, recovering from surgery, heavy luggage); the question they ask (one sentence, like "Can Dad and I stay until the final whistle?"); the chain of stretches with owner and evidence; the gap; the clash; the unknown number and the deadline with its source; the fallback; two things to settle before leaving, with the right phone number and its source; what could not be found; the origin side (which station or hub the story starts at, what its page says, and one question for the traveller about how they reach it); key coordinates as a table.
3. `osm.json` and `evidence/` as above.
4. Your final message: 120 words at most. Strength of the case from 1 to 5, the gap, the clash, the unknown, the deadline, and anything the lead must decide.

Work only inside `app/data/cases/<id>/`. Do not edit other files. Do not ask questions; choose and note it.
