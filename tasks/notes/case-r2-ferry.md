# Walter and Juniper to Bainbridge

## Shared checker

The first check with nine live pages and five unchanged entries in `more_sources` failed at `case.more_sources[0].quote: missing quote source`. The checker loads archives for `sources` alone but inspects every quote in both lists. The shared checker owner can load archives for both lists, keeping checks of plate, leg, deadline and finding references limited to live IDs. The sources list should show both lists. I left the checker and shared interface alone.

The checker now exits 0. I used `archived_quote` for just the five extra quotes. This is the only field name change from the first round. The text, IDs, order, links, archives and other metadata are unchanged. Code that reads only `quote` will miss these five excerpts. The second Python check below restores the name in memory, compares the records with the original commit and checks all 14 archives. When the checker supports both lists, the five keys can return to `quote`.

## Story and mapping choices

- Six records give four legs per path. Walter chooses an exit, walks to the information booth, asks for help, then checks which boat he can take. Only one station approach and one unowned walk run at a time. The last two legs share an owner but have different decisions. The last leg waits for the sailing and carries the alternative if he misses it.
- The headline is the roughly 625 m without an offer of human guidance between the station and ferry booth. GoodMaps describes indoor directions. No claim that the app stops working outside or that Seattle has no responsibility for the streets. The city owner is used for the signal pin.
- I replaced the restricted alley in the original trace with the mapped sidewalk on 2nd from James to Cherry. The walk now measures 626.3 m, still about 625 m to the nearest five. The Yesler route goes via 3rd and James, follows 3rd to Cherry and joins the same three crossings. Its full 762 m replaces the old separate extra walk. Both assume the Marion Street bridge is open and approximate the booth at the bridge landing. Neither route has been checked in person.
- Each walk has one `crossing-no-sound` mark per intersection, in path order. The three shared marks are at 2nd and Cherry, 2nd and Columbia, and 1st and Columbia. Yesler adds 3rd and James. The builder checks Seattle’s audio field for all four and the OpenStreetMap sound tags at the shared three. It preserves the eight lowered kerbs on the usual walk and ten on the detour. I removed the three duplicate map alerts. The remaining alert is on the 11:25 am Tacoma.
- The only pair labelled as conflicting arrival advice is Colman Dock’s about 15 minutes and the undated brochure’s at least 20 for most sailings. Neither publishes a closing time. The separate 24-hour request concerns wheelchairs, so I removed the clash flag on the help page. The December 9 bulletin limits one lift on the Tacoma. The miss verdict includes the 11:25 am Tacoma and 12:30 pm Wenatchee.
- The story starts at an example 10:05 am. The station walks are schematic, 69.9 m or 141.3 m at 0.9 m/s rounded up to 2 or 3 minutes. These are the two fixed assumptions. No lift wait or ride time is included. The switch tests an outage at James and assumes the Yesler lift works. Outdoors, 0.9 or 0.65 m/s includes pauses at crossings. The 236 m from booth to boat is part of the help dial, including the wait, ticket and boarding. No additional walk is charged.

## Outcomes

All three dials are main. Nine pages are live and five are for reference. At steady pace with the James Street lift working and 15 minutes for help, 2 + 12 + 15 gives 29 minutes. That puts Walter at the boat at 10:34 am, 6 minutes before sailing, rated ok. Zero through four minutes remaining is tight. The actual gate time is unknown.

| Exit | Pace | Legs | First tight help value | First miss |
| --- | --- | ---: | ---: | ---: |
| James | Steady | 4 | 17 min | 22 min |
| James | Careful | 4 | 12 min | 17 min |
| Yesler | Steady | 4 | 13 min | 18 min |
| Yesler | Careful | 4 | 8 min | 13 min |

At 18 minutes for help, steady via James gives 3 minutes to spare. Changing just the pace makes Walter 2 minutes late. Changing just the lift makes him 1 minute late. The engine returned 30 ok, 20 tight and 114 misses across 164 settings.

## Verify from the project root

Rebuilding left the case identical. The ferry test passed. A first run of `node --test app/web/engine.test.js` had an unrelated Encore timing mismatch. All 14 tests passed on rerun without changes to shared code by me.

```sh
app/.venv/bin/python app/data/cases/ferry/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/ferry
node --test --test-name-pattern=ferry app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from itertools import product
from pathlib import Path
from tools.check_case import active, arrival
c = json.loads(Path("app/data/cases/ferry/case.json").read_text())
pace, help_dial, lift = c["dials"]
print(len(c["dials"]), "dials,", sum(d["main"] for d in c["dials"]), "main,", len(c["sources"]), "live,", len(c["more_sources"]), "extra")
def result(**state):
    slack = c["deadline"]["t"] - arrival(c, state)
    return "miss" if slack < 0 else "tight" if slack < c["verdict"]["tightBelow"] else "ok"
print("Default", result(), arrival(c), "min,", c["deadline"]["t"] - arrival(c), "min spare")
for works, option in product((True, False), pace["options"]):
    path = [l for l in c["legs"] if active(l, {"lift": works})]
    outcomes = {m: result(lift=works, pace=option["id"], help=m) for m in range(help_dial["min"], help_dial["max"] + 1)}
    print(works, option["id"], len(path), "legs", [(m, v) for m, v in outcomes.items() if v != outcomes.get(m-1)])
PY
```

### Check the copy, references and original archive records

```sh
app/.venv/bin/python -B - <<'PY'
import json, re, subprocess
from pathlib import Path
from tools.check_case import validate
folder = Path("app/data/cases/ferry")
c = json.loads((folder / "case.json").read_text())
live = {s["id"] for s in c["sources"]}
assert len(live) == 9 and len(c["more_sources"]) == 5
assert c["deadline"]["source"] in live and all(f["source"] in live for f in c["findings"])
assert len(c["summary"].split()) < 8 and len(c["persona"]["line"].split()) < 9
assert c["card"]["closing"] == "No one should be left on the dock."
assert [a["minutes"] for a in c["assumptions"]] == [l["minutes"]["fixed"] for l in c["legs"] if "fixed" in l["minutes"]]
for leg in c["legs"]:
    s = leg["scene"]
    assert len(s["title"].split()) < 9 and len(re.findall(r"[.?](?: |$)", s["text"])) in (2,3)
    assert leg["source"] in live and all(p["source"] in live for p in s["plates"])
old = json.loads(subprocess.check_output(["git","show","7faf770:app/data/cases/ferry/case.json"]))
extra = c.pop("more_sources")
for source in extra:
    if "archived_quote" in source:
        source["quote"] = source.pop("archived_quote")
assert extra == [s for s in old["sources"] if s["id"] not in live]
c["sources"].extend(extra)
validate(c, folder)
print("All 14 archives and all scene quotes verified.")
PY
```

### Check every dial setting in the engine

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,whereAt,defaults} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/ferry/case.json','utf8'))
const counts={ok:0,tight:0,miss:0}
const legs=Object.fromEntries(c.legs.map(l=>[l.id,l]))
for(const lift of [true,false]) for(const pace of ['steady','careful']) for(let help=5;help<=45;help++) {
  const p=plan(c,{lift,pace,help})
  const path=p.legs.map(l=>legs[l.id])
  assert.deepEqual(path.map(l=>l.owner),['link','none','wsf','wsf'])
  const marks=path[1].kerbs.filter(k=>k.kind==='crossing-no-sound')
  assert.equal(marks.length,lift?3:4)
  for(const k of marks) assert(path[1].crossings.some(x=>x[0]===k.p[0]&&x[1]===k.p[1]))
  for(let i=1;i<path.length;i++) assert.deepEqual(path[i-1].path.at(-1),path[i].at??path[i].path[0])
  const t=help+(lift?14:18)+(pace==='steady'?0:5)
  assert.equal(p.arrive,t)
  assert.equal(p.verdict.state,t>35?'miss':t>30?'tight':'ok')
  assert.equal(whereAt(c,p,36).riding,t<=35)
  assert.equal(p.legs.at(-1).end,Math.max(35,t))
  assert(!JSON.stringify(p.verdict).includes('{slack}'))
  for(let m=0;m<=90;m++) assert(whereAt(c,p,m).position.every(Number.isFinite))
  counts[p.verdict.state]++
}
console.log(defaults(c),plan(c).verdict,counts)
JS
```
