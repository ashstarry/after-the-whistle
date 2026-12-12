# Airport case handoff

Mira reaches the gate at 11:10 pm Saturday, December 12, 2026. With the example settings she reaches the platform at 12:05 am, one minute before the last northbound train. Her hotel walk appears under **Preview Westlake at the platform**. The card always includes it.

## What needs the lead’s attention

- The engine updates arrival after every timed move. The checker requires a deadline wait to be the last active leg and a gap of at most 60 m between adjacent legs. The default branch ends with a platform wait and the real departing train animation. Enabling `preview` replaces only that wait with two map-only, zero-clock moves, `link` and finally `hotel`. Their zero values exclude them from the train clock. The ride takes 39 minutes and the walk takes an estimated 4 or 7 minutes plus waits. Their scenes and the phone plan give the actual context.
- To inspect the downtown route, turn the preview on and pause at +55 with the defaults. It jumps to the hotel at platform arrival, even on a miss. A successful departure returns the marker to the train animation. The text plan currently prints zero minutes for previews. For a continuous trip after the deadline, the stage and checker owners would need to support a separate onward itinerary, hide its clock labels, and show it only after a successful ride. I left the preview opt-in to preserve normal playback. Check the height of the seven controls on a small screen.
- The 1 am figure describes service generally. It is unsafe to read it as a departure from this platform. The Port and Sound Transit describe different scopes for Prospect. Neither expressly refuses the trip or promises luggage handling. “No confirmed help” describes the gap in these pages. The Port operates the walkway and Sound Transit operates the lifts. Neither is shown as a guaranteed suitcase escort.
- The aircraft door, carousel, staff meeting, and late hotel welcome are illustrative. C1 is marked wheelchair accessible, but lift location and overnight operation are unconfirmed. Neither the hotel door nor an escort to it is verified. The requested art brief is in `art/briefs/airport.md`, inside the project’s ignored art folder. The picture maker owns the images. I did not render or edit them.
- No live queries, new alerts or independently surveyed paths. I checked the archived pages and data offline. The bridge conflict is within the same Port page. The 597 archive displayed Friday, December 11. The hours table groups weekdays and Saturday, so times are labelled Friday and Saturday needs checking. The taxi is by request, with no fare or wait estimate.

## Geometry and evidence

`build.py` refreshes geometry in the existing, hand-authored case. It uses Python’s standard library and the two local OpenStreetMap extracts (© OpenStreetMap contributors, ODbL). It reconstructs node positions from inline way geometry, filters inaccessible nodes and ways, and runs Dijkstra on footways, paths and pedestrian ways. Airport levels stay separate. Bridges are needed here. No roads, steps, wheelchair=no, private ways, access=no or foot=no. Downtown excludes indoor paths and other layers. The exact path coordinates match the researcher’s saved paths for Skybridge 6 and C1.

| Stretch | Length | Mapped details and limitations |
|---|---:|---|
| Aircraft door to baggage claim | 81.7 m sketch | No connected public path from the private jet bridge. The D3 jet bridge endpoint and terminal lift stand in for the fictional gate and carousel. No distance or access inference. |
| Terminal lift to Skybridge 6 | 28.8 m | Lift 11107919128, mapped on levels 3–6. The baggage claim level and carousel connection need checking. The path starts on level four. |
| Skybridge 6 to station entrance | 292.7 m | Includes the bridge and asphalt garage path. The Port’s 2019 figure is 950 ft, about 290 m. No recorded kerbs, crossings or lifts here. |
| Entrance to south lift | 33.8 m | Via level four to 7722076237. |
| Lift failure detour | 60.6 m | Retrace from the south lift to the junction, then to 7722076252. |
| South or north lift to boarding side | 5.4 or 5.3 m | Level five paths to the northbound side of the mapped platform. The train stop marker sits between their latitudes on the track. |
| Train animation | 1,911.8 m | North from stop 405102726 along ways 34746781 and 165240081. Only the airport departure animates. |
| Link preview to C1 | 19,422.8 m sketch | Schematic join between the airport rail extract and way 1500859748 downtown, then a straight connector from stop 3762229908 to C1. No verified intermediate track, indoor Westlake path or lift hours. No distance-based ride time. |
| Exit C1 to Olive Way | 186.9 m | One signalised crossing of 4th at Pine, node 10707424081, both kerbs lowered, no audible signal or tactile paving recorded as present. No lift on this sidewalk route. Endpoint 10698253634 is 17.3 m from the hotel reference point. That offset is not a measured distance to the door. |

All routed footways have no recorded incline. Apart from 4th Avenue, no kerbs or crossing nodes are recorded on them. The two sketches have unknown kerbs, crossings, grades and vertical connections. The garage and hotel routes are mapped, not surveyed. Plaza ownership is unverified. Lift failure is a scenario. The airport and station outlines use ways 23772634 and 54139654, the hotel 331163045. City marker at Westlake C1, airport camera over the garage, `far` true. Pins are topic anchors. In particular the taxi pin marks Skybridge 5, not an exact curb position. No crowd or live outage markers.

## Timing choices

- Fictional solo traveller Mira, 29, has one checked case she cannot tow. Main terminal assumed. An N or S arrival needs its own estimate. The airline trip and suitcase collection share one estimate. The plan assumes she arranges bag assistance at both ends and aboard. Pickup time starts after collection. Overlapping waits are excluded.
- Gate at 11:10 pm puts the final three departures at +24, +40 and +56, from page 24 of the Saturday timetable toward Lynnwood, columns 3 and 10 for the airport and Westlake. The 11:18 pm departure is too early even at the minimum settings. The last train crosses midnight into December 13. The cart closes at +50. This does not itself end the trip. The scheduled ride from 12:06 to 12:45 takes 39 minutes.
- All range limits and defaults are guesses in minutes. Chair 10–60, default 25. Chair return through suitcase collection 5–35, default 13. Wait for Prospect 0–30, default 5. Each lift including its short connecting path 1–10, default 2, applied twice. The first platform lift works by default. Failure is discovered on arrival at it. The second lift is assumed available, with the same allowance. No separate estimates for fares, door closing, crowds, boarding or finding staff.
- The two example speeds are 0.8 m/s steady (default) and 0.5 m/s unhurried. Round each segment up to whole minutes. Garage 7 or 10, first lift approach 1 or 2, detour 2 or 3. Hotel 4 or 7 before crossing waits. The 29 m and 5 m paths are inside the lift allowances. The default total is 25 + 13 + 5 + 2 + 7 + 1 + 2 = 55. The engine counts zero slack as tight. Under five minutes is tight, with no boarding buffer. Clock display 65 minutes at 1.1 simulated minutes per second. The stage stretches for longer waits.
- Ten source records. The timetable points to the existing text companion of the PDF because the checker reads UTF-8. The URL, read times, publishers and quotes come from the supplied records. Short titles, findings, reread questions and pins are editorial. The Port wheelchair page also supplies the Prospect ticket-counter quote. The directions page supplies midnight and Security. Sound Transit’s Prospect page also covers level boarding, wheelchair spaces and bus ramps or lifts. The Port distance entry anchors the mapped 293 m finding. The exact geometry comes from OSM. One bridge record keeps both contradictory quotes in the same scene. Only the Prospect wait answer changes a dial.
- The art assumes warm night light after rain, the portrait styling, one upright case, and a fictional clerk greeting Mira. These are illustration choices only.

## Verify from the project root

The checker exited 0. The engine checks below compare 5,508 pairs of settings. Chair waits of 20, 25 and 27 minutes give six minutes spare, one spare and one late. A failed first lift costs two minutes at steady pace and turns the default into a miss. Unhurried misses by three minutes. I did not run a browser or contact the agencies.

```sh
app/.venv/bin/python app/data/cases/airport/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/airport
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,whereAt} from './app/web/engine.js'
const data = JSON.parse(readFileSync('app/data/cases/airport/case.json','utf8'))
const examples = [
  [{},55,'tight',56], [{chair:26},56,'tight',56],
  [{chair:27},57,'miss'], [{chair:20},50,'ok',56],
  [{chair:10},40,'ok',40], [{pickup:7},57,'miss'],
  [{lift:false},57,'miss'], [{pace:'unhurried'},59,'miss']
]
for (const [state,t,result,train] of examples) {
  const p=plan(data,state)
  assert.deepEqual([p.arrive,p.verdict.state,p.departures.find(x=>x.state==='yours')?.t],[t,result,train])
  assert.equal(whereAt(data,p,train ? train+0.2 : t+1).riding,Boolean(train))
  console.log(state,t,p.slack,result)
}
let count=0
for (const pace of ['steady','unhurried']) for(const lift of [true,false])
for(let chair=10;chair<=60;chair++) for(const pickup of [0,5,30])
for(const bag of [5,13,35]) for(const liftTime of [1,2,10]) {
  const s={pace,lift,chair,pickup,bag,liftTime}
  const p=plan(data,s), q=plan(data,{...s,preview:true})
  assert.deepEqual(q.verdict,p.verdict)
  assert.deepEqual(q.departures,p.departures)
  assert.equal(q.legs.at(-1).id,'hotel')
  assert.equal(p.legs.at(-1).id,'platform')
  assert.equal(p.legs.some(x=>x.id==='detour'),!lift)
  assert.equal(p.arrive,chair+bag+pickup+2*liftTime+(pace==='steady'?8:12)+(lift?0:pace==='steady'?2:3))
  count++
}
console.log(count,'pairs checked')
JS
```

## Copy for review

The list below gives the case lines for the lead to review. Repeated strings appear once. Archived quotations, publisher names, machine fields and dial values are omitted. The checker verifies the quotations and phone numbers against local evidence.

### Title

- L4 — Can I make the last train with my chair and my bag?

### Summary

- L5 — Sea-Tac to Westlake and the Mayflower Park Hotel

### Persona

- L7 — Mira
- L8 — Mira travels alone in a power chair
- L11 — I’m Mira. I’m 29 and I’m flying to Seattle on my own.
- L12 — Say we reach the gate at 11:10 pm on Saturday.
- L13 — I need my power chair back at the plane. Then I’ve got a suitcase I can’t tow while I drive.
- L14 — Can I still get to my hotel by train tonight?

### Trip

- L21 — Flight
- L22 — Sea-Tac, Saturday, December 12, 2026. At the gate at 11:10 pm in this example.
- L25 — Train
- L26 — 1 Line toward Lynnwood. Last train from SeaTac/Airport at 12:06 am, Westlake at 12:45 am.
- L29 — Hotel
- L30 — Westlake Exit C1 to the Mayflower Park Hotel, 405 Olive Way.
- L33 — Suitcase
- L34 — The timing assumes you arrange help with the bag at both ends.

### Place

- L38 — Westlake

### Clock

- L49 — the plane reaches the gate

### Owners

- L56 — Airline staff
- L60 — Port of Seattle
- L64 — Sound Transit
- L68 — Hotel staff
- L72 — No confirmed help

### Dials

- L79 — Wait for my chair
- L89 — From chair return to suitcase
- L99 — Wait for Prospect
- L109 — My pace
- L113 — Steady
- L117 — Unhurried
- L126 — Each lift and short path
- L136 — First platform lift works
- L142 — Preview Westlake at the platform

### Legs

- L152 — At the aircraft door
- L158 — The plane is here. Where’s my chair?
- L159 — It’s 11:10 pm in this example. The rule says your chair should be among the first items unloaded. How many minutes does “timely” mean?
- L169 — 56 min
- L170 — from the gate to the last train
- L173 — Ask the crew to tell you as soon as your chair is off the plane.
- L182 — Collect the suitcase
- L183 — With airline staff
- L189 — Who comes with you past the carousel?
- L190 — The Port says airline help covers baggage claim and ground transportation. It doesn’t say whether that includes the train. The line to baggage claim is a sketch.
- L200 — 1 bag
- L201 — you can’t tow while driving
- L204 — Before you fly, ask your airline exactly where their help ends.
- L216 — Meet at baggage claim
- L217 — Waiting with my bag
- L223 — You need someone to take the handle.
- L224 — The Port describes Prospect helping people get to the ticket counter. Sound Transit says you can book help between the terminal and Link until 1:30 am. Neither promises to take your bag.
- L239 — 206-246-1550
- L240 — Prospect Airport Services
- L243 — Call ahead and agree on a meeting place and who will take your suitcase to the train.
- L251 — Lift to Skybridge 6
- L252 — Up to the garage level
- L258 — One level up to Skybridge 6.
- L259 — You need a lift from baggage claim to the fourth floor. OpenStreetMap shows a lift near the bridge, but we couldn’t confirm which one serves your carousel.
- L269 — 29 m
- L270 — mapped from the lift to the bridge
- L273 — Ask at baggage claim which lift opens onto the skybridge level.
- L303 — Across the garage
- L304 — Skybridge 6 to Link
- L314 — Who takes your suitcase the next 293 metres?
- L315 — The free cart stops at midnight, six minutes before the last train. The Port doesn’t say if it can carry your bag while you drive alongside. OpenStreetMap shows no steps, but we haven’t checked the route in person.
- L330 — 293 m
- L331 — Skybridge 6 to the station entrance
- L334 — 0.8 m/s
- L335 — steady pace in this example
- L338 — 0.5 m/s
- L339 — unhurried pace
- L342 — Confirm bag help before you leave the carousel.
- L373 — Find the platform lift
- L374 — On the mezzanine
- L384 — The Port says 1 am. Your last train leaves at 12:06 am.
- L385 — The Port gives general service hours. Sound Transit lists departures from this platform. If you arrive at 12:30 am expecting a train, you’ve missed it.
- L400 — 12:06 am
- L401 — last departure from SeaTac/Airport
- L404 — 12:45 am
- L405 — arrival at Westlake
- L408 — Take the lift to the platform for Lynnwood.
- L435 — Try the other lift
- L436 — Back across the mezzanine
- L446 — What if the first lift is out?
- L447 — In this example the south lift fails. OpenStreetMap shows a second lift at the north end, back past the entrance.
- L457 — 61 m
- L458 — between the two lifts on mapped paths
- L461 — Call or text Security at 206-398-5268 to check the other lift.
- L498 — Up to the platform
- L499 — South lift
- L505 — One more lift before you board.
- L506 — The lift takes you from the mezzanine to the platform. The train floor is level with the platform, so you can roll aboard in your own chair.
- L516 — 2 spaces
- L517 — for mobility devices in each car
- L520 — Agree on who will help you get the bag aboard.
- L548 — Up by the north lift
- L549 — North lift
- L555 — The other lift takes you up.
- L556 — This route assumes the north lift is working. You can roll straight onto a Link train from the platform.
- L566 — Level boarding
- L567 — at all Link stations
- L570 — Check that you and the suitcase can board together.
- L597 — On the platform
- L598 — At SeaTac/Airport
- L604 — What if the train has gone?
- L605 — Night Bus 597 stops at Bay 2 across Pacific Highway South. The Port gives two answers about the bridge. Friday’s timetable shows a 12:26 am bus to 3rd and Pine, arriving at 12:59 am.
- L620 — 12:56 am
- L621 — next bus on Friday’s page
- L624 — 206-708-6504
- L625 — SP Plus wheelchair taxi
- L628 — Check Saturday’s times and ask Security at 206-398-5268 if the bridge and street lift are open.
- L640 — Westlake preview · outside the clock
- L641 — On the 1 Line
- L647 — If you catch the last train
- L648 — It takes 39 minutes to Westlake. The clock stops at the airport platform, so this preview adds no time to the verdict. The line between the two stations is a sketch.
- L659 — Westlake on the last train
- L662 — Check which lifts reach the street at 3rd and Pine that night.
- L779 — Hotel preview · outside the clock
- L780 — From Westlake Exit C1
- L786 — Who meets you at 3rd and Pine?
- L787 — If the street lift at Exit C1 is open, you still need someone to take your bag. OpenStreetMap shows a path across 4th Avenue to the Olive Way side of the Mayflower Park Hotel. The door isn’t mapped.
- L797 — 187 m
- L798 — mapped from Exit C1, outside the train clock
- L801 — 1 crossing
- L802 — with signals and two lowered kerbs
- L805 — 4 or 7 min
- L806 — at 0.8 or 0.5 m/s, before any wait to cross
- L809 — Ask the hotel to meet you at the exit and confirm the step-free night entrance.

### Deadline

- L866 — last train to Westlake at 12:06 am

### Departures

- L872 — 11:34 pm
- L876 — 11:50 pm
- L880 — Last train 12:06 am

### Verdict

- L888 — In time for the train
- L889 — {slack} min to spare
- L890 — You reach the platform {arrive} minutes after the plane gets in. This assumes someone takes your suitcase.
- L893 — Just in time for 12:06 am
- L895 — That’s the margin at the platform. An extra wait for your chair or your bag could cost you the train.
- L898 — Missed the 12:06 am train
- L899 — by {late} min
- L900 — Night Bus 597 stops at Bay 2. Check Saturday’s times and the street lift. The Port says the bridge is both open 24/7 and closed until 4 am. For a wheelchair taxi call SP Plus at 206-708-6504.

### Sources

- L906 — Returning a wheelchair at the plane
- L912 — The rule says “timely” but gives no minutes.
- L915 — Where and how soon must a checked wheelchair be returned under section 382.125(c) and (d)?
- L919 — When will my chair be back?
- L920 — No minutes in the rule
- L925 — Wheelchair and Mobility Services
- L931 — The airline helps to baggage claim. The Port describes Prospect helping people reach ticketing.
- L934 — How far does airline help go for arrivals, and does the Port mention Prospect taking a passenger from baggage claim to Link?
- L938 — Airline help to baggage claim
- L939 — Does it reach Link?
- L945 — Transit accessibility
- L951 — Sound Transit says to book Prospect between the terminal and Link, with service until 1:30 am.
- L954 — Which way does Prospect travel, how late, and does it promise help with luggage or give a pickup time?
- L958 — Prospect until 1:30 am
- L959 — Arrange in advance
- L965 — Getting to Link from baggage claim
- L971 — Go up to the fourth floor. The free cart stops at midnight.
- L974 — How do you get from baggage claim to Link, when does the cart stop, and how do you reach Security?
- L978 — Cart stops at midnight
- L979 — Skybridge to the garage
- L984 — The walkway to Link, October 2019
- L990 — The Port puts the terminal about 950 feet from the station.
- L993 — How far is the terminal from the Link station and where does the shuttle stop?
- L997 — 293 m mapped
- L998 — No confirmed bag help
- L1003 — Bicycle Resources
- L1009 — The same page says the bridge is open 24/7 and closed from midnight to 4 am.
- L1012 — Does the page give conflicting hours for the pedestrian bridge over Pacific Highway South?
- L1016 — Is the bridge open?
- L1017 — Two answers on one page
- L1022 — Night Bus 597
- L1028 — Friday’s timetable shows Bay 2 at 12:26 am and 3rd and Pine at 12:59 am. Check Saturday.
- L1031 — For Saturday night, when do buses from International Blvd and S 176th St Bay 2 reach 3rd Ave and Pine St?
- L1036 — Bay 2 across the bridge
- L1041 — Wheelchair taxis
- L1047 — Ask SP Plus for pickup by Door 10 or Door 22 on the baggage claim level.
- L1050 — Which number and curbside doors does the airport list for a wheelchair taxi?
- L1054 — Wheelchair taxi
- L1055 — Request Door 22 by Skybridge 5
- L1060 — Sound Transit Link Light Rail
- L1066 — The Port says Link runs until 1 am on Saturdays.
- L1069 — What end time does the Port give for Saturday Link service, and is it a departure from the airport?
- L1073 — Until 1 am
- L1074 — Port service hours
- L1080 — 1 Line Saturday timetable, page 24
- L1086 — Last train from SeaTac/Airport at 12:06 am. Westlake at 12:45 am.
- L1089 — In the Saturday table toward Lynnwood, what are the last three SeaTac/Airport departures and the last Westlake arrival?
- L1093 — Last train at 12:06 am
- L1094 — SeaTac/Airport to Westlake

### Findings

- L1102 — from Skybridge 6 to Link with no confirmed bag help
- L1106 — 2 pages
- L1107 — give different times. The Port says 1 am. Your last train leaves at 12:06 am.
- L1111 — No time
- L1112 — given for your chair’s return beyond “timely”

### Before

- L1119 — Call Prospect Airport Services, 206-246-1550.
- L1120 — Can someone meet you at baggage claim late on Saturday and take your bag to the platform? Ask how long you’ll wait and whether the cart can take just your bag.
- L1125 — Call or text Sound Transit Security, 206-398-5268.
- L1126 — Ask about the lifts at SeaTac/Airport and Westlake Exit C1. After the last train, can you cross the bridge and use the street lift to Bay 2? Security takes calls all night.

### Unknowns

- L1132 — When will my chair be back at the aircraft door?
- L1133 — Ask the airline. The rule gives no number of minutes.
- L1136 — Will anyone take the suitcase from the carousel to the train?
- L1137 — Book ahead with Prospect and ask how long you might wait. The cart stops at midnight.
- L1140 — Can I get to Night Bus 597 after midnight?
- L1141 — The Port says the bridge is open 24/7 and also closed from midnight to 4 am. Check the bridge and lift with Security.
- L1144 — When does the bus leave on Saturday night?
- L1145 — Friday’s page shows buses every 30 minutes from Bay 2, starting at 12:26, 12:56 and 1:26 am. Confirm Saturday with Sound Transit.
- L1148 — Is the street lift at Exit C1 available that late?
- L1149 — Ask Sound Transit. The map marks C1 as wheelchair accessible but gives no lift hours.
- L1152 — Who can help me from 3rd and Pine to the hotel?
- L1156 — Will I need a ramp or a lift on the bus?
- L1157 — Sound Transit says ST Express buses have one or the other. Ask the driver to put it down.

### Origin

- L1161 — Will your airline return your chair at the aircraft door, and which concourse do you land at?
- L1162 — Sea-Tac
- L1166 — Main terminal
- L1168 — Book airline help through baggage claim before you fly.
- L1169 — Ask which lift takes you from your carousel to Skybridge 6.
- L1174 — N or S gates
- L1176 — Check the underground train and lifts with the airline.
- L1177 — Allow for the transfer when you set the time to collect your bag.
- L1182 — I don’t know my gate yet
- L1184 — Ask the airline where you’ll pick up your chair and how you’ll reach baggage claim.
- L1189 — The clock starts when the plane reaches the gate. The example assumes a main terminal arrival.
- L1190 — Tell the airline if you want your chair at baggage claim instead.

### Card

- L1194 — My Saturday night at Sea-Tac
- L1198 — I’ll ask for my chair at the aircraft door and airline help to baggage claim.
- L1202 — I’ll arrange help with my bag before I fly. Prospect takes advance calls at 206-246-1550.
- L1206 — Lift to floor four, then Skybridge 6 and the garage walkway. The cart stops at midnight.
- L1210 — Lift to the 1 Line toward Lynnwood. Last train at 12:06 am. Westlake at 12:45 am.
- L1214 — I’ll check the street lift at Westlake Exit C1 and ask the hotel to meet me there. It’s about 187 m to 405 Olive Way.
- L1218 — If I miss the train, check Night Bus 597 at International Blvd and S 176th St, Bay 2. The Port gives conflicting bridge hours. Check the street lift and Saturday’s times too.
- L1222 — For a wheelchair taxi, call SP Plus at 206-708-6504. Request baggage claim pickup by Skybridge 2, Door 10, or Skybridge 5, Door 22.
- L1226 — Call Sound Transit Security
- L1229 — Everyone deserves to get all the way to the door.

### Script

- L1235 — I’m flying into Sea-Tac late on Saturday, December 12. I use a power chair and I can’t tow my suitcase. My last train leaves at 12:06 am.
- L1238 — Can I book someone to meet me at baggage claim and take my suitcase all the way to the Link platform?
- L1241 — Once I have my bag, how many minutes should I expect to wait for you?
- L1245 — Where exactly should we meet if my plane gets in late?
- L1248 — Can the cart take just my suitcase while I drive alongside?

### Map

- L1690 — SeaTac/Airport
- L1691 — 1 Line to Westlake
- L1707 — Mayflower Park Hotel
- L1708 — 405 Olive Way
- L1715 — On the 1 Line to Westlake

### Art brief

Warm picture-book gouache after rain. Match the airport portrait in all three scenes. Mira is 29, with a black bob, a persimmon jacket and headphones around her neck. Keep her power chair’s headrest and joystick consistent. No text, numbers, logos or signs.

**Hero** — At the aircraft door at Sea-Tac, Mira has just got her chair back. She looks along the jet bridge toward the warm light of the main terminal, a small hopeful smile on her face. The checked bag is still downstairs.

**Gap** — Look down the long asphalt walkway on level four of the parking garage, from Skybridge 6 toward the elevated Link station. Repeating pools of light lead past parked cars. Mira is small at the near end, paused beside her upright suitcase, one hand on the joystick.

**Arrive** — On the Olive Way side of the Mayflower Park Hotel, the night clerk steps out to meet Mira and takes the suitcase handle. Frame their shared smile in the light spilling onto the wet pavement. Keep the threshold out of view. The exact entrance is unknown.
