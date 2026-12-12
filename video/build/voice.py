#!/usr/bin/env python3
"""Narration timing. `prep`: keep the originals, make a slightly faster copy, cut it into sentences.
`build`: place every sentence where the picture asked for it (the clip's `says`), and time scenes 01, 04, 07, 08."""
import json, os, shutil, subprocess, sys
FF = "/opt/homebrew/bin/ffmpeg"; FP = "/opt/homebrew/bin/ffprobe"
TEMPO = 1.07
C, V = "video/clips/", "video/voice/"
O, T, P = V + "orig/", V + "t/", V + "parts/"
# Sentence breaks (seconds in the original recordings), measured with silencedetect.
CUTS = {"02": [1.44, 3.63, 5.61, 11.55, 16.12], "03": [3.83, 7.28, 10.12], "05": [2.48, 5.54],
        "06": [1.97, 2.95, 4.88, 7.58, 9.57, 13.27], "04": [5.39], "07": [7.65]}
def dur(p): return float(subprocess.check_output([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).strip())
def ff(*a): subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", *a], check=True)
ENC = ["-c:a", "libmp3lame", "-q:a", "2"]

def prep():
    for d in (O, T, P): os.makedirs(d, exist_ok=True)
    first = {"01a": "01a", "01b": "01b", "02": "02", "03": "03", "04": "04a", "05": "05", "06": "06", "07": "07a", "08": "08"}
    for name, source in first.items():
        if not os.path.exists(O + name + ".mp3"): shutil.copy(V + source + ".mp3", O + name + ".mp3")
        ff("-i", O + name + ".mp3", "-af", f"atempo={TEMPO}", *ENC, T + name + ".mp3")
    phrases = {}
    for scene, cuts in CUTS.items():
        edges = [0] + [c / TEMPO for c in cuts] + [dur(T + scene + ".mp3")]
        phrases[scene] = []
        for k in range(len(edges) - 1):
            out = f"{P}{scene}-{k}.mp3"
            ff("-i", T + scene + ".mp3", "-af", f"atrim={edges[k]}:{edges[k + 1]},asetpts=N/SR/TB", *ENC, out)
            phrases[scene].append(round(dur(out), 3))
    json.dump(phrases, open(V + "phrases.json", "w"), indent=1)
    print("phrases:", {k: [round(x, 1) for x in v] for k, v in phrases.items()})

def effective(data, x):
    e = t = 0; f = 1
    for s in data["speeds"]:
        if s["t"] >= x: break
        e += (s["t"] - t) / f; t, f = s["t"], s["factor"]
    return e + (x - t) / f

def place(scene, starts):
    """Mix the scene's sentences at the given start times (seconds from the start of the scene)."""
    args, parts = [], []
    for k, at in starts:
        args += ["-i", f"{P}{scene}-{k}.mp3"]
        parts.append(f"[{len(parts)}:a]adelay={round(at * 1000)}:all=1[a{len(parts)}]")
    mix = "".join(f"[a{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0:duration=longest"
    ff(*args, "-filter_complex", ";".join(parts) + ";" + mix, *ENC, V + scene + ".mp3")

def build():
    phrases = json.load(open(V + "phrases.json"))
    # 01: the "why" line, then the product line as its card arrives.
    a, fade, lead = dur(C + "01a-open.mp4"), 0.6, 0.35
    b = dur(C + "01b-intro.mp4")
    ff("-i", C + "01a-open.mp4", "-i", C + "01b-intro.mp4", "-filter_complex",
       f"[0:v][1:v]xfade=transition=fade:duration={fade}:offset={a - fade},format=yuv420p", "-r", "30", "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", C + "01-open.mp4")
    json.dump({"id": "01-open", "duration": dur(C + "01-open.mp4"), "marks": [], "speeds": [], "cameras": []}, open(C + "01-open.json", "w"))
    gap = max(0.5, (a - fade + 0.4) - lead - dur(T + "01a.mp3"))
    ff("-i", T + "01a.mp3", "-i", T + "01b.mp3", "-filter_complex", f"anullsrc=r=44100:cl=mono,atrim=0:{gap}[s];[0:a][s][1:a]concat=n=3:v=0:a=1", *ENC, V + "01.mp3")
    # 04: two sentences at the start, the rest when the guess is changed (the assembler adds 1.3 s before the file).
    d = json.load(open(C + "04-play.json"))
    guess = effective(d, next(m["t"] for m in d["marks"] if m["title"].startswith("Your guess")))
    place("04", [(0, 0), (1, max(phrases["04"][0] + 0.4, guess + 0.3 - 1.3))])
    print(f"04: guess at {guess:.1f}s")
    for scene in ("08",): shutil.copy(T + scene + ".mp3", V + scene + ".mp3")
    # Scenes whose scripts say when each sentence starts.
    for clip in ("02-home", "03-reading", "05-keep", "06-typed", "07-comfort"):
        d = json.load(open(C + clip + ".json")); scene = clip[:2]; end = 0; starts = []
        for s in d.get("says", []):
            want = effective(d, s["t"]); at = max(want, end + 0.12)
            starts.append((s["k"], at)); end = at + phrases[scene][s["k"]]
            if at - want > 0.4: print(f"  note: {clip} sentence {s['k']} starts {at - want:.1f}s after its cue")
        missing = set(range(len(phrases[scene]))) - {k for k, _ in starts}
        if missing: sys.exit(f"{clip}: sentences never cued: {sorted(missing)}")
        place(scene, starts)
        print(clip, "sentences at", [round(at, 1) for _, at in starts], "voice ends %.1f, clip %.1f" % (end, effective(d, d["duration"])))

{"prep": prep, "build": build}[sys.argv[1]]()
