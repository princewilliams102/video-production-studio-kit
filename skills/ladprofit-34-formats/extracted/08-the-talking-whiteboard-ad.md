# 08. The Talking Whiteboard Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · EXPLAINERS
The Talking Whiteboard
Ad
A real-looking presenter stands at a whiteboard and explains one idea
while she writes it. Three chained clips, lip-synced, each one landing on a
board the kit drew. It looks like a lesson, not an ad, so people stay to the
end.
Hard
DIFFICULTY
≈ $8–10
PER AD ON KIE.AI
≈ 44 s
LENGTH
77k
VIEWS ON THE X POST
by @ladprofit · prices as of Nov 2026
01 The format
02 The presenter and the board
03 The shared locks
04 The three clips
05 Run it in the kit
06 Cost
07 Fixes
08 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 The format
One presenter, one board, three clips that chain
A presenter stands beside a whiteboard. She talks to the camera and writes while she
talks. The words on the board appear as she says them. Three clips of about 15 seconds
each run back to back, so the board fills up over 44 seconds.
It grew out of the hand-only doodle explainer (a hand draws, a voice talks, nobody on screen). Here a whole person is
in frame, lip-synced to the lines, writing with her own hand. That's harder, and it's why it holds attention: people watch
a teacher.
The three things that make it work
Frame chaining. Each clip ends on a picture of the board. The next clip starts from that exact picture. Nothing
jumps.
Headlines stack down the left. Each new line goes directly under the last, left-aligned. A small icon sits to the right
of its headline. The board reads like notes.
Her eyes follow her hand. She looks at the board while she writes, and glances up only between strokes. This one
rule turned a stiff clip into a natural one.
Who the presenter is. A founder, a coach or a teacher. Everyday clothes. No white coat, no title, no "as a doctor",
no credentials on screen or in the script. The original run used a medical persona and a dramatization disclaimer.
That's gone. The kit puts a small "AI-generated" line on screen instead, and it stays.
What the kit does for you. The board end frames are drawn in code (the board with its headline and icon,
exactly as it should look when the clip ends). The video model never has to invent letters. The presenter is made
with the photoreal image model, GPT Image 2.5 on kie.ai. The clips run on the lip-sync video model, Seedance 2
at 720p. The voice is a designed Gemini voice. The edit is free.
02 The presenter and the board
GPT Image 2.5 on kie.ai · $0.03 an image
1 Make the presenter sheet.
CLAUDE · GPT IMAGE 2.5 ON KIE.AI One single-view picture of an invented person: age, face, hair, build,
everyday clothes. Approve it. Every later clip points back to this picture.
2 Make the opening frame: presenter plus blank board.
CLAUDE · GPT IMAGE 2.5 ON KIE.AI The prompt below. The camera sits square to the board. This frame is the
first frame of clip A.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
3 Draw the three board end frames.
CLAUDE · THE KIT Code, free. Board 1 has the first headline and its icon. Board 2 adds the second line under it.
Board 3 adds the third. Plain block capitals, one black marker, the layout from the frame above.
4 Keep the product photo aside.
YOU The real pack shot. It is used once, in clip C, for the reveal. Never in A or B.
IMAGE 1: THE PRESENTER AT A BLANK BOARD
Hyper realistic candid photo, medium shot.
CHARACTER LOCK, this is the same woman as the reference image. Same face, same [hair colour and 
cut], same [one fixed detail, e.g. tortoiseshell glasses], wearing the same [everyday outfit, 
exact colours: e.g. a navy crew-neck jumper over a white tee]. Do not change these features.
The same woman standing beside a blank white dry-erase whiteboard on a rolling easel stand, 
holding a black dry-erase marker in one hand, uncapped and ready to write, body angled slightly 
toward the board, face turned toward the camera, natural relaxed stance, soft neutral expression. 
Camera positioned directly in front of the whiteboard, lens perpendicular to the board's flat 
surface, board reads as a true flat rectangle with all four edges parallel to the frame, no 
keystoning, no perspective skew, no three-quarter angle on the board.
Real studio or office setting: plain wall behind the board, soft even lighting. Eye-level, dead-on 
frontal shot, medium distance, capturing her upper body and the full flat-on board beside her. 
Candid mobile camera quality, natural colour, mild compression, slight sharpening. Deep focus, no 
artificial blur. Soft even indoor lighting. No beauty filter, no studio glamour lighting, no 
portrait mode, no bokeh, no phone visible anywhere in frame. No text, no logos, no badge, no name 
tag.
WENT WRONG
The first board came out at a three-quarter angle. The
edges converged (keystoning), so anything written on it
read as tilted.
FIX
Say "camera perpendicular to the board's surface", not
just "facing the scene". The board has to be a flat
rectangle, all four edges parallel to the frame.
Image 2: the handwriting and icon style
The original run used a photo of a fully filled-in board as a style reference for the handwriting and the icons (a fist-into-
bicep drawing, a battery, checkmarks). It was attached to clip A only.
WENT WRONG
Reused in later clips, this image leaked content: words
from the reference showed up on the board before she
had written them. The model pulled the picture's content
forward, not just its style.
FIX
Dropped from clips B and C. Style carries forward from
each clip's own final frame. In the kit you don't need it at
all: the board end frame is drawn in code, so the
handwriting style is set once and the model copies it.
Image 3: the product
The real pack shot. Used in clip C only, for the reveal at the end. Describe it in fixed words (shape, colours, the words on
the label) so the model keeps it identical. The kit stores this once as the product identity and reuses it.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
03 The shared locks
Written once, pasted into every clip
These three blocks go into every clip prompt. Name them, don't retype them. They are what stops this format's usual
failures before they happen.
STYLE LOCK
Real documentary UGC footage, static locked camera, medium shot showing her standing beside a dry-
erase whiteboard, upper body and face visible, one hand free to write and draw while the other 
rests or gestures naturally. Her mouth and lip movements are precisely lip-synced to the dialogue 
throughout, while her hand writes independently, as though naturally explaining a concept while 
illustrating it, not pausing to speak and then resuming writing. A single black marker is used for 
the entire clip, no colour changes, no marker switching. Marker ink renders as genuine dry-erase 
marker, not digital text or motion-graphic overlay. Handwriting is plain block capitals, legible 
at a glance. Icons stay minimal and schematic, one simple recognisable shape only, not detailed 
illustration. Board stays perfectly frontal to camera, no keystoning or perspective skew. No 
captions, no subtitles, no on-screen text beyond what she physically writes or draws. ASPECT: 9:16 
vertical.
GAZE RULE
Her eyes and head stay directed at the whiteboard for the entire duration of every stroke. She 
does not look at the camera while her hand is actively writing or drawing. Between strokes, during 
brief natural pauses, she may glance toward the camera before returning her attention to the 
board.
Why it exists: constant eye contact with the camera while writing looked wrong. Eyes on the board mid-stroke, brief glances
up between strokes, fixed it.
VOICE-CONTINUITY FIREWALL (CLIPS B AND C)
Use the previous clip ONLY as a vocal-timbre reference: match the speaker's accent, pitch, and 
speaking rhythm. Do not reproduce, repeat, or borrow any words, sentences, or dialogue content 
from it. The dialogue for this clip is exclusively the text in the DIALOGUE block and nothing 
else. The lines spoken in the previous clip have already been delivered and must not be spoken 
again.
Why it exists: without it, loading clip A as a voice reference made clip B quietly repeat lines from A. The reference bled
words, not just voice.
In the kit: the accent and pitch are written once in the presenter's voice design, in the same words for all three
clips ("warm British English accent, calm, explanatory"). The kit checks that no line repeats across clips before
anything is quoted.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
04 The three clips
Seedance 2 on kie.ai, 720p · $0.205 a second · first frame + board end frame
Each clip starts on a picture (clip A: image 1; clips B and C: the previous clip's final frame) and lands on its board end
frame, drawn in code. Between the two, she writes the new headline and draws its icon, timed to the line she's saying.
One new headline per clip. The worked example below is a supplement for people on a weight-loss injection. Swap in
your product and your three ideas.
CLIP LENGTH STARTS ON LANDS ON NEW ON THE BOARD
A ~13.5 s image 1 (blank
board)
board 1
(code)
"ON A GLP-1?" underlined, a down arrow; "MUSCLE LOSS" with a cracked
bicep icon
B ~15 s clip A's final
frame
board 2
(code)
"LOW ENERGY" with a half-full battery; the product name, larger; the two key
ingredients, an arrow and a circle
C ~15 s clip B's final
frame
board 3
(code)
two more ingredients with checkmarks; one underline under the product
name; the pack comes into frame
The source packed four items into clip B. That is where the truncation fix below came from. Each write needs its natural
handwriting time, roughly 2.5 to 3 seconds per short line. If a clip has more items than it has seconds, split the clip or move
an item to a caption.
Clip A, ~13.5 s
References: @image 1 (presenter, straight-on, blank board), @last-frame (board 1, drawn in code).
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
CLIP A
Use @image 1 (presenter, straight-on with blank board) as the opening frame. The clip ends exactly 
on @last-frame: headlines stack vertically down the left side of the board, each new line directly 
below the previous one, left-aligned, with a small icon placed to the right of its matching 
headline. Follow this same left-column-text / right-column-icon arrangement for every line written 
in this clip and all that follow.
[GAZE RULE]
00:00-1.7s: she writes "ON A GLP-1?" in plain block capitals in the upper-left, gaze on the board. 
Speech: "If you're on a GLP-1,"
1.7-3.0s: she underlines it in one stroke, still gaze on the board. Speech: "here's something 
worth understanding." Brief glance toward camera right as the underline stroke finishes.
3.0-5.3s: gaze back to the board, she draws a small downward arrow icon to the right of the 
headline. Speech: "When you eat less, you lose weight."
5.3-9.6s: gaze on the board, she writes "MUSCLE LOSS" below, timed so the word "MUSCLE" is on the 
board right as she says it. Speech: "But your body doesn't always know the difference between fat 
and muscle."
9.6-13.5s: gaze on the board, she draws the flexed-bicep icon (scalloped fist into rounded bicep 
bulge with a crease line, matching @last-frame) to the right of "MUSCLE LOSS," then two short 
crack marks across it, finishing as the line ends. Speech: "So along with the fat, it starts 
breaking down muscle too." Brief glance to camera right as the last crack mark completes.
DIALOGUE (warm British English accent, calm, explanatory, lip-synced to her mouth movements): "If 
you're on a GLP-1, here's something worth understanding. When you eat less, you lose weight. But 
your body doesn't always know the difference between fat and muscle. So along with the fat, it 
starts breaking down muscle too."
AUDIO: marker squeak on the strokes, quiet room tone underneath, no music.
CONSTRAINTS: preserve identity and wardrobe as shown in @image 1, no keystoning or angle skew on 
the board, board stays perfectly frontal to camera throughout, no readable text beyond what she 
writes, no logos, no extra characters, no morphing hands.
[STYLE LOCK]
Clip B, ~15 s (the version that worked)
References: @image 1 (face, hair, outfit), @image 4 (clip A's final frame: the opening frame and board state), @last-frame
(board 2, drawn in code), @video 1 (clip A, voice timbre only, see the firewall).
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
CLIP B
The board starts exactly as in @image 4 and nothing already on it changes: "ON A GLP-1?" 
underlined with a down arrow; "MUSCLE LOSS" with the bicep icon (fist into a rounded bulge, X and 
crack marks across it). Do not redraw, restyle, or move any of it.
By the end of this clip the board matches @last-frame: those existing elements plus "LOW ENERGY", 
a battery icon, "[PRODUCT]", "[INGREDIENT A + INGREDIENT B]", an arrow, and a circle. Nothing else 
appears, ever.
Every word and icon is written by her hand, stroke by stroke, at natural handwriting speed. 
Nothing appears before her hand draws it. Her eyes stay on the board while writing, glancing at 
the camera only between strokes.
0-3s: she writes "LOW ENERGY" below "MUSCLE LOSS." "That's what leaves people feeling weak and 
drained,"
3-6.5s: she moves her hand to the empty space to the right of "LOW ENERGY," well away from the 
bicep icon, and draws a new horizontal battery outline there: a rectangle wider than it is tall 
with a small tab on its right end. She shades the inside of that battery rectangle solid black, 
filling only the interior of the battery outline. She then wipes the black shading away from the 
right side of the battery with her fingertip, back to about half full. All shading and erasing in 
this step happens inside the battery outline only. The bicep icon is not touched, shaded, filled, 
or altered at any point in this step. "even as the number on the scale keeps dropping."
6.5-9s: she writes "[PRODUCT]" below "LOW ENERGY," larger than the other lines. Written once only. 
"That's where [product] comes in."
9-11.5s: she writes "[INGREDIENT A + INGREDIENT B]" below it, forming every letter herself as her 
hand moves across the board. "It's built with [ingredient A] and [ingredient B],"
11.5-15s: she draws an arrow from that line up to the bicep, then a single circle around the whole 
bicep icon as she says "lean muscle." "two things [FLAG: 'shown to help your body hold onto lean 
muscle instead of burning through it' is a results claim; use the brand's own published wording or 
cut it]."
DIALOGUE (warm British English accent, calm, explanatory, lip-synced). This is the complete and 
only dialogue: "That's what leaves people feeling weak and drained, even as the number on the 
scale keeps dropping. That's where [product] comes in. It's built with [ingredient A] and 
[ingredient B], two things [FLAG: the claim, in the brand's words]."
AUDIO: marker squeak, a soft wiping sound on the battery erase, quiet room tone, no music.
[VOICE-CONTINUITY FIREWALL]
STYLE: [STYLE LOCK] plus: The bicep icon is never shaded or filled in at any point in this clip, 
it stays as an outline drawing exactly as it appears in @image 4.
Three fixes landed in this one clip: the battery was first drawn vertical and drained on its own (fixed with orientation words
and a physical wipe-with-the-fingertip action); the shading once bled onto the bicep (fixed with "inside the battery outline
only" and a standalone line saying the bicep is never touched); and the ingredient line got cut short when crammed into a 2-
second beat (the real fix was time, not words).
Clip C, ~15 s
References: @image 1 (face, hair, outfit), @image 5 (clip B's final frame), @last-frame (board 3, drawn in code), @video 2
(clip B, voice timbre only), @image 3 (the product, for the reveal only).
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 8 -->
CLIP C
The board starts exactly as in @image 5 and nothing already on it changes: "ON A GLP-1?" 
underlined with a down arrow; "MUSCLE LOSS" with the bicep icon (fist into a rounded bulge, X and 
crack marks, circled); "LOW ENERGY" with a horizontal battery shaded to half; "[PRODUCT]"; "
[INGREDIENT A + INGREDIENT B]" with an arrow pointing to the bicep. Do not redraw, restyle, 
resize, or move any of it, and do not add or remove shading on the battery or the bicep icon.
By the end of this clip the board matches @last-frame: those existing elements plus, in the empty 
lower area of the board below "[INGREDIENT A + INGREDIENT B]": "[INGREDIENT C]" with a checkmark, 
"[INGREDIENT D]" with a checkmark, and a single underline beneath "[PRODUCT]." Nothing else 
appears on the board, ever.
Every word, checkmark, and stroke is written by her hand, stroke by stroke, at natural handwriting 
speed. Nothing appears before her hand draws it. Her eyes stay on the board while writing, 
glancing at the camera only between strokes, except in the final beat described below.
0-3s: in the empty space below "[INGREDIENT A + INGREDIENT B]," she writes "[INGREDIENT C]" left-
aligned, then draws one small checkmark immediately to its right. "Plus [ingredient C] for [what 
it's for, in the brand's words],"
3-6s: directly below that, still in the same empty region, she writes "[INGREDIENT D]," then draws 
a checkmark to its right. "and [ingredient D] to fill in the gaps."
6-9.5s: she pauses her writing, marker resting near the board, a small natural gesture as she 
speaks, no new marks made. Brief glance to camera during this line. "You don't have to lose muscle 
to lose weight." [FLAG: results claim, needs the brand's backing]
9.5-11.5s: gaze back to the board, she draws a single confident underline beneath "[PRODUCT]" 
only, the larger line, third from the top. Do not underline any other line. "Ask about [product] 
today."
11.5-15s: as she finishes "today," she lifts her gaze to the camera and holds it. Her hand reaches 
off-frame below the board and rises back into view holding the real [product] pack upright at 
chest height, label facing the camera, warm confident expression, holding steady. No further 
dialogue.
DIALOGUE (warm British English accent, calm, explanatory, lip-synced). This is the complete and 
only dialogue: "Plus [ingredient C] for [its job], and [ingredient D] to fill in the gaps. You 
don't have to lose muscle to lose weight. Ask about [product] today."
AUDIO: marker squeak and two soft checkmark taps through the first half, a soft handling sound as 
the pack is picked up at the end, quiet room tone throughout, no music.
Product matches @image 3 exactly: [a fixed 50-80 word description of the pack: shape, material, 
colours, the words on the label and where they sit, the logo]. No other markings. Real plastic and 
paper material and lighting, not illustrated or stylised, no label drift.
CONSTRAINTS: board state from @image 5 stays pixel-identical except for the three new additions 
listed above, board stays perfectly frontal to camera, no keystoning, nothing appears early or 
instantly, nothing repeats, nothing beyond what's listed, no logos beyond the product's own, no 
extra characters, no morphing hands, voice timbre locked to @video 2 but dialogue content strictly 
limited to the DIALOGUE block above.
[VOICE-CONTINUITY FIREWALL]
STYLE: [STYLE LOCK] plus: The bicep icon and battery are never re-shaded or altered at any point 
in this clip.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 9 -->
Claims. Lines about holding muscle, losing weight or filling gaps are results claims. In the kit they carry a [FLAG]
and the ad won't quote while one is unresolved. The brand gives you its own published wording, or the line goes.
05 Run it in the kit
The Ad File starter and what you type
The kit has a recipe for this format: talking-whiteboard . It starts the Ad File in the right shape and refuses to quote
until every slot is filled.
PART WHAT THE STARTER SETS MODEL
Cast one PRESENTER: a single-view sheet, everyday clothes, no coat, no title, no badge; a voice
design with the accent and pitch in fixed words
GPT Image 2.5, 1K ·
Gemini voice
Camera static, square to the board, waist-up, the room behind the board stays still –
Clips w1, w2, w3: each chained on the one before ( frame_after ), each landing on
frames/w<n>_end.png , one new headline each, one or two accent words each, no
repeated line
Seedance 2, 720p
Boards the three end frames, drawn in code from the layout above the kit, free
Hook
banner
two lines of hook text over the first 3 s the kit
End card animated, one button, the spoken CTA as the button text the kit
Label a small "AI-generated" line at the bottom, added automatically for a photoreal presenter the kit
1 Write the three ideas.
YOU, WITH THE COPYWRITING SKILL One idea per clip, one headline each, about 40 words of speech per clip.
Nothing repeats. Flag every results claim.
2 Start the Ad File from the recipe and fill the slots.
CLAUDE Presenter sheet prompt, voice design, the three lines, the headline per board, the pack description.
3 Presenter sheet, then image 1.
CLAUDE · GPT IMAGE 2.5 Approve both. Three cents each. Check the board is a flat rectangle.
4 Voices and the free animatic.
CLAUDE · GEMINI VOICE The three lines recorded first, so each clip's length comes from its line. Watch the
animatic for pacing.
5 Boards drawn, then clip A alone.
CLAUDE · SEEDANCE 2 Quote, go. Watch it: eyes on the board while writing, the word lands as it's said, nothing
early.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 10 -->
6 Clip B, then clip C.
CLAUDE · SEEDANCE 2 Each starts on the previous clip's final frame. The kit checks no line repeats. Re-roll with
one fix at a time.
7 Edit and QA.
CLAUDE · THE KIT Captions lower third, hook banner, end card, the AI label. The clip's own audio is muted
under the recorded voice. Approve the final cut.
WHAT YOU'LL TYPE, START TO FINISH
new ad [name] for [brand] from the talking-whiteboard recipe
here are the three ideas and the headline for each board: [...]
make the presenter sheet (approve it) → make image 1 (approve it)
quote the voices → go → animatic
draw the three boards → quote clip A → go
show me clip A
[one fix] → redo clip A
clips B and C → show me the chain
edit → qa → the final cut
06 Cost
One 44-second ad · kie.ai list prices, Nov 2026
JOB MODEL HOW MANY PRICE
Presenter sheet and image 1 GPT Image 2.5, 1K 2 images $0.06
Board end frames the kit (code) 3 free
Clips A, B, C Seedance 2, 720p, $0.205 a
second
13.5 + 15 + 15 = 43.5 s $8.92
Voice Gemini Flash TTS, Voice Design 3 lines $0.01
Music – none (room tone and marker
only)
$0
Edit, captions, end card, AI label,
scale
the kit – free
Total, clean run ≈ $9.00
Each re-rolled clip Seedance 2, 720p 15 s + $3.08
The clips are the whole cost. Spend your checking time on image 1 and the boards (free or three cents) so each clip runs
once. Generate only the seconds the line needs: a 13-second line is a 13-second clip.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 11 -->
07 Fixes
Every problem the first run hit, and what fixed it
WENT WRONG
Board shot at a three-quarter angle: keystoning, text
reads tilted.
FIX
"Camera perpendicular to the board's surface", all four
edges parallel to the frame. Not just "facing the scene".
WENT WRONG
Constant eye contact with the camera while writing
looked unnatural.
FIX
The gaze rule: eyes on the board during every stroke, brief
glances to camera only between strokes.
WENT WRONG
What she wrote didn't match when she said it.
FIX
Every clip rewritten with sub-clip timestamps tied to the
exact phrase being spoken ("timed so MUSCLE is on the
board as she says it").
WENT WRONG
Content appeared before she wrote it; the product name
was written twice; words leaked in from the style
reference.
FIX
"Complete and only" content lists, stroke-by-stroke
wording, and dropping the filled-board reference from
clips B and C. In the kit: the board end frame is drawn in
code, so there is nothing to leak.
WENT WRONG
The battery was drawn vertical and appeared to drain by
itself.
FIX
Orientation words ("a rectangle wider than it is tall, tab on
the right") and a physical action (she wipes the shading
away with a fingertip) instead of an abstract "it drains".
WENT WRONG
The battery-shading step shaded the bicep icon instead.
FIX
Anchor the action to "inside the battery outline only", plus
one standalone line: the bicep is never touched.
WENT WRONG
Clip B repeated lines from clip A when A was loaded as
the voice reference.
FIX
The voice-continuity firewall: match accent, pitch and
rhythm only; forbid reproducing any words from the
reference clip.
WENT WRONG
The ingredient line got cut short, or appeared early, when
crammed into a 2-second beat.
FIX
Time budget, not wording. Each write gets its natural
handwriting duration. Fewer items per clip.
WENT WRONG
A planned circle action landed in the wrong clip after the
dialogue was re-split.
FIX
When you re-split beats, re-read every clip's action list so
nothing is duplicated across two clips or lost between
them.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 12 -->
Three things worth knowing
A reference image left attached keeps working even when the prompt no longer mentions it. Remove it from the
references, don't just delete the words. The kit does this per scene.
Chained board content has to be declared locked: "exactly as in [image], not touched, not redrawn". Otherwise
the model treats it as something it may reinterpret.
Voice continuity comes from the previous clip as a timbre reference plus the firewall text. One without the other
fails.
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
One headline per clip, written as it's said, eyes on
the board. Lock image 1 and the boards before you
spend a cent on video.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
