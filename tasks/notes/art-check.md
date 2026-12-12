# Art check: all installed pictures at full size

I opened all 36 installed pictures (32 trip pictures plus 4 in `_shared`) at full size. Then I cropped and enlarged the hands, faces, mobility aids, small figures and backgrounds into `tasks/_probe/art/`. Nothing in `app/web/art/` was edited or moved.

For each slot, the installed scene matches candidate `_a`, except `ferry/gap.jpg`, which is `gap_b`. So the unused alternative for a slot is the other letter. The installed `ferry/portrait.jpg` and `whistle/portrait.jpg` are close edits of `ferry_a` and `whistle_b`.

Across the whole set:
- **Text:** none. No readable or pseudo text, logos or signs anywhere. Clock faces are blank, the trains carry no markings, and the jerseys and team marks are absent.
- **Hands and limbs:** no extra fingers or limbs, and no people merging into objects.
- **Characters:** each traveller looks like the same person in portrait, hero, gap and arrive: same age, hair, skin, clothes and aid.
- **Dignity:** every disabled or older traveller looks capable, warm and in charge of their day.

## Verdicts

| File | Verdict | Why |
| --- | --- | --- |
| whistle/portrait.jpg | fine | One clear face. The navy hat with green stripe and the moustache read at a glance. |
| whistle/hero.jpg | minor | Clean hands and wheelchair. Two small issues: the trees in the stands are autumn yellow, and the yard lines wander a little. |
| whistle/gap.jpg | minor | The figures and wheelchair are clean and the clock face is blank. The street trees are in full summer green, which is wrong for December. |
| whistle/arrive.jpg | fine | Wheelchair footrests, casters, push handle and both hands are correct. The station worker is natural. Dusk light suits a game ending around 4:30 pm. |
| market/portrait.jpg | fine | One face, curly bun. A knit hat peeks in at the bottom edge, which is harmless. |
| market/hero.jpg | fine | Plain clock face. The hands read about 10:45, which matches the plan to leave at 10:45 am. Twins, mittens and stroller harnesses are clean, and the holly garland is a nice December touch. |
| market/gap.jpg | minor | Stroller wheels and handle are clean. Seen from above, Mai reads small and slightly childlike next to the stroller. `gap_b` has the same issue. |
| market/arrive.jpg | fine | Diving Santa, regulator, mittens and fins are all clean. Twin hats match the hero. |
| encore/portrait.jpg | fine | Round glasses, silver hair and mustard scarf. One face. |
| encore/hero.jpg | fine | Both hands sit naturally on the rollator grips, and the brake levers are correct. Rosa and Mia are warm. |
| encore/gap.jpg | **replace** | Rosa walks beside her rollator and pushes it one-handed from the side. A rollator is used from behind with both hands, so this misrepresents the aid on the one slide about the walk. There are also spring-flowering shrubs in December. |
| encore/arrive.jpg | fine | Hands in pockets. The walker rests on the bench beside her, which is a little odd but fine. Same coats and scarves. |
| clinic/portrait.jpg | fine | One face, silver curls, teal cardigan. |
| clinic/hero.jpg | fine | Wheelchair is fully correct: casters, footplates, rims and spokes. The streetcar has its blue button and no markings. Morning light. |
| clinic/gap.jpg | fine | June pushes while Rosa's hand is on the rim. Alley and tactile kerb are present. The grade could be steeper, but that is not a defect. |
| clinic/arrive.jpg | fine | Hands, ring and coats on her lap are clean, and the lift is open behind them. |
| dimsum/portrait.jpg | fine | Navy flat cap and red vest, broad laugh. One face. |
| dimsum/hero.jpg | minor | Hands, crook cane and the held hand are clean. The backdrop is a forested hillside with autumn trees, more small town than King Street. |
| dimsum/gap.jpg | fine | Pavilion, steps and rising sidewalk are there. The cane is correct and the three people are consistent. |
| dimsum/arrive.jpg | fine | Preserved room through the door, children turning, and the hand resting on the cane is well drawn. |
| ferry/portrait.jpg | minor | Breaks the "one face" rule: a puppy shares the circle with Walter. It is a puppy with no harness, while Juniper is an adult working guide dog everywhere else. All three portrait candidates share this. |
| ferry/hero.jpg | fine | Dog is on his left, the harness and rigid handle are correct, and the phone hand is clean. The platform's tactile edge is there. |
| ferry/gap.jpg | fine | Dog is on his left with the handle in his left hand. Tactile kerb, crossing and lights are clear. Morning light. |
| ferry/arrive.jpg | fine | Juniper sleeps in harness. Colman Dock, walkway and skyline are visible through the window. Hands are clean. |
| show/portrait.jpg | fine | One face, curly hair, rust jacket. |
| show/hero.jpg | fine | Forearm crutches are correct: open cuffs, grips and rubber tips, two of them close at hand. The crowd and balcony have no faces to garble. |
| show/gap.jpg | fine | Both cuffs are on his forearms and the grips are in his hands. Night, wet Pine Street, the crossing light is green. |
| show/arrive.jpg | fine | Crutches lean by the window. Platform tactile edge is visible. All four hands rest on knees and are clean. |
| airport/portrait.jpg | fine | Black bob, persimmon jacket, ivory headphones. The headrest behind her helps identify her. |
| airport/hero.jpg | fine | Joystick hand is clean and the headrest matches. Jet bridge at night with rain on the glass. |
| airport/gap.jpg | fine | Power chair with headrest, drive wheel, footplate and joystick. Suitcase upright beside her, long lit walkway to the station. |
| airport/arrive.jpg | minor | Joystick hand, suitcase handle and the clerk's hand are clean. The street trees behind are in full leaf, which is wrong for December. |
| _shared/duo.jpg | fine | Dad and daughter match whistle. Two faces, which is intended for the duo. |
| _shared/helper-a.jpg | fine | One clean face. Blue vest matches the station worker. |
| _shared/helper-b.jpg | fine | One clean face. |
| _shared/helper-c.jpg | fine | One clean face. |

Counts: 29 fine, 6 minor, 1 replace.

## Replace

### encore/gap.jpg: no clean alternative, needs regeneration

`art/candidates/scenes/encore/gap_b.png` has the same fault: Rosa holds the rollator one-handed at her side. It also has them walking away from the Monorail ramp. It is not a fix.

Regeneration note: keep the current composition of `gap_a`:
- the wide wet plaza, the bollard, the globe lamps, the Space Needle at upper left, and the Monorail ramp with train at right;
- the two figures seen from behind at the same size;
- Rosa: silver hair, round glasses, mustard scarf, long navy coat, grey trousers;
- Mia: deep blue hooded coat, coral scarf, ponytail.

Fix:
- Put the burgundy four-wheeled rollator directly in front of Rosa. She walks behind it, both hands on both grips, upright and confident.
- Mia walks at her side.
- Replace the flowering hydrangeas with winter planting (bare twigs, evergreens), so it reads as a December night.
- No text or signs.

If there is no time to regenerate before the demo, the current picture is acceptable. It is the one picture a disability-literate judge is most likely to question.

### Optional regenerations (minor)

- **ferry/portrait.jpg:** no candidate fixes it, because `ferry_a`, `ferry_b` and `ferry_c` all show a puppy. Regenerate with Walter alone (tan flat cap, dark rectangular glasses, white beard, blue jacket) on the same teal background. Alternatively, put an adult golden retriever in a brown leather working harness at the lower edge. Note that `tools/install_art.py` only installs scenes, so a portrait would have to be copied in by hand.
- **whistle/gap.jpg:** `gap_b` is worse: its trees are fuller and more autumnal, and the pair walk away from the station. To regenerate, keep everything and make the street trees bare with only a few last leaves.

## Three weakest pictures

1. **encore/gap.jpg:** the rollator is used one-handed from the side.
2. **ferry/portrait.jpg:** two faces in a tiny circle, and the puppy contradicts the working guide dog in the scenes.
3. **whistle/gap.jpg:** summer-green trees on a December afternoon, in an empty plaza that looks nothing like the area around Lumen Field.
