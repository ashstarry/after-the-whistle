# Grandpa’s Sunday in Chinatown

The ready case, offline geometry script and three art briefs are in the assigned files. The script refreshes geometry and pace minutes in the existing hand-authored case.json. It needs that file. The source list, research, dump and archives are unchanged. No network, app server, new images or browser work. Image production belongs to the picture maker.

The repository ignores art/ under .gitignore line 6. The brief exists locally at art/briefs/dimsum.md and is reproduced at the end of this handoff. I did not change Git settings or stage files.

## Verification from the project root

```sh
app/.venv/bin/python app/data/cases/dimsum/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/dimsum
node --test app/web/engine.test.js
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/dimsum/case.json','utf8'))
const counts={ok:0,tight:0,miss:0}
for (const streetcar of [false,true]) for (const pace of ['steady','rests'])
for (let exit=1;exit<=15;exit++) for (let line=0;line<=30;line++)
for (let wait=0;wait<=(streetcar?25:0);wait++)
for (let ride=1;ride<=(streetcar?10:1);ride++) {
  const p=plan(c,{streetcar,pace,exit,line,wait,ride})
  const walk=pace==='steady' ? (streetcar?7:10) : (streetcar?11:16)
  const t=exit+walk+line+(streetcar?wait+ride:0)
  assert.equal(p.arrive,t)
  assert.ok(t<=c.clock.max)
  assert.equal(p.verdict.state,t>30?'miss':t>25?'tight':'ok')
  assert.equal(p.legs.some(l=>l.owner==='none'),!streetcar)
  counts[p.verdict.state]++
}
console.log(counts)
for (const opts of [{},{pace:'rests'},{line:17},{streetcar:true},{streetcar:true,wait:1},{streetcar:true,wait:6},{streetcar:true,wait:7},{line:0}]) {
  const p=plan(c,opts)
  console.log(opts,p.arrive,p.slack,p.verdict.state)
  for (let t=0;t<=c.clock.max;t+=0.25) {
    const w=whereAt(c,p,t)
    assert.ok(w.position.every(Number.isFinite))
    if(t>=p.arrive) assert.deepEqual(w.position,c.legs.at(-1).at)
  }
}
JS
```

The rebuild left case.json identical. The checker exited 0 and all five engine tests passed. The loop checks all 242,730 distinct active settings in the current engine. It found 6,600 ok, 10,415 tight and 225,715 miss combinations. These counts describe the dial ranges, not chances of getting a place. It also checks the traveller’s position through the end of playback on eight examples.

| Example with other dials at defaults | Minutes including line allowance | Margin | Verdict |
| --- | ---: | ---: | --- |
| Steady walk | 24 | +6 | ok |
| With rests | 30 | 0 | tight |
| Walk, line 17 | 31 | −1 | miss |
| Streetcar | 34 | −4 | miss |
| Streetcar, wait 1 | 25 | +5 | ok |
| Streetcar, wait 6 | 30 | 0 | tight |
| Streetcar, wait 7 | 31 | −1 | miss |

## Geometry and choices for review

OpenStreetMap contributors, ODbL. Local metres use the same mean-latitude approximation as the checker. Dijkstra follows public ground-level walking ways, including mapped plaza edges. It excludes steps, restricted access, bridges, raised kerbs and wheelchair=no on ways and nodes. No fallback required. The data shows no lift or incline tags on any of the four paths. The counts below describe nodes. A crossing can have several nodes. An unknown kerb marker means a crossing without a kerb record, not evidence of a physical lip.

- Exit B to King and 8th measures 460.71 m, rounded to 461 m. All 47 points agree with stationB_to_entrance.json within 0.1 m. The entrance and door snap 4.67 m and 2.07 m respectively. The map traces around the plaza edge instead of cutting across open paving. The unsurveyed door comes from the museum description and East Kong Yick outline. Four marked crossing nodes, four explicitly unmarked and one with no marking detail. Nine lowered tags, including three without tactile paving at 7th. Five crossings lack kerb records. The 17 m rise is 31.121 minus 14.131 m in the entrance series. The separate series ending at the museum point stops short of the door.
- Exit A to the boarding position measures 85.51 m, rounded to 86 m. Exit A snaps 1.07 m. Two signalised crossing ways, three signal nodes, two lowered kerbs and one flush. The archived roughly 73 m trace ends on the south sidewalk at node 10756037097. It does not cross to the island. I followed crossing 1156608506 to platform footway 647548982 and split it opposite stop 1652. This is a mapped possibility only. The agency disagreement still matters.
- The rail path is 280.37 m on the southern track of way 1059789995, from 1652 to 1662. I chose the eastward segment by position and ordered stop pair. No pedestrian crossing or kerb nodes on that segment. The position changes by 2.94 m at boarding and 2.72 m at alighting between the platform and rail. These are map offsets, not measured boarding gaps.
- The final walk measures 213.04 m, including about 20 m to the west end of platform 425646006 from opposite stop 1662. The remaining 22 points match streetcar7th_to_entrance.json within 0.1 m, about 193 m via 8th. This avoids raised kerb 8010631109. One signal crossing, one marked, one unmarked and two with no marking detail. One flush kerb, three lowered, three crossings without kerb records. The last walk rises and falls despite similar endpoint heights.
- The museum zone is building 235385493. No enclosing station building was supplied. I used the actual northbound platform polygon 916405945, whose mapper flags its position as approximate. The two alternative station stays are anchored at the respective exits. They cover the unknown indoor trip from the train, without drawing an invented path. The station has no mapped lift or active outage here. Sound Transit mentions elevator navigation in GoodMaps but gives no lift location or detour. The King Street Station outage is elsewhere. Museum lifts are beyond the desk. No lift failure switch or detour is warranted.
- The streetcar mover has a path and an empty departures list. The City gives competing intervals and no exact departure at 5th. The moving ride leg follows the track on the chosen clock. The engine cannot dispatch an independent vehicle at a dial-dependent time. The sole fixed departure and deadline mark the 3:30 tour. No crowd or active route alert. The map camera, tag positions and one-minute-per-second playback are presentation choices. The overview centres on the museum, the stage between the routes. Beacon Hill’s pin uses stop 99240 from the station HTML. The reading view may zoom out to include it.

## Story, timing and scope

- The family, dialogue, ages, sibling relationship, shared meal and interest in the single rooms are fictional. I placed dim sum before the train ride so the clock starts on stepping off Link and the whole King Street climb stays intact. No restaurant, opening hours, access or meal duration assumed. The art brief uses the portrait brief for the cap, vest and age. The gestures, light and staging are illustrative.
- Sunday, December 13, 2026 avoids the published Saturday cancellation. The example arrival at 3 pm is fictional, not a timetable. A 30-minute budget ends at the published 3:30 tour. We count the requested early arrival margin once, as a final stay at the door standing in for the desk. It includes any check-in time. It is neither a measured queue nor a reservation. Even a miss can mean missing only the desired margin. The verdict uses a five-minute planning cushion. Zero through four minutes left is tight. A clock of 95 covers the 91-minute longest setting.
- Steady and With rests assume effective speeds of 0.8 and 0.5 m/s across each walk, including pauses and crossings. Each walk rounds up once. Direct walk 10 or 16 minutes. Streetcar walks 2 and 5 or 3 and 8. The station exit allowance is 1–15 minutes, default 4. The line allowance is 0–30, default 10. Streetcar wait is 0–25, default 10, using the largest listed interval for the dial end, not a service guarantee. Ride including boarding and getting off is 1–10, default 3. Every range and default is a modelling choice. Only the line question in Grandpa’s phone script updates a dial. The two streetcar ranges only affect the switched route.
- “On our own” concerns the absence of an advertised personal escort. The City page establishes maintenance duties, not legal ownership or a guarantee that no one would help. City on short walks means crossings and street infrastructure, not an escort. Metro operates the car. The entrance is at street level on the map, but actual access and boarding need confirmation. The tour is optional with general admission. The gallery fallback follows the published 5 pm closing time.

## Source handling for the lead

- All 23 input IDs are retained with read times, methods, flags, linked disagreements, short titles, findings, expectations and pins. Null clash links were omitted. Several pins share a location. The two-page tile counts the official boarding disagreement. The map is a third, unverified account. The City homepage interval is general. Ext. 133 for accommodations and ext. 202 for same-day times may serve different purposes. I kept the supplied flag and made the distinction explicit. Tel links call the verified main number and show ext. 202 in the copy. City number is from the streetcar page footer.
- The tours page and visitor guide confirm December 12. The 23:49 Tavily extract in evidence/tavily/x-batch.json lists November 21 alone in that notice. The comparison is preserved in wl-tours-dates. The stale Link notice is separate from Friday’s current station listing.
- Two supplied snippets could not be quoted as written. The USGS file stores processed samples under z, so the case quotes the exact final entrance sample. The bare service URL lacks the query coordinates. For OpenStreetMap, the checker only accepts files inside evidence/ and treats the ten-digit node in the original URL as a phone number. The case links to the attribution homepage that the backend recognises as saved-map evidence, includes a centred mapUrl, and quotes the exact railway selector in the archived Overpass query. That selector records the request only. The tag evidence is separately identified by dataFile and nodeIds and verified directly in build.py against osm.json, nodes 3404819553 and 3404819552. If the lead can archive an actual stop extract under evidence/, replace the selector with its tag excerpt. I did not change the evidence or checker.
- The source review below includes all case copy, including the exact quotations, internal reread questions and map labels. Review the alternative platform lengths, scope of help, and the difference between meeting the time allowance and getting three places in particular. The app owner should check the six controls at narrow widths and the shared map labels. I tested data and timing offline only.

## Full copy for review

### title

- `title` Can Grandpa make it up the hill for the 3:30 tour?

### summary

- `summary` From Link in Chinatown to the Wing Luke Museum

### persona

- `persona.who` Grandpa and us
- `persona.line` Grandpa walks with a cane
- `persona.story[0]` Over dim sum, Grandpa told us about a hotel where a whole home fit in one room.
- `persona.story[1]` My little brother wants to see how big the room was.
- `persona.story[2]` Grandpa’s 78. He walks with a cane and hills tire him out.
- `persona.story[3]` Can we get there together with enough energy left for the tour?

### trip

- `trip[0].k` Sunday, December 13, 2026
- `trip[0].v` Historic Hotel Tour at the Wing Luke Museum at 3:30 pm
- `trip[1].k` Why Sunday?
- `trip[1].v` The museum cancelled both Saturday tours for an event on December 12.
- `trip[2].k` Travelling
- `trip[2].v` Grandpa and his two grandchildren, 8 and 11
- `trip[3].k` After dim sum
- `trip[3].v` We ride the 1 Line north from Beacon Hill to International District/Chinatown Station.
- `trip[4].k` Our example
- `trip[4].v` We step off the train at 3:00 pm. That gives us 30 minutes.
- `trip[5].k` Our walking estimates
- `trip[5].v` At a steady pace we average 0.8 metres per second. With rests we average 0.5. We round each walk up to a whole minute.

### place

- `place.label` Wing Luke Museum

### clock

- `clock.zero` stepping off the train

### owners

- `owners.transit.label` Sound Transit
- `owners.metro.label` King County Metro
- `owners.city.label` City of Seattle
- `owners.none.label` On our own
- `owners.host.label` Museum staff

### dials

- `dials[0].label` Grandpa’s pace
- `dials[0].options[0].label` Steady
- `dials[0].options[1].label` With rests
- `dials[1].label` Train to street
- `dials[1].unit` min
- `dials[2].label` How early to line up
- `dials[2].unit` min
- `dials[3].label` Ride the streetcar up the hill instead
- `dials[4].label` Streetcar wait
- `dials[4].unit` min
- `dials[5].label` Streetcar ride, including boarding
- `dials[5].unit` min

### legs / king

- `king.label` King Street exit
- `king.who` At the station
- `king.scene.title` Grandpa sets the pace.
- `king.scene.text` At 3:00 we step off Link and head for exit B at King Street. Sound Transit lists the platform as accessible, but the station page doesn’t show the way up without stairs.
- `king.scene.plates[0].quote` There are no alerts for this station.
- `king.scene.facts[0].n` 30 min
- `king.scene.facts[0].t` until the tour in our example
- `king.scene.facts[1].n` 4 blocks
- `king.scene.facts[1].t` roughly, according to the museum
- `king.scene.task` Check the station alerts again on Sunday and ask for a step-free way to King Street.

### legs / gap

- `gap.label` Up S King Street
- `gap.who` On our own
- `gap.scene.title` For 461 metres up King Street, it’s just us.
- `gap.scene.text` Station help ends at the plaza and museum help starts at the desk. Each building’s owner looks after the sidewalk out front, but no one offers to walk us up the hill. We estimated the climb from OpenStreetMap and USGS data without a site visit.
- `gap.scene.plates[0].quote` adjacent property owners keep their sidewalks in good repair and safe for public travel.
- `gap.scene.plates[1].quote` Terrace-like stairs lead down from the Maynard Street side of the park
- `gap.scene.facts[0].n` 17 m
- `gap.scene.facts[0].t` rise on S King Street
- `gap.scene.facts[1].n` 4
- `gap.scene.facts[1].t` marked crossings along the south sidewalk
- `gap.scene.facts[2].n` 9
- `gap.scene.facts[2].t` kerbs mapped as lowered
- `gap.scene.facts[3].n` 5
- `gap.scene.facts[3].t` other crossings with no kerb record
- `gap.scene.facts[4].n` No steps
- `gap.scene.facts[4].t` shown on this route in OpenStreetMap
- `gap.scene.task` Let Grandpa choose when to pause. Hing Hay Park has seats, but check for a way in without steps.

### legs / jackson

- `jackson.label` Jackson Street exit
- `jackson.who` At the station
- `jackson.scene.title` Take exit A for Jackson Street.
- `jackson.scene.text` At 3:00 we step off Link and look for the way up to Jackson Street. The map marks exit A as accessible, but it doesn’t show a lift.
- `jackson.scene.plates[0].quote` There are no alerts for this station.
- `jackson.scene.plates[1].quote` The Link Light Rail Chinatown-International District station exits onto S King Street or S Jackson Street approximately 4 blocks west of the museum.
- `jackson.scene.facts[0].n` 30 min
- `jackson.scene.facts[0].t` until the tour in our example
- `jackson.scene.task` Ask for a step-free way to 5th and Jackson before leaving the platform.

### legs / approach

- `approach.label` To the streetcar
- `approach.who` Crossing to the stop
- `approach.scene.title` Can Grandpa board at 5th and Jackson?
- `approach.scene.text` Sound Transit marks both streetcar stops here as inaccessible. The City says everyone can board, and OpenStreetMap marks both stops accessible. We still need to check the way onto the platform.
- `approach.scene.plates[0].quote` 5th & Jackson Stop # 1652 Accessible: No First Hill Streetcar
- `approach.scene.plates[1].quote` The Seattle Streetcar is accessible and easy to board for all users.
- `approach.scene.facts[0].n` 86 m
- `approach.scene.facts[0].t` mapped via the signals to the platform
- `approach.scene.facts[1].n` 3 kerbs
- `approach.scene.facts[1].t` two lowered and one flush on the map
- `approach.scene.task` Check with the City before relying on this stop. If access is uncertain, try the King Street walk instead.

### legs / wait

- `wait.label` Wait at 5th
- `wait.who` At 5th and Jackson
- `wait.scene.title` How long until the next car?
- `wait.scene.text` The First Hill page says 18 to 25 minutes between cars on Sunday. A newer City post says 15 on weekends, and the streetcar home page says 10 to 15 without naming a day. None gives our departure time.
- `wait.scene.plates[0].quote` 18 – 25 minutes
- `wait.scene.plates[1].quote` Every 15 minutes on weekends and from 9 AM to 4 PM on weekdays
- `wait.scene.facts[0].n` 2023
- `wait.scene.facts[0].t` First Hill schedule
- `wait.scene.facts[1].n` 2026
- `wait.scene.facts[1].t` City post in May
- `wait.scene.task` Try a longer wait to see how much time that leaves for the line.

### legs / ride

- `ride.label` Ride to 7th
- `ride.who` On the streetcar
- `ride.scene.title` One stop takes us up the hill.
- `ride.scene.text` King County Metro runs the streetcar. We ride from 5th to 7th along Jackson. The City doesn’t give a time for this one stop.
- `ride.scene.plates[0].quote` Wheelchair ramps on the streetcar automatically deploy upon the press of a blue button from inside or outside of the car.
- `ride.scene.facts[0].n` 280 m
- `ride.scene.facts[0].t` by rail on the map
- `ride.scene.task` Ask the operator about the ramp if Grandpa wants help with the gap.

### legs / last

- `last.label` Walk via 8th
- `last.who` Walking to the museum
- `last.scene.title` Turn down 8th for the museum door.
- `last.scene.text` We cross to the south side of Jackson and walk east to 8th. This way rises a little, then dips back down and avoids a kerb mapped as raised at 7th and King. We walk this bit ourselves.
- `last.scene.plates[0].quote` The entrance to the museum faces South King Street on the corner of South King Street and 8th Avenue.
- `last.scene.facts[0].n` 213 m
- `last.scene.facts[0].t` including 20 m along the platform
- `last.scene.facts[1].n` 4 kerbs
- `last.scene.facts[1].t` mapped flush or lowered
- `last.scene.facts[2].n` 3
- `last.scene.facts[2].t` crossings with no kerb record
- `last.scene.task` Cross King Street at 8th and look for the entrance facing King.

### legs / line

- `line.label` In line for a place
- `line.who` At the museum desk
- `line.scene.title` Are there three places left?
- `line.scene.text` The only way into the old Freeman Hotel rooms is with a guide. The museum doesn’t say how early to line up, so we set aside our best guess. Even with time to spare, the tour could fill up.
- `line.scene.plates[0].quote` Limited to 15 guests per tour and offered on a first-come, first-served basis. Phone reservations are not available.
- `line.scene.plates[1].quote` guests can borrow a wheelchair with a 22” clearance at the front desk at the museum for the tour and your visit.
- `line.scene.facts[0].n` 3:30 pm
- `line.scene.facts[0].t` last hotel tour on Sunday
- `line.scene.facts[1].n` 5 pm
- `line.scene.facts[1].t` museum closes
- `line.scene.task` Ask the desk about three places and a loan wheelchair for Grandpa. If the tour is full, visit the galleries together.

### deadline

- `deadline.label` 3:30 pm hotel tour

### departures

- `departures[0].label` 3:30 pm hotel tour

### verdict

- `verdict.ok.k` Time to line up
- `verdict.ok.n` {slack} min to spare
- `verdict.ok.s` That includes the time you set aside for the line. Ask the desk if there’s room for all three of you.
- `verdict.tight.k` A close call for 3:30
- `verdict.tight.n` {slack} min to spare
- `verdict.tight.s` One slow crossing could use up the time you saved for the line. Check with the desk about three places.
- `verdict.miss.k` Short of time for 3:30
- `verdict.miss.n` {late} min short
- `verdict.miss.s` If the tour hasn’t started, ask about spare places. If you miss it, the galleries stay open until 5 pm.

### sources / st-idc

- `st-idc.title` International District/Chinatown Station
- `st-idc.publisher` Sound Transit
- `st-idc.quote` There are no alerts for this station.
- `st-idc.finding` Both Link platforms are listed as accessible. No alerts on Friday night.
- `st-idc.expect` Are both Link platforms accessible, and are there any lift alerts or directions to the street?
- `st-idc.pin.label` Link station
- `st-idc.pin.sub` No alerts on Friday night

### sources / st-idc-old-alert

- `st-idc-old-alert.title` Earlier station notice
- `st-idc-old-alert.publisher` Sound Transit
- `st-idc-old-alert.quote` In effect: Nov. 23, 7:26 p.m.
- `st-idc-old-alert.finding` Tavily still had a November lift notice. Its link now leads to the alerts list.
- `st-idc-old-alert.expect` Does the November notice still apply at International District/Chinatown Station?
- `st-idc-old-alert.pin.label` Old lift notice
- `st-idc-old-alert.pin.sub` Check current alerts

### sources / st-alerts

- `st-alerts.title` Sound Transit service alerts
- `st-alerts.publisher` Sound Transit
- `st-alerts.quote` King Street Station - Elevator 1 unavailable until further notice due to unscheduled outage.
- `st-alerts.finding` Friday’s lift outage is at King Street Station, off this route.
- `st-alerts.expect` Does the alert name King Street Station or International District/Chinatown Station?
- `st-alerts.pin.label` King Street Station
- `st-alerts.pin.sub` Lift outage off our route

### sources / wl-visit-transit

- `wl-visit-transit.title` Getting here by Link
- `wl-visit-transit.publisher` Wing Luke Museum
- `wl-visit-transit.quote` The Link Light Rail Chinatown-International District station exits onto S King Street or S Jackson Street approximately 4 blocks west of the museum.
- `wl-visit-transit.finding` The museum says about four blocks. It doesn’t mention the hill.
- `wl-visit-transit.expect` Which station exits does the museum name, and does it describe the climb?
- `wl-visit-transit.pin.label` King Street exit
- `wl-visit-transit.pin.sub` About four blocks to go

### sources / st-level-path

- `st-level-path.title` The level path to the stadium
- `st-level-path.publisher` Sound Transit
- `st-level-path.quote` This station offers a level, smooth pathway that avoids the steep grades and heaviest crowds you will find at Pioneer Square and Stadium stations.
- `st-level-path.finding` The level path leads west to the stadium. We’re heading east.
- `st-level-path.expect` Which destination does Sound Transit describe as a level walk?
- `st-level-path.pin.label` Level toward the stadium
- `st-level-path.pin.sub` The museum lies east

### sources / sdot-sidewalks

- `sdot-sidewalks.title` Sidewalk repairs
- `sdot-sidewalks.publisher` Seattle Department of Transportation
- `sdot-sidewalks.quote` the Seattle Municipal Code requires that adjacent property owners keep their sidewalks in good repair and safe for public travel.
- `sdot-sidewalks.finding` Each property owner looks after the stretch out front. No one offers help all the way up King Street.
- `sdot-sidewalks.expect` Who has to maintain each stretch of sidewalk, and is any walking assistance offered?
- `sdot-sidewalks.pin.label` 461 m on our own
- `sdot-sidewalks.pin.sub` S King Street

### sources / usgs-elev

- `usgs-elev.title` Ground height along King Street
- `usgs-elev.publisher` U.S. Geological Survey
- `usgs-elev.quote` "z": 31.121414185
- `usgs-elev.finding` The mapped walk rises about 17 m, from 14.1 m to 31.1 m.
- `usgs-elev.expect` What elevations are recorded at the King Street exit and the museum entrance?
- `usgs-elev.pin.label` 17 m uphill
- `usgs-elev.pin.sub` Mapped rise from exit B

### sources / parks-hing-hay

- `parks-hing-hay.title` Hing Hay Park
- `parks-hing-hay.publisher` Seattle Parks and Recreation
- `parks-hing-hay.quote` Terrace-like stairs lead down from the Maynard Street side of the park
- `parks-hing-hay.finding` There are seats, but the Maynard side has stairs. No step-free entrance is described.
- `parks-hing-hay.expect` Where are there seats, and does the park list a step-free entrance?
- `parks-hing-hay.pin.label` Hing Hay Park
- `parks-hing-hay.pin.sub` Seats and terrace steps

### sources / st-idc-streetcar

- `st-idc-streetcar.title` Streetcar stops at 5th and Jackson
- `st-idc-streetcar.publisher` Sound Transit
- `st-idc-streetcar.quote` 5th & Jackson Stop # 1651 Accessible: No First Hill Streetcar
- `st-idc-streetcar.finding` Sound Transit marks both stops as inaccessible.
- `st-idc-streetcar.expect` How does Sound Transit rate access at stops 1651 and 1652?
- `st-idc-streetcar.pin.label` Both stops marked no
- `st-idc-streetcar.pin.sub` Sound Transit

### sources / sdot-streetcar-access

- `sdot-streetcar-access.title` Boarding the Seattle Streetcar
- `sdot-streetcar-access.publisher` Seattle Department of Transportation
- `sdot-streetcar-access.quote` The Seattle Streetcar is accessible and easy to board for all users.
- `sdot-streetcar-access.finding` The City says everyone can board and describes a push-button ramp.
- `sdot-streetcar-access.expect` Does the City list any exceptions at 5th and Jackson or explain how to use the ramp?
- `sdot-streetcar-access.pin.label` City says yes
- `sdot-streetcar-access.pin.sub` Blue button for the ramp

### sources / osm-stops

- `osm-stops.title` OpenStreetMap stops at 5th and Jackson
- `osm-stops.publisher` OpenStreetMap contributors
- `osm-stops.quote` node["railway"~"^(tram_stop|stop|subway_entrance|station)$"]
- `osm-stops.finding` The saved map marks both stops accessible. We haven’t checked them in person.
- `osm-stops.expect` Do the mapped stops at 5th and Jackson still both carry the wheelchair=yes tag?
- `osm-stops.pin.label` Map says yes
- `osm-stops.pin.sub` Unverified stop tags

### sources / sdot-fhl

- `sdot-fhl.title` First Hill Line schedule
- `sdot-fhl.publisher` Seattle Department of Transportation
- `sdot-fhl.quote` 18 – 25 minutes
- `sdot-fhl.finding` The 2023 schedule says every 18 to 25 minutes on Sundays.
- `sdot-fhl.expect` What Sunday hours and frequency does the First Hill schedule give, and when was it updated?
- `sdot-fhl.pin.label` 7th and Jackson
- `sdot-fhl.pin.sub` One stop from 5th

### sources / sdot-blog-2026

- `sdot-blog-2026.title` City streetcar update
- `sdot-blog-2026.publisher` SDOT Blog
- `sdot-blog-2026.quote` Every 15 minutes on weekends and from 9 AM to 4 PM on weekdays
- `sdot-blog-2026.finding` A May 2026 post says every 15 minutes on weekends.
- `sdot-blog-2026.expect` How often does the City say the First Hill Streetcar runs on weekends?
- `sdot-blog-2026.pin.label` Every 15 minutes
- `sdot-blog-2026.pin.sub` Weekend update

### sources / sdot-streetcar-home

- `sdot-streetcar-home.title` Seattle Streetcar
- `sdot-streetcar-home.publisher` Seattle Department of Transportation
- `sdot-streetcar-home.quote` Streetcars run every 10-15 minutes.
- `sdot-streetcar-home.finding` The home page says every 10 to 15 minutes without naming a day.
- `sdot-streetcar-home.expect` Does the home page give a separate Sunday frequency?
- `sdot-streetcar-home.pin.label` Every 10 to 15 minutes
- `sdot-streetcar-home.pin.sub` No day given

### sources / wl-access-entrance

- `wl-access-entrance.title` Museum entrance
- `wl-access-entrance.publisher` Wing Luke Museum
- `wl-access-entrance.quote` The entrance to the museum faces South King Street on the corner of South King Street and 8th Avenue.
- `wl-access-entrance.finding` The door faces King Street at 8th Avenue.
- `wl-access-entrance.expect` Which street does the museum entrance face?
- `wl-access-entrance.pin.label` Museum entrance
- `wl-access-entrance.pin.sub` King and 8th

### sources / wl-events

- `wl-events.title` Museum events
- `wl-events.publisher` Wing Luke Museum
- `wl-events.quote` 2026 C-ID Santa
- `wl-events.finding` The museum lists a Saturday event from noon to 3 pm.
- `wl-events.expect` Which museum events fall on December 12 or 13?
- `wl-events.pin.label` Saturday event
- `wl-events.pin.sub` December 12

### sources / wl-tours-dates

- `wl-tours-dates.title` Hotel tour cancellations
- `wl-tours-dates.publisher` Wing Luke Museum
- `wl-tours-dates.quote` Both tours are unavailable on: November 21 and December 12.
- `wl-tours-dates.finding` Tavily’s copy listed only November 21. The museum page also cancels both December 12 tours.
- `wl-tours-dates.expect` Does the museum list December 12 or 13 among the cancelled dates for either tour?
- `wl-tours-dates.pin.label` Both Saturday tours cancelled
- `wl-tours-dates.pin.sub` We chose Sunday

### sources / wl-visit-daily

- `wl-visit-daily.title` Hotel tours in the visitor guide
- `wl-visit-daily.publisher` Wing Luke Museum
- `wl-visit-daily.quote` Our Historic Hotel Tours run daily.
- `wl-visit-daily.finding` The guide says daily in one place and Wednesday to Sunday in another.
- `wl-visit-daily.expect` Does the guide still say daily, and do the listed days agree?
- `wl-visit-daily.pin.label` Tour days differ
- `wl-visit-daily.pin.sub` Check the dated schedule

### sources / wl-visit-times

- `wl-visit-times.title` Sunday tour times
- `wl-visit-times.publisher` Wing Luke Museum
- `wl-visit-times.quote` Wednesday—Sunday at 10:30 AM & 3:30 PM. Unavailable 11/21/26 and 12/12/26 due to museum events.
- `wl-visit-times.finding` Sunday tours start at 10:30 am and 3:30 pm. The museum closes at 5 pm.
- `wl-visit-times.expect` When is Sunday’s last hotel tour, and when does the museum close?
- `wl-visit-times.pin.label` Last tour at 3:30 pm
- `wl-visit-times.pin.sub` Museum closes at 5 pm

### sources / wl-access-wheelchair

- `wl-access-wheelchair.title` Wheelchairs at the museum
- `wl-access-wheelchair.publisher` Wing Luke Museum
- `wl-access-wheelchair.quote` guests can borrow a wheelchair with a 22” clearance at the front desk at the museum for the tour and your visit.
- `wl-access-wheelchair.finding` The front desk lends wheelchairs. A lift serves all three floors.
- `wl-access-wheelchair.expect` Can we borrow a wheelchair for the hotel tour, and can we use a lift?
- `wl-access-wheelchair.pin.label` Loan wheelchair
- `wl-access-wheelchair.pin.sub` Ask at the front desk

### sources / wl-access-phone

- `wl-access-phone.title` Tour accommodations
- `wl-access-phone.publisher` Wing Luke Museum
- `wl-access-phone.quote` CALL 206.623.5124 EXT 133
- `wl-access-phone.finding` The museum lists ext. 133 for accommodations and ext. 202 for times on the day.
- `wl-access-phone.expect` Which extension handles tour accommodations?
- `wl-access-phone.pin.label` Ext. 133
- `wl-access-phone.pin.sub` Tour accommodations

### sources / wl-tours

- `wl-tours.title` Historic Hotel Tour
- `wl-tours.publisher` Wing Luke Museum
- `wl-tours.quote` Limited to 15 guests per tour and offered on a first-come, first-served basis. Phone reservations are not available.
- `wl-tours.finding` Only 15 guests, first come, first served. Call ext. 202 on the day to check times.
- `wl-tours.expect` How early should three people line up, and can they confirm the tour or reserve by phone?
- `wl-tours.pin.label` 15 places
- `wl-tours.pin.sub` No phone reservations

### sources / st-beacon-hill

- `st-beacon-hill.title` Beacon Hill Station
- `st-beacon-hill.publisher` Sound Transit
- `st-beacon-hill.quote` No Sound Transit parking is available at this station.
- `st-beacon-hill.finding` Both platforms are listed as accessible. No station parking or public restrooms.
- `st-beacon-hill.expect` What does the station list for platform access, lift alerts, parking and restrooms?
- `st-beacon-hill.pin.label` Beacon Hill
- `st-beacon-hill.pin.sub` We board Link here

### findings

- `findings[0].n` 461 m
- `findings[0].t` uphill on our own between the station and museum
- `findings[1].n` 2 pages
- `findings[1].t` disagree about boarding at 5th and Jackson
- `findings[2].n` 15 places
- `findings[2].t` and no word on how early to line up

### before

- `before[0].title` Call the Wing Luke Museum on Sunday at 206-623-5124, ext. 202.
- `before[0].text` Confirm the 3:30 tour and ask how early to line up for three places. Ask about seats, standing time and a loan wheelchair.
- `before[0].tel` +12066235124
- `before[1].title` Call Seattle’s transportation department at 206-684-7623.
- `before[1].text` Ask if Grandpa can reach and board the streetcar at 5th and Jackson without steps, and how often it runs on Sunday.
- `before[1].tel` +12066847623

### unknowns

- `unknowns[0].q` How early should we line up for three places?
- `unknowns[0].how` Ask the museum on Sunday. It can confirm times but can’t reserve places by phone.
- `unknowns[1].q` How long will Grandpa need to stand?
- `unknowns[1].how` Ask the museum how long the tour lasts, where he can sit and whether a wheelchair is available.
- `unknowns[2].q` Can we get from Link to either exit without stairs?
- `unknowns[2].how` Check station alerts and ask Sound Transit. The map doesn’t show a lift here.
- `unknowns[3].q` Where can we stop for a rest on King Street?
- `unknowns[3].how` Check for a step-free entrance to Hing Hay Park before counting on its seats.
- `unknowns[4].q` Can we board at 5th and Jackson, and when will the next car come?
- `unknowns[4].how` Ask the City. The stop listing and streetcar guide disagree, and the posted times between cars vary.

### origin

- `origin.station` Beacon Hill Station
- `origin.question` How does Grandpa get to Beacon Hill Station?
- `origin.options[0].label` We walk
- `origin.options[0].checks[0]` Check the last crossing to 2702 Beacon Ave S for a lowered kerb.
- `origin.options[0].checks[1]` Check Sunday’s lift alerts before heading out.
- `origin.options[1].label` Someone drops us off
- `origin.options[1].checks[0]` Choose a drop-off on Beacon Ave S where Grandpa can get onto the sidewalk.
- `origin.options[1].checks[1]` Check the step-free way to the northbound platform and the way back to our ride.
- `origin.options[2].label` We take the bus
- `origin.options[2].checks[0]` Check the kerb and crossing between our bus stop and the entrance.
- `origin.options[2].checks[1]` Check the lifts for the trip out and the return to our bus.
- `origin.notes[0]` Sound Transit lists both Link platforms as accessible.
- `origin.notes[1]` There’s no Sound Transit parking and no public restroom at this station.
- `origin.notes[2]` Check again on Sunday. There were no station alerts on Friday night.

### card

- `card.title` Our Sunday together, Grandpa
- `card.steps[0].text` We call the museum on Sunday, ext. 202, and ask how early to line up for the 3:30 tour.
- `card.steps[1].text` We take Link from Beacon Hill to International District/Chinatown.
- `card.steps[2].text` From exit B we walk up S King Street at your pace. It’s 461 metres to the museum and we’re on our own.
- `card.steps[3].text` If the City confirms access, we can use exit A instead and ride from 5th to 7th on Jackson. We walk the rest via 8th.
- `card.steps[4].text` At King and 8th we ask for three places and a loan wheelchair. If the tour fills up, we have the galleries until 5 pm.
- `card.help.label` Call the museum, ext. 202
- `card.help.tel` 206-623-5124
- `card.closing` Everyone deserves to reach the top with energy left for the tour.

### script

- `script.to` Wing Luke Museum, ext. 202
- `script.tel` 206-623-5124
- `script.say` I’m coming with my two grandchildren today. I walk with a cane and tire on hills. We’d love to see the Freeman Hotel rooms together.
- `script.asks[0].q` Is the 3:30 Historic Hotel Tour running today?
- `script.asks[1].q` How many minutes before 3:30 should we be in line for three places?
- `script.asks[2].q` How long is the tour, and where could I sit along the way?
- `script.asks[3].q` Could I borrow a wheelchair at the front desk for the tour?

### map

- `map.zones[0].label` International District/Chinatown
- `map.zones[0].sub` northbound Link platform
- `map.zones[1].label` Wing Luke Museum
- `map.zones[1].sub` East Kong Yick Building
- `map.movers[0].label` First Hill Streetcar

## Picture copy for review

### Grandpa and the hotel rooms

Warm picture-book gouache, soft December light after rain. Keep Grandpa’s flat cap, padded vest and wooden cane and the two children, eight and eleven, consistent throughout. Fictional faces. No text, numbers or logos anywhere.

**Hero** — At the King Street exit of International District/Chinatown Station, wet paving stones catch the afternoon sun. Grandpa, 78, leans in with a smile as the younger child points up S King Street. The older child slips a hand into his free one.

**Gap** — Look east up the long south sidewalk of S King Street. The three are small beside the shop windows, pausing together at a lowered kerb. Across the street, the red brick square and pavilion of Hing Hay Park sit below the Maynard steps. Let the rising pavement carry the eye past them.

**Arrive** — Inside the East Kong Yick Building, the guide has opened a narrow doorway into a preserved single room of the Freeman Hotel. Catch the children peering in together, then turning to see Grandpa’s grin. His hand rests easily on his cane.

