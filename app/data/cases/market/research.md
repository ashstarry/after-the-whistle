# Case "market": Pike Place Market down to Diving Santa at the Aquarium

Researched Fri 2026-12-11, 23:38 to 23:50 PST. Pages fetched directly (curl) and through Tavily advanced extract; all archived in `evidence/` (see `evidence/MANIFEST.tsv`). OSM dump `osm.json` (Overpass via maps.mail.ru, OSM base 2026-12-12T07:41Z). Route legs in `routes.json`.

## The trip
Saturday 12 December 2026. A family has breakfast at Pike Place Market, then wants to reach the Seattle Aquarium on Pier 59, about 30 m lower and across Alaskan Way, in time for the 11:30 am Diving Santa dive. There are no steps on the way the Market recommends, but it relies on two lifts run by the Market (the Leland Elevator, then the garage's waterfront elevator at the end of the pergola). Then comes a 199 m stretch along and across Alaskan Way that no organisation staffs. The city's other promise, the Overlook Walk, has ramps only on its upper part and then depends on an elevator run by the Aquarium. Three official pages put that elevator in three different places. No Market, City, Seattle Center or Aquarium page shows whether any of these lifts is working.

## The traveller (fictional)
Mai, pushing a double stroller with her two-year-old twins. Stairs are out, and so is folding the stroller while holding two toddlers.

## The question
"Can the twins and I get from the Market down to see Diving Santa at 11:30?"

## The chain of stretches (OSM step-free lengths, not surveyed)
| # | Stretch | Who looks after it | Length | Evidence |
|---|---|---|---|---|
| 1 | Clock & Sign, through the Main Arcade past Pike Place Bakery to the Leland Elevator, down to Level 1 (Western Ave) | Pike Place Market PDA | 54 m + lift | ppm-walk-leland ("Take the elevator to Level 1, then proceed across Western Avenue.") |
| 2 | Cross Western Ave at Pike St (signal, both kerbs mapped lowered with tactile paving), right to the pergola by the garage entrance | City street (SDOT), then Market | 149 m | ppm-walk-waterfront |
| 3 | Waterfront elevator at the end of the pergola, down to Level 1 on Alaskan Way | Pike Place Market PDA (garage open 5 am to 2 am) | lift | ppm-walk-waterfront ("For wheelchair access, take the elevator at the end of the pergola to Level 1."), ppm-parking |
| 4 | **Gap**: from the elevator door on the east side of Alaskan Way, south on the sidewalk, across Alaskan Way at Pike St, across the Waterfront Bike Path and two service drives, to the Pier 59 door | Street: SDOT. Promenade: Seattle Center operations ("Seattle Center manages operations, maintenance, and public safety in the public promenade..."). No one guides you. | 199 m | routes.json leg `garage_elevator_to_aquarium_door`; fwp-no-guarantee |
| 5 | Pier 59 entrance, ticket line, Window on Washington Waters habitat | Seattle Aquarium | line up to 30 min if walk-up | aquarium-line, aquarium-santa |

Total 402 m on the Market's route. Other way (the city's promise): Clock to the top of the Overlook Walk is 265 m (Market, then Seattle Center). Ramps run on the upper part only (fwp-overlook-ramps), then the Ocean Pavilion elevator down to the promenade. The Aquarium manages that elevator (fwp-elevator-owner). It is not in OSM, so the bottom part cannot be measured.

## The gap
Market staff are responsible down to the garage elevator door on Alaskan Way. Aquarium staff take over at the Pier 59 door. The 199 m in between includes a signalled crossing of the rebuilt Alaskan Way, a crossing of the protected bike path and two driveway crossings. It belongs to SDOT (street) and Seattle Center (promenade). Neither has staff on the route, and neither publishes the state of the kerbs or crossings. OSM records the Alaskan Way crossing kerbs as lowered with tactile paving at both ends. The bike-path crossing and the two driveway crossings have no kerb record.
A second, quieter gap is the lifts. Four public elevators reach the waterfront (city-accessibility). The Market runs two, the City one and the Aquarium one. Friends of Waterfront Park hosts the only "visitor updates" page, and it says it "cannot guarantee their condition or availability". No owner publishes outages, unlike Sound Transit's lift-alert feed.

## The clash
1. **No crossing vs. a crossing.** City (city-overlook-walk): "People can walk, use strollers, or wheelchairs on the elevated pathway from Pike Place Market to the waterfront without ever crossing the new Alaskan Way." Friends (fwp-overlook-ramps): ramps only "along the upper portion". The Market's own FAQ sends wheelchair users to the garage elevator (ppm-walk-waterfront). That lift lands on the east side, so you then have to cross Alaskan Way.
2. **One elevator, three places.** "southeast corner of the Ocean Pavilion" (fwp-elevator-se); "on the southwest side" (sdot-elevator-sw, SDOT blog 2024-10-03); "east side of the Ocean Pavilion rooftop" (fwp-elevator-east). OSM has no elevator mapped at the Ocean Pavilion.
3. **Old pages still live.** The Market's 2022 page saying the waterfront elevator is closed for construction "through May of 2023" is still online. It promises updates that never came, and it was the first Tavily result for "Pike Place Market elevator out of service December 2026" (evidence/tavily/search-elevator-out-of-service.json). The Market's visit page still gives last season's street rule, "From October through March 31, 2026". The Seattle Center page has an undated line: "The restroom will be opening in March".
4. **"No access updates at this time"** (fwp-visitor-updates) comes from the group that says it does not maintain the elevators (fwp-no-guarantee).

## The unknown number and the deadline
- **Unknown:** how long Mai waits for two lifts on a December Saturday (Santa weekend, holiday market at Pier 62 from 11 am), and whether a double stroller fits each cab. No page gives waits, cab sizes, or hours for the Leland, MarketFront or Ocean Pavilion elevators. OSM tags the Leland Elevator `opening_hours=Mo-Su 08:00-17:00`, which is unverified and contradicted by nothing official. Make both lift waits dials with `unknown: true`.
- **Published number:** walk-up ticket line "up to 30 minutes outside" (aquarium-line). Timed tickets bought online avoid it. "Regular hours: 9:30am–6pm. Last entry at 5pm."
- **Deadline:** Diving Santa, Window on Washington Waters, Pier 59, Sat 12 Dec at 11:30 am (aquarium-santa: "Dives at 11:30am and 2:30pm", dates "December 12–13"). Note: Tavily's advanced extract of that page dropped the dive times; the direct fetch has them.
- Suggested clock: zero = leaving the Clock & Sign at 10:45 am (assumption, a dial), deadline t = 45. Moving time for 402 m at a stroller pace of about 0.8 to 1.0 m/s is about 7 to 9 min (assumption). The outcome depends on the two lift waits plus the ticket line.

## Fallback
- Missed 11:30: the 2:30 pm dive the same day, or Sunday 13 Dec at 11:30 or 2:30. "Dry Side Santa" photos run 10 am to 5 pm on Dec 12 to 14 (aquarium-santa).
- Garage elevator out: go back to the pergola and down the Overlook Walk ramps to the Ocean Pavilion elevator (no street crossing, if that elevator runs; Overlook Walk open 7 am to 10 pm).
- Both out: the Union St elevator (City, "Hours of operation: 6:00AM to 11:00PM"), further south and not routed here. Or a car to the Aquarium's accessible drop-off "in front of the Seattle Aquarium on the west (southbound) side of Alaskan Way" (aquarium-dropoff). That drop-off is a car loading zone, so it needs a driver or ride-hail.

## Settle before leaving
1. **Call the Seattle Aquarium about the Ocean Pavilion elevator: (206) 693-6139.** Friends of Waterfront Park gives this number for "closure or maintenance of the Ocean Pavilion elevators" (fwp-accessibility). Ask: is it running Saturday morning, which corner is it on, does a double stroller fit? While there, book a timed entry online so you skip the up-to-30-minute line. The Aquarium's main line on its own pages is (206) 386-4300.
2. **Call the Pike Place Market Parking Team: (206) 774-5316** (ppm-parking: "For assistance from our Parking Team"). Ask: are the waterfront elevator at the end of the pergola and the Leland Elevator running Saturday, what are the Leland's hours, and does a double stroller fit both? After 11 pm the number is Market Security, (206) 682-2253 (same page).

## What could not be found
- Any outage or status page for the four waterfront elevators (Market, City, Seattle Center, Aquarium, Friends). There were no news or social reports of an outage this week. Searched: "Ocean Pavilion elevator out of service", "Pike Place Market elevator out of service December 2026", "Overlook Walk closed December 2026".
- Official hours for the Leland, MarketFront and Ocean Pavilion elevators. The Market's 2022 page says garage elevators are available "during garage operating hours".
- Cab sizes of any of these lifts.
- Which corner of the Ocean Pavilion holds the elevator (pins in sources.json are the building's corners from OSM, approximate).
- Any city notice of Alaskan Way or waterfront construction closures this week. seattle.gov/waterfront/construction-updates returned 404; Friends' updates page lists none.
- Lead only, not archived: an SDOT blog of 2024-05-16 (seen in a Tavily snippet) says "Three (3) new elevators", while the city page now lists four.

## Origin side
The story starts at **Westlake Station** (Link 1 Line, Sound Transit). The ST page lists Westlake platforms "Accessible: Yes" (st-westlake). The same page lists the Westlake Center Monorail stop as "Accessible: Unknown". The live lift-alert feed fetched at 23:41 (evidence/st-alerts-feed.json) has no Westlake outage. The current lift outages are Kent Des Moines, Lakewood garage and King Street. OSM gives a 576 m step-free path from the street elevator A1 (4th Ave & Pine St) to the Clock & Sign, with 11 kerbs on the path, all mapped as lowered. OSM has no incline data, and Pike and Pine fall steadily toward the Market. Sound Transit security, call or text 24/7: +1 206-398-5268 (st-westlake).
Question for Mai: "How do you get to the Market: Link to Westlake, a bus, or a car to the Market garage?" If she drives, the garage has disabled parking "on each level near the elevators" (ppm-parking), and the walk starts at the garage.
The return trip matters too. The Aquarium closes at 6 pm. OSM's (unverified) Leland hours end at 5 pm. The Overlook Walk closes at 10 pm and the garage at 2 am.

## What OSM says along the step-free way
- Steps nearby that the route avoids: the Pike Street Hillclimb, the Salish Steps, a 68 m flight on the Overlook Walk (way 1233130036) and the garage's south stair tower.
- Lifts mapped: Leland Elevator (node 4839184531, wheelchair=yes, hours 08:00-17:00); garage south (waterfront) elevator (node 8035332737, no tags); Skybridge elevator (node 825293170, hours 08:00-17:00). Not mapped: the MarketFront elevator and the Ocean Pavilion elevator.
- Kerbs: Western Ave at Pike, lowered with tactile paving on both sides. Alaskan Way at Pike, lowered with tactile paving on both sides. The bike path and two driveway crossings in the gap have no kerb tags.
- Levels are not modelled. The Overlook Walk bridge (layer 1) meets street-level ways near the garage. With the elevators removed, OSM still finds a 680 m path south along Western Ave and down a private driveway near Union St. That path should not be trusted.
- No incline, width or surface-condition data on the route.

## Key coordinates (lng, lat; OSM)
| Point | lng | lat | Source |
|---|---|---|---|
| Public Market Clock & Sign (start) | -122.34066 | 47.60854 | node 4217400413 |
| Leland Elevator | -122.34114 | 47.60870 | node 4839184531 |
| Western Ave crossing at Pike St | -122.34120 | 47.60845 | node 5320774789 |
| Garage waterfront elevator (end of pergola) | -122.34218 | 47.60850 | node 8035332737 |
| Alaskan Way crossing, east kerb | -122.34200 | 47.60800 | node 10858096699 |
| Alaskan Way crossing, west kerb | -122.34220 | 47.60791 | node 10858096698 |
| Aquarium Pier 59 main entrance (deadline place) | -122.34212 | 47.60735 | node 3717470484 |
| Ocean Pavilion (centre; elevator not mapped) | -122.34290 | 47.60818 | way 1256939021 |
| Overlook Walk (named segment) | -122.34275 | 47.60861 | way 1256939008 |
| MarketFront | -122.34291 | 47.60949 | way 184870424 |
| Pier 62 (holiday market, firepits) | -122.34452 | 47.60844 | way 57391649 |
| Westlake Station street elevator A1 (origin) | -122.33654 | 47.61192 | node 3397455479 |
