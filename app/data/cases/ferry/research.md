# Case: ferry (Pioneer Square Link -> Colman Dock -> Bainbridge Island)

Researched Fri 2026-12-11, 23:40-23:55 PST. Every page we used is archived in `evidence/` (fetch times in `evidence/MANIFEST.tsv`, Tavily copies in `evidence/tavily/`). Quotes and pins: `sources.json`. Computed walk paths and elevation samples: `route.json`.

## The trip
Sunday 13 December 2026. Ride Link to Pioneer Square Station, come up at 3rd Ave & James St, walk down to First Avenue, cross the Marion Street Pedestrian Bridge over Alaskan Way into the Seattle ferry terminal at Colman Dock (Pier 52), buy a walk-on ticket and board the 10:40 am Washington State Ferries sailing to Bainbridge Island (M/V Wenatchee, about 35 minutes). Mapped step-free walk: 741 m from the station's street exit to the terminal door (OSM), about 430 m of city sidewalk with three signalised street crossings, then about 195 m on the bridge and 115 m of WSF walkway to the door.

## The traveller (fictional)
Walter, 62, blind since his thirties, travels with his guide dog Juniper; he is going to his daughter's on Bainbridge for Sunday lunch.
Chosen over a wheelchair user because the material is strongest for a blind traveller (the brief's first idea) and it widens the product beyond the wheelchair hero case. Wheelchair material is noted at the end.

## The question
"Can Juniper and I make the 10:40 boat to Bainbridge on our own?"

## Chain of stretches
| # | Stretch | Who looks after it | Evidence |
|---|---|---|---|
| 1 | Platform to street at 3rd Ave & James St | Sound Transit. GoodMaps gives "voice, visual, and touch signal instructions" inside the station. Accessible: Yes. No alerts. Security 24/7. | `st-pioneer-square`, `st-alerts` |
| 2 | 3rd & James -> 3rd & Cherry -> cross 2nd Ave -> cross Columbia St -> down Columbia -> cross 1st Ave -> north on 1st to Marion (about 430 m) | City of Seattle streets and signals (SDOT). No one guides. | `sdot-signals`, OSM |
| 3 | Marion Street Pedestrian Bridge, 1st Ave to the terminal's upper level (about 195 m) | Built by the City "in partnership with the WSDOT"; the city page names no day-to-day owner or contact. WSF called the January 2026 closure "a city decision". | `seattle-marion`, `wsf-weekly-jan` |
| 4 | Upper level: info booth (northeast corner, by the bridge), ticket booth and kiosks, turnstiles, waiting room | Washington State Ferries. Help is on request, "depending on time, safety and if staff employee are available". | `wsf-riders`, `wsf-terminal` |
| 5 | Overhead walkway and the boat | WSF vessel crew | `wsf-schedule`, `wsf-bulletins` |

## The gap (nobody's stretch)
From the Pioneer Square street exit to the WSF info booth: about 625 m of sidewalk, crossings and bridge (the bridge lands at the 625 m mark, next to the booth). Sound Transit's guidance (GoodMaps, staff) ends at the station door. WSF's first staffed desk, the information booth, is "on the upper level of the terminal in the northeast corner, near the entrance/exit of the pedestrian bridge", open 9 a.m. to 7 p.m. No page from either agency or the City offers help in between.
What Walter meets there:
- Three signalised street crossings: 2nd Ave at Cherry, Columbia St at 2nd Ave, and 1st Ave at Columbia (mapped as two crossing segments with lowered kerbs between them, probably a refuge island; not verified). SDOT's own signal records list no audible pedestrian device (`PEDAUDIODEVICEYN` = N) at all three intersections, and also at 1st & Marion, Alaskan Way & Marion, Alaskan Way & Columbia and 3rd & James. The only audible signal nearby is Columbia St & Western Ave (installed 2024-12-18), off this route.
- OSM agrees: each of the three crossings has a node tagged `traffic_signals:sound=no`, `traffic_signals:vibration=no`, `button_operated=no`. Mapped, not verified.
- Two small unsignalised crossings near the start (driveway or alley mouths, at about 8 m and 86 m): one tagged no markings and no tactile paving, the other untagged.
- Eight kerbs on the route, all mapped `kerb=lowered` with `tactile_paving=yes`.
- About 9 m of descent from 3rd & James (18.7 m) to 1st & Columbia (9.4 m), steepest on Columbia between 2nd and 1st (about 5 m over 55 m). USGS 3DEP via EPQS; the bridge deck is not in the elevation model.
- If the bridge is closed, as it was for about four weeks from 5 January 2026, the detour is street level across Alaskan Way, and WSF told riders "Signs are up at Colman Dock showing the two pedestrian street-level routes." Signs do not help Walter, and SDOT lists no audible signal at Alaskan Way & Marion or Alaskan Way & Columbia.

## The clash
1. How early to arrive. The Seattle terminal page: "Please arrive about 15 minutes before your scheduled sailing." WSF's accessibility brochure (undated PDF, still served): "arrive at least 20 minutes before most sailings."
2. How much notice. Riders with disabilities page: "at least 24 hours in advance". Brochure: "We suggest notification 48 hours in advance". Today is Friday night, so 48 hours before Sunday 10:40 am has already passed.
3. The brochure is out of date: it still invites people "to apply for the WSF Disability Travel Permit", which the riders page says is "no longer issued but still accepted". The terminal page is stale too: final work "will be completed in 2024", and its project news is a January 2020 temporary schedule. Its ADA section holds one link, "Additional Terminal ADA & Medical Info", which redirects to the general riders page, so there is no Seattle-specific ADA text, although the riders page promises "ADA information specific to each of our terminals".
4. Live alert vs vessel page (strongest dated clash, weaker for Walter). Bulletin, last updated Wed Dec 9, 9:54 am: "The #2 Tacoma passenger elevator is limited to the passenger and vehicle decks." The M/V Tacoma page, undated: "elevator access from both auto deck levels to all of the passenger cabin areas." The Tacoma runs the 11:25 am fallback sailing (schedule legend: 1 = Tacoma, 2 = Wenatchee).

## The number nobody publishes, and the deadline
- Unknown 1 (decides the outcome): how long it takes from Walter asking at the booth to a WSF staff member being free to guide him to the boat. The brochure only says "Depending on the availability of staff, passengers needing boarding assistance may have to wait for the next sailing."
- Unknown 2: when walk-on boarding closes before departure. No WSF page gives a cut-off for walk-ons, only arrival advice (15 or 20 minutes).
- Unknown 3 (the person's own): how long the 625 m to the booth takes Walter and Juniper with three street crossings that give no sound.
- Deadline: the 10:40 am departure from Seattle on Sunday (`wsf-schedule`, Fall 2026 timetable, Sep 20 - Dec 26). Arrival advice puts him at the terminal by 10:20 or 10:25.
- Suggested dials: booth-to-boat wait (unknown, 0-45 min), walk pace (unhurried / steady), bridge open (switch; off = street-level detour across Alaskan Way).

## Fallback
Next sailings from Seattle on Sunday: 11:25 am (Tacoma, which carries the elevator alert: "Please let a crew member know if you need assistance") and 12:30 pm (Wenatchee). Missing the 10:40 costs 45 minutes; missing both costs 1 hour 50 minutes. Earlier: 9:35 am (Tacoma), but the info booth opens at 9 a.m., so an early start leaves little time with staff.

## Settle before leaving
1. Call Washington State Ferries, 206-464-6400 (toll free 888-808-7977). Phones are "open daily from 7 a.m. to 5:30 p.m." (`wsf-terminal`), so the 24-hour window for the 10:40 sailing is Saturday 7:00-10:40 am. Say: name, phone number, Sunday 10:40 Seattle to Bainbridge, walk-on, blind, with a guide dog; ask for help from the info booth to the boat and to be told when boarding begins. Ask: what time do the walk-on turnstiles close, and can someone meet us at the Marion Street bridge? (The brochure lists the details they need: "name, contact information, date and time of expected travel, terminals ... and the requested accommodation".) For service animal questions, the WSF ADA coordinator is 206-515-3437 (`wsf-riders`).
2. Call or text Sound Transit security, +1 206-398-5268, "24/7" (`st-pioneer-square`): ask whether someone can meet the train at Pioneer Square and walk Walter to the 3rd Ave & James St street exit, and whether any station alert is expected Sunday morning.

## What we could not find
- A walk-on boarding cut-off, or any published wait for WSF boarding help.
- Any WSF or City offer of help outside the terminal (Pioneer Square to 1st Ave, or at either end of the bridge).
- A day-to-day owner, status page or phone for the Marion Street bridge. The city page has no date; the January 2026 closure was reported by WSF.
- Whether WSF calls boarding aloud in the terminal; whether the ticket kiosks work without sight; staffed ticket booth hours.
- Indoor navigation (GoodMaps or similar) at Colman Dock: none found.
- The meaning of SDOT's `PEDSIGNALYN` field (N for 22 of 23 signals, including ones that clearly have walk signals). We rely only on the audible-device field.
- The exact place of the entry-building elevator (WSF: "One is at the entry building along Alaskan Way"); OSM does not map it.
- Pet dogs: leashed dogs are now allowed in most passenger areas, and the pet-free half of the cabin is "as will eventually be marked by signs" (`wsf-pets`). We found nothing on keeping guide dogs apart from pets.

## Origin side
The story starts at Pioneer Square Station (Link; the page lists lines 1 and 2 at stops 532 and 501). The station page lists "Accessible: Yes", "There are no alerts for this station.", in-station guidance through GoodMaps, no restrooms and no parking; Sound Transit's feed had no Pioneer Square alert at 23:40 Friday. OSM maps three street entrances: A (3rd Ave near Cherry, a lift and stairs), B (3rd & James, `wheelchair=yes`, our start) and C (3rd Ave near Yesler, a lift). The station page names none of them, so "Exit B" is OSM's label, not Sound Transit's.
Question for the traveller: "How do you get to Pioneer Square Station, and which train do you ride?"
Context: Sunday is also Seahawks vs New York at nearby Lumen Field, 1:25 pm (Sound Transit event page, shared archive `evidence/2026-12-11/st-event-seahawks-1213.html`). A 10:40 sailing comes before kickoff; we found no crowd guidance for Pioneer Square.

## OSM notes (osm.json, Overpass base 2026-12-12T07:42Z, bbox 47.5975,-122.3460,47.6070,-122.3275)
- Step-free route found: 741 m from entrance B to the terminal door, 816 m from lift A, 832 m from lift C. No steps on it.
- Colman Dock: three `highway=steps` ways at the entry building match WSF's "three stairways"; the entry-building elevator is not mapped; the elevator by the passenger-only ferry is (node 6898740278).
- Not recorded: inclines on Columbia St and on the bridge, the info booth, turnstiles, the ticket booth, the entry-building elevator, tactile paving at one of the two nodes of the Columbia St crossing.
- Ferry lines: ways 188300879 and 332476322, "Seattle–Bainbridge Ferry" (duration 00:35).

## Tavily vs direct
Tavily's copies matched the direct fetches for the bulletins (Tacoma alert, Dec 9 9:54 am), the Tacoma page, the riders page, Pioneer Square and the bridge page. Tavily's schedule copy was cached (0.02 s) and still listed an alert "Sea/BI - Tacoma, cancelled sailings due to unplanned..." that the live page no longer shows; times were the same. Trust the direct copy.

## If the lead prefers a wheelchair traveller
The same trip works: one elevator from Alaskan Way in the entry building (unmapped) and one by the passenger-only terminal; the Tacoma elevator alert applies; WSF asks 24 h notice for a wheelchair (206-464-6400) and staff "cannot provide physical assistance in moving a person from a seat to a wheelchair"; Columbia St falls about 5 m in 55 m between 2nd and 1st. The blind version has the stronger gap.

## Key coordinates (lng, lat)
| Point | lng | lat | Source |
|---|---|---|---|
| Pioneer Square entrance B, 3rd & James (start) | -122.331938 | 47.602649 | OSM node 439912348 |
| Pioneer Square lift A (3rd Ave near Cherry) | -122.331472 | 47.603066 | OSM node 3397390349 |
| Pioneer Square lift C (3rd Ave near Yesler) | -122.330893 | 47.601994 | OSM node 424232367 |
| Crossing 2nd Ave at Cherry | -122.333055 | 47.603079 | OSM 10744496274; SDOT audio N |
| Crossing Columbia at 2nd Ave | -122.333794 | 47.603658 | OSM 10742720635; SDOT audio N |
| Crossing 1st Ave at Columbia (two segments) | -122.334822 | 47.603328 | OSM 10742852392 / 10742852391; SDOT audio N |
| Marion St bridge, 1st Ave end | -122.335720 | 47.603870 | OSM node 5321437241 |
| Marion St bridge, terminal end | -122.336920 | 47.603370 | OSM node 779404322 |
| Bridge landing near info booth (booth position approximate) | -122.337900 | 47.602950 | OSM way 1228376739 |
| Terminal door, upper level | -122.339280 | 47.602740 | OSM way 1228376739 end |
| Bainbridge slip (ferry stop) | -122.339841 | 47.602895 | OSM node 668442224 |
| WSF Seattle terminal (WSF feed) | -122.340472 | 47.602501 | `wsf-terminal-feed` |
| Elevator by passenger-only ferry | -122.338677 | 47.601526 | OSM node 6898740278 |
| Alaskan Way & Marion signal (detour crossing) | -122.337583 | 47.603146 | SDOT; audio N |
| Columbia & Western (only audible signal nearby) | -122.336044 | 47.602804 | SDOT; audio Y |
