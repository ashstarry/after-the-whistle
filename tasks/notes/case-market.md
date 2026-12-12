# Market case handoff

Mai and her twins have 45 minutes between leaving the Market and the start of Diving Santa. The case is ready for integration. The checker exits 0. All eight engine scenarios below pass.

## Choices for the lead

- I used the two directions to the Ocean Pavilion lift as the main clash. Friends says southeast corner of the Pavilion, SDOT says southwest side in a description of two connections on Overlook Walk. Their frames of reference might differ. A third description says east side of the roof. The pins illustrate these descriptions with the researcher's approximate points. None locates a verified lift. The Market FAQ itself offers both the garage and Overlook Walk, so the pergola scene explains the street crossing as a choice between routes.
- The 199 m gap means no promised door-to-door guide. Seattle Center explicitly describes 24-hour patrols and help with inquiries. The city runs the street and Seattle Center operates the promenade. The shared text plan currently adds “Nobody is responsible for this stretch.” for every owner of kind none. Please review that generic string in light of this distinction. The gap tile cites Seattle Center for the service and names OpenStreetMap for the measurement. The geometry comes from osm.json outside evidence/, so there is no invented OSM quote or archive.
- I kept all 20 source records and their exact quotes, dates, archives, URLs and via values. For Diving Santa, via is both because both fetches occurred. Only the direct copy supports the times. The finding says so. Only the two conflicting directions carry reciprocal clash flags. Dated construction, street rules and empty visitor updates provide context, not current outage alerts. The Market FAQ says Level 1 while the parking page mentions an Alaskan Way exit on Level 2 in a list of locations. The card asks for Alaskan Way and the script checks which button. The Leland Level 1 instruction is separate.
- The morning dive is a deadline at +45, with the afternoon fallback at +225 in fallback and in the traveller copy. There are no scheduled vehicle departures or movers on this walk. The stage uses the deadline marker when departures is empty. No crowd or outage is asserted. The origin is before breakfast and outside the playback clock.
- The lead supplies portrait.jpg, hero.jpg and gap.jpg in art/market. I used only the requested paths. The arrive scene is briefed for the artist but has no extra file dependency. The shared ignore rule covers art/briefs/market.md, which is present on disk. Mai's age cue, bun and coat follow the portrait brief. The breakfast conversation, waves, expressions, clothing details, light and framing are fictional illustration choices.

## Geometry and limits

OpenStreetMap snapshot dated December 11 locally. The standard-library builder refreshes geometry and pace times in the existing, hand-written case. It merges repeated node tags, filters steps, wheelchair=no, private or prohibited access and foot restrictions at nodes and ways, and uses shortest paths on footways, corridors, paths, pedestrian ways and service connections. It allows pedestrian area edges, the Overlook bridge and the two short service-road sections on the approach to Pier 59. No walk on a cycleway. All measurements are planar approximations. No incline tags on any used stretch. A missing kerb or grade record does not establish a flat surface.

| Stretch | Metres | Mapped details | Steady / unhurried minutes |
| --- | ---: | --- | --- |
| Westlake A1 to clock, before breakfast | 576.39 | A1 lift, 11 lowered kerbs, 10 crossing nodes | Outside clock |
| Clock to Leland | 53.66 | Ends at Leland, no crossing or kerb tags | 1 / 1 |
| Leland to pergola approach | 95.39 | Western signal, two lowered tactile kerbs | 2 / 3 |
| Pergola approach to garage lift | 53.68 | Ends at garage lift, no crossing or kerb tags | 1 / 1 |
| Garage lift to Pier 59 | 198.80 | Two signal nodes at one Alaskan Way crossing, both kerbs lowered and tactile. Three other crossing nodes with unknown kerbs | 4 / 6 |
| Garage upper landing to Pavilion upper path if out | 148.78 | No mapped kerbs or crossing nodes, no garage ride | 3 / 4 |
| Pavilion plaza to Pier 59 if out | 84.89 | No mapped kerbs or crossing nodes | 2 / 2 |

- Main path 401.53 m, rounded to 402 m. Leland to garage totals 149.07 m. Split at the turn off the Western sidewalk, node 8035332739, as an approximate boundary between city and Market. The garage node really is tagged elevator in one of the duplicate records. Lifts in the audit include endpoints. One unknown marker per unrecorded crossing, no invented kerb pairs. The street and trail intersections at the service drives are shared with service ways. The plotted line is a network approximation, not surveyed curb-to-curb guidance.
- The clock and main door are disconnected landmarks. Snap offsets are 8.3 m and 7.0 m respectively, excluded from mapped lengths. Both branches use the same final point. The scan and indoor walk are represented at that point because there is no indoor path. Levels and lift access are unverified. The path assumes both required lifts can take an open double stroller.
- The detour has 436.40 m of mapped pieces and **no continuous verified step-free connection**. From the upper garage landing it returns to the elevated walk and stops before steps at 11685314887. The lower path starts at plaza vertex 8653585205 by the southeast corner. They are 10.4 m apart horizontally. Neither point is a claimed lift location. No segment is drawn through the building or down the stairs. The unknown Pavilion time covers the entire missing connection, including finding the lift, waiting, riding and reaching the plaza reference point. The shortest graph connection between those points doubles back to the failed garage lift and was rejected. If the Pavilion lift cannot be used, the detour estimate no longer applies. The driver drop-off is an option outside playback.
- Zones use Main Arcade, Market garage and Ocean Pavilion outlines and both Westlake Link platform polygons. The snapshot lacks a Pier 59 building and a Link station building outline. Westlake Center's station building is for the Monorail. I used the Link platforms and kept Pier 59 as an entrance pin. The view centres on the timed walk, with 16.52 zoom, 45° pitch and −20° bearing.

## Time assumptions

The lead’s 10:45 am departure is fixed as our chosen start because the engine uses relative minutes and a fixed deadline. The Aquarium publishes the 11:30 am and 2:30 pm dives for December 12. Playback uses 1.05 trip minutes per second on a 60-minute rail that the stage extends for long estimates. Fewer than five minutes spare is tight, including exactly on time. Missing means missing the start. We have no dive duration.

- Stroller choices are 0.8 m/s steady by default and 0.6 m/s unhurried. Each move rounds metres divided by speed and 60 to the nearest whole minute. Signal waits, stops and congestion have no separate allowance.
- Leland and garage each default to 4 minutes including the ride, adjustable from 1 to 20 each. The garage switch starts on as a scenario. Off substitutes the two Overlook moves and a 1–30 minute Pavilion transfer, initially 12. We assume Leland works on both branches. No public wait forecast or verified cab size.
- Walk-up ticket purchase starts at 20 minutes for a busy morning scenario. Only the upper figure of 30 minutes is published. Zero models tickets already bought for a suitable slot. The scan and walk to the viewing window are a separate 1–15 minute guess, initially 3. Dial limits are scenario controls, not guarantees. All seven controls are marked unknown.
- With the initial values, arrival is +39, or 11:24 am. A garage wait and ride of 10 minutes leaves zero slack. An 11-minute Leland setting misses by one minute. The default detour arrives at +48 and timed tickets bring that to +28. The call script feeds back only numeric lift answers. The card names both routes conditionally.

## Run from the project root

```sh
app/.venv/bin/python app/data/cases/market/build.py --check
app/.venv/bin/python tools/check_case.py app/data/cases/market
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, whereAt } from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/market/case.json'))
for (const [values, expected, state] of [
  [{},39,'ok'], [{pace:'unhurried'},42,'tight'],
  [{garageTime:10},45,'tight'], [{lelandTime:11},46,'miss'],
  [{lift:false},48,'miss'], [{lift:false,pavilionTime:8},44,'tight'],
  [{lift:false,line:0},28,'ok'], [{line:30},49,'miss']
]) {
  const p = plan(c,values)
  console.log(values,p.arrive,p.verdict.state,p.verdict.n)
  assert.equal(p.arrive, expected)
  assert.equal(p.verdict.state, state)
  assert.equal(p.legs.some(l=>l.id==='gap'), values.lift!==false)
  for (let t=0;t<=Math.max(p.arrive,45);t+=0.25) {
    const pos=whereAt(c,p,t)
    assert.ok(!pos.riding && pos.position.every(Number.isFinite))
  }
}
JS
```

To refresh only the geometry and pace values, run `app/.venv/bin/python app/data/cases/market/build.py`. The builder compares the reference ways and rounded lengths against routes.json before writing.

## Copy for review

The following list collects the authored case copy in reading order by field. Original page titles and quote plates remain verbatim in case.json. The checker verifies those quotes against the local evidence. The brief follows the copy list.

### Title

- `title`  Can the twins and I see Diving Santa at 11:30?

### Summary

- `summary`  Pike Place Market to the Seattle Aquarium

### Persona

- `persona.who`  Mai and the twins
- `persona.line`  Mai pushes a double stroller
- `persona.story.1`  My twins are two. At breakfast they want to know if Santa can swim.
- `persona.story.2`  I’d love to show them at the Aquarium this morning.
- `persona.story.3`  I can’t hold both of them and fold the stroller on the stairs.
- `persona.story.4`  Can we get down from the Market in time for the 11:30 dive?

### Trip

- `trip.1.k`  Saturday
- `trip.1.v`  December 12, 2026, Diving Santa at 11:30 am
- `trip.2.k`  Getting there
- `trip.2.v`  Link to Westlake Station, then breakfast at Pike Place Market
- `trip.3.k`  Our plan
- `trip.3.v`  We’ll try leaving the Market clock at 10:45 am with the double stroller.
- `trip.4.k`  At Pier 59
- `trip.4.v`  Window on Washington Waters, with another dive at 2:30 pm

### Place

- `place.label`  Pike Place Market

### Clock

- `clock.zero`  leaving the Market

### Owners

- `owners.market.label`  Market staff
- `owners.city.label`  City of Seattle
- `owners.aquarium.label`  Aquarium staff
- `owners.transit.label`  Sound Transit
- `owners.none.label`  On our own

### Dials

- `dials.pace.label`  Our stroller pace
- `dials.pace.options.steady.label`  Steady · 0.8 m/s
- `dials.pace.options.unhurried.label`  Unhurried · 0.6 m/s
- `dials.lelandTime.label`  Leland lift wait and ride
- `dials.lift.label`  The garage lift is working
- `dials.garageTime.label`  Garage lift wait and ride
- `dials.pavilionTime.label`  Find and ride the backup lift
- `dials.line.label`  Walk-up ticket line
- `dials.entry.label`  Ticket scan to viewing window

### Legs

- `legs.arcade.label`  Main Arcade
- `legs.arcade.who`  Mai and the twins
- `legs.arcade.scene.title`  Breakfast is over. The twins are ready.
- `legs.arcade.scene.text`  Let’s leave the Market clock at 10:45 am. That gives us 45 minutes to get two little noses up to the glass at Pier 59.
- `legs.arcade.scene.facts.1.n`  54 m
- `legs.arcade.scene.facts.1.t`  to the first lift on OpenStreetMap
- `legs.arcade.scene.facts.2.n`  2 lifts
- `legs.arcade.scene.facts.2.t`  on our way down
- `legs.arcade.scene.task`  Choose a pace that feels right with both children in the stroller.
- `legs.leland.label`  Leland lift
- `legs.leland.who`  At the first lift
- `legs.leland.scene.title`  Can we all ride together?
- `legs.leland.scene.text`  The Market welcomes strollers in most buildings. Its guide doesn’t give the width of the lift door or the wait on a Saturday.
- `legs.leland.scene.facts.1.n`  Level 1
- `legs.leland.scene.facts.1.t`  for Western Avenue
- `legs.leland.scene.task`  Ask if the double stroller fits through the doors without folding.
- `legs.western.label`  Western Avenue
- `legs.western.who`  Crossing Western Avenue
- `legs.western.scene.title`  Cross Western at Pike Street.
- `legs.western.scene.text`  The Hillclimb has stairs. Across Western, look for the pergola by the garage entrance.
- `legs.western.scene.facts.1.n`  95 m
- `legs.western.scene.facts.1.t`  from the Leland lift to the pergola approach
- `legs.western.scene.facts.2.n`  2 kerbs
- `legs.western.scene.facts.2.t`  mapped as lowered with tactile paving
- `legs.western.scene.task`  Cross at the signal, then turn right.
- `legs.pergola.label`  The pergola
- `legs.pergola.who`  At the garage
- `legs.pergola.scene.title`  Two ways down from the pergola.
- `legs.pergola.scene.text`  The city describes a path over Alaskan Way. The Market also lists that walk, but its wheelchair directions point to the garage lift. That lift leaves us on the near side of the street.
- `legs.pergola.scene.facts.1.n`  54 m
- `legs.pergola.scene.facts.1.t`  along the garage approach to the lift
- `legs.pergola.scene.task`  Switch the garage lift off to try the route above Alaskan Way.
- `legs.garage.label`  Garage lift
- `legs.garage.who`  Waiting for the waterfront lift
- `legs.garage.scene.title`  One more lift to street level.
- `legs.garage.scene.text`  The garage posts its hours. We couldn’t find a live lift update or a wait time. The closure notice you may find in a search dates back to 2022.
- `legs.garage.scene.facts.1.n`  206-774-5316
- `legs.garage.scene.facts.1.t`  Market Parking Team
- `legs.garage.scene.task`  Ask which button takes you to the Alaskan Way exit.
- `legs.gap.label`  On our own
- `legs.gap.who`  On our own to Pier 59
- `legs.gap.scene.title`  From the lift to Pier 59, we’re on our own.
- `legs.gap.scene.text`  Go south to Pike Street and cross Alaskan Way at the signal. Watch for the bike path and two service drives before the Aquarium door. Seattle Center patrols the park, but we found no offer of a guide from door to door.
- `legs.gap.scene.facts.1.n`  199 m
- `legs.gap.scene.facts.1.t`  on OpenStreetMap, unverified on foot
- `legs.gap.scene.facts.2.n`  2 kerbs
- `legs.gap.scene.facts.2.t`  mapped as lowered at Alaskan Way
- `legs.gap.scene.facts.3.n`  3 crossings
- `legs.gap.scene.facts.3.t`  with no kerb record at the bike path and drives
- `legs.gap.scene.task`  Check the kerbs at the bike path and drives before rolling across.
- `legs.overlook.label`  Overlook Walk
- `legs.overlook.who`  Above Alaskan Way
- `legs.overlook.scene.title`  If the garage lift is out, stay up high.
- `legs.overlook.scene.text`  From the pergola, continue to the plaza and follow Overlook Walk over the road. The park describes ramps on the upper part. We still need a lift to get down with the stroller.
- `legs.overlook.scene.facts.1.n`  149 m
- `legs.overlook.scene.facts.1.t`  mapped to the upper path by the Pavilion
- `legs.overlook.scene.task`  Get directions to the Ocean Pavilion lift before leaving the pergola.
- `legs.pavilion.label`  Pavilion lift
- `legs.pavilion.who`  Looking for the lift
- `legs.pavilion.scene.title`  Southeast or southwest?
- `legs.pavilion.scene.text`  The park guide says southeast, the city’s opening post says southwest and a third page says the east side of the roof. They may be describing the lift from different places. Our map can’t show the connection, so this plan assumes we find a working lift that fits us all.
- `legs.pavilion.scene.facts.1.n`  3 descriptions
- `legs.pavilion.scene.facts.1.t`  no confirmed lift location on the map
- `legs.pavilion.scene.task`  Call the Aquarium at 206-693-6139 for the way down with a double stroller.
- `legs.promenade.label`  The promenade
- `legs.promenade.who`  On our own across the plaza
- `legs.promenade.scene.title`  Pier 59 is across the plaza.
- `legs.promenade.scene.text`  The map picks up at the Pavilion’s southeast corner. The lift may let us out somewhere else, so the walk to Pier 59 could change.
- `legs.promenade.scene.facts.1.n`  85 m
- `legs.promenade.scene.facts.1.t`  mapped from that corner to the Pier 59 entrance area
- `legs.promenade.scene.task`  Ask for Pier 59 when you get off the lift.
- `legs.tickets.label`  Ticket line
- `legs.tickets.who`  Outside Pier 59
- `legs.tickets.scene.title`  There may be a line outside.
- `legs.tickets.scene.text`  Buying tickets here can take up to half an hour. You can choose an entry time online before breakfast.
- `legs.tickets.scene.facts.1.n`  0 min
- `legs.tickets.scene.facts.1.t`  for buying tickets here if you already have them
- `legs.tickets.scene.task`  Set the walk-up line to zero if you have timed tickets for this visit.
- `legs.inside.label`  To the window
- `legs.inside.who`  Inside Pier 59
- `legs.inside.scene.title`  Leave time to get to the glass.
- `legs.inside.scene.text`  Our tickets still need a scan. We don’t know how long it will take to get through the doors and find a view for two little ones.
- `legs.inside.scene.facts.1.n`  Pier 59
- `legs.inside.scene.facts.1.t`  Window on Washington Waters
- `legs.inside.scene.task`  Ask Guest Services where the twins can see from the stroller.
- `legs.dive.label`  Diving Santa
- `legs.dive.who`  At the viewing window
- `legs.dive.scene.title`  Two chances to wave.
- `legs.dive.scene.text`  Santa swims at Window on Washington Waters. If the morning dive has started without us, he’s back at 2:30 pm.
- `legs.dive.scene.facts.1.n`  December 12
- `legs.dive.scene.facts.1.t`  two Saturday dives at Pier 59
- `legs.dive.scene.task`  Help the twins spot Santa underwater.

### Deadline

- `deadline.label`  11:30 am dive

### Verdict

- `verdict.ok.k`  In time for the 11:30 dive
- `verdict.ok.n`  {slack} min to spare
- `verdict.ok.s`  We reach the window {arrive} minutes after leaving the Market if both lifts can take us. A wait at a crossing will use some of that spare time.
- `verdict.tight.k`  Just in time for 11:30
- `verdict.tight.n`  {slack} min to spare
- `verdict.tight.s`  One full lift could cost us the start. If you still need tickets, book a morning entry online.
- `verdict.miss.k`  We miss the start
- `verdict.miss.n`  {late} min late
- `verdict.miss.s`  Take your time. Santa dives again at 2:30 pm today at Window on Washington Waters in Pier 59.

### Sources

- `sources.ppm-walk-waterfront.finding`  The Market points wheelchair users to the garage lift and also describes Overlook Walk.
- `sources.ppm-walk-waterfront.expect`  Which lift does the Market recommend for wheelchair access and what other route leaves the pergola?
- `sources.ppm-walk-waterfront.pin.label`  Waterfront lift
- `sources.ppm-walk-waterfront.pin.sub`  End of the pergola
- `sources.ppm-walk-leland.finding`  From the clock, go past the bakery to the Leland lift and cross Western Avenue.
- `sources.ppm-walk-leland.expect`  What steps does the guide give from the Clock & Sign to Western Avenue, and does it give a lift wait?
- `sources.ppm-walk-leland.pin.label`  First lift
- `sources.ppm-walk-leland.pin.sub`  Leland, Level 1
- `sources.ppm-parking.finding`  The garage opens at 5 am and closes at 2 am. The Parking Team takes calls at 206-774-5316.
- `sources.ppm-parking.expect`  What are the garage hours, lift hours and Parking Team number?
- `sources.ppm-parking.pin.label`  Market Parking Team
- `sources.ppm-parking.pin.sub`  206-774-5316
- `sources.ppm-stroller.finding`  Most shops welcome strollers. The Market gives no lift dimensions here.
- `sources.ppm-stroller.expect`  Does the Market give lift dimensions or specific advice for double strollers?
- `sources.ppm-stroller.pin.label`  Strollers welcome
- `sources.ppm-stroller.pin.sub`  Most Market buildings
- `sources.ppm-elevator-2022.finding`  This construction notice runs through May 2023. It can’t tell us if the lift works today.
- `sources.ppm-elevator-2022.expect`  What dates does the closure cover and is there a newer update?
- `sources.ppm-elevator-2022.pin.label`  Old closure notice
- `sources.ppm-elevator-2022.pin.sub`  Posted in 2022
- `sources.ppm-visit.finding`  The shared street dates on this page end in March 2026.
- `sources.ppm-visit.expect`  Do the street rules now cover December 12, 2026?
- `sources.ppm-visit.pin.label`  Winter street rules
- `sources.ppm-visit.pin.sub`  Check the dates
- `sources.city-accessibility.finding`  The city lists four waterfront lifts. It gives hours for Union Street but no live status.
- `sources.city-accessibility.expect`  Which lifts connect to the waterfront, and does the city list operating hours or outages?
- `sources.city-accessibility.pin.label`  Four waterfront lifts
- `sources.city-accessibility.pin.sub`  City access guide
- `sources.city-overlook-walk.finding`  The city describes a stroller route above Alaskan Way.
- `sources.city-overlook-walk.expect`  Does the city describe a stroller route without crossing Alaskan Way at street level?
- `sources.city-overlook-walk.pin.label`  Over the road
- `sources.city-overlook-walk.pin.sub`  Overlook Walk
- `sources.fwp-overlook-ramps.finding`  The park describes ramps on the upper walk and a lift at the Pavilion.
- `sources.fwp-overlook-ramps.expect`  How far do the ramps go, and how do visitors reach the promenade?
- `sources.fwp-overlook-ramps.pin.label`  Upper ramps
- `sources.fwp-overlook-ramps.pin.sub`  Overlook Walk
- `sources.fwp-elevator-se.finding`  The park guide places the Pavilion lift at the southeast corner.
- `sources.fwp-elevator-se.expect`  Which corner does the Overlook Walk guide name for the Pavilion lift?
- `sources.fwp-elevator-se.pin.label`  Southeast corner?
- `sources.fwp-elevator-se.pin.sub`  Park guide, approximate
- `sources.sdot-elevator-sw.finding`  The city’s October 2024 opening post places the lift on the southwest side.
- `sources.sdot-elevator-sw.expect`  Which side of the Ocean Pavilion does the city name for the lift?
- `sources.sdot-elevator-sw.pin.label`  Southwest side?
- `sources.sdot-elevator-sw.pin.sub`  City post, approximate
- `sources.fwp-elevator-east.finding`  Another park page points to the east side of the Pavilion roof.
- `sources.fwp-elevator-east.expect`  Where does the park tell visitors to take the lift down from the roof?
- `sources.fwp-elevator-east.pin.label`  East side?
- `sources.fwp-elevator-east.pin.sub`  Roof guide, approximate
- `sources.fwp-elevator-owner.finding`  The Aquarium handles Pavilion lift closures. The park gives 206-693-6139 for help.
- `sources.fwp-elevator-owner.expect`  Who handles a broken Ocean Pavilion lift and what number should visitors call?
- `sources.fwp-elevator-owner.pin.label`  Pavilion lift help
- `sources.fwp-elevator-owner.pin.sub`  206-693-6139
- `sources.fwp-no-guarantee.finding`  Friends of Waterfront Park cannot guarantee that the lifts will be available.
- `sources.fwp-no-guarantee.expect`  Does the park group maintain the lifts or guarantee availability?
- `sources.fwp-visitor-updates.finding`  The park lists no access updates. That leaves the lift status open.
- `sources.fwp-visitor-updates.expect`  Are any lift outages or closures listed for Overlook Walk?
- `sources.seattle-center-park.finding`  Seattle Center patrols the park. Its page offers no escort from the garage lift to Pier 59.
- `sources.seattle-center-park.expect`  Who patrols the promenade and is there a door-to-door escort from the garage to the Aquarium?
- `sources.seattle-center-park.pin.label`  Park patrols
- `sources.seattle-center-park.pin.sub`  Waterfront promenade
- `sources.aquarium-santa.finding`  The Aquarium lists both dives for December 12 at Pier 59. Tavily’s copy omitted the times. The direct page gives 11:30 am and 2:30 pm.
- `sources.aquarium-santa.expect`  When and where are the public dives on December 12, 2026, including the afternoon dive?
- `sources.aquarium-santa.pin.label`  Diving Santa
- `sources.aquarium-santa.pin.sub`  11:30 am and 2:30 pm
- `sources.aquarium-line.finding`  Buying tickets at Pier 59 can mean up to 30 minutes outside. You can book timed entry online.
- `sources.aquarium-line.expect`  How long could the walk-up line take, and where can timed ticket holders enter?
- `sources.aquarium-line.pin.label`  Walk-up tickets
- `sources.aquarium-line.pin.sub`  Up to 30 minutes
- `sources.aquarium-dropoff.finding`  A driver can stop in the loading zone on the water side of Alaskan Way.
- `sources.aquarium-dropoff.expect`  Where is the accessible drop-off in relation to the Aquarium and Alaskan Way?
- `sources.aquarium-dropoff.pin.label`  Accessible drop-off
- `sources.aquarium-dropoff.pin.sub`  West side of Alaskan Way
- `sources.st-westlake.finding`  Sound Transit lists both Link platforms as accessible. The Monorail stop says “Unknown”.
- `sources.st-westlake.expect`  What accessibility status does Sound Transit give for the two Link platforms and the Monorail stop?
- `sources.st-westlake.pin.label`  Westlake Station
- `sources.st-westlake.pin.sub`  A1 street lift

### Findings

- `findings.1.n`  199 m
- `findings.1.t`  on our own to Pier 59, mapped by OpenStreetMap
- `findings.2.n`  2 pages
- `findings.2.t`  give different directions to the Pavilion lift
- `findings.3.n`  2 waits
- `findings.3.t`  with no published time for either Market lift

### Before

- `before.1.title`  Call the Market Parking Team, 206-774-5316.
- `before.1.text`  Ask when the Leland and garage lifts run on Saturday, how long the waits are and whether both can take an open double stroller.
- `before.2.title`  Call the Aquarium about the Pavilion lift, 206-693-6139.
- `before.2.text`  Ask which corner to head for from Overlook Walk, whether the lift is working and if the stroller fits. Reserve timed entry online for the morning dive.

### Unknowns

- `unknowns.1.q`  How long will we wait at each Market lift?
- `unknowns.1.how`  Ask the Parking Team about Saturday mornings. Try their estimates on the clock.
- `unknowns.2.q`  Can we ride together with the stroller open?
- `unknowns.2.how`  Check door widths and service with the Market and Aquarium. We found no live status page for these lifts.
- `unknowns.3.q`  Where does the Pavilion lift come out?
- `unknowns.3.how`  Ask the Aquarium for directions at both ends. OpenStreetMap leaves a gap between the upper walk and the plaza.
- `unknowns.4.q`  What are the kerbs like at the bike path and the two drives?
- `unknowns.4.how`  OpenStreetMap has no kerb record there. Our walking times leave out waits at signals.
- `unknowns.5.q`  How long from the ticket scan to the viewing window?
- `unknowns.5.how`  Ask at Pier 59 and leave room for a wait inside.

### Origin

- `origin.question`  How will you get to the Market for breakfast?
- `origin.station`  Westlake Station
- `origin.options.link.label`  Link to Westlake
- `origin.options.link.checks.1`  Can we board with the stroller open and roll straight out at Westlake?
- `origin.options.link.checks.2`  Check lift alerts for the return too. Look for the A1 street lift at 4th and Pine.
- `origin.options.link.checks.3`  From A1 to the Market clock, OpenStreetMap shows 576 m without steps. All 11 recorded kerbs are lowered. The slope is unknown.
- `origin.options.bus.label`  A bus to the Market
- `origin.options.bus.checks.1`  Ask about boarding with the double stroller and the nearest stop with a step-free way to the clock.
- `origin.options.bus.checks.2`  Check where to board for home if we stay for the afternoon dive.
- `origin.options.car.label`  Drive to the Market garage
- `origin.options.car.checks.1`  The Market lists accessible parking near the lifts on each level. Check which lift reaches breakfast.
- `origin.options.car.checks.2`  Ask which way back to the car works if the waterfront lift goes out.
- `origin.notes.1`  Sound Transit lists both Westlake Link platforms as accessible. The Monorail stop on the same page has no confirmed status.
- `origin.notes.2`  Call or text Sound Transit Security at 206-398-5268 any time.
- `origin.notes.3`  Check the Leland lift’s closing time before going down. OpenStreetMap suggests 5 pm. The Aquarium is open until 6 pm.
- `origin.notes.4`  Overlook Walk normally closes at 10 pm. Check the Pavilion lift separately before counting on it for the trip back.
- `origin.notes.5`  If both waterfront routes are out, a driver can drop us in the loading zone on the west side of Alaskan Way by the Aquarium.

### Card

- `card.title`  Saturday with the twins
- `card.steps.1.text`  At 10:45 am we leave the Market clock, go past the bakery and take the Leland lift to Level 1.
- `card.steps.2.text`  Cross Western at Pike, turn right and follow the pergola to the garage lift.
- `card.steps.3.text`  Take the garage lift down to Alaskan Way. If it’s out, call 206-693-6139 to confirm the Pavilion lift before using Overlook Walk.
- `card.steps.4.text`  From the garage lift it’s about 199 m on our own. Go south and cross Alaskan Way at Pike. Watch for bikes and the two drives.
- `card.steps.5.text`  At Pier 59 ask for Window on Washington Waters. Santa dives at 11:30 am and again at 2:30 pm.
- `card.help.label`  Call the Market Parking Team
- `card.closing`  Every child deserves a chance to wave back.

### Script

- `script.to`  Pike Place Market Parking Team
- `script.say`  Hi, I’m Mai. I’m taking my two-year-old twins from the Market to the Aquarium on Saturday, December 12. We’ll be under the clock at 10:45 with a double stroller.
- `script.asks.1.q`  Will the Leland lift and the waterfront lift at the end of the pergola both be running?
- `script.asks.2.q`  Can I get the double stroller into both without folding it?
- `script.asks.3.q`  How many minutes should I allow to wait for and ride the Leland lift?
- `script.asks.4.q`  How many minutes should I allow to wait for and ride the garage lift?
- `script.asks.5.q`  Which level lets us out on Alaskan Way, and when do the lifts close for the trip back?

### Map

- `map.zones.1.label`  Main Arcade
- `map.zones.1.sub`  Pike Place Market
- `map.zones.2.label`  Market garage
- `map.zones.2.sub`  Waterfront lift
- `map.zones.3.label`  Ocean Pavilion
- `map.zones.3.sub`  Lift location unclear
- `map.zones.4.label`  Westlake
- `map.zones.4.sub`  Link platform 1108
- `map.zones.5.label`  Westlake
- `map.zones.5.sub`  Link platform 1121
- `map.attribution`  © OpenStreetMap contributors, ODbL. Mapped December 11, 2026. No field survey.

### Fallback

- `fallback.label`  2:30 pm dive at Pier 59

### Art brief

Warm picture-book gouache. Keep Mai’s dark curls in a bun, her raincoat and the twins’ two little knit hats consistent. No text, letters, numbers or logos, even on signs or the clock.

**Hero** — A bright December morning under Pike Place Market’s big round clock, its hands against a plain face. Mai bends over the double stroller to share a smile with her two-year-olds. Behind them, the covered Main Arcade and trays of bread by the bakery.

**Gap** — Look down from the garage side of Alaskan Way at Pike Street. A small Mai and two hats wait at the lowered kerb. Let the striped crossing fill the foreground, with the separate waterfront bike path beyond it, the promenade and Pier 59 on the water.

**Arrive** — At Pier 59’s Window on Washington Waters, see two mittened hands wave up at a red-suited diving Santa through the glass. Kelp and fish drift past his bubbles. Mai crouches beside the stroller, watching the twins’ faces in the blue light.
