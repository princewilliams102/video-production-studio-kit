# 34. The Photoreal Human UGC Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · UGC
The Photoreal Human
UGC Ad
An invented presenter who looks like a real person, filmed like a real
phone video, talking to camera with b-roll between. Script, scenes, first
frames, animate. The whole game is the still: a frame that looks like a real
photo animates into a real-looking video, and a frame that screams AI
never recovers.
Hard
DIFFICULTY
≈ $3–8
PER AD ON KIE.AI
30–45 s
LENGTH
4.6k
VIEWS ON THE X POST
by @ladprofit · prices as of Nov 2026
01 The whole process is four moves
02 Start frame asymmetry
03 Step 1: break the script into scenes
04 Step 2: the first frames
05 The master first-frame prompt, then cull
06 Step 4: animate the frames
07 Fixes
08 Cost
09 Ad File starter
10 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 The whole process is four moves
Words, then a photo per beat, then bring each photo to life
Most people overcomplicate AI UGC. The chain is simple: you write words, you turn each
beat of those words into a still photo, then you bring each photo to life. That's the entire
game.
1 Write the script.
YOU · CLAUDE Hook, body, close. The persuasion is locked here. The video tools never fix weak copy, so this is
done before a single image is made. It goes through the copy check first.
2 Break it into scenes.
CLAUDE One spoken thought becomes one shot. This is where most people fail: they cram a whole monologue
into one clip and the model falls apart.
3 Generate the first frame of every scene.
CLAUDE · GPT IMAGE 2.5 ON KIE.AI A still photo for each shot. This is the leverage point of the whole
workflow, so most of this document lives here.
4 Animate each frame.
CLAUDE · SEEDANCE 2 / OMNI / WAN 3.0 ON KIE.AI Feed the still into the video model with a prompt that
controls voice, motion and performance. The kit cuts them together.
What the presenter may say. She's an invented person and the ad says so (the kit puts a small "AI-generated"
line on screen; leave it). She never claims to be a customer or an employee unless the brand approved that script.
For a spec ad she says "I'm a fan of these" or the ad is marked sponsored. Never a fake review, never a doctor,
never a white coat.
Why it's marked Hard. Photoreal is the least forgiving look: a plastic face, a melted hand or a drifting label is
visible to everyone, and talking clips cost ten times what animated ones do. Start with the talking-head starter in
the kit and keep the first ad to four or five clips.
02 The one idea that decides everything
Start frame asymmetry
Every AI video tool locks some things from the still image and re-solves the rest from your text prompt, fresh, every
single time. Knowing the split is the whole skill.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
Locked by the image · don't waste words here
Face structure and skin tone
Outfit and clothing details
Room, background, set dressing
Lighting and colour temperature
Where the pack sits (and that it's blank)
Re-solved by your prompt · be exact, every
clip
Voice, accent, delivery
Camera movement and shake
Lip sync and dialogue
Performance and micro expressions
Mic feel and room tone
Lean on the photo for how it looks. Lean on the text for how it performs. Spend your prompt words on what the model
forgets, not on what the image already nailed. Get this one principle and your output stops looking AI overnight.
03 Step 1: break the script into scenes
One spoken thought, one shot
You have a finished script. Before any images, you cut it into clips. The rule that saves a hundred failed generations:
one dominant action per clip. If you catch yourself writing "she pours the packet AND stirs the glass", that's two clips.
Two actions in one prompt makes the model fumble the sequence, jerk the motion, or drop one action entirely.
Split at natural sentence breaks. Never cut mid-sentence, never mid-word. The last word of every clip has to be a fully
completed word that lands with a beat of pause, or the cut feels rushed and broken.
Time each clip by its job
CLIP TYPE LENGTH WORDS WHAT IT DOES
Hook 5–7 s 10–17 Stops the scroll. The single most important clip in the ad.
Talking head 6–8 s 13–20 The workhorse. Direct to camera, one idea at a time.
B-roll / product 3–5 s 0 (silent) Shows the product, the world, the proof. No dialogue.
CTA / close 4–6 s 8–14 The ask. One clear instruction.
WHAT YOU SAY TO CLAUDE · THE SCENE SPLITTER
Here is my UGC ad script: [paste script]. Break it into individual video clips. Rules: one 
dominant action or one spoken thought per clip; split only at natural sentence breaks, never mid 
sentence; label each clip HOOK, TALKING HEAD, B-ROLL or CTA; target the durations: hook 5-7s, 
talking 6-8s, b-roll 3-5s, cta 4-6s. Output a table: Clip # | Type | Dialogue | Dominant action | 
Seconds.
Now you have a clip map. Every row becomes one still photo, then one animated clip. The photos come next.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
04 Step 2: turn each scene into a first frame
GPT Image 2.5 on kie.ai · 1K · $0.03 an image · the leverage point
This is where the ad is won or lost. A great still that looks like a real phone photo
animates into a real-looking video. A still that screams AI animates into AI slop no
matter how good the video prompt is. The goal for every image: a viewer scrolling can't
tell it was generated.
Every real-looking person in the course is made with GPT Image 2.5 on kie.ai, never with the cartoon image model.
The mindset that fixes 80% of bad images: describe at 70% intensity
The model amplifies whatever you write to 100%. Push "stunning, gorgeous, flawless skin" and you get a plastic doll.
Push "visible pores" and you get acne. Write the neutral factual middle ("natural skin texture", "softly pretty features")
and let the model do the amplifying.
Set two dials on every image
How pretty the person is, and how polished the photo looks, are separate controls. A glamorous person can be in a
rough candid shot. An average-looking person can be in a beautifully lit one. Collapsing the two into one is the most
common way a prompt misses.
Dial A · subject beauty
Glam salon finish, full makeup, lifted
cheekbones
Above-
average
naturally pretty, effortlessly attractive
Average real attractive person, NOT a model
face
Documentary honest, no beautifying, raw real face
Dial B · image polish
Cinematic composed, soft directional light, clean
frame
Effortless raw candid shot that just happened to
land
Hyper-real
UGC
real skin, real imperfection, average
upload
Low-fi compression, uneven exposure, bad
light
The combo that works for "influencer at home" content: a Glam subject in a Hyper-real UGC photo. A polished person
in a rough getting-ready clip. For viral selfie energy: Above-average subject in an Effortless raw photo.
The realism stack: in every image prompt
These aren't decoration. Each one counters a specific way AI images give themselves away.
Everyday ambient light only. Window light, room light, street shade, golden hour. Never studio, flash, ring light or
softbox. Studio light is the fastest way to look like a shoot instead of a photo.
Deep focus, no artificial blur. Real phone snaps are sharp front to back. Ban the words "bokeh" and "portrait
mode" outright. Backgrounds only go soft from real distance.
Candid, not posed. Mid-moment, slightly imperfect framing, subtle hand jitter, not perfectly centred. The person
looks like they're doing something, not posing.
Real lived-in backgrounds. Name two or three actual objects: a charger cable on the floor, a half-empty glass with
a condensation ring, clothes on a chair. Without these the model renders a sterile showroom.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
Two or three named imperfections with a location. "Small mole below the left ear", "slight asymmetry in the
smile". This is what makes a face human instead of plastic.
Describe the angle, never the camera as an object. Write "low angle looking up about 25 degrees". Write
"camera on the counter" and the model draws a phone sitting on the counter.
The trick for using the same person twice: character lock
From the second image of a person onward, open the prompt with a CHARACTER LOCK line that names every
anchoring feature, and load image one as a reference. This is how you keep one face across an entire ad instead of
generating five different people.
FIRST LINE OF EVERY REPEAT IMAGE
CHARACTER LOCK, same person as the reference image: same jaw, same nose, [eye colour + shape], 
[hair length/texture/colour], [skin tone + hex], [imperfection 1 + exact location], [imperfection 
2 + exact location]. Do not change these features.
The real product is never generated. In photoreal, a generated pack is the first thing that gives the ad away: the
label morphs, the text drifts. So the still shows a plain blank pack of the right shape and colour, or leaves the hand
and the spot empty, and the kit composites the real pack photo into the clip in the edit. Say it in the prompt: "a
plain unbranded [shape, colour] pack with no text or logo, label side to camera, held steady". Never write the
brand name into an image prompt.
05 The master first-frame prompt, then cull
Step 3 · GPT Image 2.5 on kie.ai
The full skeleton for the first, most detailed image. Every other image in the ad inherits from it. Fill the brackets and
Claude runs it.
MASTER FIRST FRAME
Hyper realistic candid UGC selfie ONLY (no bokeh, no portrait mode): A [age] [ethnicity] [gender], 
[Dial A beauty words], caught mid moment [what they are doing], not posing. [Skin tone + hex], 
[eyes], [hair], [2-3 imperfections with location]. Wearing [outfit: garment, colour, fabric, fit]. 
[Shooting angle described, not the camera]. Real lived in [location]: [2-3 named messy objects]. 
[Ambient light source + colour temp], soft natural shadow. Natural skin texture, fine peach fuzz 
catching light, relaxed content soft gaze. Candid mobile camera quality, natural colour, mild 
compression, slight sharpening. Deep focus, no artificial blur. No beauty filter, no skin 
smoothing, no studio lighting, no ring light, no portrait mode, no bokeh. No phone visible 
anywhere in frame.
Never write a phone brand name. The image model draws a literal phone in the shot. "Candid mobile camera quality" says it
without the word.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
Generate and cull
1 Make each first frame one at a time.
CLAUDE · GPT IMAGE 2.5 Master frame first, then every repeat image with its character lock line on top. Three
cents each.
2 Cull hard.
YOU Throw out any frame with a melty hand, a plastic face, a stray phone, or a pack that grew text. Garbage
frame in, garbage video out. This single habit is the difference between real and fake.
3 Check the frame against your plan.
YOU · CLAUDE The model only animates what's already in the still. If the blank pack or the jewellery didn't
render, fix the image now or negate it in the video prompt later.
06 Step 4: animate the frames
Seedance 2 at 720p for talking · Omni for selfie takes · Wan 3.0 at 720p for b-roll
JOB COURSE TOOL SETTING · WATCH OUT FOR PRICE
Talking shots, lip-synced to a
designed Gemini voice
Seedance 2 on
kie.ai
720p, your still as the start frame, the
voice line attached · plan in blocks of
15 s or less
$0.205 a second
Selfie-style takes in the model's
own voice (a yapper, a street
vox pop)
Omni on kie.ai 720p, 4 to 10 s · wants one prose
paragraph, no bracket tags
$0.32 to $0.63 a take
B-roll, nobody talks Wan 3.0 on kie.ai 720p, sound off · check every take for
stray on-screen text
$0.08 a second
The first frames GPT Image 2.5 on
kie.ai
1K · never a phone brand word $0.03 an image
Voice Gemini Flash TTS
with Voice Design
one designed voice, a style note per
line
about $0.002 a line
Real pack composite, captions,
AI label, scale to 1080
the kit – free
You feed each still into the video model with a prompt that controls everything the image can't: voice, motion, lip sync
and performance. Write it as director's prose, not bullet points, but in this order, because that's the order the model
reads it:
1. Shot anchor. Who's in frame, framing, location, light. Open with the format and aspect ratio.
2. Opening event. What happens in the first moment: the cause and shape of the motion. Vague motion loses to the
model's default stillness.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
3. Main action. The one dominant behaviour as a single verb phrase. More than one means split the clip.
4. State constraints. What must not drift: pack orientation, hand position, lighting, clothing, camera angle. The model
preserves nothing you don't protect.
5. Dialogue in quotes. One clear line; shorter syncs better. Keep the mouth visible. Name the accent here as a
delivery note.
6. Performance. Translate the emotion into visible muscle movement. This block decides AI-looking versus human-
looking.
7. Audio block. Mic feel, voice depth, room tone. Repeat it word for word across every clip.
8. Negatives. Three to six failure modes specific to this clip, ending with "no phone visible in frame" where relevant.
The single biggest performance fix: never write a bare emotion word
"Confident" is not direction. The model ignores it. Translate every emotion into visible behaviour and the clip stops
looking generated.
INSTEAD OF WRITE THE MUSCLES
Warm soft eye contact, gentle head tilt, relaxed jaw, small unforced smile
Excited quick micro nods, eyebrows rise slightly on key words, subtle lean in
Skeptical one eyebrow lifts, chin drops, lips press together, slight backward lean
TALKING HEAD CLIP · SEEDANCE 2 · 720P · STILL ATTACHED · VOICE LINE ATTACHED
Realistic 9:16 [close-up / medium] shot. [1-line who + where + light]. She begins [opening event: 
settled, or mid-adjustment then settles]. The single dominant action: [one verb phrase]. [State 
constraints: blank pack label-side forward, hand steady, light holds, frame holds]. She says: "
[exact dialogue, kept short]" [Performance as visible muscle movement, NOT emotion labels]. Close 
candid audio, slightly compressed, warm, human, imperfect, same mic distance throughout, [accent] 
voice, no background music. No phone visible. Mouth motion matches dialogue. No jerky hand 
movement. Lighting does not flicker. The pack stays forward and steady.
The no word echo rule. Never repeat any word from your dialogue line anywhere else in the prompt. The model
reads both the quoted line and any echoed word as things to say, so it speaks the word twice and doubles the
audio. Reference moments by position ("eyebrows lift during the compliment beat"), never by the actual word.
Use the still as the start frame on every clip. Mix talking heads with both lifestyle and product b-roll: a video that's only
talking heads always feels less real than one with a b-roll mix. The kit cuts them together, composites the real pack
where the blank one was, adds captions in the lower third and the AI label, and scales to 1080 for free.
07 Fixes
When it looks fake, here's why
WENT WRONG
The clip looks AI generated.
FIX
The performance block is missing or too abstract.
Translate the emotion into visible muscle movement.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 8 -->
WENT WRONG
Words spoken twice, doubled audio.
FIX
No word echo. Never repeat a dialogue word outside the
quotes. Reference beats by position.
WENT WRONG
Plastic, doll-like face.
FIX
Drop amplifier words like "stunning" and "flawless".
Describe at 70%, use neutral feature words.
WENT WRONG
A phone shows up as a prop.
FIX
Never use a phone brand word. Use "candid mobile
camera quality". End the negatives with "no phone in
frame".
WENT WRONG
The background is blurry.
FIX
State "deep focus, no artificial blur". Never use the words
"portrait mode" or "bokeh".
WENT WRONG
A different face across images.
FIX
Character lock as the first line of every repeat image,
every feature named, plus image one loaded as a
reference.
WENT WRONG
An object appears from nowhere or won't move.
FIX
The model only animates what's in the start frame. Check
the still first; negate anything that didn't render.
WENT WRONG
B-roll has no motion.
FIX
The start frame must show the moment before the action,
not during it. There has to be something left to animate.
WENT WRONG
The pack grew a label or text in the still or the clip.
FIX
Say "plain unbranded pack, no text or logo" in both
prompts. The real pack is composited by the kit; the
model never draws it.
08 Cost
One 31-second ad: hook 6 s, two talking clips 8 s each, b-roll 4 s, CTA 5 s · kie.ai and Google list
prices, Nov 2026
JOB MODEL HOW MANY PRICE
First frames GPT Image
2.5, 1K
5 × $0.03 $0.15
Talking clips (hook, two talking
heads, CTA)
Seedance 2,
720p
27 s × $0.205 $5.54
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 9 -->
JOB MODEL HOW MANY PRICE
B-roll Wan 3.0, 720p 4 s × $0.08 $0.32
Re-roll Seedance 2,
720p
allow one 8 s clip $1.64
Voice Gemini Flash
TTS
4 lines $0.01
Music Lyria 1 track $0.08
Pack composite, captions, AI
label, scale to 1080
the kit – free
Total ≈ $7.75
Same ad as selfie takes in the
model's own voice
Omni, 720p 6 s + 8 s + 8 s +
6 s takes
≈ $1.90 for the talking clips · ≈ $3 total
Talking photoreal is the expensive clip in the whole course. Win on the three-cent still, cull hard, and you rarely pay for the
re-roll.
09 Ad File starter
Start a new ad from the talking-head starter
The kit has a recipe named talking-head (an AI UGC presenter plus b-roll). Start a new ad from it and fill in:
PART WHAT YOU WRITE
Cast One invented presenter: the Dial A level, age range, skin tone with hex, eyes, hair, two or three imperfections
with locations, the outfit. Her character lock line.
Look lock The Dial B level, the realism stack, the lived-in location with its three named objects, the ambient light
source. "Plain unbranded pack, no text or logo."
Takes The clip map from the scene splitter: type, dialogue, dominant action, seconds. One thought per clip.
Voice One designed Gemini voice, the accent, a style note per line. The audio block, word for word for every clip.
Models First frames: GPT Image 2.5, 1K · Talking: Seedance 2, 720p (Omni on kie.ai for selfie takes in its own voice) ·
B-roll: Wan 3.0, 720p · Music: Lyria · Pack composite, captions, AI label, scale to 1080: the kit.
Claims and
disclosure
Every result claim flagged. The presenter's stance written down: "fan", "sponsored", or the brand's approved
spokesperson script.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 10 -->
WHAT YOU'LL TYPE, START TO FINISH
start a new ad from the talking-head starter: [product], 30 s
script → copy check → approve
split it into scenes → show me the clip map
master first frame (GPT Image 2.5) → approve or redo (three cents)
the repeat frames with the character lock → cull with me
voice: [designed voice, accent], one line per clip → approve the read
quote the clips (Seedance 2 at 720p talking, Wan 3.0 at 720p b-roll) → go
show me clip 1 next to its still
composite the real pack, captions lower third, AI label on, fine print at the bottom → export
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
Win on the still. The image locks the look; the text
drives the performance; the real pack is never
generated.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
