# Ferry handoff

The four deliverables are `app/data/cases/ferry/case.json`, `app/data/cases/ferry/build.py`, `art/briefs/ferry.md` and this note. The original research, route, OSM, sources and archives are unchanged. The art directory is ignored by Git. The brief exists on disk. The lead supplies the actual images. I attached only the requested portrait, hero and gap paths. The arrival picture is a brief for the good ending, since the same final scene also plays on a miss.

## Review first

- Walter is fictional, 62 in the research. His daughter, Sunday lunch and Juniper come from that story. I added the promise to phone from the boat and echoed it in the arrival art. I left age out of the screen copy. The portrait task asks for a younger man, so match the actual portrait. The cap, glasses, dog colour, post-rain light, poses and framing are illustration choices. The platform strip comes from OSM and the glass building and overhead walkway from the archived Colman project page.
- The 625 m finding means no published offer of **guidance** between agencies. Seattle still runs the signals. GoodMaps is documented inside the station. The door marks the limit of that offer, not a tested app shutdown. Ferry staff can be asked for help. A meeting, a spoken boarding call, a particular ticket booth shift and assistance from the bridge are all unconfirmed.
- Please review the alley before presenting the walk as usable. The researcher’s trace follows 77.6 m of OSM service alley 1411068940 between James and Cherry, tagged `access=destination`. I kept it to show the researched gap, marked it restricted, and made checking it a task. I found no verified through access. The trace is a scenario. It is not turn-by-turn advice. I used intersection names because the two main crossings at 2nd traverse Cherry and 2nd respectively in the OSM graph, opposite the street names suggested by the research prose.
- The arrival advice really differs. Seattle suggests about 15 minutes, the undated brochure at least 20 for most sailings. Neither sets a walk-on gate time. **The 24 hours appear under “Wheelchair availability”** in the archived riders page. The brochure suggests 48 hours for assistance generally. I kept both numbers, qualified the different audiences and asked what applies to Walter. Saturday morning is already inside the 48 hours. I made no 24-hour promise.
- The Tacoma page describes access to all passenger cabin areas. The Dec 9, 9:54 am bulletin limits lift 2 to passenger and vehicle decks. These statements differ in scope. One affected lift does not establish loss of all access. The 11:25 fallback needs a conversation with the crew. I used the dated alert in the miss text, with the 12:30 Wenatchee as a further option. The 10:40 is the Wenatchee, so the switch tests a hypothetical **station** lift failure. No Pioneer Square outage appeared in Friday’s snapshot.

## Geometry and assumptions

All distances are local horizontal metres from the supplied OpenStreetMap contributors snapshot (ODbL, Dec 12 07:42 UTC). The graph reads embedded way geometry, filters steps, wheelchair=no, private/no access, foot restrictions and exit-only nodes, and uses shortest connected walking paths through the named waypoints. The street, bridge and terminal portions need no steps. This is the task’s map filter. No stair avoidance is attributed to Walter. No mapped incline tags occur on these legs. Missing tags do not establish level ground. I omitted vertical travel, grade adjustments, lift waits, lift ride times and separate signal waits. The effective paces include pauses. There is no crowd.

| Leg | Length | Kerbs and crossings | Lifts and limits |
| --- | ---: | --- | --- |
| Train to James Street | 69.9 m | None recorded | Lift node 3397390369 near exit B. The first 55.4 m are schematic, then mapped footway 272967785. |
| Train to Yesler if the first lift fails | 141.3 m | None recorded | The whole approach to lift C, node 424232367, is schematic. |
| Yesler exit to James | 139.1 m | Two lowered kerbs, one signal at 3rd and James with no sound device listed, no tactile paving at the crossing node | Starts at lift C. No other lift. |
| James to information booth | 625.3 m | Eight recorded kerbs, all lowered with tactile paving. Two lesser crossing nodes near 8 and 86 m, no kerb records there. Three signal intersections across five signal crossing nodes. | No lift. 431.9 m to 1st and Marion, then 193.4 m of bridge to the estimated booth. |
| Booth to Bainbridge slip | 236.0 m | No kerbs or street crossings recorded | No lift. About 85.9 m via ticketing to an entrance, then 150.1 m through corridors and the overhead walk to the ferry stop. |
| At the boat | 0 m | Stationary | Wait until sailing if early. |
| Ferry mover | 13,591.9 m | Water | OSM way 332476322 from slip node 668442224. The engine animates the departure. Its visual easing is not a crossing-time estimate. |

- No station building footprint or platform-to-lift graph links are in this extract. The station zone uses the approximate platform outline 916405941 (stop 501), not the nearby Pioneer Building. I assumed a position near its north end. I drew the platform centre line to the nearest point opposite the James lift, or to the south end for C, then connected to the lift symbols. These are distance estimates, not verified indoor paths. The switch assumes C is available and reachable. The exit letters are OSM labels. If meeting someone, change the meeting point with the switch. The origin options do not change the train-based clock or redraw the platform.
- The booth is represented by the bridge landing at node 10740201093. The Colman Dock zone uses entry building 1154870285. The street walk exactly matches the beginning of the researcher’s route to the door. The reported 741 m goes farther than the booth and passes an exit-only node 11391442469. I used entrance 11391427968 instead and routed through the mapped corridors to 10740201099 and the slip. This models distance. Follow ferry staff on site. The graph has no exact turnstile or desk location.
- I used **scene facts and three map alert tags** for the usual crossings. Cherry and 2nd uses node 10744496274, Columbia and 2nd uses 10742720635 and Columbia and 1st uses 10742852392, grouping the second segment 10742852391 with it. I did not infer a refuge island. The detour alone gets a conditional `crossing-no-sound` marker in its kerbs array at 10744555673. The extra per-leg fields record metres, all raw crossing points, lifts and inclines. The builder verifies the four Seattle rows against PEDAUDIODEVICEYN = N and checks the regular markers against OSM sound=no. No inference from PEDSIGNALYN. No field survey.
- Friday’s bridge status is not a guarantee for Sunday. I treated it as open in both scenarios. The January closure pin and copy are historical. The project page gives no current guide. I left an Alaskan Way diversion out of the timed plan.

## Clock, evidence and handoff

- 10:05 am is a story example, not a Link timetable entry. The 10:40 deadline is +35. The 11:25 fallback is +80. Neither is the day’s last sailing. The next 12:30 is outside the 90-minute rail, so it appears in text. Playback advances one simulated minute per second. The camera, tag anchors, zone selections and clock span are presentation choices. The direct fall weekend timetable controls, including boat numbers 2 and 1. The cached schedule alert mentioned in the research was not used.
- Each walk uses distance divided by 0.9 or 0.65 metres per second, rounded up per leg to a minute. Both are guesses. The choice changes the overall effective pace. No individual crossing cycle was assumed. The booth-to-boat range is a single inclusive estimate for staff availability, ticketing and boarding, replacing a separate walking duration. I chose 5 to 45 minutes, default 15. Five allows for the mapped distance at steady pace and 45 is a sailing interval, not a cap on actual delay. The default is independent of the 15-minute arrival advice. Only the first phone answer changes the dial.
- The decision compares arrival with sailing. Under five minutes remaining is tight, including equality. A positive result cannot guarantee an open gate. The engine assigns the 10:40 even at equality and never automatically boards the fallback after a miss. The final scene is conditional for this reason.
- All 14 supplied sources retain their URLs, timestamps, publishers, methods and IDs. I shortened titles and findings, wrote recheck questions, omitted null clash links and used the existing UTF-8 brochure transcript for the checker. The quoted Seattle example is the detour’s actual “3RD AVE AND JAMES ST” row. The checker rejects the all-capital words in the three longer street names. The code checks every relevant row regardless. The unrelated King Street quote in the supplied system feed is identified as such. Source pins follow the research, with the ship page anchored to its Seattle slip. General feeds, pets and the statewide brochure have no single site. The Tacoma slip pins may coincide.
- The first finding cites Seattle for the signals. The distance is computed from OSM and the absence of an escort is a comparison across the station, bridge and rider pages. The archived Overpass query alone cannot substantiate the distance. The two other tiles refer to the brochure compared with the terminal page and the absence of both timings across the ferry material. There is no new evidence file.

## Verification from the project root

The checker exited 0. The default is 2 + 12 + 15 = 29 minutes to the boat at 10:34, with 6 minutes until departure. Careful walking gives 1 minute left. At steady pace and 18 minutes for help, the lift changes 3 minutes early to 1 minute late. Across 164 settings, 28 are ok, 20 tight and 116 misses. The five shared engine tests passed.

```sh
app/.venv/bin/python app/data/cases/ferry/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/ferry
node --test app/web/engine.test.js
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {defaults, plan, whereAt} from './app/web/engine.js'
const c=JSON.parse(fs.readFileSync('app/data/cases/ferry/case.json','utf8'))
const runs={ok:0,tight:0,miss:0}
for(const lift of [true,false]) for(const pace of ['steady','careful']) for(let help=5;help<=45;help++){
 const state={lift,pace,help}
 const p=plan(c,state), t=p.arrive
 const expected=help+(lift?2:pace==='steady'?6:8)+(pace==='steady'?12:17)
 assert.equal(t,expected)
 assert.equal(p.verdict.state,t>35?'miss':t>30?'tight':'ok')
 assert.equal(p.legs.some(l=>l.id==='detour'),!lift)
 assert.equal(whereAt(c,p,36).riding,t<=35)
 assert.equal(p.legs.at(-1).end,Math.max(35,t))
 for(const [i,l] of p.legs.entries()){
   if(i) assert.deepEqual(c.legs.find(item=>item.id===p.legs[i-1].id).path.at(-1),c.legs.find(item=>item.id===l.id).path?.[0]??c.legs.find(item=>item.id===l.id).at)
 }
 for(let minute=0;minute<=90;minute++){
   assert(whereAt(c,p,minute).position.every(Number.isFinite))
 }
 runs[p.verdict.state]++
 if(help===15 || help===18) console.log(state, t, p.verdict.state, p.slack)
}
console.log(runs, plan(c,defaults(c)).verdict)
JS
```

## Copy for lead review

These are the case strings in reading order, including plate excerpts, source notes, dial labels and pin text. Repeated lines are listed once. Verbatim archival passages should remain exact. The art brief follows.

### Opening

- Can Juniper and I catch the 10:40 to Bainbridge?
- Pioneer Square Station to the ferry at Colman Dock
- Walter and Juniper
- Walter is blind and travels with his guide dog, Juniper
- My daughter’s making Sunday lunch on Bainbridge Island.
- I told her I’d call when the boat pulls away.
- I’m blind. Juniper is my guide dog.
- I can get directions on my phone inside the station. Who can help us from there to the boat?
- When
- Sunday, December 13, 2026
- Start
- Suppose we step off Link at Pioneer Square at 10:05 am.
- Sailing
- 10:40 am from Colman Dock, Pier 52, to Bainbridge Island on the Wenatchee
- On the water
- About 35 minutes
- Walking estimates
- Steady at 0.9 metres per second or careful at 0.65, including pauses at crossings.
- Colman Dock
- stepping off the train at Pioneer Square at 10:05 am
- Sound Transit
- No guide listed
- Seattle traffic signals
- Washington State Ferries
- Walter’s pace
- Steady
- Careful at crossings
- Booth to boat with help
- min
- The lift by James Street works

### Scenes

- Train to street
- A voice on your phone inside Pioneer Square
- Suppose you step off Link at 10:05 am. GoodMaps can talk you through the station. This estimate covers walking to the street and leaves out any lift wait.
- This station offers voice, visual, and touch signal instructions to station platforms, elevators, and ORCA card readers through the GoodMaps app.
- 35 min
- until the 10:40 sailing
- 70 m
- estimated walk to 3rd and James
- Ask Sound Transit to confirm the way out at 3rd Avenue and James Street.
- Another lift
- What if the James Street lift is out?
- Friday’s station page showed no alert. In this example you try the lift near Yesler Way. The map only estimates the walk from the train and leaves out any wait.
- Call or text security 24/7
- Exit C
- on OpenStreetMap, near Yesler Way
- 141 m
- estimated inside the station
- Call or text 206-398-5268 to check which lift you can reach from your platform.
- Back to James
- Along 3rd Avenue
- One more crossing without a sound cue
- From the Yesler exit, the mapped walk rejoins the usual route at James Street. Seattle lists no audible pedestrian signal here either.
- 3RD AVE AND JAMES ST
- 139 m
- extra on the street
- 1 crossing
- at 3rd Avenue and James Street
- If you want company, ask someone to meet you at the Yesler exit.
- Street to booth
- Just you and Juniper
- Who guides you for the next 625 metres?
- The station’s voice guidance ends at the door. No agency lists a guide from here to the booth across the Marion Street bridge. Seattle lists no audible signal at 2nd and Cherry, 2nd and Columbia or 1st and Columbia.
- The Marion Street Bridge passes over Alaskan way and leads to the elevated pedestrian connector and ticketing.
- 625 m
- on OpenStreetMap, including an alley marked for destination access only
- 3 crossings
- with lights, plus two alley mouths. Not checked in person.
- 12 min
- steady at 0.9 metres per second
- 17 min
- careful at 0.65 metres per second
- Check whether you can use the alley to Cherry Street before you set out.
- Booth to boat
- Asking for ferry help
- Can you tell me when it’s time to board?
- The information booth is near the bridge on the upper level. You can ask for help with a ticket and boarding, if staff are free. Neither arrival tip gives a closing time for the gate.
- Please arrive about 15 minutes before your scheduled sailing.
- Washington State Ferries recommends walk-on passengers arrive at least 20 minutes before most sailings.
- 9 am to 7 pm
- information booth hours
- Your estimate
- wait, ticket and walk to the boat
- Ask how many minutes to allow from this booth to the boat.
- At the boat
- The 10:40 is the Wenatchee
- If you miss it, the 11:25 is the Tacoma. Check the December 9 lift alert before relying on the ship’s page. The Wenatchee sails again at 12:30 pm.
- The M/V Tacoma has elevator access from both auto deck levels to all of the passenger cabin areas.
- The #2 Tacoma passenger elevator is limited to the passenger and vehicle decks. Please let a crew member know if you need assistance.
- 45 min
- from the 10:40 to the 11:25
- About 35 min
- to Bainbridge Island by ferry
- If you switch boats, ask the crew which way to your seat is open.

### Sailings and results

- 10:40 am to Bainbridge
- 10:40 am Wenatchee
- 11:25 am Tacoma
- The 10:40 looks possible
- {slack} min before sailing
- You reach the boat {arrive} minutes after stepping off Link. Check when walk-on boarding closes before counting on that time.
- The 10:40 is close
- The gate could already be shut. Ask when the last walk-on can board and allow more time at the crossings.
- The 10:40 has sailed
- {late} min late
- The next boat is the 11:25 Tacoma. A December 9 alert limits one lift. Check with the crew before relying on that boat. The Wenatchee sails again at 12:30 pm.
- without a guide, past three signals with no sound device listed
- 15 or 20 min
- early, depending on which ferry page you read
- 2 unknowns
- how long help takes and when boarding closes

### Calls and station checks

- Call Washington State Ferries at 206-464-6400.
- Phones open at 7 am and close at 5:30 pm. The undated brochure suggests 48 hours’ notice for help. The website mentions 24 hours for wheelchairs. Call early to arrange guidance.
- +12064646400
- Call or text Sound Transit Security at 206-398-5268.
- Ask whether someone can meet your train on Sunday, confirm the lift is working and walk you to 3rd Avenue and James Street.
- +12063985268
- How long will it take from asking for help to getting aboard?
- Ask ferry staff to include the wait, your ticket and the walk from the booth.
- When does walk-on boarding close?
- Ask for the last time you can pass the turnstiles for the 10:40.
- Can someone meet you on the bridge?
- Confirm a meeting point. The booth is near the bridge, but its exact spot is missing from the map.
- Is the alley open to people walking through?
- OpenStreetMap marks it for destination access. Ask someone local to check the walk to Cherry Street with you.
- How long will it take to reach the street?
- Check the lift and the way from your platform. The station map leaves gaps.
- Will anyone call boarding aloud?
- Ask a staff member to tell you directly when it’s time.
- What if the Marion Street bridge closes?
- Check with ferry staff before leaving. During January’s closure, signs pointed to street routes. Seattle lists no audible signal at Alaskan Way and Marion.
- How do you get to Pioneer Square Station, and which train do you ride?
- Pioneer Square Station
- Link 1 Line
- Check Sunday arrivals and the platform for your direction.
- Check that you can hear GoodMaps and find the lift from the train.
- Link 2 Line
- Check whether your Sunday train reaches Pioneer Square in time.
- Ask which exit serves your platform and whether its lift is working.
- I meet someone at street level
- Agree on a corner at 3rd and James and how to find each other.
- Start with the street walk. The example clock includes time inside the station.
- The station lists stops 501 and 532 as accessible. Friday night’s page showed no station alerts.
- There’s no Sound Transit parking or public restroom here.
- OpenStreetMap calls the 3rd and James exit B. Confirm the street names with staff.
- For the trip home, check the return train and lift before you leave the island.

### Phone card and script

- Sunday lunch on Bainbridge
- At Pioneer Square I ask for the exit at 3rd and James.
- It’s about 625 metres to the booth. I’ll check access through the alley and arrange company if I want it.
- Seattle lists no audible signal at 2nd and Cherry, 2nd and Columbia or 1st and Columbia.
- At the booth by the Marion Street bridge I ask for help buying a ticket and for someone to tell me when to board.
- I’m aiming for the 10:40 Wenatchee. If we miss it, I’ll ask about the lift on the 11:25 Tacoma.
- Call ferry staff
- 206-464-6400
- No one should be left on the dock waiting to hear their boat called.
- I’m Walter. I’m blind and I travel with my guide dog, Juniper. We’re taking the 10:40 am ferry from Seattle to Bainbridge on Sunday, December 13. I’d like help boarding as a walk-on.
- How many minutes should I allow from asking at the booth to getting aboard, including buying my ticket?
- When do the walk-on turnstiles close for the 10:40?
- Can someone meet us at the end of the Marion Street bridge and tell me when boarding starts? How much notice do you need?
- If we take the 11:25 Tacoma, how does the lift alert affect our walk to a seat?

### Map labels

- Pioneer Square
- Approximate Link platform
- Upper level
- On the way to Bainbridge
- 2nd & Cherry
- No audible signal listed
- 2nd & Columbia
- 1st & Columbia
- 11:25 Tacoma
- Lift 2 limited · Dec 9

### Reading list, pins and questions for a recheck

- GoodMaps gives spoken directions inside the station.
- Does Pioneer Square still offer voice guidance and list any lift alerts?
- Station guidance ends
- 3rd Ave & James St
- Sound Transit service alerts
- The alert quoted here is for King Street. None named Pioneer Square on Friday night.
- Does any current alert name Pioneer Square Station or its lifts?
- King Street Station - Elevator 1 unavailable until further notice due to unscheduled outage.
- Seattle’s pedestrian signals
- No sound device listed at 2nd and Cherry, 2nd and Columbia or 1st and Columbia. The detour adds 3rd and James.
- Does Seattle now list an audible pedestrian device at any of these four intersections?
- No sound device listed
- Marion Street Pedestrian Bridge
- The city describes the bridge from 1st Avenue to the dock. It lists no guide.
- Does the city give a bridge closure, a current status or a contact for help crossing?
- The City of Seattle, in partnership with the WSDOT, rebuilt the Marion Street Pedestrian bridge
- Marion Street bridge
- January bridge closure
- During January’s closure, signs pointed to two street routes.
- What alternatives did the January 8 update give when the bridge closed?
- Signs are up at Colman Dock showing the two pedestrian street-level routes.
- January detour
- Past closure only
- Help for walk-on passengers
- Walk-ons can ask for help and a boarding call. The 24-hour request is for wheelchairs.
- Where and when can a blind walk-on ask for boarding help, and who is asked to give 24 hours’ notice?
- Walk-on passengers may ask terminal and vessel personnel for help. This includes, but is not limited to, getting on or off a ferry, using a WSF wheelchair if one is available and notification when boarding begins.
- Information booth
- Seattle ferry terminal
- The terminal suggests arriving about 15 minutes early.
- How early should walk-ons arrive at Colman Dock, and is there a firm boarding cut-off?
- About 15 minutes early
- Seattle terminal
- Ferry accessibility brochure, undated
- At least 20 minutes early for most sailings. The brochure suggests 48 hours’ notice for help.
- Does the brochure still say 20 minutes, 48 hours and a possible wait for the next boat?
- Seattle to Bainbridge Island, fall 2026
- Sunday’s 10:40 am is the Wenatchee. Next are the Tacoma at 11:25 am and the Wenatchee at 12:30 pm.
- Which boats leave Seattle at 10:40 am, 11:25 am and 12:30 pm on Sunday, December 13?
- Leave Seattle (Saturday, Sunday and Holidays)
- Wenatchee
- Aboard the Tacoma
- The ship’s page lists lift access to all passenger cabin areas.
- Does the Tacoma page still list lift access to all passenger cabin areas?
- Tacoma at 11:25
- All cabin areas listed
- Ferry service alerts
- The December 9 alert limits the Tacoma’s second passenger lift to passenger and vehicle decks.
- Is the Tacoma lift restriction still in effect, and what does the latest alert advise?
- Seattle terminal notices
- Friday night’s notice concerns a ship lift. No terminal lift outage was listed.
- Is there a new lift or bridge closure at Colman Dock?
- Sea/BI - ADA Alert - #2 Tacoma passenger elevator- Limited availability
- No terminal lift alert Friday night
- Ferries in service
- The Tacoma and Wenatchee served this route on Friday night.
- Which boats are operating between Seattle and Bainbridge Island?
- "name" : "Tacoma"
- Pets on board
- The pet page describes a pet-free part of the cabin. The disability page welcomes service animals in public areas.
- How can a passenger find the pet-free section without reading signs?
- About half of the indoor passenger cabin on the galley end of the vessel, as will eventually be marked by signs.

### Picture maker’s brief

Warm picture-book gouache, low December morning light after rain. Match Walter’s portrait, dark glasses and flat cap. Juniper is a golden guide dog in a working harness at his left. No text, numbers, logos or real likenesses.

**Hero** — On the underground Link platform at Pioneer Square, Walter has just stepped off the train. Its open doors frame his smile as he listens to his phone. Juniper stands ready beside him, clear of the tactile strip along the platform edge.

**Gap** — Look downhill along Columbia Street toward 1st Avenue. Make the two stretches of striped crossing and the traffic lights large against the wet pavement. Walter and Juniper are small, waiting together behind the lowered kerb with its raised dots.

**Arrive** — Aboard the Wenatchee, Juniper settles at Walter’s feet by a passenger cabin window. He holds the phone to his ear, smiling as the water opens up between them and Colman Dock. Behind them, the overhead walkway and the glass front of the ferry terminal catch the light.
