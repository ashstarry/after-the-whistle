# Show handoff

Ready for the case reader and timeline. Built `app/data/cases/show/case.json`, `app/data/cases/show/build.py`, and `art/briefs/show.md`. Local inputs are unchanged.

## Decisions for review

- Followed the lead’s Sam brief. Sam is fictional, 34, on forearm crutches after knee surgery, at the show with a sister. The song, singing, shared listening history and wish for an encore are invented character details. No encore or running time is confirmed. The accessible main-floor seat is a request and the exit is unconfirmed. The show page, seating chart and escort terms support the distinction.
- The earlier portrait assignment describes an older couple. Please pair this case with Sam at 34 when assigning the portrait. The case expects `art/show/portrait.jpg`, `hero.jpg` and `gap.jpg` under that same directory. The brief also describes the successful arrival. I did not create image files or use arrival art on an unconditional platform scene that can also end in a miss. Rust and teal clothing, rain, lighting, expressions and gestures are illustration choices. The brief exists locally under the project’s ignored `art/` directory.
- “No one” means that neither organisation offers a staff escort on the sidewalk. The city’s street maintenance responsibilities are outside this claim. Seattle Theatre Group explicitly covers help accessing seats. It does not promise an exit escort. Under 48 hours is best efforts. Security takes calls and texts 24/7. Meeting a person, confirming lift access and getting useful time estimates are requests.
- The old Symphony alert is a Tavily search-index copy at `evidence/tavily/search-westlake-elevator-alerts.json`. It really does contain the Westlake sentence. It is expired, and neither that statement nor the map establishes that other lifts do not exist. Friday’s feed has no Westlake or Columbia City alert. That cannot establish Sunday availability. GoodMaps was not consulted.
- The mall clash is concrete. Its dated list closes Friday, December 18 at 8 pm while the FAQ says 7 pm on Fridays. Sunday is missing in the FAQ. I used the dated Sunday 7 pm closure and ruled out the mall entrance. The two descriptions of the theatre drop-off could refer to the same corner, so they are not marked as a clash. The separate weekend train frequency discrepancy is retained.
- The checker requires every quoted source to live under `evidence/`. Both OSM entries in the supplied index instead point at `osm.json`, and the supplied tag summaries are not literal excerpts. I kept those two as structured records in `map.mappedSources` with numeric node IDs, tags, pins, timestamps, questions and findings, linked via `mapSource`. They do not produce separate live reading rows. The theatre source covers the scope of help on the gap tile. The distance comes from the graph. USGS supplies only elevations. For separate OSM reading rows the evidence owner would need to archive actual excerpts under `evidence/` and the checker would need to distinguish numeric OSM URL IDs from phone numbers. No substitute quotes were attributed to OSM.
- All 19 other supplied sources are in the reader. I added the archived Columbia City stop schedule from the manifest to substantiate arrival independently. The two service-wide pages have no local pin. Location-specific sources have pins, including both home station entries, so reading may zoom out. OneBusAway URLs follow the keyless form in the input. I tested archives only.

## Paths and assumptions

OpenStreetMap contributors, ODbL, snapshot 2026-12-12 07:45:21 UTC. These are horizontal map lengths, rounded to the nearest metre. The graph joins embedded way geometry by node ID and checks both ways and nodes. It accepts public outdoor ground-level footways, pedestrian ways and paths, excludes steps, wheelchair=no, foot=no, private or closed access, tunnels, indoor links and bridges, and treats the remaining edges as bidirectional. Dijkstra gives the shortest distances on that graph. No outdoor step fallback was needed. Crossing counts refer to crossing ways. Separate crossing nodes on sidewalks are recorded independently.

| Segment | Map length | Kerbs, crossings, inclines and lifts |
|---|---:|---|
| Hall to sidewalk | 49.1 m illustrated | Theatre centre through approximate Pine at 9th corner, then 11.3 m to nearest sidewalk node. No interior graph. No lift at the Paramount. |
| Door snap to A1 at 5th | 518 m | 10 lowered kerbs, 5 signalised crossings, 2 additional service-drive crossing nodes without separate kerb records, no incline tags. Lift node 3397455479 at end. |
| A1 to C1 at 3rd | 192 m | 4 lowered kerbs, 2 signalised crossings, no incline tags. Starts at failed A1, no lift used on sidewalk. C1 node 2778547420 has wheelchair=yes. |
| Door snap straight to C2 at 3rd, comparison only | 667 m | 12 lowered kerbs, 6 signalised crossings, 5 standalone crossing nodes, no incline tags or lifts. |
| A1 to platform | 51.9 m illustrated | A1 street lift assumed available in this branch. Further lifts, number of rides, route, crossings, kerbs and incline inside unknown. |
| C1 to platform | 120.5 m illustrated | Requires a confirmed lift route. No verified indoor path. Same unknowns. The shop-hours lift on a nearby corridor is not assumed usable. |
| Southbound rail | 1,613 m | From OSM stop position 3401122597 forward on way 1500859747. Depicts leaving downtown, only the available track segment. |

- The switch tests a failure **discovered at 5th**. It keeps the shared 518 m on the reading map, then adds the shorter walk to C1 from there (710 m altogether). From the failed lift C2 takes 200 m and three crossings. The 667 m route in research goes directly to C2 from the theatre. A call before continuing is essential because an entrance tag says nothing about late lift operation. Both branches assume a lift is needed. Neither the theatre nor the platform polygon has connecting indoor footways in the dump. All three indoor lines are schematic, with no inferred walking times. Missing indoor kerbs, crossings and inclines are unknown.
- Theatre outline is way 115042486. Westlake has no Link station building polygon here. I used the actual underground southbound platform outline 774680182. The building tagged as a train station at Westlake Center belongs to the monorail. Nearest platform vertex to the OneBusAway stop is 41.3 m from that point and 10.6 m from the train stop position. Tags, camera and the single mall closure marker are for orientation. I omitted an illustrated crowd because the timing of the exit varies.
- USGS gives 51.7 m at the theatre corner and 36.3 m by A1, a drop of about 15 m. No slope profile or accessibility survey is implied. The nearby 3rd Avenue elevation sample belongs to the indoor-lift area, so I did not assign that elevation to C1.
- Steady and slow assume effective speeds of 0.8 and 0.6 m/s including pauses. Each walk rounds up to whole minutes, giving 11/15 for the main walk and 5/6 extra for the switch. No independent fixed allowance for lights or crowds. The 0–90 minute end dial starts at 50 (11:20 pm), exit 1–25 at 6, street to platform 1–30 at 6. These ranges and defaults are illustrative. The last estimate applies to whichever entrance Security recommends and includes all waits. The phone answer updates it. The lift starts on as a scenario. All five controls are marked unknown.
- Clock starts at 10:30 pm, initial extent 85 minutes, speed 1.6 simulated minutes per second. The stage expands for longer choices. Less than five minutes of slack counts as tight, including zero. No margin guarantees boarding. The engine selects the earliest reachable departure. The platform wait ends at the deadline and adds nothing to arrival.
- Local Sunday times use America/Los_Angeles. Route 40_100479 at stop 40_1108 leaves at +4, +16, +28, +40, +52, +64 and +76. Earliest possible arrival is +13. Only the unreachable +4 is omitted. The final train’s trip ID matches arrival at 40_56039 at 12:03:30 am Monday, shown to the timetable minute. The 11:15 pm listed by Sound Transit is a departure from Lynnwood. The dated stop schedule governs over the generic frequency. Route 1_100263 is Metro 7, stop 1_430. The first four after-midnight departures are listed without promising that any one is reachable. Rainier Avenue South may require a pickup. No bus walk, residential path or connection is timed.

## Verify from the project root

```sh
app/.venv/bin/python app/data/cases/show/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/show
```

Use `app/.venv/bin/python app/data/cases/show/build.py --write` to refresh the geometry and mover in the existing case. The default command audits without writing.

The checker passed. At the defaults the platform time is 11:43 pm, three minutes early. An 11:15 pm finish leaves eight minutes. An 11:24 pm finish or the slower walk misses by one minute. The failed lift costs five minutes at steady pace, making the default two minutes late. All 273,000 whole-minute combinations passed the engine checks below, with 83,270 ok, 14,980 tight and 174,750 miss.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {defaults, plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/show/case.json', 'utf8'))
const counts = {ok:0, tight:0, miss:0}
const times = c.departures.map(d=>d.t)
for (const [opts, state, slack] of [
  [{}, 'tight', 3], [{end:45}, 'ok', 8], [{end:53}, 'tight', 0],
  [{end:54}, 'miss', -1], [{pace:'slow'}, 'miss', -1],
  [{lift:false}, 'miss', -2], [{down:10}, 'miss', -1],
  [{end:35, lift:false}, 'ok', 13]
]) {
  const p=plan(c,opts)
  assert.deepEqual([p.verdict.state,p.slack],[state,slack])
  console.log(opts, state, slack)
}
for (const lift of [true,false]) for (const pace of ['steady','slow'])
for (let end=0; end<=90; ++end) for (let exit=1; exit<=25; ++exit)
for (let down=1; down<=30; ++down) {
  const p=plan(c,{lift,pace,end,exit,down})
  const walk=pace==='steady' ? (lift?11:16) : (lift?15:21)
  const arrival=end+exit+walk+down
  const train=times.find(t=>t>=arrival)
  assert.equal(p.arrive,arrival)
  assert.equal(p.verdict.state, arrival>76 ? 'miss' : arrival>71 ? 'tight' : 'ok')
  assert.equal(p.departures.find(d=>d.state==='yours')?.t,train)
  assert.equal(p.legs.at(-1).end,Math.max(arrival,76))
  assert.equal(p.legs.at(-2).id,lift?'lift':'otherLift')
  assert.equal(whereAt(c,p,(train??arrival)+0.5).riding,!!train)
  counts[p.verdict.state]++
}
console.log(counts)
JS
```

## Copy for lead review

The following is the full case copy for review, grouped in reading order. Quotes in plates and source rows are archived text. The OSM entries at the end are map records. The illustration brief follows.


### Opening and controls

- Can I stay for the encore and still catch the last train? · Paramount Theatre to Westlake, then the 1 Line to Columbia City
- My sister and me · Sam uses forearm crutches
- I’m Sam. I’m 34 and I’m on forearm crutches after knee surgery.
- My sister and I have been playing the same song all week.
- If they save it for the encore, I want to be there when she hears the first note.
- Can I stay for the encore and still catch the last train?
- Show · Angine de Poitrine with zouz, Sunday, December 13, 2026
- Paramount Theatre · 911 Pine St. Doors at 7 pm, show at 8 pm.
- From Columbia City · My sister and I take the 1 Line to Westlake.
- Last train · Southbound 1 Line from Westlake at 11:46 pm
- Paramount Theatre · 10:30 pm
- Paramount staff · No one · Sound Transit staff · Westlake Center · King County Metro
- The show ends this many minutes after 10:30
- Getting out of the hall
- Sam’s pace · Steady on crutches · Taking it slowly
- The street lift is working
- Street to platform, including lift waits
- 518 m · on your own down Pine Street
- 2 sets · of hours on Westlake Center’s page
- No end time · on the show listing

### Until the house lights come up

- My sister and me · One more song?
- It’s 10:30 pm and your sister is still singing along. You know when the last train leaves, but the Paramount doesn’t say when the show ends.
- 8 pm · show starts
- 11:46 pm · last train from Westlake
- “Doors at 7pm Show at 8pm” · stg-event · normal
- Try an 11:20 pm finish by setting the dial to 50 minutes.

### Out of the hall

- Leaving the Paramount · Which door can we use?
- The accessible side sections stay in place for a standing show. The theatre offers help getting to your seat, but it doesn’t say which door you can use on the way out.
- Pine at 9th · accessible entrance, exit unconfirmed
- No lift · to the balcony
- “STG provides complimentary escort service upon request to patrons who need assistance accessing their seats.” · stg-escort · normal
- “In our flat floor configuration, most seats are removed but our accessible seating sections remain.” · stg-seating · normal
- Ask an usher if you can leave by the Pine Street entrance without stairs.

### Down Pine Street

- On our own · 518 metres on our own.
- No staff escort covers the downhill walk to 5th and Pine. OpenStreetMap shows no steps, but we haven’t surveyed the walk. Westlake Center’s FAQ skips Sunday, and the dated hours rule out the indoor shortcut after 7 pm.
- About 15 m · drop from the theatre
- 5 crossings · with lights on the map
- 10 kerbs · all mapped as lowered
- 11 or 15 min · assuming a steady 0.8 m/s or a slower 0.6 m/s
- “Sunday, December 13 11:00 AM - 7:00 PM” · westlake-center-hours · normal
- “The hours for Westlake Center are Monday-Friday 11AM-7PM and Saturday 12pm-7pm.” · westlake-center-faq · normal
- Choose a pace that gives you and your sister time to wait at the lights.

### On to 3rd and Pine

- Still on our own · What if the lift at 5th is out?
- An old alert points farther along Pine. OpenStreetMap marks entrance C1 at 3rd as accessible, but the nearby indoor lift shows an 8 pm Sunday closing time. Only count on this route if Security confirms a way down.
- 192 m · extra on mapped sidewalks
- 2 crossings · with lights and four lowered kerbs on the map
- 5 or 6 min · at an assumed 0.8 or 0.6 m/s
- “Street level elevators at Westlake Station are located on Pine St between 3rd and 4th Ave.” · st-alert-expired · old
- “Sunday, December 13 11:00 AM - 7:00 PM” · westlake-center-hours · normal
- Before walking farther, call Sound Transit Security at 206-398-5268 and ask about C1.

### Lift at 5th

- Down to the 1 Line · Which lift gets us down?
- Sound Transit calls Westlake accessible but names no lifts. OpenStreetMap puts one at 5th and Pine, while an old alert points to the block between 3rd and 4th. Your estimate assumes the lift at 5th stays open after the shops close.
- 5th and Pine · entrance A1 on the map
- Unknown · time to the platform, including lift waits
- “Accessible: Yes” · st-westlake · normal
- “Street level elevators at Westlake Station are located on Pine St between 3rd and 4th Ave.” · st-alert-expired · old
- Call or text Sound Transit Security at 206-398-5268 to check the step-free route inside.

### Lift near 3rd

- Looking for a way down · Can we get down from here?
- The station page doesn’t say which lift serves this entrance. We’re assuming there’s a working lift here and using your estimate for the whole trip down. If Security can’t confirm a way down, check whether bus 7 gets you home.
- C1 · mapped entrance at 3rd and Pine
- Unknown · lift access after closing
- “Call or text security 24/7 +1 206-398-5268” · st-help · normal
- Ask how many minutes to allow from here, including any wait for a second lift.

### Southbound platform

- Waiting together · Look for Federal Way Downtown.
- Take the first southbound 1 Line you can board. The last one leaves at 11:46 pm and reaches Columbia City just after midnight. If it’s gone, Metro bus 7 runs along Rainier Avenue South.
- 12:03 am · last train reaches Columbia City
- 12:01 and 12:31 am · bus 7 from 3rd and Pine, stop 430
- “Federal Way Downtown” · oba-westlake-sun · normal
- “Rainier Beach Via Rainier Ave S” · oba-route7-sun · normal
- Check who can meet you at Columbia City or along the bus route.

### Departure and verdict copy

- 11:46 pm last train to Columbia City
- 10:46 pm · 10:58 pm · 11:10 pm · 11:22 pm · 11:34 pm · 11:46 pm
- Time for the last song · {slack} min to spare · If the lift route is open, you reach the platform before 11:46 pm. Take an earlier 1 Line if you can.
- It’s close · {slack} min to spare · A red light or a lift queue could cost you the 11:46 pm train. Check the lift before you leave the theatre.
- The last train has gone · {late} min late · Bus 7 leaves 3rd and Pine at 12:01, 12:31, 1:01 and 1:31 am. Can someone meet you on Rainier Avenue South?
- Paramount Theatre · Theatre staff
- Westlake · Southbound 1 Line
- Mall closed · From 7 pm Sunday
- 1 Line to Columbia City

### Before leaving and open questions

- Call the Paramount at 206-682-1414 and press 5. · Ask about the end time, a seat near the exit and an escort. With less than 48 hours’ notice, help isn’t guaranteed. The box office lists weekday hours, so try accessibility@stgpresents.org too.
- Call or text Sound Transit Security at 206-398-5268. · Check which Westlake lift stays open after 11 pm on Sunday. Ask where to meet someone if it’s out and how long to allow for the lifts.
- When will the house lights come up? · Ask the Paramount for an estimate. The event page gives only doors and showtime.
- Which exit can I use and how long will it take? · Ask an usher before the show. The map starts at the accessible entrance.
- How long will the walk take on crutches? · Allow for the slope, crossing lights and any rests. The map can’t tell us how crowded Pine will be.
- Will a street lift be open at 5th or 3rd? · Check Sunday’s alerts and ask Sound Transit Security. Friday’s feed had no Westlake lift alert.
- How long from the street to the platform? · Ask about lift waits and the route inside. Indoor lines on the map show endpoints only.
- Will bus 7 get us close enough to home? · Check the walk or arrange a ride from Rainier Avenue South.

### Columbia City Station

- How do you get to Columbia City Station, and who can meet you there just after midnight?
- Someone drives us · Agree on a drop-off with a step-free way to the train. · Pick a meeting spot for the ride home after midnight.
- We book a ride · Tell the driver which entrance works with crutches. · Check whether the return pickup can change if we take bus 7.
- We walk together · Check the crossings between home and the platform. · Decide where we can pause on the way back if my knee needs a rest.
- Columbia City Station is at 4818 Martin Luther King Jr Way S. Sound Transit lists it as accessible.
- There’s no Sound Transit parking. Ticket machines are on the platform near the entrances.
- The last train from Westlake reaches Columbia City at about 12:03 am Monday.

### Sunday night with my sister

- Ask for a main-floor side seat and check the way out to Pine and 9th.
- Before the encore, check which Westlake street lift is open. The mall closes at 7 pm.
- Stay together downhill. It’s 518 metres to 5th and Pine, with no staff escort.
- If that lift is out, call before walking another 192 metres to 3rd and Pine.
- Take the 1 Line toward Federal Way Downtown. The last train leaves at 11:46 pm and reaches Columbia City around 12:03 am.
- If we miss it, check bus 7 from 3rd and Pine, stop 430. It leaves at 12:01 and 12:31 am for Rainier Avenue South.
- Call Sound Transit Security · 206-398-5268
- Everyone deserves to stay for the last song.

### Phone script

- Sound Transit Security · 206-398-5268
- I use forearm crutches. My sister and I are heading home from the Paramount on Sunday, December 13. We need the southbound 1 Line at Westlake after 11 pm.
- Can we use the lift at 5th and Pine after the shops close?
- If it’s out, is there a working street lift near 3rd and Pine? Where could someone meet us?
- From the entrance you recommend, how many minutes should we allow to reach the southbound platform, including lift waits?

### Sources, pins and re-read questions


**Angine de Poitrine at the Paramount** (stg-event)

- Doors at 7 pm, show at 8 pm. No end time given.
- “Doors at 7pm Show at 8pm General Admission Flat Floor, General Admission Seated Balcony”
- No end time · Show at 8 pm
- Does the December 13 listing give an end time as well as doors and showtime?

**Paramount seating chart** (stg-seating)

- Accessible side sections remain on a standing night. Seats are first come, first served by level.
- “In our flat floor configuration, most seats are removed but our accessible seating sections remain.”
- Accessible side sections · Main floor
- Will accessible sections on the sides of the main floor remain for a flat-floor event?

**Theatre lifts** (stg-elevators)

- There’s no lift to the Paramount balcony.
- “Due to their historic nature, there are no elevators in any of our theatres saving for the 5th Avenue.”
- No balcony lift · Paramount Theatre
- Which theatres have lifts to upper levels?

**Paramount seat escorts** (stg-escort)

- Help is for getting to your seat. With less than 48 hours’ notice, the theatre can’t guarantee it.
- “If a request is made with less than 48 hours’ notice, STG will make its best efforts to provide escort service, but cannot guarantee that escort service will be provided.”
- Help to your seat · Ask ahead
- Where does the escort take us, how much notice is needed and whom can we call?

**Paramount box office** (stg-box-office)

- The box office lists weekday hours. A weekend answer is uncertain.
- “The Paramount Theatre Box Office, Monday through Friday, 10am to 6pm.”
- Weekdays · 10 am to 6 pm
- When is the Paramount box office staffed?

**Paramount drop-off** (stg-dropoff)

- The accessibility page says in front on Pine. The directions page names the corner at 9th.
- “Passenger drop off zone in front of theatre on Pine St (Pine is one-way heading west).”
- Drop-off on Pine · Accessibility guide
- Where is the passenger drop-off in relation to the accessible entrance?

**Paramount directions** (stg-directions)

- The directions page puts the loading zone at 9th and Pine.
- “There is a loading zone on 9th Avenue and Pine to drop off passengers.”
- 9th and Pine · Theatre directions
- Where does the theatre direct drivers to drop people off?

**Ground level along Pine Street** (usgs-elevation)

- The ground drops about 15 metres from the theatre to 5th and Pine. These are map estimates.
- “"value":"51.664878845"”
- About 15 m downhill · Along the 518 m walk to 5th
- What is the difference in ground level between the Paramount corner and 5th and Pine?

**Westlake Center dated hours** (westlake-center-hours)

- The mall closes at 7 pm on Sunday, December 13. The dated list gives 8 pm on Friday, December 18.
- “Sunday, December 13 11:00 AM - 7:00 PM”
- Mall closes at 7 pm · Sunday, December 13
- When does the dated list close the mall on Sunday, December 13 and Friday, December 18?

**Westlake Center FAQ** (westlake-center-faq)

- The FAQ on the same page skips Sunday and gives 7 pm for Fridays.
- “The hours for Westlake Center are Monday-Friday 11AM-7PM and Saturday 12pm-7pm.”
- Sunday missing · FAQ says Friday until 7 pm
- Does the FAQ include Sunday and agree with the dated hours for Friday?

**Westlake Station** (st-westlake)

- Sound Transit marks stop 1108 accessible and points to GoodMaps. It gives no street lift locations.
- “Westlake Stop # 1108 Accessible: Yes”
- Accessible · No street lift named
- Does Westlake list a street lift for the southbound platform and give its hours?

**Westlake lifts in an old Symphony alert** (st-alert-expired)

- An old page places street lifts between 3rd and 4th. OpenStreetMap also shows one at 5th. Neither confirms late access.
- “Street level elevators at Westlake Station are located on Pine St between 3rd and 4th Ave.”
- Old page · Between 3rd and 4th on Pine
- Does the original alert still name any Westlake street lifts, or has the page expired?

**Sound Transit alert feed** (st-alerts-live)

- Friday’s feed had a King Street outage but no Westlake lift alert. Check again on Sunday.
- “King Street Station - Elevator 1 unavailable until further notice due to unscheduled outage.”
- Is any lift at Westlake or Columbia City out, and what alternative is given?

**Westlake station help** (st-help)

- Call or text Sound Transit Security at any hour.
- “Call or text security 24/7 +1 206-398-5268”
- Security · Call or text anytime
- How can we reach Security by phone or text late on Sunday?

**Sunday 1 Line service** (st-1-line)

- The last southbound train starts at Lynnwood at 11:15 pm.
- “Last trip (from Lynnwood to Federal Way): 11:15 p.m.”
- When does the final Sunday trip toward Federal Way begin at Lynnwood?

**Weekend 1 Line frequency** (st-1-line-freq)

- Sound Transit gives 16 minutes after 11 pm. The last four trains at Westlake are 12 minutes apart.
- “11:00 p.m. to last train - every 16 minutes.”
- Every 16 min · Weekend summary after 11 pm
- What interval does the weekend service summary give after 11 pm?

**Westlake departures on December 13** (oba-westlake-sun)

- The last four southbound 1 Line trains leave at 11:10, 11:22, 11:34 and 11:46 pm.
- “Federal Way Downtown”
- Last train at 11:46 pm · Southbound 1 Line
- When do the final Sunday 1 Line trains toward Federal Way leave stop 1108 in Seattle time?

**Columbia City Station** (st-columbia-city)

- The station is accessible. Ticket machines are on the platform and Sound Transit has no parking here.
- “No Sound Transit parking is available at this station.”
- Columbia City · No Sound Transit parking
- Is stop 56039 accessible, where are the ticket machines and is parking available?

**Columbia City arrivals for Sunday service** (oba-columbia-sun)

- The 11:46 pm trip reaches Columbia City at about 12:03 am on Monday.
- “Columbia City”
- Home station · Around 12:03 am
- When does the last trip from Westlake arrive at stop 56039 in Seattle time?

**Metro bus 7 from 3rd and Pine** (oba-route7-sun)

- After midnight, bus 7 leaves stop 430 at 12:01, 12:31, 1:01 and 1:31 am for Rainier Avenue South.
- “Rainier Beach Via Rainier Ave S”
- Bus 7 · 3rd and Pine, stop 430
- When does route 7 leave stop 430 for Rainier Beach after the last train?

**OpenStreetMap lift at 5th and Pine** (osm-lift-5th)

- OpenStreetMap places a lift at 5th and Pine, 518 metres along mapped sidewalks from the Paramount. No hours are given.
- 518 m to entrance A1 · OpenStreetMap, unsurveyed
- Does the mapped route to the lift at 5th and Pine still avoid steps?

**OpenStreetMap lift near 3rd and Pine** (osm-lift-3rd)

- The map shows a nearby indoor lift with Sunday hours ending at 8 pm.
- Indoor lift near 3rd · Sunday hours end at 8 pm on the map
- Does the indoor lift still carry Sunday shop hours?

### Illustration brief for Sam and the last song

Warm picture-book gouache, a December night after rain. Keep Sam, 34, in a rust jacket with two forearm crutches and the same sister in teal throughout. Match Sam’s portrait. No text, numbers, logos or real performers.

**Hero** — Inside Seattle’s Paramount Theatre, Sam sits in a slightly raised side section with both crutches close at hand. Beyond the standing crowd on the flat main floor, light spills up to the seated balcony. Sam turns to a grinning sister as the crowd calls for one more song.

**Gap** — Look downhill along Pine Street from the Paramount end toward 5th Avenue. A broad striped crossing, lowered kerb and wet concrete fill the foreground. Sam and the sister are small side by side under the crossing lights, with blocks of reflected streetlamps still ahead.

**Arrive** — Inside the southbound Link train at Westlake, frame the lit underground platform and its tactile edge through the window. Sam has settled both crutches against one shoulder. The siblings tap the beat of the last song on their knees and exchange a smile.
