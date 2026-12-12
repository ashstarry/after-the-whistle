# show: Paramount Theatre to the last Link train (Sunday 13 December 2026)

Researched Fri 2026-12-11, 23:40 to 23:55 PST. Every page is archived under `evidence/` (see `evidence/MANIFEST.tsv` and `evidence/tavily/fetched.txt`).

## The trip
Sunday 13 December 2026: Angine de Poitrine (support act zouz) at the Paramount Theatre, 911 Pine St. Doors at 7 pm, show at 8 pm, standing on a flat main floor with seated balcony (`stg-event`). Afterwards the couple walk 518 m down Pine St to Westlake Station and take the 1 Line south to Columbia City. Sunday has the week's earliest last trains. The last southbound train leaves Westlake at 11:46 pm (`oba-westlake-sun`). No end time is published for the show.

Why this venue: the Paramount had the strongest dated event in the window, the clearest official accessibility pages (STG), and a real deadline. Other options checked:
- 5th Avenue Theatre, The Wizard of Oz, Sun 13 Dec 7 pm. Good pages (Skinner Hall concourse "a set of stairs is required"), but a show ending about 9:15 pm leaves more than two hours before the last train.
- Benaroya Hall sits directly over Symphony station, so there is almost no gap.

## The traveller (fictional)
Ruth, 71, on forearm crutches eight weeks after a knee replacement, and her husband Len. Their granddaughter gave them the tickets.

## Their question
"Can we stay until the last song and still catch the last train home?"

## The chain of stretches
| # | Stretch | Owner | Evidence |
|---|---|---|---|
| 1 | Seat to door. Accessible side sections on the main floor. No lift; balcony by stairs only. Escort on request, 48 h ahead. | Seattle Theatre Group (host) | `stg-elevators`, `stg-seating`, `stg-escort` |
| 2 | Paramount door (Pine St at 9th Ave) to Westlake's street lift: 518 m of city sidewalk, downhill about 15 m | No one (City of Seattle sidewalks; no staff) | `osm-lift-5th`, `usgs-elevation`, `walk.json` |
| 3 | Westlake Center indoor entrance and lifts (private mall), closed from 7 pm on Sunday | Westlake Center (private), shut | `westlake-center-hours` |
| 4 | Street lift, mezzanine, platform at Westlake | Sound Transit (transit) | `st-westlake`, `st-help`, `st-alerts-live` |
| 5 | 1 Line south, 11:46 pm, arriving Columbia City at 12:03 am | Sound Transit | `oba-westlake-sun`, `st-1-line` |
| 6 | Fallback: Metro route 7 from 3rd Ave & Pine St | King County Metro | `oba-route7-sun` |

## The gap (the stretch nobody is responsible for)
STG's help is for getting to and from your seat (`stg-escort`). Its accessibility page sends people only to the accessible entrance on Pine St at 9th Ave. Sound Transit's help starts at the station. Between them are 518 m of public sidewalk (`walk.json`, OSM):
- Five signalised crossings. All 10 mapped kerbs are tagged lowered.
- A drop of about 15 m, steepest between 9th and 7th Ave (USGS: 51.7 m to 43.8 m to 36.3 m). OSM records no incline.
- Late at night, among a standing-floor crowd of up to the Paramount's capacity. The capacity is not on the STG pages read here.

The obvious shortcut is through Westlake Center. That mall's indoor Link entrance ("lower level of Westlake", OSM) and its lifts close at 7 pm on Sunday (`westlake-center-hours`).

## The clash (pages that disagree or are out of date)
1. **Which Westlake lift?** The Sound Transit station page says only "Accessible: Yes". It lists no entrances or lifts and sends riders to the GoodMaps app (`st-westlake`). The only official words found on where the street lifts are come from an expired Symphony lift alert, still in Tavily's search index, which names "Pine St between 3rd and 4th Ave" (`st-alert-expired`). That alert's page now redirects to the general alerts list. OSM maps a station lift at 5th Ave & Pine St (entrance A1, on the Nordstrom building outline, edited 2025-12-12) (`osm-lift-5th`). The lift OSM maps near 3rd & Pine is on an indoor corridor with shop hours, "Su 11:00-20:00", tagged in 2017 and never updated (`osm-lift-3rd`).
2. **Westlake Center's own page disagrees with itself.** The dated list says "Sunday, December 13 11:00 AM - 7:00 PM" and today 11 am to 8 pm. The FAQ on the same page says "Monday-Friday 11AM-7PM and Saturday 12pm-7pm" and does not mention Sunday (`westlake-center-hours` vs `westlake-center-faq`). Tavily's copy of the page has only the FAQ; the direct fetch has the dated list.
3. **Train frequency (minor).** The 1 Line page says "11:00 p.m. to last train - every 16 minutes." Sunday's schedule data has southbound trains leaving Westlake every 12 minutes: 11:10, 11:22, 11:34, 11:46 pm (`st-1-line-freq` vs `oba-westlake-sun`).
4. **Drop-off spot (minor).** The STG accessibility page says the drop-off zone is "in front of theatre on Pine St". STG's directions page says "a loading zone on 9th Avenue and Pine" (`stg-dropoff` vs `stg-directions`).

Live check: at 23:47 the Sound Transit alert feed had no lift alert for Westlake, Symphony or Columbia City. It did have alerts for King Street Elevator 1, Kent Des Moines and Lakewood (`st-alerts-live`). Re-read it on Sunday evening.

## The unknown number and the deadline
- **Unknown 1: when the show lets out.** STG publishes doors (7 pm) and start (8 pm) only. A support act plays first. A third-party site guesses a midnight-plus end; it is not official and was not used. Make it a dial, for example 10:30 to 11:30 pm, marked unknown.
- **Unknown 2: getting out and getting down.** Neither STG nor Sound Transit publishes how long it takes to:
  - get out of the side section through a standing crowd;
  - wait for the street lift and then the platform lift. Whether Westlake needs one lift or two from street to platform is not published; GoodMaps was not read.

  Make the exit wait and the lift wait dials, marked unknown. Ruth's pace on crutches is also a dial; assume 0.6 to 0.8 m/s, which makes 518 m about 11 to 15 minutes.
- **Deadline: 11:46 pm,** the last southbound 1 Line from Westlake on Sunday (`oba-westlake-sun`; the 1 Line page gives the same train as "Last trip (from Lynnwood to Federal Way): 11:15 p.m."). Earlier trains leave at 11:34, 11:22 and 11:10. Arrival at Columbia City is 12:03 am.
- **If the 5th & Pine lift is shut,** the alternative is the 3rd & Pine entrances (C1/C2, OSM wheelchair=yes): 667 m from the theatre instead of 518 m, and about 4 m back uphill from 5th Ave.

## The fallback
Metro route 7 (Rainier Beach via Rainier Ave S) from 3rd Ave & Pine St, stop 430, marked accessible boarding. Sunday night departures: 11:46 pm, then 12:01, 12:31, 1:01 and 1:31 am, then hourly (`oba-route7-sun`). The stop is about 215 m from the 5th & Pine lift, on the same side of downtown as the 3rd & Pine entrances. Route 7 runs along Rainier Ave S, not Martin Luther King Jr Way, so whether it gets them home is a question for the traveller.

## Two things to settle before leaving
1. **Seattle Theatre Group accessibility: accessibility@stgpresents.org, or 206-682-1414, press 5** (`stg-escort`).
   - Ask for seat escort, a place in an accessible side section near an exit, and roughly when the last act ends.
   - The 48-hour notice window has already passed, so it is "best efforts".
   - The box office is staffed Monday to Friday, 10 am to 6 pm (`stg-box-office`). Email or the web form may be the only way in before Sunday.
2. **Sound Transit Security, call or text 24/7: +1 206-398-5268** (`st-help`).
   - Ask which Westlake street lift will be working after 11 pm on Sunday.
   - Ask whether the 5th & Pine lift stays open when Nordstrom and Westlake Center are closed.
   - Ask whether someone can meet them if a lift is out.

## What could not be found
- An end time or curfew for the show.
- An official, current list of Westlake's lifts and their locations. The station page gives none, and the alerts carry lift numbers (for example "Elevator 301", seen only in a stale search snippet) without a key. The GoodMaps web map was not read.
- Whether the 5th & Pine lift depends on a private building's hours.
- How long the Westlake lifts take at closing time.
- Whether anyone answers STG's phone line at the weekend.
- Which Paramount door is used for accessible exit after the show.
- Crowd size on the night.

## The origin side
- **Columbia City Station**, 4818 Martin Luther King Jr Way S. The station page marks it accessible, says there is no Sound Transit parking, and puts ticket machines on the platform near the entrances (`st-columbia-city`).
- **Outbound:** any southbound train after the show. **Return:** the 12:03 am arrival is the last of the night.
- **Question for the traveller:** "How do you get to Columbia City Station, and who can meet you there just after midnight?"

## OSM notes (`osm.json`, Overpass via maps.mail.ru, data timestamp 2026-12-12T07:45:21Z)
- **What the dump holds:** footways, crossings, steps, corridors, kerbs, barriers, lifts, entrances, the 1/2 Line tunnel tracks, the Westlake platforms, and the Paramount and Westlake Center outlines. Bounding box: 47.6090 to 47.6160 N, 122.3405 to 122.3290 W.
- **Along the step-free path to 5th & Pine:** 24 ways (18 sidewalks, 5 crossings), surfaces concrete or paving stones, lit=yes on 14. No steps, no incline tags, no width tags.
- **Steps nearby that the route avoids:** Union St stairs, and the convention-centre corridors (step_count 13 to 45).
- **Not in OSM:** slope, lift hours for the station lifts, lift status, and which door of the Paramount is accessible. That door's position is taken from the building's Pine St / 9th Ave corner.

## Key coordinates [lng, lat]
| Point | Coordinates | Source |
|---|---|---|
| Paramount accessible entrance (Pine St at 9th Ave, building corner, approximate) | -122.33128, 47.61292 | STG text plus OSM way 115042486 |
| Paramount Theatre (centre) | -122.33140, 47.61325 | OSM way 115042486 |
| Westlake lift, 5th Ave & Pine St, entrance A1 | -122.3365408, 47.6119208 | OSM node 3397455479 |
| Westlake Center indoor Link entrance B (mall, closed after 7 pm Sun) | -122.337118, 47.6117078 | OSM node 10834253388 |
| Westlake Center mall lift | -122.3368594, 47.6118742 | OSM node 13799967411 |
| Westlake entrances 3rd Ave & Pine St, C1 / C2 | -122.338384, 47.6110112 / -122.338154, 47.6108386 | OSM nodes 2778547420/1 |
| Lift near 3rd & Pine (shop hours tag) | -122.3383436, 47.6111989 | OSM node 4839184525 |
| Westlake southbound platform (stop 1108) | -122.337532, 47.61145 | OneBusAway stop 40_1108 |
| Westlake station (parent) | -122.33672, 47.611572 | OneBusAway stop 40_C03 |
| Route 7 stop, 3rd Ave & Pine St (430) | -122.338966, 47.610897 | OneBusAway stop 1_430 |
| Columbia City southbound platform | -122.292389, 47.559025 | OneBusAway stop 40_56039 |
