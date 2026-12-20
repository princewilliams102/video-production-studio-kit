# 29. The Crayon Style Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · LOOKS AND STYLES
The Crayon Style Ad
A page-flip story ad drawn in crayon and coloured pencil on paper. Ten
silent clips, a voice over the top, and a trick most people skip: you
measure how the reference ad really moves before you write a single
prompt, so the drawing feels hand-animated instead of "gently
bouncing" everywhere.
Easy
DIFFICULTY
≈ $3
PER AD ON KIE.AI
45 s
LENGTH · 10 CLIPS
< 15 min
TO EDIT
by @ladprofit · prices as of Nov 2026
01 Why it isn't "just redraw it"
02 Measure the motion first
03 Frame-to-clip map
04 The style lock
05 All 10 clip prompts
06 Transitions
07 Fixes
08 Cost
09 Ad File starter
10 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 Why it isn't "just redraw it"
Guessing the motion is what makes it look generic
Most style clones fail for one reason: they animate from the script alone and guess at
the movement. So every clip gets the same gentle bounce, and the ad feels like a filter,
not a drawing.
This one doesn't guess. Before any prompt was written, the reference ad was pulled apart frame by frame to find where
it really moves, how much, and in which direction. That measurement is what sizes each prompt.
The surprise: the reference ad was front-loaded. Almost all the real motion lives in the first half. The back half is near-
static held cards. Matching that unevenness is what makes the crayon version feel real instead of uniformly over-
animated.
What you start from. A winning ad. Your own or your client's is best. You may study a public ad for its beats and
pacing, but none of its frames, characters or words go into yours. Every drawing here is new. See the Rules at the
end.
Who talks. Nobody, on screen. Every clip is silent and the mouth stays closed. The voice is a designed Gemini
voice laid over the cut afterwards, so no clip ever has to lip-sync. That's what keeps this format cheap.
02 Measure the motion first
Claude does this in the kit · free
1 Extract frames.
CLAUDE Pull the reference ad at 4 frames a second, plus full-size grabs of specific beats and transitions, for a
close look.
2 Build a motion energy timeline.
CLAUDE Frame-to-frame pixel difference, sampled at about 10 frames a second, split into a 3×3 grid. This shows
where and how much movement happens in each beat.
3 Compute optical flow.
CLAUDE Dense flow across each beat and each transition, to get direction (left, right, up, down) and size. Not just
"something moved".
4 Size every prompt from the numbers.
CLAUDE, THEN YOU A beat that measures "near-frozen" gets a near-frozen prompt. The first draft of this ad
over-animated beats 6 to 10 until the analysis showed they were almost still.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
WHAT YOU SAY TO CLAUDE
measure the motion in [reference ad]: frames at 4 fps, energy map on a 3×3 grid, optical flow per 
beat
show me the per-beat table (duration, where it moves, how much, which way)
03 Frame-to-clip map
Ten beats, 45 seconds, measured
# BEAT LENGTH REAL MOTION (MEASURED)
1 Hook 2 s small wave left, one slow blink · low
2 Struggle 6 s held face, faint tremor; jar tips off the shelf about 1.5 s in
3 Despair 4 s raindrop slides down, slow head sag · pure vertical
4 Discovery 4 s hand and jar ease in from the right, "?" pops · very low
5 The science (macro) 5 s fingertip swipe up, hatching wipes, sparkles · the highest motion in the ad
6 Week 1 5 s near-frozen; WEEK 1 label stamps in
7 Week 2 6 s near-frozen; letters A, D, E, K pop down the left edge
8 Week 3 3 s the most static clip in the ad · a held still
9 Before / after 4 s held split, both figures near-still
10 Outro / CTA 6 s frozen product card; icons pop in once, then hold
Clips 6 and 7 reuse one still. The on-screen label carries the beat, so it works. A second gentle-smile variant would sharpen
the progression if you make one later (nine cents).
Nine stills, one per beat, drawn with the image model (Nano Banana Pro on kie.ai, 9:16, 1K, $0.09 each). Each still is the
opening keyframe of its clip. The labels (WEEK 1, the letters, the badges) are drawn into the still, so the video model
only has to hold them, never invent them.
04 The style lock
Paste it word for word at the end of every clip prompt
STYLE LOCK (VERBATIM, EVERY CLIP)
Stay inside one hand-drawn crayon and colored-pencil universe on textured off-white paper. Bold 
black crayon outlines, waxy uneven fill, visible paper tooth and hand-drawn wobble. No 3D, no 
realistic humans, no smooth digital animation, no photographic textures. Keep every element a flat 
crayon drawing; do not upgrade the art into a polished render mid-clip. Vertical 9:16.
Every clip is also marked SILENT: no audio, no voiceover, no dialogue, mouth held closed throughout. The voice goes
on in the edit.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
The never line. Never write anything that implies gradual change over time: "smooths", "settles", "shimmers",
"pulses", "bounces in". Each of those gives the video model an opening to re-light or re-render the face, even with
the style lock in place. Describe every visible change in crayon terms (marks wiping away), never in skin terms.
05 All 10 clip prompts
Wan 3.0 on kie.ai · 480p · sound off · one keyframe image + one prompt per clip · $0.04 a
second
Nobody talks in this ad, so every clip is b-roll and goes to the b-roll model, Wan 3.0, at 480p with sound off. The kit
scales the finished ad to 1080 for free; never pay for an upscale on a flat drawing. Check every take for stray on-screen
text before you accept it: Wan likes to add lettering, and the only text allowed is what's already drawn in the keyframe.
Clip 1 · Hook · 2 s
CLIP 1
A 2-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
Low, restrained motion. She gives one small tired wave with her raised hand on the left of frame — 
two gentle waves that drift back down — and lets her eyelids fall into one slow heavy blink. Head 
barely moves. Mouth stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
Clip 2 · Struggle · 6 s
CLIP 2
A 6-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
Restrained motion. She holds her face in both hands with only a faint pressing tremor — do NOT add 
a big head shake. Around one to two seconds in, the jar on the far right of the shelf above rocks, 
tips over the edge and drops straight down out of the bottom of the frame. The other shelf bottles 
jitter faintly. She holds the distressed pose otherwise. Mouth stays closed and still, no talking, 
no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
Clip 3 · Despair · 4 s
CLIP 3
A 4-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
Almost still, vertical motion only. She sits in side profile at the window; the single heavy black 
raindrop slides slowly straight down the glass pane, and the short crayon rain streaks drift 
gently downward. She gives one slow downward sag of the head and a slow blink. No horizontal 
movement. Mouth stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
Clip 4 · Discovery · 4 s
CLIP 4
A 4-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
Low, gentle motion. The hand holding the product jar eases in from the right and settles to a 
rest. She leans back a touch and narrows her eyes in skeptical curiosity. The hand-drawn question 
mark pops up above her head with a small bounce and holds. Keep everything small and calm. Mouth 
stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
Clip 5 · Macro, the transformation · 5 s
The only clip with real motion. The first draft drifted toward realistic rendered skin. The fix: describe the change as crayon
marks wiping away, never as "skin smoothing".
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
CLIP 5
A 5-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
HARD STYLE FREEZE: every frame stays the exact same hand-drawn crayon-on-paper look as the 
keyframe — same waxy crayon texture, same visible paper tooth, same colour palette. Do NOT change 
the colour, do NOT change the texture, do NOT smooth or polish anything at any point. No realistic 
skin, no smooth digital shading, no glossy or rendered surface, no gradient, no new colours 
introduced.
This is the active clip, but the motion stays inside the crayon drawing. Extreme close-up of the 
cheek. A fingertip presses onto the cheek and swipes slowly upward; as it passes, the red crayon 
cross-hatch marks are wiped away and lift off, revealing the plain cream paper that is already 
underneath — the cheek simply loses its red scribbles, drawn entirely as crayon, never becoming 
realistic or smooth skin. Two simple yellow crayon star sparkles pop and twinkle where the marks 
clear. Mouth at the edge of frame stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
If it still drifts: drop the sparkles (they can trigger a "glow up" render) and shorten to 4 s.
Clip 6 · Week 1 · 5 s
CLIP 6
A 5-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
This is an almost-still held card — do NOT add large movement. She holds a calm, gentle closed-
mouth smile with only the faintest settle and one slow blink; the single jar on the shelf holds 
steady. The only real motion: the short WEEK 1 label already in the frame stamps into place at the 
top with a small bounce. Mouth stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the label already drawn 
in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
Clip 7 · Week 2 · 6 s (reuses clip 6's still)
CLIP 7
A 6-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
This is an almost-still held card — the body barely moves, only a faint settle and slow blink. The 
only real motion: four crayon letters — A, then D, then E, then K — pop and stamp in one at a time 
down the LEFT edge of the frame, each with a tiny downward bounce, spaced out across the clip. 
Mouth stays closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the labels already 
drawn in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
Clip 8 · Week 3 · 3 s
Three revision rounds. Any language implying gradual change ("settle", "shimmer", "pulse") gave the model room to re-light
the face. The fix: pin literal colour values, ban shading and lighting as a process, and treat the clip as a held still, not an
animation.
CLIP 8
A 3-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the exact 
opening keyframe and the exact final frame — this clip does not change the drawing, it only holds 
it.
THIS IS A FLAT 2D ILLUSTRATION, NOT A 3D CHARACTER. Render every frame as flat, uniform, unshaded 
crayon colour fill exactly matching the keyframe. Do not apply any shading, lighting, shadow, 
highlight, gradient, glow, or colour grading at any point in the clip. Do not change exposure, 
brightness, contrast, saturation, or white balance over time.
LOCKED COLOUR VALUES — identical in every single frame, first to last: [list each element's exact 
colour from your keyframe — background, hair, skin, accent lines, linework]. No colour in this 
list may shift, brighten, darken, or blend at any point.
Motion allowed: none of substance. Her pose, expression, and smile stay exactly as drawn in the 
keyframe with zero movement — no blinking, no breathing motion, no head movement, no change to any 
accent lines or sparkles. Treat this as a still image held for 3 seconds, not an animation.
No audio, no voiceover, no dialogue, no music, no sound effects, no new captions, subtitles, 
overlays, or objects. Nothing enters or appears in the frame that is not already in the keyframe.
[STYLE LOCK, hardened — add: no lighting effects, no glow, no re-rendering of any kind]
If it still drifts: this beat has no real motion to animate anyway. Skip the video call. Claude holds the still for 3 s with a slow
zoom in the kit's edit, for free.
Clip 9 · Before / after · 4 s
Two fixes. First the colour and texture lock was hardened. Then "settle... with a small bounce" was removed for the badges:
that phrasing was read as new objects dropping in, the likely source of stray shapes along the bottom of the clip.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 8 -->
CLIP 9
A 4-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
HARD STYLE FREEZE: every single frame stays the exact same hand-drawn crayon-on-paper look as the 
keyframe — same waxy crayon texture, same visible paper tooth, same palette on both figures, same 
linework, from the first frame to the last. Do NOT change the colour or texture of either figure 
at any point. Do NOT smooth, polish, or shift either face into a realistic or digitally-rendered 
look. Neither side shifts, blends, or repaints mid-clip.
This is a near-frozen held split-screen, almost no animation. Both figures give the faintest 
breathing settle, no big movement. Any badges, labels or sparkles already drawn in the keyframe 
stay exactly where they are and exactly as they look — flat, static, hand-drawn shapes. Do not 
make them bounce, drop in, float, or move; they simply hold in place like the rest of the drawing. 
Do NOT introduce any new shapes, circles, dots, or objects anywhere in the frame, especially not 
along the bottom edge. Both mouths stay closed and still, no talking, no lip movement, no speech.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the labels already 
drawn in the frame; add no new captions, subtitles, overlays, or objects.
[STYLE LOCK, hardened — add: no lighting effects, no glow; nothing new enters or appears in the 
frame]
If stray shapes persist: redo the still with the badges and sparkles cropped out first. The model may be reading their edges
as "objects in motion" in the keyframe itself.
Clip 10 · Outro / CTA · 6 s
CLIP 10
A 6-second crayon-illustration ad, vertical 9:16, SILENT. Use the attached image as the opening 
keyframe — match the black crayon outlines, waxy uneven fill, paper tooth and palette exactly. 
Subtle hand-drawn wobble only.
This is a nearly frozen product card. The product sits centered and completely still. The only 
motion: two or three small crayon icons pop in one at a time beneath the product, each with a 
small bounce, and a divider line draws itself in left to right. Once the icons and line are in, 
everything holds perfectly still. Do NOT add drifting or floating movement.
No audio, no voiceover, no dialogue, no music, no sound effects. Keep only the labels already 
drawn in the frame; add no new captions, subtitles or overlays.
[STYLE LOCK — paste verbatim]
The product on the card is drawn in crayon like everything else. The fine print and the real offer text go on in the edit, at the
bottom of the frame, never into the drawing.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 9 -->
06 Transitions
Cut in the kit's edit, not in the video model
A single-keyframe video model can't chain a page-flip reliably. So you cut clip to clip and let the kit add the flip, in the
direction measured from the reference ad by optical flow, with a paper-rustle sound on each seam. Free.
BETWEEN CLIPS TRANSITION
1→2, 2→3, 3→4, 5→6, 7→8, 8→9 Horizontal page-flip, curl to the right
6→7 (week 1 → week 2) Vertical page drop downward, like a window blind
9→10 (before/after → outro) Page sweep to the left
4→5 is a plain cut in the reference ad, so it stays a plain cut here.
07 Fixes
What went wrong, and what fixed it
The recurring failure. Across clips 5, 8 and 9 the same root cause kept coming back: any prompt language
implying gradual change over time ("smooths", "settles", "shimmers", "pulses", "bounces in") gives the video
model an opening to re-light or re-render the face or scene, even with the style lock in place. The fix, every time:
say the visible change in crayon terms (marks wiping away, not skin smoothing); pin literal locked colour values
instead of style adjectives; and forbid shading, lighting and grading as a process, not just name a target style.
WENT WRONG
Clip 5 drifted toward realistic rendered skin as the cheek
cleared.
FIX
Reframe the change as red crayon cross-hatch marks
wiping off to show the cream paper underneath. Add the
HARD STYLE FREEZE block. If it still drifts, drop the
sparkles and cut to 4 s.
WENT WRONG
Clip 8 re-lit the face over three seconds, even with the
style lock.
FIX
Pin the exact colour values, ban shading and lighting as a
process, allow no motion at all. Or skip the video call:
Claude holds the still with a slow zoom in the edit, free.
WENT WRONG
Clip 9 grew stray shapes along the bottom edge.
FIX
Remove any "settle" or "bounce" wording for the badges;
say they hold in place. Forbid new shapes by name,
"especially along the bottom edge". If it persists, redo the
still with the badges cropped out.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 10 -->
WENT WRONG
The back half of the ad was over-animated and felt like a
filter.
FIX
Measure first. Beats 6 to 10 are near-frozen in the
reference. Their prompts say "almost-still held card" and
name the one allowed motion.
WENT WRONG
The b-roll model added lettering that wasn't in the
drawing.
FIX
Keep "add no new captions, subtitles or overlays" in every
prompt, and check every take for stray text before you
accept it. Redo the take (a few cents) rather than patching
it.
08 Cost
One 45-second ad · kie.ai and Google list prices, Nov 2026
JOB MODEL HOW MANY PRICE
Motion analysis of the reference the kit – free
Crayon stills (keyframes) Nano Banana Pro, 9:16, 1K 9 × $0.09 $0.81
Silent clips Wan 3.0, 480p, sound off 45 s × $0.04 $1.80
Re-rolls (clips 5, 8, 9 are the hard ones) Wan 3.0 allow 12 s ×
$0.04
$0.48
Voice over the cut Gemini Flash TTS, one designed
voice
about 8 lines $0.02
Music Lyria 1 track $0.08
Page-flips, rustle sounds, captions, fine print, scale to
1080
the kit – free
Total ≈ $3.20
Holding clip 8 as a still instead of animating it saves $0.12 and one re-roll. The stills are the cheap part: fix a drawing before
you spend on its clip.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 11 -->
09 Ad File starter
What goes in the Ad File before anything is generated
PART WHAT YOU WRITE
Cast One woman, drawn in crayon: hair colour, top colour, the one feature you'll recognise her by. Her face never
becomes realistic.
Look lock The style lock above, word for word, plus the exact colour values of the background, hair, skin, accent lines and
linework once the first still is approved.
Beats The ten beats from the frame-to-clip map, with length and the measured motion for each. The labels that belong
in each drawing.
Script One line of voice per beat, written for a designed Gemini voice. Beat 8 can be silent. Any result claim gets a [FLAG]
until the brand backs it.
Models Stills: Nano Banana Pro on kie.ai, 9:16, 1K · Clips: Wan 3.0 on kie.ai, 480p, sound off · Voice: Gemini Flash TTS ·
Music: Lyria · Edit, flips, captions, scale to 1080: the kit.
Transitions The table from section 06, as measured.
WHAT YOU'LL TYPE, START TO FINISH
new ad: crayon style, from [reference ad] · measure its motion first
show me the beat table → approve the beats
write the ten stills from the beat table, style lock on every one → quote → go
show me still 1 (approve the look, then the rest)
pin the colour values from still 1 into the Ad File
quote the ten clips on Wan 3.0 at 480p, sound off → go
check every take for stray text · show me clips 5, 8 and 9
clip 8: hold the still instead
voice: [designed voice], one line per beat → lay it over the cut
page-flips as in section 06, rustle on each seam, captions lower third, fine print at the bottom
export the final
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 12 -->
Rules (every ad, every time)
Say it's AI. Tick the platform's AI label when you upload. When a real-looking person presents, the kit also
puts a small "AI-generated" line on screen. Leave it there.
Copy structure, never footage. Take a format's shape, beats and pacing. Never its clips, characters, music
or words.
No real faces. No real people, no lookalikes, no celebrity likeness. Every person on screen is invented.
No fake doctors, no fake reviews. No white coats, no titles, no "as a doctor", no invented customer
testimonials. A scripted spokesperson is fine when the brand approved the script.
Flag health and money claims. Anything about results, cures, weight, earnings or returns gets a [FLAG] and
never ships until the brand backs it with its own published claim.
GOLDEN RULE
Measure the motion before you write a prompt.
Then describe every change in crayon terms, never
in skin terms.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
