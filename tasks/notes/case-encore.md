# Encore handoff

The offline checker passes. The case follows Mia and her grandmother Rosa from the last horn at Climate Pledge Arena to the southbound 1 Line platform, with a branch to MoPOP if Westlake access fails. It covers the journey onward to Columbia City in the timetable, origin checks and phone card.

## For the lead and stage owner

- The shared engine I tested still uses the earlier open verdict for total mode. Please implement the SPEC addendum in app/web/engine.js so total minutes at or below tightAbove use ok, greater totals use tight, and {unowned} sums active legs whose owner kind is none. The case supplies both templates. The legacy open template shows the arithmetic for both paces in the meantime. Its fixed walking figures must be reviewed if the distances or speeds change. I did not edit the engine.
- The stage and text plan should show the short mall connection and campus as time without an arranged helper. A city owner, an easement or a security number does not guarantee an escort. The shared text plan's generic responsibility wording deserves a check. Please check the seven dials, clusters of station pins and 22 reading rows on small screens. No browser or live network tests here.
- The phone form currently treats every linked answer as a number. Only the queue answer sets a dial. The lift and train questions have text answers and the traveller can set the two switches on the stage.
- The art owner supplies portrait.jpg, hero.jpg and gap.jpg under app/web/art/encore. The arrival picture is briefed without creating an extra dependency. The shared ignore rule covers art/briefs/encore.md. The brief exists on disk.

## Verify from the project root

The first command only reports. The second refreshes the geometry and walking durations in the existing hand-authored case. It writes only case.json.

```sh
app/.venv/bin/python app/data/cases/encore/build.py --report
app/.venv/bin/python app/data/cases/encore/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/encore
```

The checker reports 8 legs including alternatives, 6 owners, 40 minutes at defaults and no deadline. This exact test covers both paces, both values of each switch and every whole minute of the 1–60 minute queue. It checks the route, independent time sums, template availability and finite positions every quarter minute. The last two columns compare the specified state with the shared engine. All 480 scenarios passed the timing and path checks. The old open state is logged separately.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { plan, whereAt } from './app/web/engine.js';
const data = JSON.parse(readFileSync('app/data/cases/encore/case.json','utf8'));
let count=0;
for (const pace of ['steady','unhurried']) for (const both of [false,true])
for (const lift of [true,false]) for(let line=1;line<=60;line++) {
  const p=plan(data,{pace,both,lift,line});
  const alone=p.legs.filter(l=>data.owners[l.owner].kind==='none').reduce((t,l)=>t+l.minutes,0);
  const walk=pace==='steady'?9:15;
  const last=lift?'link':'pickup';
  assert.equal(p.legs.at(-1).id,last);
  assert.equal(alone,walk+(lift?3:pace==='steady'?5:8));
  assert.equal(p.arrive,8+alone+(lift?line+2+3:0));
  assert.equal(p.legs[2].id,lift?(both?'queue':'single'):'pickup');
  const expected=p.arrive>data.verdict.tightAbove?'tight':'ok';
  assert.ok(data.verdict[expected].s.includes('{unowned}'));
  if (p.verdict.state!=='open') {
    assert.equal(p.verdict.state,expected);
    assert.ok(p.verdict.s.includes(alone+' min'));
  }
  assert.ok(p.verdict.n.includes(p.arrive+' min'));
  for (let t=0;t<=p.arrive;t+=.25) assert.ok(whereAt(data,p,t).position.every(Number.isFinite));
  if (!both && ((lift && [15,16].includes(line)) || (!lift && line===15)))
    console.log(pace,last,line,p.arrive,alone,expected,p.verdict.state);
  count++;
}
console.log(count,'scenarios passed');
JS
```

| Scenario | Clock stops at | Total min | On our own min | SPEC verdict |
| --- | --- | ---: | ---: | --- |
| Steady, 15 min line | Link platform | 40 | 12 | ok |
| Steady, 16 min line | Link platform | 41 | 12 | tight |
| Unhurried, 15 min line | Link platform | 46 | 18 | tight |
| Steady, lift off | MoPOP | 22 | 14 | ok |
| Unhurried, lift off | MoPOP | 31 | 23 | ok |

The lift-off total ends sooner because it omits the car wait and ride. It says nothing about which option gets home sooner. A switch from a 16-minute line to the lift-out route crosses the threshold. No missed-train verdict exists in total mode.

## Map and limits

OpenStreetMap contributors, ODbL, 2026-12-12 07:45:21 UTC. The standard-library builder uses a shortest-path search and local distances on the supplied node coordinates. It excludes steps, wheelchair=no, restricted foot or general access, private access and the two closure ways at nodes or ways as applicable. The campus graph uses street-level footways, pedestrian ways and paths including area edges. No indoor or bridge shortcuts. The walk to the lift uses a separate level 2 graph. Missing tags are unknowns. No survey, temporary barriers, width, lighting, crowd delay, rest stops or slope corrections assumed. No known steps used. Map attribution and distances are in the case and here. osm.json is outside evidence, so the distance tile cites the Seattle Center page for assistance and the scene identifies the map separately.

| Segment | Length | What is known |
| --- | ---: | --- |
| Seat to Entry 8 | Unknown | A stay at the public door represents the exit. No mapped seat or promise of a return escort. |
| Entry 8 to Seattle Center Monorail | 421.1 m | All 28 points match the research path to six decimals. One bollard. No crossing, kerb, incline or lift tags. Stay south of the blocked section of 3rd Avenue North. |
| Station entrance to platform approach | 17.7 m | Same segment in either queue scenario. No crossing, kerb, incline or lift tags. Actual ramp, boarding gate and line shape during works are unknown. |
| Monorail | 1,482.2 m | One connected beam between stop positions 30343782 and 8511570928. The actual train and beam are unknown. No pedestrian attributes apply. |
| Westlake platform to mall lift | 23.3 m | Research point to footway access inside the platform area, then mapped footway to lift 13799967411. About 22.3 m direct. One lift with levels −1, 0 and 2. No crossing, kerb or incline record. No other step-free exit verified. |
| Mezzanine to Link | Unknown | 29.9 m horizontal separation across levels. The platform lifts and connecting route are absent. A stay pins the transfer at the platform without drawing a false route. |
| Southbound track shown | 1,613.5 m | The extract ends downtown before Columbia City. The plotted mover starts on the southbound track at stop 3401122597. |
| Station entrance to MoPOP | 221.7 m | No crossing, kerb, incline or lift tags. The edge of a mapped pedestrian area leads toward museum entrance 1735589670, a proxy for the pickup area. Confirm the actual spot. |
| Crowd only | 421, 472, 483, 627 m | Four paths from Entries 8 and 1 to station and museum. The 120 figures are purely illustrative. |

The station approach ends 24.2 m from the representative train stop. Alighting offset is 6.0 m. These offsets model platform and train positions, with boarding included in the queue and exit from the train in the handoff. The area connector is an estimate. No verified step-free path runs through the entire indoor transfer. A1 from street level cannot solve a failure at the third floor. The arena, Westlake Center and Westlake station use building outlines 25123756, 36869314 and 333355312. At Seattle Center no station building is supplied, so the concourse and platform use 637649471 and 333355314. Link uses the southbound platform 774680182. Source pins mark related places, sometimes shared, never a surveyed pickup point or staff position. Camera at the campus, zoom 15.7, pitch 53, bearing −18, chosen for the main gap.

## Editorial choices and timing assumptions

- Fictional Mia, 16, and Rosa, 78, follow the research. The memory of learning to follow the puck, dialogue, attending to the horn and all pictured poses, expressions, clothes, weather, light and views are story choices. The ten-minute sitting preference is character detail only. Artwork follows the portrait brief. The happy ending is illustrative.
- The arena describes first-come help to a seat and advance pickup for leaving early. No guaranteed pickup after the horn. I used the door as the limit of any arena help and asked about the return. Seattle Center requests advance notice for personal assistance. The pair has no prearranged campus assistance.
- All seven controls are marked as guesses. The clock is relative to the horn with a starting span of 60 minutes and playback at one minute per second. The stage extends the span for longer estimates. The 40-minute threshold is a planning prompt borrowed from the addendum, with no official or medical meaning.
- The exit guess is 8 min, adjustable 1–30. Walking uses 0.8 m/s steady by default or 0.5 m/s unhurried, rounded up per leg. Campus takes 9 or 15 minutes. MoPOP takes an extra 5 or 8. Walks include no separate rest allowance. The line guess is 15 min, adjustable 1–60, covering station approach through boarding. Dial bounds are illustration choices.
- The train switch starts off to explore limited service. One train versus both changes the queue scene and gate information. The operator gives 4 minutes at peak events and roughly 8–10 during construction. It gives no formula connecting train count to waiting time. No interval is added to the line or automatically subtracted. The FAQ supplies the approximate two-minute ride.
- The lift starts on as a scenario, including after-hours access. The walk, lift wait and trip to the mezzanine together take a guessed 3 min, adjustable 1–20. These are unowned. The next transfer to the Link platform is a separate 3 min, adjustable 1–20. It assumes a functioning Link lift. Security is a contact, with no promise of an escort. Off means the problem is known by the Seattle Center entrance. We avoid boarding and use the arena rideshare backup. If already at Westlake, contact staff and mall security. No current shuttle, bus or accessible car availability is assumed.
- No source provides a horn time. A Saturday closing of 11 pm and the policy for unlisted events do not establish a last boarding relative to the horn. The 1 Line timetable gives 12:34 am and 12:52 am on the final Saturday southbound trip, an 18-minute ride. These clock times appear in scenes. Case and mover departure arrays stay empty. The Monorail moves via its timed leg. No invented trains leave on the rail. No Link wait, ride home, street after Columbia City, pickup delay or fare assumption is in the clock.
- All 21 source IDs retained with dated metadata plus the archived arena entrance page from MANIFEST.tsv. Shortened findings, targeted exact excerpts and new reread questions and pins. Both PDF URLs remain, with the adjacent archived text extractions for the UTF-8 checker. No original evidence modified. The two reciprocal clashes distinguish unknown access from a documented outage, and event frequency from construction limits. Mall hours disagree within one page. The 2007 right of access cannot settle present maintenance. A Friday alert about King Street is merely an example of the separate feed, which contained no Westlake notice. The shuttle notice is explicitly historical and its phone number is excluded from the case.

## Copy for lead review

The following inventory reproduces all traveller-facing lines, including alternate scenes, labels, phone numbers, verbatim evidence and reread questions. Quotes are from the archive. Please review the assistance boundary, difference between the two train scenarios, after-hours lift wording, and both clock endpoints first.


### title

- `title` — Can Grandma and I stay for the final horn?

### summary

- `summary` — Climate Pledge Arena to the 1 Line by Monorail

### persona

- `persona.who` — Grandma Rosa and me
- `persona.line` — Grandma uses a walker
- `persona.story[0]` — I’m Mia. When I was little, Grandma Rosa taught me to follow the puck.
- `persona.story[1]` — Now I’m taking her to see the Kraken.
- `persona.story[2]` — She walks with a four-wheeled walker. After about ten minutes she likes to sit down.
- `persona.story[3]` — Can we stay for the final horn and still get home together?

### trip

- `trip[0].k` — Game
- `trip[0].v` — Seattle Kraken vs Nashville Predators, Saturday, December 12, 2026
- `trip[1].k` — At the arena
- `trip[1].v` — Doors at 5:30 pm, puck drop at 7 pm
- `trip[2].k` — Going home
- `trip[2].v` — Seattle Center Monorail to Westlake, then the 1 Line south to Columbia City
- `trip[3].k` — On the clock
- `trip[3].v` — From the final horn to the Link platform, or to MoPOP if the lift is out

### place

- `place.label` — Climate Pledge Arena

### clock

- `clock.zero` — the final horn

### owners

- `owners.host.label` — Arena Guest Services
- `owners.none.label` — On our own
- `owners.city.label` — Seattle Center
- `owners.mono.label` — Monorail staff
- `owners.mall.label` — Westlake Center Security
- `owners.transit.label` — Sound Transit

### dials

- `dials[0].label` — Grandma’s pace
- `dials[0].options[0].label` — Steady
- `dials[0].options[1].label` — Unhurried
- `dials[1].label` — Monorail line to boarding
- `dials[2].label` — The Westlake Center lift is working
- `dials[3].label` — Both Monorail trains are running
- `dials[4].label` — Seat to Entry 8
- `dials[5].label` — Westlake platform to mezzanine
- `dials[6].label` — Mezzanine to Link platform

### legs / exit

- `exit.label` — To Entry 8
- `exit.who` — Grandma and me
- `exit.scene.title` — The horn sounds. You stayed.
- `exit.scene.text` — Now you need a way out with the walker. The arena offers help to your seat, but only mentions arranging a pickup if you leave early.
- `exit.scene.plates[0].quote` — A Guest Services Accessibility Assistant will escort guests to their seat, and pre-arrange a pick-up time if they choose to leave before the end of the event.
- `exit.scene.facts[0].n` — Entry 8
- `exit.scene.facts[0].t` — faces Seattle Center
- `exit.scene.task` — On the way in, ask Guest Services about help back to Entry 8 after the horn.

### legs / gap

- `gap.label` — Across campus
- `gap.who` — On our own
- `gap.scene.title` — For 421 metres, it’s just the two of you.
- `gap.scene.text` — Arena help ends at the doors. Seattle Center asks for ten business days to arrange help, too late for Saturday. You’re on your own until the Monorail, on a route we haven’t walked.
- `gap.scene.plates[0].quote` — From the Seattle Center station it is just a short walk to Climate Pledge Arena.
- `gap.scene.plates[1].quote` — please contact Seattle Center customer service ten (10) business days in advance at (206) 684-7200 to allow for your personal assistance to be arranged.
- `gap.scene.facts[0].n` — 421 m
- `gap.scene.facts[0].t` — on OpenStreetMap, no steps shown
- `gap.scene.facts[1].n` — 1 bollard
- `gap.scene.facts[1].t` — recorded, no kerb or slope data
- `gap.scene.facts[2].n` — 9 min
- `gap.scene.facts[2].t` — at 0.8 m/s, steady
- `gap.scene.facts[3].n` — 15 min
- `gap.scene.facts[3].t` — at 0.5 m/s, unhurried
- `gap.scene.task` — Follow Seattle Storm Way to Harrison Street. Check the signs for the closed path north on 3rd Avenue.

### legs / single

- `single.label` — One train
- `single.who` — In line with Grandma
- `single.scene.title` — What if only one train runs?
- `single.scene.text` — After the walk, Grandma may have to stand in line with her walker. The operator warns that sometimes only one train will run during construction. Neither page says how long you’ll wait for room.
- `single.scene.plates[0].quote` — During peak event service, the Monorail departs every 4 minutes.
- `single.scene.plates[1].quote` — The Monorail will continue to depart each station approximately every 8-10 minutes.
- `single.scene.facts[0].n` — 8 to 10 min
- `single.scene.facts[0].t` — between trains, approximately
- `single.scene.facts[1].n` — Doors 2 and 7
- `single.scene.facts[1].t` — yellow gates for the walker
- `single.scene.task` — Before joining the line, check the Westlake lift and ask where Grandma can sit without losing her place.

### legs / queue

- `queue.label` — Two trains
- `queue.who` — In line with Grandma
- `queue.scene.title` — Two trains. How long on her feet?
- `queue.scene.text` — Imagine both trains running. Even at peak service a train can arrive before there’s room for you both. No page says how long Grandma might stand with her walker.
- `queue.scene.plates[0].quote` — During peak event service, the Monorail departs every 4 minutes.
- `queue.scene.plates[1].quote` — Both trains will be available during times of high demand as much as possible for large events at Seattle Center and Climate Pledge Arena.
- `queue.scene.facts[0].n` — 2 yellow gates
- `queue.scene.facts[0].t` — per train, at doors 2 and 7
- `queue.scene.facts[1].n` — 4 min
- `queue.scene.facts[1].t` — between peak departures
- `queue.scene.task` — Before joining the line, check the Westlake lift and ask where Grandma can sit without losing her place.

### legs / ride

- `ride.label` — Monorail
- `ride.who` — Riding to Westlake
- `ride.scene.title` — Next stop, Westlake.
- `ride.scene.text` — Can Grandma get downstairs when the train arrives? The Monorail says yes, by lift. Sound Transit marks that same stop’s access as unknown.
- `ride.scene.plates[0].quote` — Yes, at Westlake Center, you can access the platform from the elevator located on 5th & Pine Street.
- `ride.scene.plates[1].quote` — Westlake Center Stop # WL Accessible: Unknown Monorail
- `ride.scene.facts[0].n` — 11 pm
- `ride.scene.facts[0].t` — regular Saturday closing, last boarding unconfirmed
- `ride.scene.facts[1].n` — 3rd floor
- `ride.scene.facts[1].t` — where you get off at Westlake
- `ride.scene.facts[2].n` — About 2 min
- `ride.scene.facts[2].t` — from station to station
- `ride.scene.task` — If staff can’t confirm a way down to Link, stay at Seattle Center and use the MoPOP backup.

### legs / lift

- `lift.label` — Mall lift
- `lift.who` — Finding the lift
- `lift.scene.title` — The shops are shut. Is the lift open?
- `lift.scene.text` — A 2007 court record describes the city’s right to use the mall’s platform and lift. Friday’s transit alerts don’t tell you if the lift works. Nobody promises to meet you here after closing.
- `lift.scene.plates[0].quote` — As you exit the Monorail at Westlake Center, head left towards the elevator and stairwell, and go down to the lower level to access the Sound Transit 1 Line.
- `lift.scene.plates[1].quote` — Yes, Westlake Center offers safety escorts. Please contact Security 206.802.0911 for assistance.
- `lift.scene.facts[0].n` — About 23 m
- `lift.scene.facts[0].t` — to the lift on the map, unverified
- `lift.scene.facts[1].n` — 5th and Pine
- `lift.scene.facts[1].t` — by entrance A2
- `lift.scene.task` — Turn left for the lift. If it’s shut, stay with Monorail staff and call mall security at 206-802-0911.
- `lift.lifts[0].level` — -1;0;2

### legs / link

- `link.label` — To Link
- `link.who` — At Westlake Station
- `link.scene.title` — South to Columbia City.
- `link.scene.text` — You still need a way down from the mezzanine to the southbound platform. The map doesn’t show those lifts. Once you reach the platform, the clock stops and you can wait for the 1 Line together.
- `link.scene.plates[0].quote` — Call or text security 24/7 +1 206-398-5268
- `link.scene.facts[0].n` — 12:34 am
- `link.scene.facts[0].t` — last Saturday train from Westlake
- `link.scene.facts[1].n` — 12:52 am
- `link.scene.facts[1].t` — at Columbia City, 18 minutes later
- `link.scene.task` — Ask Sound Transit which lift goes down to the southbound 1 Line. Call or text 206-398-5268 for help.

### legs / pickup

- `pickup.label` — MoPOP backup
- `pickup.who` — Walking toward MoPOP
- `pickup.scene.title` — Lift out? Stay on this side.
- `pickup.scene.text` — If the lift is out or you miss the Monorail, try a rideshare at MoPOP or the Space Needle on Broad Street. The shuttle notice is from 2025. The clock stops by MoPOP, before the wait for a car.
- `pickup.scene.plates[0].quote` — For 45 minutes post-event, all rideshare vehicles will be prohibited from picking up riders on 1st Ave N.
- `pickup.scene.plates[1].quote` — Wednesday, April 30 – Thursday, May 1, 2025
- `pickup.scene.facts[0].n` — About 222 m
- `pickup.scene.facts[0].t` — mapped to the MoPOP entrance, pickup spot unconfirmed
- `pickup.scene.facts[1].n` — 45 min
- `pickup.scene.facts[1].t` — without rideshare pickup on 1st Avenue North
- `pickup.scene.task` — Ask Monorail staff about alternatives at 206-905-2600. Confirm your pickup spot before walking farther.

### deadline


### departures


### verdict

- `verdict.ok.k` — From the final horn
- `verdict.ok.n` — {total} min in all
- `verdict.ok.s` — You’re on your own for {unowned} min. Check the lift before boarding. If it’s out, the clock ends at MoPOP.
- `verdict.tight.k` — Plan a sitting break
- `verdict.tight.n` — {total} min in all
- `verdict.tight.s` — You’re on your own for {unowned} min. Ask where Grandma can sit. If the lift is out, meet a ride at MoPOP.
- `verdict.open.k` — From the final horn
- `verdict.open.n` — {total} min in all
- `verdict.open.s` — On your own, count 9 min steady or 15 unhurried, plus your lift time. With the MoPOP walk instead, it’s 14 or 23 min.

### sources / cpa-event

- `cpa-event.title` — Seattle Kraken vs. Nashville Predators
- `cpa-event.publisher` — climatepledgearena.com
- `cpa-event.quote` — Saturday, December 12, 2026 / 7 PM
- `cpa-event.finding` — Doors at 5:30 pm, puck drop at 7. No time for the final horn.
- `cpa-event.expect` — When do doors open and play begin for the December 12 game, and is an end time listed?
- `cpa-event.pin.label` — Kraken vs Nashville
- `cpa-event.pin.sub` — Saturday at 7 pm

### sources / cpa-accessibility

- `cpa-accessibility.title` — Accessibility Guide
- `cpa-accessibility.publisher` — climatepledgearena.com
- `cpa-accessibility.quote` — Guests who require additional assistance because of a limitation in mobility can request a wheelchair transport from the entry doors to the Arena to their seating location.
- `cpa-accessibility.finding` — Staff offer help from door to seat. Ask about the trip back.
- `cpa-accessibility.expect` — How far does wheelchair assistance go, and can guests arrange pickup at the final horn?
- `cpa-accessibility.pin.label` — Ask about the way out
- `cpa-accessibility.pin.sub` — Guest Services

### sources / cpa-wheelchair-limits

- `cpa-wheelchair-limits.title` — Accessibility Guide: wheelchair assistance
- `cpa-wheelchair-limits.publisher` — climatepledgearena.com
- `cpa-wheelchair-limits.quote` — Please note that arena wheelchairs cannot be left with guests during the event.
- `cpa-wheelchair-limits.finding` — First come, first served. Arena chairs go back to staff.
- `cpa-wheelchair-limits.expect` — Can a guest keep an arena wheelchair during the game, and how is help assigned?
- `cpa-wheelchair-limits.pin.label` — Wheelchair requests
- `cpa-wheelchair-limits.pin.sub` — At the doors

### sources / cpa-entrances

- `cpa-entrances.title` — Arena entrances
- `cpa-entrances.publisher` — climatepledgearena.com
- `cpa-entrances.quote` — Main public entry located on the southeast corner of the arena off of the Alaska Airlines Atrium facing Seattle Center campus.
- `cpa-entrances.finding` — Entry 8 faces Seattle Center.
- `cpa-entrances.expect` — Which public entry faces the campus from the southeast corner?
- `cpa-entrances.pin.label` — Entry 8
- `cpa-entrances.pin.sub` — Southeast atrium

### sources / cpa-transportation

- `cpa-transportation.title` — Transportation
- `cpa-transportation.publisher` — climatepledgearena.com
- `cpa-transportation.quote` — From the Seattle Center station it is just a short walk to Climate Pledge Arena.
- `cpa-transportation.finding` — The arena calls it a short walk. OpenStreetMap puts it at 421 m from Entry 8.
- `cpa-transportation.expect` — Does the arena offer any help between the arena doors and the Monorail?
- `cpa-transportation.pin.label` — 421 m on foot
- `cpa-transportation.pin.sub` — Mapped from Entry 8

### sources / cpa-rideshare

- `cpa-rideshare.title` — Transportation: rideshare after the event
- `cpa-rideshare.publisher` — climatepledgearena.com
- `cpa-rideshare.quote` — For 45 minutes post-event, all rideshare vehicles will be prohibited from picking up riders on 1st Ave N.
- `cpa-rideshare.finding` — After the game, meet a rideshare at MoPOP or the Space Needle on Broad Street.
- `cpa-rideshare.expect` — Where can a rideshare pick up guests after a game and how long is 1st Avenue North restricted?
- `cpa-rideshare.pin.label` — MoPOP pickup
- `cpa-rideshare.pin.sub` — Confirm the meeting point

### sources / sc-accessibility

- `sc-accessibility.title` — Seattle Center accessibility
- `sc-accessibility.publisher` — seattlecenter.com
- `sc-accessibility.quote` — please contact Seattle Center customer service ten (10) business days in advance at (206) 684-7200 to allow for your personal assistance to be arranged.
- `sc-accessibility.finding` — Seattle Center asks for ten business days to arrange help. It’s too late for Saturday.
- `sc-accessibility.expect` — How much notice does Seattle Center ask for to arrange personal assistance?
- `sc-accessibility.pin.label` — No escort arranged
- `sc-accessibility.pin.sub` — Ten business days’ notice

### sources / sc-detour

- `sc-detour.title` — Seattle Center pedestrian detour notice
- `sc-detour.publisher` — seattlecenter.com
- `sc-detour.quote` — the 3rd Avenue N pathway between Harrison Street and August Wilson Way is blocked until Spring 2027.
- `sc-detour.finding` — The path north from Harrison on 3rd Avenue is closed until spring 2027.
- `sc-detour.expect` — Is 3rd Avenue North still blocked north of Harrison, and where are pedestrians directed?
- `sc-detour.pin.label` — Path closed
- `sc-detour.pin.sub` — Follow posted signs

### sources / monorail-hours

- `monorail-hours.title` — Seattle Center Monorail: hours of operation
- `monorail-hours.publisher` — seattlemonorail.com
- `monorail-hours.quote` — Saturday 8:30am-11:00pm
- `monorail-hours.finding` — Saturday hours end at 11 pm. Check the last boarding time for this game.
- `monorail-hours.expect` — What are Saturday’s hours and is there a special closing time for December 12?
- `monorail-hours.pin.label` — 11 pm
- `monorail-hours.pin.sub` — Regular Saturday closing

### sources / monorail-ada

- `monorail-ada.title` — Physical Accessibility
- `monorail-ada.publisher` — seattlemonorail.com
- `monorail-ada.quote` — The Seattle Center boarding platform has four ADA compliant boarding gates (there are two gates per train, gate locations correspond to train doors 2 and 7, and the gates are painted yellow).
- `monorail-ada.finding` — Staff direct riders with walkers to the yellow gates for doors 2 and 7.
- `monorail-ada.expect` — Which gates are accessible at Seattle Center and how can a passenger ask for help today?
- `monorail-ada.pin.label` — Yellow gates
- `monorail-ada.pin.sub` — Doors 2 and 7

### sources / monorail-faq-frequency

- `monorail-faq-frequency.title` — Monorail FAQ: how often it runs
- `monorail-faq-frequency.publisher` — seattlemonorail.com
- `monorail-faq-frequency.quote` — During peak event service, the Monorail departs every 4 minutes.
- `monorail-faq-frequency.finding` — The FAQ says every four minutes at peak events. It gives no wait for a train with room.
- `monorail-faq-frequency.expect` — How often do trains leave during peak events, and is there a wait estimate for boarding after a game?
- `monorail-faq-frequency.pin.label` — Every 4 minutes
- `monorail-faq-frequency.pin.sub` — Peak event service

### sources / monorail-construction

- `monorail-construction.title` — Seattle Center Monorail station reconfiguration project
- `monorail-construction.publisher` — seattlemonorail.com
- `monorail-construction.quote` — However, there will be times when only one train will be available.
- `monorail-construction.finding` — During construction the operator says about 8 to 10 minutes apart. Sometimes only one train runs.
- `monorail-construction.expect` — Will both trains run after this game, and how far apart are departures during construction?
- `monorail-construction.pin.label` — One train possible
- `monorail-construction.pin.sub` — During construction

### sources / sc-renovation-news

- `sc-renovation-news.title` — Seattle Center and Seattle Monorail Services preparing major renovation of historic Monorail station
- `sc-renovation-news.publisher` — seattlecenter.com
- `sc-renovation-news.quote` — The renovation will transform the station into a fully accessible facility consistent with ADA Title II standards.
- `sc-renovation-news.finding` — The city plans to improve access at the station.
- `sc-renovation-news.expect` — What accessibility improvements are planned and what is open during construction?
- `sc-renovation-news.pin.label` — Station work
- `sc-renovation-news.pin.sub` — Seattle Center

### sources / monorail-faq-westlake

- `monorail-faq-westlake.title` — Monorail FAQ: accessibility and getting to Link
- `monorail-faq-westlake.publisher` — seattlemonorail.com
- `monorail-faq-westlake.quote` — Yes, at Westlake Center, you can access the platform from the elevator located on 5th & Pine Street.
- `monorail-faq-westlake.finding` — The Monorail says a lift at 5th and Pine connects its platform to Link.
- `monorail-faq-westlake.expect` — How does a passenger reach Link from the Westlake Monorail without stairs after the mall closes?
- `monorail-faq-westlake.pin.label` — Lift at 5th and Pine
- `monorail-faq-westlake.pin.sub` — Monorail directions

### sources / st-westlake-station

- `st-westlake-station.title` — Westlake Station
- `st-westlake-station.publisher` — soundtransit.org
- `st-westlake-station.quote` — Westlake Center Stop # WL Accessible: Unknown Monorail
- `st-westlake-station.finding` — Sound Transit marks the Monorail stop’s accessibility as unknown.
- `st-westlake-station.expect` — What does Sound Transit list for accessibility at Westlake Center stop WL, and how can riders reach security?
- `st-westlake-station.pin.label` — Access unknown
- `st-westlake-station.pin.sub` — Monorail stop WL

### sources / st-alerts

- `st-alerts.title` — Sound Transit service alerts feed
- `st-alerts.publisher` — soundtransit.org
- `st-alerts.quote` — King Street Station - Elevator 1 unavailable until further notice due to unscheduled outage.
- `st-alerts.finding` — Friday’s feed named a lift at King Street and none at Westlake. It can’t confirm the mall lift.
- `st-alerts.expect` — Does the current feed identify any Westlake lift outage or specifically name the Monorail lift?
- `st-alerts.pin.label` — No Westlake notice
- `st-alerts.pin.sub` — Friday at 11:40 pm

### sources / sc-westlake-elevator-2025

- `sc-westlake-elevator-2025.title` — Elevator Out of Service at Westlake Center (2025)
- `sc-westlake-elevator-2025.publisher` — seattlecenter.com
- `sc-westlake-elevator-2025.quote` — Wednesday, April 30 – Thursday, May 1, 2025
- `sc-westlake-elevator-2025.finding` — Seattle Center offered a shuttle for a 2025 outage. That offer was for those dates only.
- `sc-westlake-elevator-2025.expect` — Which dates did this shuttle notice cover, and does it apply to this Saturday?
- `sc-westlake-elevator-2025.pin.label` — Old shuttle notice
- `sc-westlake-elevator-2025.pin.sub` — April 2025 only

### sources / sanders-easement

- `sanders-easement.title` — Sanders v. City of Seattle (Wash. 2007)
- `sanders-easement.publisher` — caselaw.findlaw.com
- `sanders-easement.quote` — Westlake Center owns a boarding platform that connects the station to the shopping center.
- `sanders-easement.finding` — In 2007 the court described a mall platform and a city right of access that included the lift.
- `sanders-easement.expect` — What does the 2007 decision say about the platform and the city’s right of access to the lift?
- `sanders-easement.pin.label` — City right of access
- `sanders-easement.pin.sub` — 2007 court record

### sources / westlake-center-hours

- `westlake-center-hours.title` — Visit Westlake Center
- `westlake-center-hours.publisher` — westlakecenter.com
- `westlake-center-hours.quote` — The hours for Westlake Center are Monday-Friday 11AM-7PM and Saturday 12pm-7pm.
- `westlake-center-hours.finding` — The mall lists both 7 and 8 pm for closing. Neither tells us the lift hours.
- `westlake-center-hours.expect` — What time does the mall close on Saturday, and are separate Monorail lift hours posted?
- `westlake-center-hours.pin.label` — Mall closing
- `westlake-center-hours.pin.sub` — Check lift hours separately

### sources / westlake-center-security

- `westlake-center-security.title` — Visit Westlake Center: security
- `westlake-center-security.publisher` — westlakecenter.com
- `westlake-center-security.quote` — Yes, Westlake Center offers safety escorts. Please contact Security 206.802.0911 for assistance.
- `westlake-center-security.finding` — Security offers escorts. Ask if someone can meet you after closing.
- `westlake-center-security.expect` — What number handles safety escorts and do they meet Monorail riders after the shops close?
- `westlake-center-security.pin.label` — Ask for an escort
- `westlake-center-security.pin.sub` — Westlake Center Security

### sources / st-1line-schedule

- `st-1line-schedule.title` — 1 Line schedule, Sept. 30, 2026 to March 26, 2027
- `st-1line-schedule.publisher` — soundtransit.org
- `st-1line-schedule.quote` — 12:34 a.m. 12:39 a.m. 12:42 a.m. 12:47 a.m. 12:52 a.m.
- `st-1line-schedule.finding` — The last Saturday southbound train leaves Westlake at 12:34 am and reaches Columbia City at 12:52 am.
- `st-1line-schedule.expect` — On the Saturday timetable toward Federal Way, when does the last train leave Westlake and reach Columbia City?
- `st-1line-schedule.pin.label` — 12:34 am
- `st-1line-schedule.pin.sub` — Last southbound 1 Line

### sources / st-columbia-city

- `st-columbia-city.title` — Columbia City Station
- `st-columbia-city.publisher` — soundtransit.org
- `st-columbia-city.quote` — There are no alerts for this station.
- `st-columbia-city.finding` — Columbia City is listed as accessible. No station parking or public restrooms.
- `st-columbia-city.expect` — What access, parking, restrooms and current alerts does Columbia City Station list?
- `st-columbia-city.pin.label` — Columbia City
- `st-columbia-city.pin.sub` — Home station

### findings

- `findings[0].n` — 421 m
- `findings[0].t` — mapped across campus without an escort
- `findings[1].n` — 2 pages
- `findings[1].t` — give different answers about Westlake access
- `findings[2].n` — 1 unknown
- `findings[2].t` — how long you’ll stand in line

### before

- `before[0].title` — Call Seattle Monorail Services at 206-905-2600.
- `before[0].text` — Ask which ramp is open, whether both trains will run and how long Grandma may have to stand. Check the last boarding time and the lift to Link.
- `before[0].tel` — +12069052600
- `before[1].title` — Call Westlake Center Security at 206-802-0911.
- `before[1].text` — Ask if the lift and hallway stay open after the shops close. Can someone meet you on the Monorail platform?
- `before[1].tel` — +12068020911

### unknowns

- `unknowns[0].q` — How long will it take to board with a walker after the game?
- `unknowns[0].how` — Ask Monorail staff about the line and a seat. Time between trains won’t tell you how many will fill up.
- `unknowns[1].q` — Can we get help to Entry 8 after the horn?
- `unknowns[1].how` — Ask Guest Services at 206-752-7200. The guide only mentions booking an early pickup.
- `unknowns[2].q` — Which way can we enter during construction?
- `unknowns[2].how` — Ask the operator about the ramp. OpenStreetMap doesn’t show temporary fencing or confirm the kerbs.
- `unknowns[3].q` — Will both trains run?
- `unknowns[3].how` — Ask Seattle Monorail Services. Change the line estimate separately if they give you one.
- `unknowns[4].q` — Can we get from the Monorail down to Link after closing?
- `unknowns[4].how` — Check with mall security and Monorail staff before you board. A quiet alert feed can’t confirm lift access.
- `unknowns[5].q` — When can we last board?
- `unknowns[5].how` — Ask the operator. Saturday hours end at 11 pm and the event policy refers to the expected finish. The arena gives no end time.

### origin

- `origin.question` — How do you get to Columbia City Station?
- `origin.station` — Columbia City Station
- `origin.options[0].label` — We walk with the walker
- `origin.options[0].checks[0]` — Check the step-free way to the northbound 1 Line and where Grandma can sit.
- `origin.options[0].checks[1]` — Choose a meeting spot for the way back after dark.
- `origin.options[1].label` — Someone drops us off
- `origin.options[1].checks[0]` — Agree on a drop-off near 4818 Martin Luther King Jr Way S with room to open the walker.
- `origin.options[1].checks[1]` — Check the way from there to the platform and arrange who will meet you on the return side.
- `origin.notes[0]` — Sound Transit lists Columbia City as accessible. It reported no station alerts Friday night.
- `origin.notes[1]` — There’s no Sound Transit parking or public restroom at this station.
- `origin.notes[2]` — At Westlake on the way in, look for exit A2 and the Monorail lift. Ask about access for the trip back.
- `origin.notes[3]` — If you take the last train back, arrange to meet at Columbia City at 12:52 am.

### card

- `card.title` — Saturday’s plan, Grandma
- `card.steps[0].text` — When we arrive, we’ll ask for help back to Entry 8 after the final horn.
- `card.steps[1].text` — We’ll cross Seattle Center together, 421 metres. We’ll stop whenever you need a rest.
- `card.steps[2].text` — Before boarding, we’ll check the Westlake lift and ask where you can sit near the yellow gates for doors 2 and 7.
- `card.steps[3].text` — If the lift is out or we miss the Monorail, we’ll meet a rideshare at MoPOP.
- `card.steps[4].text` — If we take the Monorail, we’ll turn left at Westlake for the lift down to Link. Mall security is at 206-802-0911.
- `card.steps[5].text` — From Westlake we’ll take the 1 Line south to Columbia City. The last train leaves at 12:34 am.
- `card.help.label` — Call the Monorail office
- `card.help.tel` — 206-905-2600
- `card.closing` — Grandma deserves to hear the final horn, too.

### script

- `script.to` — Seattle Monorail Services
- `script.tel` — 206-905-2600
- `script.say` — I’m taking my grandma to Saturday’s Kraken game. She uses a walker and needs to sit down after a short walk. We’re going home by Monorail and Link.
- `script.asks[0].q` — How many minutes should we allow from joining the line to boarding after the game?
- `script.asks[1].q` — Will both Monorail trains run after the game?
- `script.asks[2].q` — Which ramp is open, and can Grandma sit while I hold our place near doors 2 or 7?
- `script.asks[3].q` — Will the Westlake Center lift be working all the way down to Link after the mall closes?
- `script.asks[4].q` — When is the last boarding, and what can we do if that lift is out?

### map

- `map.zones[0].label` — Climate Pledge Arena
- `map.zones[0].sub` — Guest Services
- `map.zones[1].label` — Seattle Center
- `map.zones[1].sub` — Monorail concourse
- `map.zones[2].label` — Boarding gates
- `map.zones[2].sub` — Monorail staff
- `map.zones[3].label` — Westlake Center
- `map.zones[3].sub` — Check after-hours access
- `map.zones[4].label` — Westlake Monorail
- `map.zones[4].sub` — Third floor
- `map.zones[5].label` — Southbound 1 Line
- `map.zones[5].sub` — Sound Transit
- `map.movers[0].label` — To Westlake
- `map.movers[1].label` — Toward Columbia City
- `map.alerts[0].label` — Path closed
- `map.alerts[0].sub` — North of Harrison
- `map.alerts[1].label` — Check this lift
- `map.alerts[1].sub` — After the mall closes

### Picture brief

**Encore · Rosa and Mia**

Warm gouache on paper, Seattle on a December night after rain. Keep Rosa, 78, in round glasses and a mustard scarf, with short silver hair and a four-wheeled walker. Mia, her 16-year-old granddaughter, wears a deep blue coat. Fictional people throughout. No lettering, numbers, logos or team marks anywhere.

**Hero** — Just inside the southeast atrium doors at Climate Pledge Arena, the glow of the ice behind them. Rosa leans toward Mia with a delighted grin as the last horn sounds. Keep their faces close and the walker handles visible low in the frame.

**Gap** — Wide view east along Harrison Street from Seattle Storm Way. A bollard, wet paving, a stream of coats and the distant Seattle Center Monorail ramp under the elevated beam. Let the path fill most of the picture. The two small figures walk side by side at Rosa’s pace.

**Arrive** — On the southbound 1 Line after the transfer at Westlake. Rosa sits beside Mia with her walker tucked close, the underground platform slipping past the window. They’re replaying the best goal together in the warm reflection of the glass.
