# Case "airport": late flight into Sea-Tac, Link 1 Line to Westlake, hotel door

Researched Fri 2026-12-11, 23:40-23:56 PST. Every page is archived in `evidence/` (see `evidence/MANIFEST.tsv`); quotes in `sources.json` were checked word for word against those copies.

## The trip
Saturday night, Dec 12 (the same timetable covers Mon-Sat nights). A late flight lands at Sea-Tac. She gets her own power chair back at the aircraft door, collects one checked suitcase at baggage claim, takes a lift up to the skybridge level, crosses Skybridge 6, goes 293 m along the level-4 garage walkway to SeaTac/Airport Station, takes a lift up to the platform and rides the 1 Line 39 minutes to Westlake. Then she takes the street lift at Exit C1 (3rd Ave & Pine St) and covers 187 m on city sidewalks to the Mayflower Park Hotel (405 Olive Way). Symphony was considered and set aside (see "Symphony" below). The map's main area is Westlake.

## Traveller (fictional)
Mira, 29, travels alone and uses a power wheelchair. She has one checked suitcase she cannot tow while driving her chair.

## Her question
"If my flight lands at 11, can I still get to my hotel tonight on my own by train?"

## Chain of stretches (owner, evidence)
1. Aircraft door to baggage claim: the **airline**. The law says her chair must come back "timely" and "as close as possible to the door of the aircraft" (`ecfr-chair`). The Port says airlines help "From arrival gates to the baggage claim and ground transportation locations" (`port-wheelchair`).
2. Baggage claim, up one level, across Skybridge 6, then the garage walkway to the station mezzanine: the **Port of Seattle** (terminal, skybridge, garage). The Port says 950 ft (`port-distance`); OSM gives 293 m. Help on this stretch:
   - free Train-to-Plane cart, 5 a.m. to midnight (`port-cart`, `port-cart-skybridge`);
   - Prospect wheelchair service, whose reach the Port and Sound Transit describe differently (`port-prospect-ticketing`, `port-faq-prospect`, `st-prospect`).
3. Mezzanine lift up to the platform, then the 1 Line to Westlake: **Sound Transit**. Boarding is level and each car has two wheelchair spaces (`st-boarding`). The last Saturday train leaves SeaTac/Airport at 12:06 a.m. and reaches Westlake at 12:45 a.m. (`st-1line-pdf`, `st-1line`). The live feed at 23:40 shows no lift alerts at SeaTac/Airport, Westlake or Symphony (`st-alerts`).
4. Westlake platform to mezzanine to the street lift at Exit C1 or C2: **Sound Transit**. An old, expired alert confirms C2 has a street elevator (`st-westlake-c2`). The station page lists no lifts or exits (`st-westlake`).
5. Exit C1 to the hotel door, 187 m: **City of Seattle sidewalks** (one stretch is OSM's "Westlake Center Plaza", owner not checked). Nobody escorts her here, at about 12:50 a.m.
6. Hotel door to room: **Mayflower Park Hotel**. The rooms have roll-in showers (`mayflower-room`). The door is described nowhere (`mayflower-statement`).

## The gap (nobody's stretch)
From the baggage carousel to the Link platform after about 11:30 pm:
- The airline's help ends at "baggage claim and ground transportation locations". No page says whether the Link station counts.
- The Port's cart stops at midnight. One Port page says it runs only "from the Link light rail station to the center of the garage" (`port-cart`); another says it loads "near the entrance to the skybridge to the main terminal" (`port-cart-skybridge`); a 2019 Port post places it "just south of the blue elevators next to the terminal". A cart moves people and bags. No page says what it does for someone who stays in her own power chair.
- Prospect: the Port says it helps "travelers reaching the ticket counter" (`port-prospect-ticketing`). Sound Transit says Prospect covers "between SeaTac/Airport Station ... and the terminal" until 1:30 a.m. if called in advance (`st-prospect`). The question is which page Prospect will act on for an arriving passenger heading to the train.

Second, smaller gap: 187 m from Westlake Exit C1 to the hotel at about 12:50 a.m. OSM has one signalised crossing of 4th Ave, both kerbs mapped as lowered. Nobody's help covers it.

## The clashes (official pages that disagree right now)
1. **Train hours.** The Port says "Link Light Rail service runs from 5 a.m. to 1 a.m. on Monday through Saturday and 6 a.m. to midnight on Sundays" (`port-link-hours`). Sound Transit's timetable says Saturday is "5 a.m.–midnight" and Sunday "6 a.m.–11 p.m." (`st-1line-pdf`). The last Saturday train leaves SeaTac at 12:06 a.m. and the last Sunday one at 11:18 p.m. Someone trusting the Port would plan for about an hour that does not exist.
2. **The bridge to the night bus.** One Port page says both "The bridge is open 24/7" and "the pedestrian bridge across Pacific Highway South is closed between midnight and 4 a.m." (`port-bridge-closed`). Sound Transit says "open 24 hours a day" (`st-seatac`). A 2026 blog comment quotes an older Port wording, "closed from midnight to 4 a.m.", for the bridge itself.
3. **Which side the street lift is on.** The Port bus page says "the elevator or stairs on the west side of the station" (`port-bus-west`). The Port bicycle page says the elevator is "northeast of the intersection". OSM maps only one street lift, on the east side next to Bay 2.
4. **Station pages and lifts.** Sound Transit says "elevator locations, can be found on the station web pages" (`st-layout-claim`). The three station pages read tonight list none and only say "Accessible: Yes", with no date. The Westlake Monorail stop says "Accessible: Unknown" (`st-westlake`).
5. **Hotel.** The room page says the accessibility statement "outlines all of our hotel's accessible features". The statement covers only the website (`mayflower-room`, `mayflower-statement`).

## The unknown number and the deadline
- **Unknown:** how long after the plane reaches the gate her own power chair is back at the aircraft door. The law says "timely" and "among the first items retrieved" (`ecfr-chair`) and gives no minutes. No airline page was found that publishes one. This should be a dial (`unknown: true`), for example 10 to 60 min with 25 as the default guess. Second unknown, also a dial: the wait for Prospect at that hour.
- **Deadline:** the last 1 Line train north leaves SeaTac/Airport at **12:06 a.m.** on Saturday night (`st-1line-pdf`; page 24 of the PDF, valid Sept. 30, 2026 – March 26, 2027). Earlier trains leave at 11:34 and 11:50 p.m., every 16 min after 11 p.m. A softer deadline is **midnight**, when the cart stops (`port-cart`).
- Example only, every number a dial (gate at 11:00 pm):
  - 25 min for the chair;
  - 10 min to baggage claim;
  - 10 min for the bag;
  - 8 min to the platform (Port: "seven to nine minute walk from the Alaska Airlines baggage claim");
  - she would be on the platform at 11:53 pm, 13 min before the last train.

## Fallback if she misses 12:06 a.m.
1. **Night Bus 597** (Sound Transit, lift-equipped ST Express). It stops at International Blvd & S 176th St Bay 2. On the page tonight it leaves at 12:26, 12:56, 1:26 a.m. and every 30 min after, reaching 3rd Ave & Pine St at 12:59 and 1:29 a.m., right at Westlake Exit C1 (`st-597`, `st-nightbus-blog`, `port-597`). The catches:
   - Bay 2 is across Pacific Highway South, by way of the bridge a Port paragraph says is closed from midnight to 4 a.m., and a single street lift with a history of outages (`stb-seatac-elevator`; whether its planned twin opened is not confirmed);
   - the schedule read was the one shown for Fri 2026-12-11; the hours table lists "Weekday and Saturday" together.
2. **Wheelchair-accessible taxi** through SP Plus Taxi Service, (206) 708-6504 (`port-taxi`). Curbside pickup on the Baggage Claim level by Skybridge 2 (Door 10) or Skybridge 5 (Door 22). No wait time or fare is published.

## Two things to settle before leaving
1. **Call Prospect Airport Services, (206) 246-1550** (number on `st-prospect` and `port-wheelchair`). Ask:
   - Will someone meet an arriving passenger at baggage claim at about 11:30 pm Saturday and go with her and her suitcase to the Link platform?
   - How long is the wait at that hour?
   - Will the Train-to-Plane cart carry her suitcase while she drives alongside?
2. **Call or text Sound Transit Security, (206) 398-5268, 24/7** (number on `port-directions`, the Port's Link page). Ask:
   - After the last train, are the bridge over Pacific Highway South and the street lift to Bay 2 open, so she can reach Night Bus 597?
   - Is any SeaTac/Airport or Westlake lift out tonight?
   Sound Transit's accessibility line, 1-800-201-4900, is answered only Monday to Friday, 8 a.m. to 6 p.m., so it cannot be reached before a Saturday trip.

Optional: the Mayflower Park Hotel, 206.623.8700 (hotel site; also on OSM). Ask which door is step-free after 1 a.m. and whether someone will open it.

## Symphony (why not)
- Symphony shows no alerts tonight and lists no lifts (`st-symphony`).
- A 2023 news report says its 3rd Ave street lifts (Exit A2) run through Benaroya Hall and open only around concert times, and that the Exit C (Seneca St) lift had a long outage (`urbanist-benaroya`). Its 2026 status could not be confirmed, so treat it as a lead.
- Westlake has two street-lift exits mapped at 3rd & Pine (C1, C2) and one at 5th & Pine (A1). Westlake is also a timetable key stop, so its times are printed.

## What OSM says (osm.json = downtown, osm-airport.json = airport; routes in osm-routes.json)
**Downtown:**
- Exit C1 to the hotel's Olive Way side is 187 m (C2: 201 m; the A1 lift: 191 m) on footways: concrete and paving stones, no steps.
- There is one signalised crossing of 4th Ave at Pine, both kerbs `kerb=lowered`, no tactile paving, `traffic_signals:sound=no`.
- No incline is recorded.
- C1 and C2 are tagged `wheelchair=yes`, but OSM has no lift node at either.
- A lift with shop hours (Sa 10:00-22:00) is mapped in an indoor corridor next to C1. It is not the station's, and a router could mistake it for the station lift.
- Entrance B is inside Westlake Center, so it follows the mall's hours, which were not checked.
- The hotel door is not mapped. The route ends 17 m from the snapped point.

**Airport:**
- Skybridge 6 (terminal end) to the station entrance is 293 m on level-4 footways (the garage stretch is asphalt), with no kerbs or steps. This matches the Port's 950 ft.
- The station has two lifts, mezzanine to platform (levels 4-5).
- One street lift is mapped, east of International Blvd at the end of the level-4 bridge, beside Bay 2.
- Not recorded: cart stops, the "center of the garage", which terminal lift reaches baggage claim (level numbering not verified), and lift opening hours.

## What could not be found
- Any published time for the return of a power chair at the aircraft door, or for a Prospect pickup at night.
- Whether the Train-to-Plane cart serves anyone who stays in her own power chair, or carries bags alone.
- Whether the SeaTac street lift and bridge run after the last train. Whether the second SeaTac street lift (contracted for the World Cup) opened.
- Saturday's own 597 timetable (the page showed Friday's date).
- Hours of the Westlake C1/C2 street lifts. Westlake Center mall hours.
- The hotel's step-free door and its night entry. Current status of the Symphony/Benaroya lifts.

## Origin side
The story starts at the aircraft door at Sea-Tac, not at home. The Port says to book airline help before arrival and that airlines handle "From arrival gates to the baggage claim" (`port-wheelchair`). The law makes the aircraft door the default place to return her chair, unless she asks for baggage claim (`ecfr-chair`).

Question for the traveller: "Will your airline bring your chair back to you at the aircraft door, and which concourse do you land at?" The N and S gates need the underground train, which adds lifts and time; this was not researched.

## Key coordinates [lng, lat] (OSM ids)
| Point | lng, lat | Source |
|---|---|---|
| Westlake Exit C1, 3rd Ave & Pine St, north side (main exit) | -122.338384, 47.6110112 | node 2778547420 |
| Westlake Exit C2, south side (street lift per old alert) | -122.338154, 47.6108386 | node 2778547421 |
| Westlake Exit A1 lift, 5th Ave & Pine St | -122.3365408, 47.6119208 | node 3397455479 |
| Westlake station | -122.3361935, 47.6117729 | node 8511481742 |
| Westlake platform stop, to Lynnwood / to Federal Way | -122.3358957, 47.6118801 / -122.3368828, 47.6115534 | nodes 3762229908 / 3401122597 |
| 4th Ave crossing at Pine (signals, kerbs lowered) | -122.3377233, 47.6112988 | node 10707424081 |
| Mayflower Park Hotel, Olive Way side (door not mapped) | -122.3381017, 47.6122694 | way 331163045 |
| 3rd Ave & Pine St bus stop 590 (likely 597 stop; the 597 page lists stops 590 and 430) | -122.3388772, 47.6110749 | node 3633623961 |
| Symphony station (for comparison) | -122.33611, 47.60778 | Wikipedia coords |
| Sea-Tac Skybridge 6, terminal end | -122.30041, 47.4447816 | way 37017724 |
| Terminal lift near Skybridge 6 (levels 3-6) | -122.3006609, 47.4448687 | node 11107919128 |
| SeaTac/Airport station entrance (mezzanine) | -122.2971824, 47.4453102 | node 3401292558 |
| Station lifts to platform | -122.2968946, 47.4451755 / -122.296922, 47.4455831 | nodes 7722076237 / 7722076252 |
| Platform stop, to Lynnwood | -122.2968266, 47.4453482 | node 405102726 |
| Street lift east of Intl Blvd | -122.2960019, 47.445694 | node 682816339 |
| Bay 2, Intl Blvd & S 176th St (597 to Seattle) | -122.29608, 47.4456176 | node 2861419115 |
