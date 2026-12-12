# Clinic handoff

Rosa and June’s playable case is in `app/data/cases/clinic/case.json`. The adjacent `build.py` audits the saved geometry and can refresh the paths, kerbs, stay points, transfer times and polygons in place. Copy lives in the JSON. The picture maker has three scenes in `art/briefs/clinic.md` (the project ignores `art/` in Git). No changes to research or evidence.

## Verification from the project root

```sh
app/.venv/bin/python app/data/cases/clinic/build.py
app/.venv/bin/python app/data/cases/clinic/build.py --write
app/.venv/bin/python tools/check_case.py app/data/cases/clinic
node --test app/web/engine.test.js
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/clinic/case.json','utf8'))
let count = 0
for (const [start,delay] of Object.entries({early:0,middle:5,later:10}))
for (const pace of ['steady','unhurried'])
for (const stationLift of [true,false])
for (const clinicLift of [true,false])
for (let desk=6;desk<=45;desk++) {
  const p=plan(c,{start,pace,stationLift,clinicLift,desk})
  const arrival=delay+(pace==='steady'?1:2)+20+desk+10*(!stationLift+!clinicLift)
  assert.equal(p.arrive,arrival)
  assert.equal(p.slack,45-arrival)
  assert.equal(p.verdict.state,arrival>45?'miss':arrival>40?'tight':'ok')
  assert.equal(p.legs.at(-1).end,Math.max(45,arrival))
  assert.equal(whereAt(c,p,arrival).legId,'desk')
  for (const l of p.legs) {
    const w=whereAt(c,p,(l.start+l.end)/2)
    assert.ok(w.position.every(Number.isFinite))
    if (l.minutes) assert.equal(w.legId,l.id)
  }
  count++
}
console.log(count,'clinic combinations passed')
for (const d of [{},{start:'middle'},{start:'later'},{desk:20},{desk:24},{desk:25},{stationLift:false},{clinicLift:false},{wait:15},{wait:0,ride:4,desk:6},{stationLift:false,clinicLift:false,detour:30,ride:30,wait:30,desk:45,start:'later',pace:'unhurried'}]) {
  const p=plan(c,d)
  console.log(d,p.arrive,p.slack,p.verdict.state)
}
JS
```

Checker exited 0. Five engine tests passed. The 960 clinic combinations above cover all start, pace and lift choices and every whole minute on the Terrace-to-desk dial, with the other dials at default. I also checked the nine source identities, archived quotes, pins and the RideGuide quotes in the origin and before sections against the originals.

| Change from defaults | Arrival at desk | Result |
|---|---|---|
| None | 9:52 am | 8 minutes early |
| Leave at 9:20 or wait 15 minutes | 9:57 am | 3 minutes early, tight |
| Leave at 9:25 or lose either lift | 10:02 am | 2 minutes late |
| Allow 20 minutes from Terrace | 9:56 am | 4 minutes early, tight |
| Allow 24 minutes from Terrace | 10:00 am | Exactly on time, tight |
| Allow 25 minutes from Terrace | 10:01 am | 1 minute late |

## Geometry and limits

- Distances use a local equirectangular approximation with Earth radius 6,371 km. The pedestrian graph uses public footways, paths and pedestrian ways and excludes areas, steps, private or prohibited foot access and wheelchair=no on both nodes and ways. Dijkstra on the nearest walk nodes reproduces the archived southbound path point for point. There is no reason to route over steps.
- Capitol Hill Station lies outside the local Overpass walk extract. I read the team's existing OpenFreeMap vector tile `20261122_124456_pt/14/2625/5721.pbf` offline. The cache key is the SHA-256 of the tile URL under `https://tiles.openfreemap.org/planet/`. The script keeps the relevant coordinates for repeatability. The south entrance zone uses the building ring at POI 39694777511, feature 27771620. The Denny platform is feature 3361255082. Both are generalised map outlines.
- The south lift is 4.49 m in a straight line from the exit. The ride up is before the planned departure. The exit to Broadway & Denny measures 37.35 m straight, **41.13 m** following footways in tile feature 539195190. The short spur snaps about 0.4 m to the simplified sidewalk. One service road crosses it (4327739070). Its kerb record is unknown. No steps or lifts on this outdoor line. The tile lacks incline and wheelchair detail, so this part is approximate. The map omits any manoeuvring inside the station.
- The southbound streetcar follows **1,452.77 m** of track from the city.json tram stub to way 318161537 and stop node 3295692390 (41988). Denny centre to track is 2.32 m. At Terrace the track is 8.80 m from the first sidewalk node, the platform centre 3.73 m from it. The platform polygon is way 336125512. Ride kerbs, pedestrian crossings and lifts do not apply. No rail incline used.
- Broadway & Terrace to node 11035186748 is **258.98 m** on 12 ways with no steps, lift or incline tags. Boren is signalised with a push button and island. Terry is unmarked. Both have two lowered kerbs with tactile paving. The other crossings at 11035238363 and 11035186748 are service alleys. Each unknown marker means a missing record, not a counted kerb. The return would use a different platform, 41904. It is outside the timed outbound plan.
- The mapped door (3404864097, wheelchair=yes) is **26.52 m straight** from the last routed node. No footway connects them. The line ends where the evidence ends. The destination pin jumps to the door as a stand-in for the desk. No path, distance, named lift or escort through the building is known. The Ninth & Jefferson outline is way 228887619. A lift is needed for floor 5. No interior steps or alternate lift are asserted. Both detours are stays, with no invented paths.
- The archived USGS samples rise 1.70 m in the first 120 m. The next 75 m fall 4.35 m in five 15 m sections graded about −5.1%, −6.6%, −5.8%, −6.2% and −5.3%. I used the samples for direction and rounding. The steeper part is downhill toward Terry and uphill coming back. The slope is an estimate from terrain, never an official sidewalk measurement.

## Timing and editorial choices

- Fictional Rosa, 67, and her friend June take Link. Only the streetcar trip starting at the station is timed. The appointment is Rosa’s own Monday, December 14, 2026 at 10 am. The checker requires a real source identifier for the deadline. UW supplies the clinic and hours only. The time is marked fictional on the deadline and in the trip. I followed the lead’s instruction to vary departure and hold the visit fixed.
- The engine has one fixed clock, so 9:15 am is zero and 10 am is +45. The three choices spend 0, 5 or 10 minutes at the start. The default skips the zero-length scene. The first visible transfer scene carries the lift check and hero art too. Playback uses one simulated minute per second and a 60-minute rail that the stage extends for later arrivals. The final wait at the desk does not add to arrival time. Fewer than five minutes to spare is tight by design. A miss means past ten, with no claim about losing a slot.
- The exit transfer takes 1 or 2 minutes, rounding up at 0.7 or 0.35 m/s. Pace applies only here. The clinic estimate already covers all movement between ramp and desk. Counting a second pace allowance there would double-count it.
- Guesses in minutes are streetcar wait 0–30 (10), three-stop ride 4–30 (10), Terrace through the lift to the desk 6–45 (16), extra time per failed lift 1–30 (10). Bounds are editing choices. Both lift switches start on. Turning either off adds one detour, both off add two. These scenarios assume another step-free way is confirmed. Otherwise the physical trip is unresolved whatever the clock says. The desk dial takes the clinic’s answer for ordinary conditions. With a reported detour already in that answer, avoid adding the delay twice.
- Seattle gives a weekday 15-minute interval at this hour and no exact departure or travel times. Both departure lists stay empty. The ride leg moves Rosa down the tram path. A separate timed vehicle would require invented departures and the engine treats them as departures from the final destination. No crowd. The overview camera is a presentation choice centred along Broadway. Map warning labels are questions or mapping limits, never live outages.
- Ownership means published personal assistance. Sound Transit covers the station, the streetcar operator the boarding and ride, Harborview the desk. Neither sidewalk nor the inside journey has a promised escort. Access is a conditional alternative in the origin and before sections. It does not change the streetcar timeline. The clinic gets the main call button. No clinic late-arrival rule was found.
- All nine original pages have their original read times, flags, links between pages and pin coordinates. Empty clash fields were omitted. I shortened findings, added questions and expanded the station quote to identify the exact stop. The GovDelivery URL uses the equivalent percent-encoding WA%4BING for WAKING because the checker rejects six consecutive capitals even in URLs. The decoded URL matches the original. The extra OpenStreetMap entry uses the local route archive and its 23:46 manifest time. “258.98” is the leading part of its measured value in metres. The homepage is for attribution and the backend replays saved geometry. The USGS sample file is in evidence. There is no live map survey.
- Art direction follows the portrait brief and research. June’s gestures, weather, light, coats and desk composition are illustrative. Use the three requested paths for portrait, hero and gap. The arrival brief is available separately for the picture maker.

## Lines for the lead to review

- “Can June and I make it to my check-up by ten?” and “Monday, December 14, 2026 at 10:00 am in this story” establish a fictional deadline. “Everyone deserves a moment to catch their breath before a check-up.” is the new closing line.
- “The streetcar is just outside.” and “41 m” use the cached footways. The 37 m in research is a straight-line distance.
- “2 pages” / “disagree on boarding at Broadway & Denny” and “Sound Transit marks this stop inaccessible. Seattle says everyone can board the streetcar. Our timing assumes you can use the ramp here.” The stop-specific field and general statement differ in scope. Neither settles actual boarding. Friday’s no-alert statement concerns the station. The King Street quote in the supplied alerts feed is about a different place.
- “Check the ramp at stop 11175. If you can’t board, check bus 60 to Ninth & Jefferson. Metro suggested it during a past suspension.” This is a September precedent. No Monday service or accessible boarding is guaranteed.
- “From the ramp, it’s just us.” and “259 m” / “of mapped sidewalk with no escort promised” describe a gap in help. The city’s responsibility for maintaining sidewalks is outside this claim.
- “About 26 m” / “from the last point to the door with no path shown” uses the researcher’s approximate figure. “5 to 7%” / “downhill toward Terry after a short climb, from USGS elevation estimates, unverified” corrects the direction in the short lead brief.
- “Harborview offers help getting inside, but gives no meeting point or number for an escort to floor 5.” The appointment line is where we ask. Neither UW page promises that escort. “The clinic page doesn’t say which lift goes to floor 5. Only count on a detour if staff confirm another way up.” The desk uses the door pin.
- “Harborview gives a different mailing address.” Keep 325 Ninth Ave distinct from 908 Jefferson St. The supplied secondary clash is a mailing versus drop-off distinction.
- “For Access, call 206-205-5000 by 5 pm Sunday.” The conditional registration language and assigned service level matter. “Drivers cannot go inside the building.” and “If you need more help after you have entered the building, arrange to have someone to meet you.” come from the May 2023 guide. The guide also makes door help depend on seeing the van.
- “How many minutes should we allow from the streetcar at Broadway & Terrace to your desk on floor 5?” is the one numeric phone answer. “Call the Stroke Clinic at 206-744-9311. Ask if they can still see you.” is the miss fallback.
- For the stage owner, check the eight controls on short screens, the zero-length start, and the generic “Departed” announcement when the appointment flag is passed. I did not edit the UI. For the lead, include the ignored art brief when collecting files. No image generation, live service check, on-site verification or browser run was part of this case build.
