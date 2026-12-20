# 09. The Animated Whiteboard Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · EXPLAINERS
The Animated Whiteboard
Ad
A Pixar-style character stands at a whiteboard with a pointer stick. Each
word and icon appears at the tip of the stick, exactly as she says it. Same
explainer, a tenth of the price of the real-person version, and it works on
a chalkboard too.
Medium
DIFFICULTY
≈ $1.50
PER AD ON KIE.AI
≈ 44 s
LENGTH
31k
VIEWS ON THE X POST
by @ladprofit · prices as of Nov 2026
01 How it works
02 Step 1: the character and the board style
03 Step 2: the shared rules
04 Step 3: script and board map
05 Step 4: the end frame for each clip
06 Step 5: the clip prompts
07 The chalkboard variant
08 Run it in the kit
09 Cost
10 Lessons that cost a generation
11 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 How it works
A stylised character, a pointer stick, content that appears as she talks
A 3D animated character stands beside a whiteboard. She holds a pointer stick instead
of a marker. The board isn't pre-written: each new word or icon appears at the tip of her
stick, timed to the line she's saying. Three clips of about 15 seconds, chained, about 44
seconds in all.
Four techniques carry the whole system, in order of how much they matter:
1. First-frame and last-frame anchoring. Before you make a clip, you have a picture of exactly what the board looks
like when the clip ends. The clip runs from the start picture to the end picture. This beats describing the end state in
words every time. In the kit the end frame is drawn in code: the start frame without the new word, the end frame
with it.
2. A locked style. One character sheet and one icon-style sheet, made once. Every later picture points back to them,
so three clips look like one film.
3. Spatial anchors, plus a pose reference for precision. "Point below X" isn't reliable, especially low on the board.
"One text-line below X, same left margin" is better. A picture of the arm at the right angle is best.
4. Voice locked by timbre only. A later clip may borrow the earlier clip's accent, pitch and rhythm. Never its words.
The worked example is a supplement explainer for people on a weight-loss injection, redrawn in a Pixar look from a
live-action version of the same ad. Swap in your character, your product and your script. The system stays the same.
The course route. The character and the icon sheet come from the cartoon image model, Nano Banana Pro on
kie.ai ($0.09 each). The talking clips run on Seedance 2 Mini at 480p ($0.019 a second). Any silent cutaway (a
product shot, a pan across the finished board) is Wan 3.0 b-roll at 480p ($0.04 a second). The board writing is
drawn in code by the kit. The voice is a designed Gemini voice. 480p is enough for a flat or 3D cartoon: the kit
scales the finished ad to 1080 for free.
02 Step 1: the character and the board style
Nano Banana Pro on kie.ai · $0.09 an image · made once
Two pictures, before you touch a clip. Everything downstream points back to these.
The character sheet
One picture of the character beside the board. If you're adapting a live-action ad, the source photo is the likeness
reference and the finished board is the layout reference. The model locks who she is and where things go in one go.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
CHARACTER REFERENCE: THE TEMPLATE
Using @image 1 as a likeness reference and @image 2 as the board content and layout reference:
[animation style, e.g. "Pixar-style 3D animated character, chibi-proportioned"] (slightly larger 
head-to-body ratio, warm approachable stylised features), reimagining the subject in @image 1 as 
an animated character: same [hair, distinguishing features], same [facial structure notes], 
translated into a stylised 3D animated look rather than photorealistic. Wearing [outfit, exact 
colours: everyday clothes, no coat, no badge], matching @image 1's wardrobe exactly.
Standing beside a large whiteboard, its content matching @image 2 exactly, same layout, same icon 
style, fully written and complete, nothing left blank. All headlines stacked vertically down the 
left side of the board, icons to the right of their matching headline, exactly as arranged in 
@image 2. She holds a [pointer object] in one hand, confident welcoming pose, facing the camera. 
Camera positioned directly in front of the whiteboard, lens perpendicular to its surface, board 
reads as a true flat rectangle, no keystoning, no perspective skew.
[Animation style] render, hyper detailed, soft cinematic lighting, shallow depth of field, 
vertical composition 9:16.
If you're starting from nothing, drop the two references and describe the character outright: age, face, hair, build, outfit in
exact colours. The presenter is a founder, a coach or a teacher. No white coat, no title.
The board style sheet
Restyle a plain marker-drawn board into your animation's look. Content and layout stay; only the rendering changes.
This becomes the master reference for how every icon is drawn.
BOARD STYLE: THE TEMPLATE
Using the reference image as the exact content and layout guide, recreate the same whiteboard 
illustration in a [your animation style] instead of plain marker. Keep every element identical in 
content and position. Restyle the rendering only, not the content: [lettering style and palette]. 
[Describe how each icon type should render in this style, e.g. "dimensional shading and warm 
tones," "clean rounded outline with a gradient fill"]. Background: [board surface description].
[Animation style] illustration, hyper detailed, soft cinematic lighting, shallow depth of field, 
vertical composition 9:16. No photorealistic marker texture, no readable text beyond what's listed 
above, no additional icons or decorative elements not present in the reference.
In the kit, the words are never left to the image model. Use this sheet for the icons and the palette. The
headlines themselves are set in code on each board frame, in a lettering style you pick once. That's how every
word is spelled right on every frame, and why nothing leaks.
03 Step 2: the shared rules
Written once, named in every clip prompt
These stop the format's specific failures before they happen. Write them once and reference them by name.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
GAZE RULE
She looks at the whiteboard specifically during the moment she is pointing at a new element as it 
appears there, or re-pointing at an existing one. During transitional words where she isn't 
pointing at anything new, she looks back at the camera. She never points at empty, unlabelled 
space.
GLOW / EMPHASIS RULE (ADAPT TO YOUR OWN ICON SET)
[Which specific icon or element type] has a soft glow as a fixed, permanent part of its design, 
established once and never changing. This glow does not pulse, brighten, dim, move, or transfer to 
any other element at any point. No element other than [that same element type] ever glows. Nothing 
highlights or visually emphasises based on what she is currently saying; the only thing indicating 
relevance is the stick itself.
Why it exists: without it, glow gets read as a "this is relevant now" highlight. Things glow that shouldn't, or stop glowing
when they should stay lit.
STICK-TARGET RULE
At every moment, the stick points only at the specific word or icon named in that step, using an 
explicit spatial anchor (position relative to another labelled element, e.g. "one text-line below 
X, same left margin"), not a vague description like "the empty space below X." The stick 
physically leads each new word into existence at its tip, rather than text appearing first and the 
stick finding it afterward. If a target sits low on the board, use a pose-reference image showing 
the correct arm angle and height, matching it exactly for that beat, since text-only spatial 
descriptions are not reliable enough on their own for lower board positions.
VOICE-CONTINUITY FIREWALL (EVERY CLIP AFTER THE FIRST)
Use the previous clip ONLY as a vocal-timbre reference: match the speaker's accent, pitch, and 
speaking rhythm. Do not reproduce, repeat, or borrow any words, sentences, or dialogue content 
from it. The dialogue for this clip is exclusively the text in the DIALOGUE block and nothing 
else.
PRONUNCIATION NOTES (AS YOUR SCRIPT NEEDS)
"[Term]" is spoken as [phonetic breakdown], never [common mispronunciation]. [One line per term: 
technical words, acronyms and brand names drift most.]
STYLE LOCK
[Animation style] 3D animation, smooth natural motion, expressive warm performance, precise lip-
sync, soft cinematic lighting, shallow depth of field, no photorealism, no live-action elements. 
Vertical composition 9:16.
In the kit: the accent and pitch live in the character's voice design, in the same words for every clip. Pronunciation
goes in the Ad File's say_as  table once, and the voice is recorded from it, so the firewall and the notes are
handled before the clip is made. The clip's own audio is muted under the recorded voice.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
04 Step 3: write the script and plan the board
One continuous read, split into clips, one board map
Write the voice-over as one continuous read. Then split it into 3 or 4 clips of roughly 15 seconds each (about 40
words a clip).
For every clip, decide what's already on the board (carried from the previous clip) and what's new this clip. Nothing
appears before its moment. Nothing repeats.
Keep a running board map as you write: one row per new element, left-column text and right-column icon, so
nothing collides as the board fills.
One new headline per clip is the safe budget. Each item needs about 2.5 to 3 seconds of screen time to appear and
be pointed at.
CLIP ALREADY ON THE BOARD NEW THIS CLIP (LEFT COLUMN) ICON (RIGHT COLUMN) LINE
1 blank [headline 1] [one simple shape] [~40 words]
2 headline 1 and its icon [headline 2] [one simple shape] [~40 words]
3 headlines 1 and 2 [headline 3, usually the product] [one simple shape] [~40 words, the CTA last]
Health and results claims get a [FLAG] in the script. The kit won't quote while one is unresolved.
05 Step 4: the end frame for each clip
The single most reliable technique in the system
Before you make a clip, have a picture of exactly what the board looks like when the clip ends. Describing the end state
in words inside the clip prompt isn't reliable. A picture is.
In the kit this picture is drawn in code, free: take the clip's start frame (the previous clip's last frame), set the new
headline in the locked lettering, place the icon from the style sheet to its right. Start frame without the word, end frame
with it. The model only has to animate the path between them.
If you'd rather generate the end frame as an image (for a board that changes more than one item, say), here's the
template. Keep the words out of it and let the kit set them on top.
END-FRAME ANCHOR: THE TEMPLATE
[Animation style] character standing beside a whiteboard, same pose and position as the opening 
reference. The whiteboard shows only [list every element that should exist by the end of this 
clip, exactly, with its colour and style treatment]. The rest of the whiteboard is completely 
blank [or: unchanged from the previous clip's elements, if this isn't clip 1]. She holds the 
pointer stick, its tip resting near [the last element added], gaze on the board.
One exception. A reveal beat that breaks the board-only pattern (the real product coming into frame) shouldn't
have a board-only end frame; the two contradict each other. For that one clip, drop the end frame and describe
the ending in the timestep text instead.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
06 Step 5: the clip prompts
Seedance 2 Mini on kie.ai, 480p · $0.019 a second · first frame + end frame
The previous clip's actual final frame is the first frame. The code-drawn board is the last frame. Don't attach the master
style sheet to the clip itself: it leaks content. Use it only to build frames.
CLIP PROMPT: THE TEMPLATE
@first-frame is the first frame. @last-frame is the last frame. The board starts as shown in the 
first frame and ends exactly as shown in the last frame. The video shows the process of getting 
from one to the other, content appearing progressively as she points to each new element, timed to 
the dialogue below. Nothing appears on the board beyond what's shown in the last frame.
[GAZE RULE, verbatim]
She speaks with a [accent] throughout, precisely lip-synced to every word. [PRONUNCIATION NOTES, 
verbatim, as applicable]
[timestamp]: [what she points at, what appears, exact wording]. Speech: "[exact line]"
[Repeat BEAT + Speech pairs for every new element in this clip]
DIALOGUE (voice timbre locked to the previous clip's video): "[full exact dialogue for this clip, 
word for word]"
AUDIO: [a small sound cue for each element appearing, e.g. "a soft pop or chime," a light tap when 
the stick lands], warm ambient tone, no music.
CONSTRAINTS: character and setting match the opening reference, final board state matches the last 
frame exactly, nothing appears before its listed moment, nothing repeats, nothing beyond what's 
listed, stick never marks the board, no logos, board stays perfectly frontal to camera, no 
keystoning, voice timbre locked to the previous clip but dialogue content strictly limited to the 
DIALOGUE block above.
STYLE: [STYLE LOCK, verbatim]
WORKED EXAMPLE: THE OPENING BEATS OF CLIP 1
0-1.7s: she points the stick at the upper-left of the board, gaze on the board; "ON A GLP-1?" 
appears, then underlines itself. Speech: "If you're on a GLP-1,"
1.7-3s: she looks back to camera, the stick rests. Speech: "here's something worth understanding."
3-5.3s: gaze back to the board, she points beside the headline; the down arrow appears. Speech: 
"When you eat less, you lose weight."
Generation order
1 The character sheet and the board style sheet.
CLAUDE · NANO BANANA PRO Approve both. Eighteen cents.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
2 Clip 1's end frame, then clip 1.
CLAUDE · THE KIT, THEN SEEDANCE 2 MINI Your opening picture is the first frame; the code-drawn board 1 is
the last frame.
3 Save clip 1's actual final frame.
CLAUDE Draw clip 2's end frame on top of it, then make clip 2.
4 Repeat for every clip.
For the reveal clip, see the exception above.
5 Edit.
CLAUDE · THE KIT Clips in order, recorded voice on top, captions lower third, end card. Free.
07 The chalkboard variant
Same system, a dark board and chalk
Everything above works on a chalkboard. Only the look changes. Swap these in:
The board: a dark green or near-black slate with faint chalk dust, a wooden tray with two sticks of chalk. The frame
is still a flat rectangle, camera square to it.
The lettering: white chalk capitals, slightly rough edges, drawn in code on each end frame in a chalk face. One
accent colour of chalk (yellow or pale blue) for the single word that matters per board.
The icons: simple chalk-line shapes, no fills, no gradients. Put that in the board style sheet.
The pointer: she can hold the chalk and point with it. In the kit a chalkboard ad follows the house rule: the
presenter points with the chalk, or every new item is written live in a first-frame + last-frame clip, one item per clip.
The glow rule: nothing glows on chalk. Drop the glow rule and keep the stick-target rule as is.
The sound: a soft chalk tap when a word lands instead of a pop or chime.
CHALKBOARD STYLE LOCK (REPLACES THE STYLE LOCK)
[Animation style] 3D animation, smooth natural motion, expressive warm performance, precise lip-
sync. A dark slate chalkboard fills the frame behind her, flat and frontal, faint chalk dust, a 
wooden chalk tray. Everything on the board is white chalk line work with slightly rough edges, one 
accent colour of chalk only, no fills, no gradients, no glow. Soft warm classroom light from the 
left. No photorealism, no live-action elements. Vertical composition 9:16.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 8 -->
08 Run it in the kit
The Ad File starter and what you type
PART WHAT YOU SET MODEL
Cast one PRESENTER: a single-view sheet prompt in the animation style, everyday clothes, no
coat, no title; a voice design with the accent and pitch in fixed words
Nano Banana Pro, 1K
· Gemini voice
Style the board style sheet (icons and palette); the lettering face the kit uses on every board Nano Banana Pro ·
the kit
Camera static, square to the board, waist-up, the room behind stays still –
Clips w1, w2, w3: each chained on the one before, each landing on frames/w<n>_end.png ,
one new headline each, one or two accent words each, no repeated line
Seedance 2 Mini,
480p
Cutaways optional: a silent product shot or a slow pan across the finished board Wan 3.0, 480p, sound
off
Captions, end
card
karaoke captions lower third; an animated end card with one button the kit
WHAT YOU'LL TYPE, START TO FINISH
new ad [name] for [brand]: an animated whiteboard explainer, [Pixar / chalkboard] look
here's the script in three clips and the board map: [...]
make the character sheet and the board style sheet (approve both)
quote the voices → go → animatic
draw board 1 → quote clip 1 → go → show me clip 1
[one fix] → redo clip 1
boards 2 and 3 → clips 2 and 3 → show me the chain
edit → qa → the final cut
09 Cost
One 44-second ad · kie.ai list prices, Nov 2026
JOB MODEL HOW MANY PRICE
Character sheet and board style sheet Nano Banana Pro, 1K 2 images $0.18
Pose reference (when a target sits low on the
board)
Nano Banana Pro, 1K 1 image $0.09
Board end frames the kit (code) 3 free
Talking clips Seedance 2 Mini, 480p, $0.019 a second 3 × 15 s = 45
s
$0.86
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 9 -->
JOB MODEL HOW MANY PRICE
Product cutaway (optional) Wan 3.0, 480p, sound off, $0.04 a
second
5 s $0.20
Voice Gemini Flash TTS, Voice Design 3 lines $0.01
Music (optional, under the end card) Lyria 1 track $0.08
Edit, captions, end card, scale to 1080 the kit – free
Total ≈ $1.40
Each re-rolled clip Seedance 2 Mini 15 s + $0.29
The live-action version of this same ad costs about $9 because real-looking people need Seedance 2 at 720p. Here a re-roll
is 29 cents, so test freely and fix one thing per try.
10 Lessons that cost a generation
Read before you start, not after
WENT WRONG
A technical term or acronym was mispronounced every
time.
FIX
A phonetic breakdown as a standalone pronunciation
note, used in every clip with the term. In the kit: one
say_as  spelling, recorded once.
WENT WRONG
Text and graphics that weren't planned for the clip
appeared on the board.
FIX
The master style sheet was attached to the clip prompt
and its content leaked through. Don't reference it in clip
prompts. Use it only to build each clip's end frame.
WENT WRONG
Describing the board's end state in prose didn't land.
FIX
A real end-frame picture, referenced directly. In the kit it's
drawn in code, so it's exact and free.
WENT WRONG
An end frame contradicted a non-board ending (the
product reveal).
FIX
Drop the end frame for that one clip, use plain style and
reveal references, and describe the ending in the timestep
text.
WENT WRONG
The pointer kept targeting the wrong text or empty space.
FIX
Explicit relative anchors ("one text-line below X, same left
margin") instead of "the empty space below X".
WENT WRONG
Elements glowed that weren't meant to, or glowed
inconsistently.
FIX
A standalone glow rule: the glow belongs permanently to
one element type, never moves, nothing else ever glows.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 10 -->
WENT WRONG
Even with anchors, placement low on the board still
missed.
FIX
Text has a ceiling. Make a pose-reference image showing
the exact arm angle and height, and match it for that
beat. The strongest lesson in the system: for precise
placement, a picture beats words every time.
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
Draw the end of the clip before you make the clip.
A picture of where the board ends beats any
sentence about it.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
