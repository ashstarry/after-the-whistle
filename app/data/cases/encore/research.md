# encore: Kraken game, then the Monorail and Link home

Researched Fri 2026-12-11, 23:40 to 23:50 PST. Every page is archived in `evidence/` (see `evidence/MANIFEST.tsv`); ids below refer to `sources.json`.

## The trip
Seattle Kraken vs. Nashville Predators at Climate Pledge Arena, **Saturday, December 12, 2026, puck drop 7:00 pm, doors 5:30 pm** (`cpa-event`; also Ticketmaster in search results). After the final horn, a grandmother with a rollator and her granddaughter leave the arena, cross the Seattle Center campus to the Monorail station, ride the Monorail (about 2 minutes) to its Westlake platform on the 3rd floor of Westlake Center, a private mall that has closed by then, go down the Monorail elevator to the Westlake Link mezzanine, and ride the 1 Line south to Columbia City. Backup dates if the lead prefers: Tue Dec 22, Kraken vs. San Jose, 6:40 pm (Monorail open until 11:00 pm that day); Sun Dec 20, Torrent vs. Vegas, 4 pm (Monorail closes at 9:00 pm on Sundays).

## The traveller (fictional)
Grandma Rosa, 78, walks with a four-wheeled rollator and needs to sit after about ten minutes; her granddaughter Mia, 16, is with her.

## The question
"Can Grandma and I stay for the last horn and still get home on the Monorail?"

## The chain of stretches
| # | Stretch | Who looks after it | Evidence |
|---|---|---|---|
| 1 | Seat to the arena doors | Arena Guest Services: wheelchair transport "from the entry doors to the Arena to their seating location"; first come, first served. Arena wheelchairs cannot stay with a guest during the event | `cpa-accessibility`, `cpa-wheelchair-limits` |
| 2 | Entry 8 to the Monorail station entrance, **421 m** mapped, step-free | **No one on the night.** The campus is Seattle Center's (City of Seattle). Its personal assistance needs ten business days' notice. The arena calls it "just a short walk" | `sc-accessibility`, `cpa-transportation`, OSM |
| 3 | Queue and board at Seattle Center station | Monorail staff (Seattle Monorail Services, the City's contractor). Accessible gates at doors 2 and 7. The station has been a building site since September 2026; one train is guaranteed, two only "as much as possible" | `monorail-ada`, `monorail-construction`, `sc-renovation-news` |
| 4 | Ride to Westlake, about 2 minutes | Monorail | `monorail-faq-frequency` |
| 5 | Westlake platform to the Monorail elevator, about 22 m indoors, then down to the tunnel mezzanine | **Mixed and unclear.** The City owns the station; the private mall owns the platform and the elevator; the City holds an easement through them (2007 court record). The mall closes at 7 or 8 pm. When this elevator was last out (April 2025), Seattle Center announced it in a PDF, not Sound Transit | `sanders-easement`, `westlake-center-hours`, `sc-westlake-elevator-2025`, `monorail-faq-westlake` |
| 6 | Mezzanine to the Link platform | Sound Transit (owner of the tunnel since 2022). Its lifts appear in its live alert feed; security can be called or texted 24/7 on 206-398-5268 | `st-westlake-station`, `st-alerts` |
| 7 | 1 Line south to Columbia City, 18 minutes (12:34 am to 12:52 am on the last train) | Sound Transit | `st-1line-schedule` |

## The gap
Two candidates; my pick is (a).
- (a) **Arena door to the Monorail, 421 m across Seattle Center at about 9:30 pm.** The arena escort stops at the doors, the Monorail's help starts at its gate, and the City's campus help needs ten business days' notice (so nothing can be booked for Saturday). It is measurable on the map (like the hero's 246 m) and shows up on the big map.
- (b) **The Westlake handoff.** It is short (22 m plus one lift), but nobody clearly owns it at night: a private mall that is closed, a City easement, a Monorail operator whose staff stand on the platform, and Sound Transit one level down. The lift it all depends on is in no live feed. This is the better story but a weaker map; it may work best as the "nobody's lift" alert pin.

## The clash
1. **Main clash.** On the Monorail FAQ, the answer to "Is the Monorail wheelchair / ADA accessible?" is "Yes, at Westlake Center, you can access the platform from the elevator located on 5th & Pine Street." Sound Transit's Westlake Station page lists every Westlake stop as "Accessible: Yes" except the Monorail stop (#WL), which is "Accessible: Unknown". Both the direct fetch and the Tavily copy agree. (`monorail-faq-westlake` vs `st-westlake-station`)
2. **The FAQ promises a train every 4 minutes, but only one train is sure to run.** FAQ: "During peak event service, the Monorail departs every 4 minutes." Construction page: "However, there will be times when only one train will be available." The Seattle Center release says departures stay "approximately every 8–10 minutes". (`monorail-faq-frequency` vs `monorail-construction`)
3. **Three versions of the mall's hours.** The mall's FAQ says Saturday 12pm-7pm. The live hours block on the same page (direct fetch only; the Tavily copy lacks it) says today 11:00 AM - 8:00 PM, and "today" there is Saturday Dec 12. OSM says Mo-Sa 11:00-19:00. All three are closed before the game ends. (`westlake-center-hours`)
4. **A page with no date.** The Seattle Center renovation release has no date on the page. It says the station will become "a fully accessible facility consistent with ADA Title II standards" only once the work is finished in late 2027. (`sc-renovation-news`)
- Tavily note: Tavily's copy of the Monorail FAQ was stale. It gave old hours ("Saturday-Sunday 8:30am-11:00pm") and a September extended-hours list. The live page says Sunday 8:30am-9:00pm. Saturday is 11:00 pm in both, but the case should use the direct copy.

## The unknown number and the deadline
- **Unknown, decisive: how long the Monorail line at Seattle Center takes after the final horn** while the station is under construction and perhaps only one train is running. No page gives a capacity, a wait, or whether both trains will run on Dec 12. Make it a dial ("Wait for a Monorail with room", unknown: true). The Monorail's own figures allow 8 to 10 minutes between trains; the queue length is not published.
- **Unknown, second: the final horn.** The event page gives only the start (7:00 pm). Use a dial for "final horn" and label it an assumption.
- **Unknown, third: whether the Monorail elevator still reaches the Link mezzanine after the mall closes.** No page says so. A third-party guide (seattleknow.com) claims the 5th Avenue entrance stays open during Monorail hours. Nobody official says this; treat it as a lead, not a fact.
- **Deadline: the Monorail closes at 11:00 pm on Saturday.** Source: "Saturday 8:30am-11:00pm" (`monorail-hours`). Dec 12 is not on the extended-hours list, and the rule for unlisted events is "one hour after the expected end time". Whether 11:00 pm is the last departure or the closing time is not stated.
- The last southbound 1 Line train from Westlake is at 12:34 am (`st-1line-schedule`), so Link is not the binding limit.
- Honest assessment: with a horn around 9:30 pm there are roughly 90 minutes to 11:00 pm, so a plain "miss" is unlikely. The real risk is a lift that is closed or broken at Westlake. Consider verdict mode `total`, or a lift switch dial whose `when` branch costs a long fallback.

## The fallback
- Missed Monorail, or the Westlake lift is out: arena rideshare pickups after the event are at **MoPOP** and the **Space Needle (Broad St)**; there is no pickup on 1st Ave N for 45 minutes after the event (`cpa-rideshare`). MoPOP is next to the Monorail station.
- Precedent for a lift outage: in April 2025 the Monorail ran a wheelchair-lift shuttle (call 1-206-396-5490) and named Metro route 4 (`sc-westlake-elevator-2025`). That notice is 19 months old. Do not present the shuttle or route 4 as available now.

## Two things to settle before leaving
1. **Call Seattle Monorail Services, (206) 905-2600 (administration); recorded info (206) 905-2620** (footer of every seattlemonorail.com page; advance requests can also go by email to info@seattlemonorail.com, per `monorail-ada`). Ask: Will both trains run after Saturday's Kraken game? Is the Westlake elevator working, and does it still go down to the Link mezzanine after the mall closes? Can staff hold the accessible doors (2 and 7) for a rollator?
2. **Call Westlake Center Security, 206.802.0911** (`westlake-center-security`). Ask: Is the Monorail elevator and its hallway open after the mall closes on Saturday night, and can a safety escort meet us at the Monorail platform at about 10 pm?
- Also useful: arena Guest Services 206-752-7200 (`cpa-accessibility`), and Sound Transit security 206-398-5268, 24/7 (`st-westlake-station`). Sound Transit's Westlake page gives accessibility inquiries only as an email (accessibility@soundtransit.org); its general line, 1-888-889-6368, is weekdays 8 a.m. to 6 p.m., so it is closed on Saturday.

## What could not be found
- Who maintains the Westlake Monorail elevator today, its hours after the mall closes, and whether Sound Transit counts it among its numbered Westlake elevators (alerts have named elevators 301, 305 and 307). The 2007 easement record predates the current owner (the site footer now says GGP Services Inc.).
- Which entrance or ramp at the Seattle Center station is open during construction tonight. OSM still shows the old main entrance as wheelchair=yes.
- Monorail train capacity and post-event queue times; whether two trains will run on Dec 12.
- The gap between the platform and the train floor (the renovation promises to reduce it later; it is not given today).
- Current Saturday-night Metro bus times between Seattle Center and Westlake (not verified).
- Whether the arena's free transit pass ("two (2) hours after the event") covers Link and the Monorail at 11 pm (the arena says it works on the Monorail; Link was not checked).

## Origin side
The story starts at **Columbia City Station** (1 Line, 4818 Martin Luther King Jr Way S). Its page says "Accessible: Yes", there is no Sound Transit parking, there are no restrooms, and "There are no alerts for this station." (`st-columbia-city`). On the way in, Westlake to the Monorail happens around 5 to 6 pm, while the mall is still open.
Question for the traveller: "How do you get to Columbia City Station: walking with the rollator, or does someone drop you on Martin Luther King Jr Way S?" Coming home, the last train arrives at 12:52 am, so ask who meets them.

## OSM (dump `osm.json`, base 2026-12-12T07:45Z; two boxes plus the Monorail line)
- Boxes: arena end 47.6195,-122.3565 to 47.6240,-122.3475; Westlake end 47.6095,-122.3405 to 47.6135,-122.3345. The Monorail and Link lines are taken from the wider area. Ways carry `nodes` and `geometry`, and their nodes are included (route.py-compatible). Paths are in `routes.json`.
- Entry 8 to Monorail entrance: **421 m** on footway and pedestrian ways (Seattle Storm Way, Harrison Street, Seattle Monorail Concourse). No steps, one bollard, and no kerb nodes on the route. Surfaces are concrete or asphalt; incline, width and lighting are mostly not tagged. It crosses the closed 3rd Ave N path at Harrison but does not use it. OSM does not record that closure.
- Entry 1 to the Monorail via Thomas Street: 483 m, with two segments tagged `incline=down`.
- Westlake: the Monorail elevator is node 13799967411, `level=-1;0;2`, `wheelchair=designated`, `access=yes`. It has no operator and no `opening_hours`. It sits next to entrance A2 "5th Avenue" (wheelchair=yes). The Monorail platform (level 2, indoor) is about 22 m from the lift. A street-level backup is the A1 elevator at 5th & Pine (wheelchair=yes), 52 m from A2 via a signalised crossing with two lowered kerbs, tactile_paving=no.
- Not in OSM: the mezzanine-to-platform lifts at Westlake, the construction fencing at the Seattle Center station, lighting on campus, and any lift status.

## Key coordinates
| Point | lng, lat | Source |
|---|---|---|
| Climate Pledge Arena (centroid) | -122.354041, 47.622121 | OSM way 25123756 |
| Arena Entry 8 (SE, Atrium) | -122.353272, 47.621457 | OSM node 9221636710 |
| Arena Entry 1 (SW, Atrium) | -122.354720, 47.621455 | OSM node 9221636709 |
| Harrison St / Seattle Storm Way corner on route | -122.352780, 47.622100 | route |
| Closed 3rd Ave N path (midpoint, Harrison to August Wilson Way) | -122.351430, 47.622700 | OSM ways 56629740, 335668923 |
| Seattle Center Monorail entrance | -122.349994, 47.621130 | OSM node 3404681029 |
| Seattle Center Monorail platform | -122.349690, 47.621252 | OSM way 333355314 |
| Westlake Monorail platform (3rd floor) | -122.337013, 47.612046 | OSM way 333355316 |
| Monorail elevator (levels -1/0/2) | -122.336859, 47.611874 | OSM node 13799967411 |
| Westlake entrance A2 | -122.336838, 47.611882 | OSM node 10834210992 |
| Westlake street elevator A1 | -122.336541, 47.611921 | OSM node 3397455479 |
| Westlake Link platform, southbound | -122.336488, 47.611776 | OSM way 774680182 |
| Westlake Center mall | -122.337514, 47.612042 | OSM way 36869314 |
| MoPOP rideshare pickup (approx., station side) | -122.348721, 47.621667 | OSM node 1735589670 (entrance) |
| Columbia City Station | -122.292712, 47.559747 | Nominatim |
