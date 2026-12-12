# Case: clinic (First Hill Streetcar to the Stroke Clinic at Harborview)

Researched Fri 2026-12-11, 23:40 to 23:55 PST. Every quote is in `sources.json` and was checked against the archived copy in `evidence/`.

## The trip
Monday 14 December. Rosa (fictional) has a follow-up at the Stroke Clinic at Harborview. The clinic is on floor 5 of the Ninth & Jefferson Building (NJB), 908 Jefferson St, and is open weekdays 8:00 am to 4:30 pm. The 10:00 am appointment time is made up for the story and the user can change it. Rosa and her friend come up Link to Capitol Hill Station. They take the First Hill Streetcar south from Broadway & Denny for three stops to Broadway & Terrace. Then they cover 260 m of city sidewalk to the clinic's walk-in door on Jefferson Street and go up to floor 5. The door-to-door choice is King County Metro Access. It has to be booked by 5:00 pm the day before, so for Monday that means Sunday by 5 pm.

Why Harborview: it has the most precise official page. The UW Medicine stroke clinic page gives the building, floor, hours, the entrance, the drop-off zone and an appointment number. Harborview is also where Access runs its in-person eligibility checks. Virginia Mason's page is good on help (it gives a wheelchair transport line), but the streetcar does not serve it. Swedish's page has no help desk or escort. Both are archived in case the lead wants them.

## The traveller (fictional)
Rosa, 67, has used a manual wheelchair since a stroke. One side is weak, so her friend June pushes on slopes.

## The question
"Can June and I get to my stroke check-up on the streetcar, and be on floor 5 by ten?"

## The chain of stretches
| # | Stretch | Owner | Evidence |
|---|---|---|---|
| 0 | Capitol Hill Station: lift up to street level at the south (Denny Way) entrance | Sound Transit | st-capitol-hill: "There are no alerts for this station." The 23:41 alert feed has no Capitol Hill lift outage (st-alerts) |
| 1 | 37 m from the south entrance lift to the streetcar platform Broadway & Denny | City sidewalk (nobody) | OSM: entrance node 3969477751, platform way 336125508 |
| 2 | Board at Broadway & Denny, ride 3 stops to Broadway & Terrace (west-side platform, stop 41988) | Seattle DOT, run by King County Metro | sdot-streetcar-access: ramps "automatically deploy upon the press of a blue button from inside or outside of the car". sdot-first-hill-line: every 15 min, 9 am to 4 pm on weekdays |
| 3 | 259 m of mapped sidewalk from the platform to the end of the network near the NJB door, plus about 26 m to the door that OSM does not join up | Nobody (city sidewalks) | osm.json, evidence/osm-routes-stepfree.json, evidence/usgs-elevation-terrace-to-njb.json |
| 4 | The NJB walk-in door on Jefferson, then the lift to floor 5 and check-in | UW Medicine / Harborview | uw-stroke-clinic: "NJB's main walk-in entrance is on Jefferson Street, just east of Ninth Avenue." uw-harborview: "Security personnel also are available to help people enter and leave facilities." No place or number is given |
| Alt | Access van to the drop-off zone on Jefferson between 9th and Terry | King County Metro Access | kcm-access, kcm-access-rideguide |

## The gap (the stretch nobody is responsible for)
- On the streetcar plan: the 260 to 285 m from the platform at Broadway & Terrace to the clinic door. The streetcar's help ends at the ramp. The hospital's help starts "to help people enter", with no meeting point and no number. In between are city sidewalks and nobody is responsible for them.
- On the Access plan the handoff is written down. The RideGuide says "Drivers cannot go inside the building." It also says "If you need more help after you have entered the building, arrange to have someone to meet you." Harborview publishes no one to arrange that with. The door to floor 5 belongs to nobody until someone at the clinic says otherwise.

## The clash
1. **The streetcar stop where Rosa boards.** Sound Transit's Capitol Hill Station page lists "Broadway And Denny / Stop #11175 / Accessible: No". The direct fetch and the Tavily copy agree, and the page's data says `wheelchairBoarding: NOT_ACCESSIBLE`. Seattle DOT says "The Seattle Streetcar is accessible and easy to board for all users." OSM tags the Broadway & Denny platform `wheelchair=yes`. The SDOT accessibility page has no date. The SDOT First Hill Line page says "Updated: April 12, 2023".
2. **Which address.** Harborview says "The mailing address for all buildings at Harborview Medical Center is 325 9th Ave". The clinic is at 908 Jefferson St, Fl 5, and Access asks for "the exact address for your pick-up and drop-off". If Access is booked to the mailing address, Rosa may be set down at the main hospital, not the clinic door.
3. **Out-of-date guide.** The Access RideGuide says "The Access RideGuide is printed once a year." The copy that is linked is "Revised May, 2023".

## The unknown number and the deadline
- **Unknown:** how many minutes it takes from the streetcar doors to the floor-5 desk. That covers 260 m of sidewalk, a slope (below), two driveway crossings with no kerb data, a door, a lift and check-in. Nobody publishes it, so it should be a dial (`unknown: true`). A possible default is 12 min for "steady" and 18 for "unhurried". These are our assumptions, not sourced.
- **Slope, mapped but not verified:** I sampled the USGS 3DEP 1 m elevation model every 15 m along the OSM path. Over the first 120 m it rises about 1.7 m (about 2 %). Then, between the Boren Ave crossing and Terry Ave, it falls about 4.7 m over 75 m, with 15 m steps of 5.1 % to 6.6 %. After that it is flat to the door. On the way home those 75 m are uphill. The real hill is between Pioneer Square and First Hill: USGS has 24.7 m at 3rd & James and 100.1 m at 9th & Jefferson, 567 m apart in a straight line. Rolling up from Pioneer Square Station is not a real option. Buses 3 and 4 from James St & 3rd Ave (stop 1560, which Sound Transit lists as accessible) stop at Jefferson St & 9th Ave.
- **Deadline:** the appointment time (10:00 am, set by the user). Before that comes a hard official deadline: the Access booking cutoff, "Schedule your ride by 5:00 pm on the day before you need to travel" (kcm-access). For Monday that is Sunday 13 December by 5 pm, by phone 8 am to 5 pm.
- **Waits that are published:** a streetcar every 15 min from 9 am to 4 pm on weekdays (12 min from 6 to 9 am). Access gives "the 30-minute pick-up window" and the van waits five minutes. Access aims to get you there "no more than a half hour before your due time". It says nothing about how late it can be.

## The fallback
- If the streetcar is not running or will not take her: during the 2026-09-09 suspension, Metro said "Use Metro bus route 60 for service on Broadway." Route 60 stops at 9th Avenue & Jefferson Street (stop 12910), 48 m from the NJB door in a straight line. Its stop near Capitol Hill Station is on the station page.
- If an Access van has not come by the end of its window: "call Access Rideline at 206-205-5000 right away and press #3 to speak to a dispatcher" (RideGuide).
- If the appointment runs long and they miss the van home: a "Will-Call" ride, where "Most customers get picked up within 90 minutes." (RideGuide).
- Either way, call the clinic, 206.744.9311, to say they are running late.

## Two things to settle before leaving
1. **Call the Stroke Clinic, 206.744.9311** (appointments line on uw-stroke-clinic). Ask: "Can someone meet us at the Jefferson Street door and take us to floor 5? And how late can we be before we lose the slot?"
2. **Call the Access Rideline, 206-205-5000, by 5 pm Sunday** (kcm-access; phone bookings 8 am to 5 pm daily). If Rosa is registered, book a backup trip by appointment time to "908 Jefferson St, Ninth & Jefferson Building", not 325 9th Ave. Ask where on Jefferson the van will stop. June can ride with her but pays a regular fare. A new rider cannot do this in time: eligibility "typically takes up to 21 days".
- Optional, on the morning: Sound Transit Security, call or text 24/7, +1 206-398-5268 (st-capitol-hill), to check the Capitol Hill lifts.

## Could not find
- Any Harborview number or desk for wheelchair escort, or where "security personnel" can be found. Virginia Mason publishes one (206-625-7373 ext. 61322); Harborview does not.
- The Harborview campus map PDF (2019-04). Tavily could not fetch it, and the direct fetch of uwmedicine.org returned 403. The UW pages came through Tavily only.
- Whether the NJB Jefferson door is automatic, and which lift goes to floor 5.
- A phone number for streetcar accessibility. The SDOT page offers only an "ADA portal". King County Metro operates the line.
- Live streetcar alerts. The Metro service advisories page loads by script and had no text. Searches found only past alerts (2026-06-18 and 2026-09-09).
- Streetcar ride times between stops. They are not on the SDOT page.
- Access on-time record. Only goals are published.
- Kerbs: 4 lowered kerbs are mapped on the route (Boren signal crossing and Terry Ave, both with tactile paving). Two driveway crossings have no kerb record. The last 26 m to the door are not linked in OSM. Nothing is surveyed.

## The origin side
- **Hub:** Capitol Hill Station, 140 Broadway E (Sound Transit). The page says the station is "Accessible: Yes" and "There are no alerts for this station." The 23:41 alert feed agrees: no Capitol Hill or Pioneer Square lift outage. The south entrance (E Denny Way & Broadway) has an OSM lift 37 m from the streetcar platform. Ticket machines are at street level.
- **Question for the traveller:** "How do you get to Capitol Hill Station: Link from another station, a bus, or does someone drop you at Broadway & Denny?" If someone drives them, they can skip the station and start at the streetcar platform.
- **Way home:** the trip runs in reverse. They board northbound at Broadway & Terrace on the east side (stop 41904, shared with buses 9 and 43). Getting there means crossing Broadway at a signal with lowered kerbs (294 m) and climbing the 75 m slope. The streetcar runs until 10:30 pm on weekdays.

## Key coordinates (lng, lat; from OSM, as of 2026-12-12T07:44Z)
| Point | lng | lat | Source |
|---|---|---|---|
| Capitol Hill Stn, south entrance (Denny & Broadway) | -122.321036 | 47.618393 | OSM node 3969477751 |
| Capitol Hill Stn, lift at south entrance | -122.321094 | 47.618383 | OSM node 3969477755 |
| Streetcar platform Broadway & Denny | -122.320971 | 47.618060 | OSM way 336125508 |
| Streetcar platform Broadway & Terrace, southbound (stop 41988) | -122.320879 | 47.605039 | OSM way 336125512 |
| Streetcar platform Broadway & Terrace, northbound (stop 41904) | -122.320718 | 47.605452 | OSM way 336125514 |
| Boren Ave signal crossing (lowered kerbs) | -122.321291 | 47.605136 | OSM node 11045710321 |
| Top of slope | -122.321918 | 47.605656 | USGS sample at 120 m |
| Terry Ave crossing (unmarked, lowered kerbs) | -122.322943 | 47.605241 | OSM node 11035222099 |
| End of mapped sidewalk near NJB door | -122.323487 | 47.605012 | OSM node 11035186748 |
| NJB walk-in entrance (Jefferson St) | -122.323766 | 47.605159 | OSM node 3404864097 |
| NJB building centroid | -122.323851 | 47.605462 | OSM way 228887619 |
| Harborview main hospital (325 9th Ave) | -122.323829 | 47.604310 | OSM way 169511257 |
| Bus stop Jefferson St & 9th Ave (3, 4, 193, 303, 322) | -122.323913 | 47.605001 | OSM node 4249361324 |
| Bus stop 9th Ave & Jefferson St (3, 4, 60, 193) | -122.324344 | 47.604982 | OSM node 4249361376 |
| Bus stop James St & 3rd Ave (3, 4; Pioneer Square) | -122.330826 | 47.602932 | ST Pioneer Square page data |

## Files
`sources.json` (9 sources), `osm.json` (Overpass, 1352 elements, bbox 47.6020,-122.3270,47.6078,-122.3188; it covers the clinic end only, not the Capitol Hill end), `evidence/` (MANIFEST.tsv lists each file, its fetch time and URL; `tavily/` holds the raw search and extract JSON).
