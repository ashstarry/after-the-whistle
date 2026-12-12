# Sam and the last song

## Picks for the lead

- **Portrait — show_sam_a.png** ahead of C and B. The front-facing grin and loose curls read clearly in a small circle, with room above the hair.
- **Hero — hero_a.png** ahead of hero_b.png. The relaxed pose and shared grin draw the eye first, with both grips outlined against the light and open space on the left.
- **Gap — gap_a.png** ahead of gap_b.png. The green light frames the pair, the curb ramp reads clearly and the lamps carry the eye downhill. B has a stronger diagonal crossing but a less obvious curb transition.
- **Arrive — arrive_b.png** ahead of arrive_a.png. Both right hands lift together, making the beat visible even at thumbnail size, and the tactile strip runs clearly across the window. A gives the clearest view of the open cuffs.

## Decisions and review

I combined the rust jacket in the scene brief and the denim in the portrait task as rust-dyed denim over a plain charcoal T-shirt. Sam is bareheaded. His sister wears a teal wool coat, ivory turtleneck and small gold hoops, with a short wavy bob. The settings are illustrative, including the slope and station interior.

I used built-in image generation with airport_a and whistle_b as portrait style references. I attached show_sam_a to every scene and used hero_a as the second reference for the other five to carry through the sister and the crutches. I reviewed each picture at full size for faces, hands, crutches, unwanted marks and composition.

- Redid both gap images. The first versions made the siblings too large and introduced a distracting Space Needle. The final views show more of the route and wet crossing.
- Redid arrive_a because the sister's tapping hand appeared to be missing a finger. The new pose separates the fingers and shows both open cuffs.
- Kept the first portraits, both first theatre images and the first arrive_b.

Three 1024 × 1024 portraits are in `art/candidates/portraits/show_sam_{a,b,c}.png`. Six 1536 × 1024 scenes and the labelled `_sheet.png` are in `art/candidates/scenes/show/`. I used the app's Pillow environment for final sizing and the sheet. All candidate work is complete. Installation in the web app belongs to the lead.

## Verify from the project root

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from PIL import Image, ImageChops
art = Path('art/candidates')
scenes = art/'scenes/show'
files = {art/f'portraits/show_sam_{v}.png':(1024,1024) for v in 'abc'}
names = [f'{s}_{v}.png' for s in ('hero','gap','arrive') for v in 'ab']
files.update({scenes/name:(1536,1024) for name in names})
files[scenes/'_sheet.png'] = (1084,1244)
for path, size in files.items():
    with Image.open(path) as im:
        assert im.format == 'PNG' and im.size == size, path
        im.verify()
    print(path, size)
with Image.open(scenes/'_sheet.png') as sheet:
    for i,name in enumerate(names):
        x,y = 20+532*(i%2),66+391*(i//2)
        with Image.open(scenes/name) as im:
            tile = im.resize((512,341),Image.Resampling.LANCZOS).convert('RGB')
            assert ImageChops.difference(tile,sheet.crop((x,y,x+512,y+341))).getbbox() is None, name
print('Verified all ten PNGs and six sheet matches.')
PY
```

## Final prompt set

Each candidate uses the shared prompt followed by its scene and variant instructions where applicable.

### Portraits

Use case: illustration-story. A single square 1024x1024 painted avatar in the exact warm gouache style and scale of the two supplied portraits. References are brushwork, composition and simplicity only. Invent a different adult, Sam, a man of 34 with short dark brown curly hair, brown eyes, defined brows, light dark stubble on jaw and upper lip, warm olive skin and a warm spontaneous toothy grin. Open rust-red dyed DENIM trucker jacket with distinct collar and simple stitching over a washed charcoal plain crew-neck concert T-shirt, completely unprinted. Bareheaded. Head and shoulders ONLY, facing the viewer, eyes at camera. Center face in middle 60%, all curls inside the frame with a little air above. Big simple shapes readable as a tiny circular map icon. Soft golden rim light from upper left, warm skin, textured confident gouache brushstrokes on paper. Flat very light soft plum lavender background #e6defa with faint painted texture edge to edge. No scenery, no props, no hat, no lettering of any kind, no brand, no logo, no watermark, no border.

- A — Relaxed frontal portrait, soft rounded cheeks and lively curls, joyful eyes.
- B — Slight three-quarter tilt to his left, short close cropped curls, prominent cheekbones, crinkling eyes.
- C — Almost straight on, broad warm face with dimpled smile, a single curl sweeping forward on forehead.

### All scenes

Use case: illustration-story. Make one finished landscape 3:2 illustration 1536 x 1024, full bleed. Image 1 is the required identity reference for fictional Sam, 34. Preserve his face, dark short tousled curls, brown eyes, cheeky grin, stubble and light mustache, rust-red denim trucker jacket with seams over an unprinted charcoal crewneck T-shirt, dark indigo jeans, brown boots. His sister, 33, slightly shorter, has a family resemblance, olive skin, brown eyes, chin-length wavy dark brown bob tucked behind one ear, small gold hoop earrings, teal wool coat over a plain ivory turtleneck, navy trousers and brown boots. No hats or bags. Both invented. A pair of matching modern forearm crutches for Sam: EACH has a single slender straight silver tube, a charcoal horizontal handgrip, and above it a short upper stalk ending in a broad open C-shaped charcoal forearm cuff. Never underarm pads. Natural hands, easy expressions, well formed anatomy. Warm hand-painted gouache on fine paper, soft brush texture, kind luminous golden light, honey edges and soft plum shadows, hopeful. Simple large shapes with the siblings as ONE clear focus, calm surroundings with a big quiet area on one side for adjacent interface copy. Absolutely no words, text, letters, numerals, signatures, logos, symbols, printed clothing, signage, borders, watermarks or writing anywhere.

Image 2 is a continuity reference. Keep the exact same two siblings, their faces, ages, hairstyles, gold hoops, outfits, crutch design, hand-painted style and warmth; change pose and composition. (All except hero A. Hero A used look-b/b01_hero as the painting reference only. Both gap images also used look-b/b02_gap as image 3.)

### Hero

Inside Seattle's historic Paramount Theatre on a December night at a concert encore. Sam sits beside his sister on red velvet seats in a slightly raised side seating area, turning to share a spontaneous thrilled grin with her as the crowd calls for one more song. Two crutches are parked neatly side by side, leaning against the outside of Sam’s seat, close at hand. Show both separate open cuffs and both grips. No arms in them while seated. Golden light pours diagonally up from the unseen stage past a quiet band of standing audience silhouettes on the flat main floor to a glowing curved gilded balcony with seated audience suggested in soft daubs. Only the siblings have detailed faces. No individual performers, no raised hands in crowd.

- A — Medium wide three-quarter view across the aisle, siblings in the right half looking at each other. Sam nearer center turned toward his sister on the right, natural relaxed hands in laps, crutches just left of Sam. Left third airy with peach stage light and hazy shadows.
- B — Reverse angle, looking slightly down at the pair in the left half of the frame. Sister on left, Sam to her right turning left to her with delighted eyes, his hands resting separately on his knees. Crutches leaned together on his right. A sweep of brass rail and a lovely calm wash of gold stage light at right.

### Gap

Use image 3 as PRIMARY composition reference: match the SMALL SCALE of its pair of people, the elevated long shot, its large expanse of pavement and the quiet space. Replace every subject and building. New scene, December night after rain looking DOWNHILL along Pine Street from the theatre district toward Fifth Avenue in Seattle. No landmark, absolutely NO tower, NO Space Needle, NO decorations, NO light strings. Instead a quiet city of simple soft blocks of muted blue and plum facades, a few plain windows, one green traffic signal, soft golden globe street lamps dwindling into the mist far below. Wet concrete, a flush curb ramp with tactile pad and very broad foreshortened white stripes of a crosswalk dominate the bottom half. Lovely long washes of reflected gold. High angle, wide establishing shot from FAR BEHIND the tiny pair already on the far half of the crossing. This is a picture of the distance still ahead. Keep the TWO people together very SMALL like image 3, only a quarter the image height. Both shown full length, backs to camera, walking away from us under crossing lights. Sister with hands in her pockets. Sam walks using two forearm crutches with dark cuffs visibly around both rust sleeves just below elbows, hands grasp the grips, two distinct silver shafts on either side of him with rubber tips on the pavement. No wheelchair. No other people, no cars, no signs.

- A — Sam left of sister. Place them on the right third. Generous quiet space to the left. A single leafless tree frames the right.
- B — Sam right of sister, pair just to left of center. A diagonal view across the stripes toward a downhill vanishing point on the right. Open muted reflections on right.

### Arrive

New scene on board the southbound Seattle Link light rail train stopped at Westlake at night after their concert. The siblings sit on adjacent blue upholstered train seats by a large train window, turned to one another exchanging a knowing smile. Both of Sam’s forearm crutches are propped together against ONE outer shoulder, away from his sister, cuffs side by side at shoulder level and shafts extending down to floor, two separate grips, no arms in cuffs. Clearly show them both tapping the beat of the last song with their own fingertips on their own knees. Relaxed natural hands. Through the big window, frame a softly lit empty underground platform with a continuous yellow textured tactile strip along its edge parallel to train, pale tiled wall, a broad column, soft golden lamps. No advertisements, no signs or displays, no other people, no lettering at all. Warm golden interior light, blue-violet shadows.

- A — Medium close side angle from across aisle, Sam seated on left of sister. Pair on right of frame, knees and hands fully in frame. Left third quiet softly painted through window. Each has their right hand tapping lightly on their own knee, fingers slightly lifted together just above knee as if playing piano. Show exactly four fingers and one thumb on each hand, all anatomically correct, side view. No motion symbols. Separate the crutches slightly so each C-shaped cuff is clear and visible.
- B — A closer moment. Sister to the left, Sam to her right on the aisle seat. Angle from just above knee level, place pair left of center, leave calm window view on right. Clear softly curled fingers, slightly lifted in unison over their own knees. No motion lines.
