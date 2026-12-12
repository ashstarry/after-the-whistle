# dimsum: Grandpa's Sunday in Chinatown

Researched Fri 2026-12-11, 23:40 to 23:55 PST. All pages saved in `evidence/` (times in `evidence/fetch-log.tsv`, Tavily copies in `evidence/tavily/`).

## The trip
Sunday, December 13, 2026. Grandpa and his two grandchildren ride Link (1 Line) from Beacon Hill Station to International District/Chinatown Station, have dim sum on S King Street, then join the Wing Luke Museum's Historic Hotel Tour at 3:30 pm (the old Freeman Hotel rooms, only by guided tour). The museum door is at S King St and 8th Ave S, the top of a 461 m walk that climbs 17 m from the station. The First Hill Streetcar could carry them up the hill for one stop (5th & Jackson to 7th & Jackson), but Sound Transit lists the 5th & Jackson streetcar stop as not accessible.
Saturday Dec 12 does not work: both hotel tours are cancelled that day for a museum event ("2026 C-ID Santa", noon to 3 pm).

## Traveller (fictional)
Grandpa, 78, walks with a cane and tires on hills; with his grandchildren, 8 and 11.

## The question
"Can Grandpa get up the hill to the 3:30 hotel tour after dim sum, and still have legs for the tour?"

## Chain of stretches
| # | Stretch | Who looks after it | Evidence |
|---|---|---|---|
| 1 | Beacon Hill Station, ride 1 Line north | Sound Transit | `st-beacon-hill`: no alerts, platforms "Accessible: Yes", no parking, no restrooms |
| 2 | ID/C platform up to the street plaza (entrance B at 5th & King, or A at 5th & Jackson) | Sound Transit | `st-idc`: both platforms "Accessible: Yes", "There are no alerts for this station." No date. Lifts are not described on the page and are not mapped in OSM |
| 3a | Walk: S King St south sidewalk, 5th Ave S to the museum door at 8th, 461 m, +17 m | Nobody offers help. Sidewalks: adjacent property owners (`sdot-sidewalks`); crossings: City | `usgs-elev`, OSM |
| 3b | Or: 73 m to the 5th & Jackson streetcar stop, one stop east, then 193 m nearly level to the door | Streetcar: City of Seattle (SDOT), run by King County Metro ("King County Metro, Seattle's Streetcar provider", SDOT accessibility page) | `st-idc-streetcar` vs `sdot-streetcar-access`, `sdot-fhl` |
| 4 | Dim sum on S King St (for example Harmony Palace, 711 S King St, next door to the museum) | The restaurant | OSM only: opening_hours "Mo,Tu,Th,Fr,Su 09:00-15:00,17:00-21:00", so Sunday lunch ends 3 pm. Not verified, no official page read |
| 5 | Museum: front desk, loan wheelchair, 3:30 tour (max 15 people) | Wing Luke Museum | `wl-tours`, `wl-visit-times`, `wl-access-wheelchair`, `wl-access-entrance` |

## The gap (stretch nobody is responsible for)
The 461 m of S King Street between the station plaza and the museum door. Sound Transit's help ends at its plaza; the museum's begins at its front desk. In between, the City says "adjacent property owners keep their sidewalks in good repair" (`sdot-sidewalks`), so each shopfront owns its own slab and no one offers a hand.
- Climb: 14.1 m at entrance B to 31.0 m at the museum door (USGS 3DEP 1 m, sampled every 40 m). Average 3.7 percent; steepest sampled 40 m about 5.7 percent (between 6th Ave S and Maynard Ave S). It never levels off: every block is uphill.
- The museum's own directions say only "approximately 4 blocks west of the museum" (`wl-visit-transit`); nothing about the slope.
- Sound Transit calls ID/C "a level, smooth pathway that avoids the steep grades" (`st-level-path`, March 2026), but that is the way west to the stadium. Grandpa goes east, uphill.
- Halfway rest: Hing Hay Park (Seattle Parks, 6 am to 10 pm) has seating and cafe tables, but "Terrace-like stairs lead down from the Maynard Street side of the park" (`parks-hing-hay`); a step-free way in is not stated.

## The clash
1. Streetcar stop: Sound Transit's station page lists "5th & Jackson Stop # 1651 Accessible: No First Hill Streetcar" (and 1652 the same). SDOT says "The Seattle Streetcar is accessible and easy to board for all users." OSM tags both stops wheelchair=yes. Three sources, two answers, none dated.
2. Streetcar frequency on a Sunday, all from the City: line page (updated April 12, 2023) "18 – 25 minutes"; SDOT blog (May 28, 2026) "Every 15 minutes on weekends"; streetcar home page "Streetcars run every 10-15 minutes."
3. Museum pages disagree with each other: the visitor guide says "Our Historic Hotel Tours run daily" and also Wednesday to Sunday; its tour-calendar link returned 404 tonight; tour questions go to "EXT 133" on the accessibility page but "x202 the day of" on the tours page.
4. Stale copies (good demo of "check again"): Tavily's extract of the tours page (23:49) lists only November 21 as unavailable; the live page says "Both tours are unavailable on: November 21 and December 12." Tavily's search index also still held an old ID/C station page with a lift-and-escalator works alert ("In effect: Nov. 23, 7:26 p.m.") that now redirects; the live page shows no alerts.

## The unknown number and the deadline
- Unknown: how early you must be at the front desk to get one of 15 places on the 3:30 tour. "Limited to 15 guests per tour and offered on a first-come, first-served basis. Phone reservations are not available." (`wl-tours`). Also not published: how long the tour lasts and how much of it is standing.
- Second unknown (dial): Grandpa's uphill pace on the 461 m. Third (dial): Sunday streetcar wait, 15 or 18 to 25 minutes by the City's own pages.
- Deadline: Sunday 3:30 pm, last hotel tour of the day ("Wednesday—Sunday at 10:30 AM & 3:30 PM", `wl-visit-times`). Museum closes 5 pm. Sunday streetcar ends 8 pm (`sdot-fhl`, 2023 page).
- Clock suggestion: zero = leaving the dim sum table; deadline = 3:30 pm tour start minus the unknown "arrive early" margin (dial, unknown: true).

## Fallback
- Tour full or missed: the galleries stay open until 5 pm; borrow the museum's wheelchair at the front desk ("guests can borrow a wheelchair with a 22” clearance at the front desk at the museum for the tour and your visit", `wl-access-wheelchair`). Lifts reach all three floors.
- Or swap the order: take the 10:30 am tour, then dim sum downhill.
- Next tours: Wednesday Dec 16, 10:30 am or 3:30 pm (Wednesday to Sunday schedule).
- Going home is downhill: museum door to station 461 m, falling 17 m.

## Settle before leaving
1. Sunday morning, call the Wing Luke Museum, (206) 623-5124 x202 ("You may call (206) 623-5124 x202 the day of to confirm available tour times", `wl-tours`). Ask: is the 3:30 tour running, how early do people line up, how long is it, are there seats along the way, and can a loan wheelchair be ready at the desk.
2. Ask the City whether the 5th & Jackson streetcar stop is step-free and how often the streetcar runs on Sunday: SDOT, (206) 684-7623 or seattle.streetcar@seattle.gov (both from SDOT's streetcar pages; office hours are not stated, likely weekdays only). If no answer by Sunday, plan to walk and use the 7th & Jackson stop only on the way back, or look at the 5th & Jackson platform on arrival before deciding.

## What could not be found
- How many lifts ID/C has and where (not on the station page; no highway=elevator in OSM around the station). Live page says no alerts; the King Street Station "Elevator 1" outage (feed, since Fri 6:59 pm) is west of the tracks and not on this walk.
- Why Sound Transit marks the 5th & Jackson streetcar stops "Accessible: No" (King County Metro's stop data was not checked).
- Tour length and standing time; queue time for the 15 places.
- Benches along S King St (not in our OSM dump); a step-free entrance to Hing Hay Park.
- Restaurant access and hours from an official source (only OSM tags; none surveyed).
- Any live First Hill Streetcar alert page (none found). The old domain seattlestreetcar.org now serves unrelated content; do not link it.
- Beacon Hill Station's lift arrangement (the station page does not describe it).

## Origin side
Story starts at Beacon Hill Station (Sound Transit, 2702 Beacon Ave S). Page tonight: "There are no alerts for this station."; both platforms "Accessible: Yes"; "No Sound Transit parking is available at this station."; no public restrooms; GoodMaps in-station navigation. Lifts not described.
Question for the traveller: "How does Grandpa get to Beacon Hill Station: walking, dropped off on Beacon Ave S, or by bus?" Then check the drop-off kerb and the lift alert on Sunday morning.

## OSM along the step-free way (`osm.json`, Overpass base 2026-12-12T07:43Z)
- Walk 3a (entrance B to museum door, 461 m): 9 kerb nodes, all kerb=lowered (3 at 7th Ave S without tactile paving); 5 unmarked alley or driveway crossings with no kerb record. Surfaces paving stones then concrete. No incline tag on any S King St or S Jackson St sidewalk; the only incline tags in the area are on S Weller St steps and footways to the south. 22 steps ways in the area, none on this route.
- Way 3b: entrance A to 5th & Jackson streetcar 73 m (signalised crossing of 5th, lowered kerbs). 7th & Jackson to museum door 193 m via 8th Ave S: kerbs flush or lowered; elevation 31.0, 33.7, 31.1 m (small bump, then level). The shorter way down 7th Ave S crosses King St at a kerb=raised node (8010631109); the 8th Ave way avoids it.
- Station: entrances A and B tagged wheelchair=yes; no lift nodes mapped. Not surveyed.
- Museum: inside East Kong Yick Building (way 235385493); no entrance node mapped; the door position below is from the museum's text ("corner of South King Street and 8th Avenue").
- Rail lines in the dump: Link light rail ways (layer -1/-2 through the station) and the First Hill Streetcar (ways 318161537, 318161539, 1059789995, 595933901).

## Key coordinates [lng, lat]
| Point | Coordinates | Source |
|---|---|---|
| ID/C station (node) | -122.328005, 47.598321 | OSM 8511481733 |
| Entrance B, 5th Ave & King | -122.327886, 47.598179 | OSM 281774974 |
| Entrance A, 5th Ave & Jackson | -122.327933, 47.599001 | OSM 281774914 |
| Streetcar 5th & Jackson (1651/1652) | -122.326878, 47.599193 | OSM 13174740746 |
| Streetcar 7th & Jackson (1661/1662) | -122.323357, 47.599201 | OSM 13174715499 |
| Hing Hay Park (centre) | -122.326022, 47.598553 | OSM way 26397746 |
| Harmony Palace (OSM, unverified) | -122.323189, 47.598235 | OSM 2434527405 |
| Wing Luke Museum (node) | -122.32287, 47.598246 | OSM 2965374552 |
| Museum door, King & 8th (from text) | -122.32262, 47.59828 | museum page + building outline |
| King Street Station Sounder lift (alert, not on route) | -122.329463, 47.59757 | OSM 11300787522 |

Path files: `evidence/stationB_to_entrance.json` (walk 3a), `evidence/stationA_to_streetcar5th.json`, `evidence/streetcar7th_to_entrance.json`; elevations `evidence/usgs-epqs-elevations.json`.
