# Whistle, round 3

Updated `app/data/cases/whistle/case.json` directly. This trip has no `build.py`. The story, closing line, route, timing, five legs, two dials and seven sources stay the same.

## Changes and choices

- Kept the final whistle as the starting point. Nobody knows its clock time, so there is no `zeroClock`. Marked both dials as main, kept “No one” as the owner label and added the 246 m overview gap. The first two departures now name Tacoma and still say they leave when full.
- Used American English across the case while keeping the `kerbs` key and exact archive passages. Shortened the source titles, replaced “+45” on the train pin, and used the stage brief’s full 246-meter headline. The two curb facts fit one row. The crossing and lack of mapped steps are in the scene text, alongside the limit of the map evidence.
- Set the detour image to `art/whistle/arrive.jpg` so the station scene no longer shows stadium seats. Reduced the initial map pitch from 56° to 42° to help keep the stadium out of the way on the reading screen.
- For QA 39, the escort scene now explains that the seat is an example. Only pace and detour time are adjustable. Lead, please remove seat position from the list of adjustable assumptions in `docs/BUILD-PLAN.md`.
- Checked both Tacoma Dome entries against the same SS07 stop. Stored “Accessible: Yes” and “Accessible: Unknown” separately in `quote` and `quote2`. Both values appear in the finding and origin notes even where the screen only reads `quote`. Removed the stop code and page controls from display copy.
- Checked the last Sunday bus 594 row toward Lakewood. The Jackson stop is the fourth column, estimated at 11:22 pm. Tacoma Dome is the sixth, around 12:04 am. Quoted just the Jackson time. The evening intervals vary, so the fallback says “about every 30 minutes.”
- Kept OpenStreetMap attribution in the finding and quoted the archive’s short survey note. The mapped route hasn’t been checked in person.

## Verification

Run from the project root. The case checker exited 0 and all engine tests passed. Default arrival is 35 minutes after the whistle, with 10 minutes to spare. Across 48 settings, the first missed train is at a 21-minute detour for steady pace or 9 minutes for unhurried pace.

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/whistle
node --test app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import archives, arrival, indexed, normal

folder = Path('app/data/cases/whistle')
case = json.loads((folder / 'case.json').read_text())
assert [len(case[k]) for k in ('legs', 'dials', 'sources')] == [5, 2, 7]
assert all(d['main'] for d in case['dials'])
assert case['gap'] == {'n': '246 m', 't': 'no one is responsible'}
assert 'zeroClock' not in case['clock']
assert case['owners']['none']['label'] == 'No one'
sources = indexed(case['sources'], 'sources')
pages = archives(folder, sources)
for name, source in sources.items():
    for key in (['quote', 'quote2'] if name == 'st-tacoma-dome' else ['quote']):
        quote = source[key]
        assert len(quote) < 200 and normal(quote) in pages[name]
        if name == 'st-tacoma-dome':
            assert 'SS07 ' + quote in pages[name]
for leg in case['legs']:
    if 'art' in leg['scene']:
        assert (Path('app/web') / leg['scene']['art']).is_file()
assert arrival(case) == 35
for pace, base in [('steady', 25), ('unhurried', 37)]:
    for minutes in range(2, 26):
        assert arrival(case, dict(pace=pace, detour=minutes)) == base + minutes
PY
```

## Screen owners

I checked the case data and existing QA screenshots. I didn’t run a new visual test. The shared screens are outside this task’s write list. Stage owns panel and rail overflow, clock formatting, camera framing, legend and ending. City owns pin collisions, source order, reading layout and metadata. Care owns the phone layout, text plan labels and timestamp formatting. Please show `quote2` alongside `quote` in source views that support it.
