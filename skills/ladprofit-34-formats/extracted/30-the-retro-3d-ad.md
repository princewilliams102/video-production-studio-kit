# 30. The Retro 3D Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · LOOKS AND STYLES
The Retro 3D Ad
A blocky, low-polygon ad that looks like a haunted demo disc from a
mid-1990s console. Chunky geometry, warped textures, stiff jittery
motion. The jank is the style, and nothing else in the feed looks like it, so
it stops the scroll on its own.
Easy
DIFFICULTY
≈ $1–2
PER AD ON KIE.AI
15 s clips
2–3 PER AD
by @ladprofit · prices as of Nov 2026
01 What this style is
02 The pipeline and the tools
03 Clip math
04 The four prompts
05 Emotion to visual cheat sheet
06 What keeps it from looking cheap
07 Cost
08 Ad File starter
09 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 What this style is
The jank is the point
Retro 3D is blocky, low-polygon 3D rendered to look like a mid-1990s console game:
chunky faceted shapes, warped low-res textures, stiff jittery motion, thick fog, heavy
dithering.
It isn't a filter over clean footage. The roughness is the look. And because nobody else is running it, it reads as
something new in a feed full of smooth AI video.
Two ways in
Clone a winner. Take an ad that already converts (yours or your client's) and rebuild its beats in Retro 3D. You take
the structure and pacing, never the footage or the words. See the Rules at the end.
Build from scratch. Start from a product or a script with no source ad.
02 The pipeline and the tools
Script → anchor still → clip 1 → chain clips → assemble
Nail the still before anything moves. Stills cost nine cents to redo; video doesn't.
JOB COURSE TOOL SETTING PRICE
Stills (the anchor frame, one
per clip)
Nano Banana Pro on kie.ai 9:16, 1K, 1 variation $0.09 an image
Clips where the character talks Seedance 2 Mini on kie.ai, lip-
synced to your recorded voice line
480p, up to 15 s $0.019 a second
Clips where nobody talks (b-
roll, product, number beats)
Wan 3.0 on kie.ai 480p, sound off $0.04 a second
A take that must speak in the
model's own voice
Omni on kie.ai, only if you really
need it
720p, 4 to 10 s $0.32 to $0.63 a take
Voice Gemini Flash TTS with Voice
Design
one designed voice, a
style note per line
about $0.002 a line
Music Lyria one track about $0.08
Edit, text, scale to 1080 the kit – free
The resolution rule. Generate at 480p, never higher. Low resolution does half the work of selling the texture. The
kit scales the finished ad to 1080 for free, and you never pay for an upscale on this look: a clean upscale would
smooth away the exact crunch you're paying for.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
If the image model cleans the still up after two tries, make the technical words louder (the ones in the Master Style prompt
below) before you try anything else. The fallback for this one look is GPT Image 2.5 on kie.ai, $0.03 an image.
03 Clip math
Count the words before you lock anything
15 seconds hard cap per clip.
30 to 37 spoken words per clip at most (about 2 to 2.5 words a second). Over 37, split the clip.
Total voice word count ÷ 33 ≈ how many clips you need. A 66-word script is two clips.
Expect a few re-rolls before the motion lands. Budget for them in dollars (see Cost).
04 The four prompts
Paste them exactly. The technical words are what trigger the look.
Prompt 1 · Master Style (in every image prompt)
MASTER STYLE · NANO BANANA PRO · EVERY STILL
Rendered in low-poly PS1-era 3D graphics, mid-1990s PlayStation aesthetic. Chunky low-polygon 
geometry, stretched and warped low-resolution textures with affine texture mapping distortion, 
visible vertex jitter, flat photographic textures pasted onto rough 3D models in surreal collage 
style. Liminal, weirdcore / dreamcore atmosphere with an eerie nostalgic mood. Flat ambient 
lighting, muted vaporwave-adjacent color palette, no antialiasing, low resolution, crunchy 
dithered textures, early 3D game screenshot look. Retro pixelated blocky font for any text. VHS-
tinged, lo-fi, uncanny.
Don't paraphrase it. "Affine mapping", "vertex jitter" and "dithering" are the words that do the work.
Prompt 2 · Restyle an existing ad (clone path)
Claude pulls frame 1 of the winning ad (your own or your client's), then runs this on it with the image model:
RESTYLE · NANO BANANA PRO · FRAME 1 ATTACHED
Create this image in this style - rendered in low-poly PS1-era 3D graphics, face looks flat onto 
polygons, mid-1990s PlayStation aesthetic. Chunky low-polygon geometry, stretched and warped low-
resolution textures with affine texture mapping distortion, visible vertex jitter, flat 
photographic textures pasted onto rough 3D models in surreal collage style. Liminal, weirdcore / 
dreamcore atmosphere with an eerie nostalgic mood. Flat ambient lighting, muted vaporwave-adjacent 
color palette, no antialiasing, low resolution, crunchy dithered textures, early 3D game 
screenshot look. Retro pixelated blocky font for any text. VHS-tinged, lo-fi, uncanny.
Iterate on the still until it holds the style before you make any video. The character that comes out is a new blocky character,
not a likeness of anyone.
Prompt 3 · Motion constraint (stack on every clip)
Without this the video model defaults to smooth AI motion and the whole illusion collapses.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
MOTION CONSTRAINT · EVERY CLIP, EVERY TIME
Animate the character with stiff, robotic, low-poly PS1-era movement - NOT smooth or fluid. Use 
choppy, low-framerate motion (around 10-15 fps) so the animation looks jerky and stuttered rather 
than seamless. Keep the joints rigid and mechanical - limbs swing from fixed pivot points with no 
secondary motion, no weight, no easing; movements snap between poses. Add the classic PS1 vertex 
jitter / wobble - extremely important: the geometry shakes and warps slightly as it moves because 
of low-precision vertex calculations. Textures should swim and warp across the surfaces as the 
model turns. The character animates in a few stiff keyframes with visible popping between poses, 
like a mid-90s PlayStation or Sega Saturn character. Prioritize crude, mechanical, low-framerate 
motion over realistic fluid animation - if it moves smoothly, it's wrong.
State every time: 15 seconds · 480p · 9:16. On a talking clip, attach the recorded voice line and keep the mouth in frame.
Prompt 4 · Chaining clips together
When clip 2 uses clip 1 as a video reference, open the prompt with this line so the chunks feel like one continuous take:
EXTENSION LINE · CLIP 2 ONWARD · @VIDEO 1 = THE PREVIOUS CLIP
Extension of the reference video, starts from the same moment. Continue the same 15-second 
vertical (9:16) video ad in an unbroken low-poly PS1-era 3D graphics aesthetic. All visuals remain 
in the same scene, same character, same style.
Then the Master Style block, then the clip's script beats, then the Motion Constraint prompt. In that order, every clip.
05 Emotion to visual cheat sheet
How a feeling looks in this world
EMOTION WHAT TO SHOW
Pain / problem Red vertex light and red fog, spiking geometry, harder texture warp, screen-shake
Relief / calm Cool blue ambient washing in, red draining, fog clearing, wobble settling
Speed Hard cut, rapid rigid dolly, judder, geometry snapping in
Proof / numbers Extruded 3D number meshes slamming in, blocky HUD readouts
Money / value Spinning low-poly coins, price-tag mesh dropping, banded meter ticking down
Numbers on screen are claims. Anything about results or money gets a [FLAG] until the brand backs it.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
06 What keeps it from looking cheap
Five rules
On-screen text stays minimal. One keyword or a short phrase per beat, in a chunky low-res font. No full
sentences. The voice carries the script. Captions, if you want them, come from the kit in the lower third, never from
the model.
One font, always. Blocky, aliased, pixel or extruded. Never switch typefaces mid-ad.
Restate the Master Style block in every clip prompt. The video model has no memory between clips.
No real people. Original blocky characters only. Same rule as everything you build.
Fixed or rigid camera. No floaty gimbal moves, no bokeh, no motion blur. Hard cuts and glitch rolls, never glossy
fades.
WENT WRONG
The clip moved smoothly and looked like ordinary AI
video.
FIX
The Motion Constraint was missing or paraphrased. Paste
it in full, last in the prompt. Redo at 480p.
WENT WRONG
The still came out clean and modern.
FIX
Keep the technical words ("affine texture mapping
distortion", "vertex jitter", "dithered"). Fix the still before
you spend on video; then GPT Image 2.5 as the fallback
for this look.
WENT WRONG
Clip 2 looked like a different scene or a different
character.
FIX
Attach clip 1 as @video 1 and open with the Extension
line. Restate the Master Style block.
07 Cost
One 30-second ad, two 15 s talking clips · kie.ai and Google list prices, Nov 2026
JOB MODEL HOW MANY PRICE
Anchor stills Nano Banana Pro, 9:16, 1K 3 × $0.09 (one redo) $0.27
Talking clips Seedance 2 Mini, 480p 30 s × $0.019 $0.57
Re-rolls Seedance 2 Mini allow 15 s × $0.019 $0.29
Voice Gemini Flash TTS about 6 lines $0.01
Music Lyria 1 track $0.08
Edit, text, scale to 1080 the kit – free
Total ≈ $1.25
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
JOB MODEL HOW MANY PRICE
If the clips are silent b-roll instead Wan 3.0, 480p 30 s × $0.04 $1.20 for the clips
08 Ad File starter
What goes in the Ad File before anything is generated
PART WHAT YOU WRITE
Cast One blocky original character: build, hair shape, outfit colours, the one odd detail (a flat photo-texture face, a
jittering hat). No likeness of anyone.
Look
lock
The Master Style block, word for word. One font name for all on-screen text. The palette (muted, vaporwave-
adjacent).
Takes The script split at 30 to 37 words per clip, each clip's one beat, and the emotion-to-visual choice for each from
section 05.
Models Stills: Nano Banana Pro, 9:16, 1K · Talking clips: Seedance 2 Mini, 480p, 15 s, voice line attached · Silent clips: Wan
3.0, 480p · Voice: Gemini Flash TTS · Music: Lyria · Edit and scale to 1080: the kit.
Prompts Each clip prompt in this order: Extension line (clip 2+), Master Style, the beats, Motion Constraint.
WHAT YOU'LL TYPE, START TO FINISH
new ad: retro 3D, from [script or winning ad]
split the script at 33 words a clip → show me the clip table
still 1 with the master style → approve the look (redo until it's crunchy)
voice: [designed voice], one line per clip → approve the read
quote clip 1 on Seedance 2 Mini at 480p, 15 s → go
clip 2: @video 1 = clip 1, extension line first → go
hard cuts, one chunky font, one keyword per beat, captions lower third
export the final (scaled to 1080, no upscale)
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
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
If it moves smoothly, it's wrong. Fix the still first,
then make the motion stiff.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
