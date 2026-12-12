#!/usr/bin/env python3
"""Lead's last-mile steps before assembly: join the opening and the product card, and time the narration of scenes 01 and 04."""
import json, os, shutil, subprocess, sys
FF = "/opt/homebrew/bin/ffmpeg"; FP = "/opt/homebrew/bin/ffprobe"
def dur(p): return float(subprocess.check_output([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).strip())
def ff(*a): subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", *a], check=True)
C, V = "video/clips/", "video/voice/"

# 01: opening card, then the product card, cross-faded.
a, b, fade = dur(C + "01a-open.mp4"), dur(C + "01b-intro.mp4"), 0.6
ff("-i", C + "01a-open.mp4", "-i", C + "01b-intro.mp4", "-filter_complex",
   f"[0:v][1:v]xfade=transition=fade:duration={fade}:offset={a - fade},format=yuv420p", "-r", "30", "-c:v", "libx264", "-crf", "15", "-preset", "veryfast", C + "01-open.mp4")
json.dump({"id": "01-open", "duration": dur(C + "01-open.mp4"), "marks": [], "speeds": [], "cameras": []}, open(C + "01-open.json", "w"))

# Voice 01 = the "why" line, a breath, then the product line (when it exists).
if not os.path.exists(V + "01a.mp3"): shutil.copy(V + "01.mp3", V + "01a.mp3")
if os.path.exists(V + "01b.mp3"):
    lead = 0.35
    gap = max(0.6, (a - fade + 0.5) - lead - dur(V + "01a.mp3"))   # the product line starts as its card arrives
    ff("-i", V + "01a.mp3", "-i", V + "01b.mp3", "-filter_complex",
       f"anullsrc=r=44100:cl=mono,atrim=0:{gap}[s];[0:a][s][1:a]concat=n=3:v=0:a=1", "-c:a", "libmp3lame", "-q:a", "2", V + "01.mp3")
    print(f"01: product line starts {lead + dur(V + '01a.mp3') + gap:.1f}s into the scene")
else:
    shutil.copy(V + "01a.mp3", V + "01.mp3"); print("01: no 01b.mp3 yet, the product card stays silent")

# Voice 04: first two sentences at the start, "Change a number…" when the guess is changed.
if not os.path.exists(V + "04a.mp3"): shutil.copy(V + "04.mp3", V + "04a.mp3")
d = json.load(open(C + "04-play.json")); t = 0; f = 1; eff = 0
guess = next(m["t"] for m in d["marks"] if m["title"].startswith("Your guess"))
for s in d["speeds"] + [{"t": guess, "factor": 1}]:
    if s["t"] >= guess: eff += (guess - t) / f; break
    eff += (s["t"] - t) / f; t, f = s["t"], s["factor"]
cut, lead = 5.39, 1.3
gap = max(0.4, eff + 0.3 - lead - cut)
ff("-i", V + "04a.mp3", "-filter_complex",
   f"[0:a]atrim=0:{cut},asetpts=N/SR/TB[a];[0:a]atrim={cut},asetpts=N/SR/TB[b];anullsrc=r=44100:cl=mono,atrim=0:{gap}[s];[a][s][b]concat=n=3:v=0:a=1",
   "-c:a", "libmp3lame", "-q:a", "2", V + "04.mp3")
print(f"04: guess at {eff:.1f}s; second half of the narration starts {lead + cut + gap:.1f}s into the scene; voice file {dur(V + '04.mp3'):.1f}s")

# Voice 07: stop after the list of settings (the last sentence is dropped to keep this scene short).
if not os.path.exists(V + "07a.mp3"): shutil.copy(V + "07.mp3", V + "07a.mp3")
ff("-i", V + "07a.mp3", "-af", "atrim=0:7.66,afade=t=out:st=7.56:d=0.1", "-c:a", "libmp3lame", "-q:a", "2", V + "07.mp3")
print(f"07: voice {dur(V + '07.mp3'):.1f}s")
