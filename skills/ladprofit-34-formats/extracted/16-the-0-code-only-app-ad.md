# 16. The $0 Code-Only App Ad

<!-- page 1 -->
AD STUDIO COURSE · FORMAT LIBRARY · EXPLAINERS
The $0 Code-Only App Ad
A 39-second app ad where every frame is code. A phone, a chat, your
app, notifications, music. No image model, no video model, no screen
recording. Claude writes the page, Chrome renders it, and every word on
screen is spelled right.
Easy
DIFFICULTY
$0
PER AD, NOTHING GENERATED
35–40 s
LENGTH
by @ladprofit · prices as of Nov 2026
01 Why this format
02 How it works
03 The story
04 The four prompts
05 Fixes
06 Hooks and tweaks
07 Cost
08 Ad File starter
09 Rules
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 2 -->
01 Why this format
The best place to show an app is the phone it lives on.
An app ad usually means screen recordings, an editor and a lot of fiddling. Or AI video
that garbles every bit of text on screen. Building the phone in code skips both.
WHAT YOU GET WHY IT MATTERS
Every pixel is real
text
Chat bubbles, buttons, prices, ratings: all crisp and spelled right, because they're HTML, not a
model guessing at letters.
It looks native It reads like a screen recording, so people watch it like content instead of skipping it like an ad.
$0 per render Nothing is generated. Re-rendering costs nothing but a few minutes, so you can test as many
versions as you like.
Edits are one line New hook, new message, new price: change the text, render again. No re-shoot, no re-
generation, no drift.
Any app, any
screen
Dating, fitness, finance, SaaS. If it happens on a screen, you can stage it exactly the way you
want.
The worked example. A dating-reply app. Someone gets a message they don't know how to answer, types and
deletes three replies, screenshots the chat, pastes it into the app, copies the reply it suggests, sends it, and gets a
date. 39 seconds, one conversation, four prompts to Claude.
02 How it works
A web page that knows what every second looks like
The whole ad is one HTML file. It has one job: given a time, say 12.4 seconds, it puts every bubble, banner and button
exactly where it should be at that moment. Then a browser takes a screenshot of every frame.
1 Script.
YOU AND CLAUDE One conversation, beat by beat, with timings.
2 Scene.
CLAUDE One HTML page. The phone, every screen, every animation as a function of time.
3 Render.
CLAUDE · THE KIT Headless Chrome steps through it at 30 fps and saves every frame.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 3 -->
4 Sound.
CLAUDE · THE KIT Python makes every pop, tap and beat on the same timings, then ffmpeg joins it all.
Why "a function of time" matters. Nothing plays on its own. There are no timers and no CSS animations
running in the background. Frame 372 always looks exactly the same, so a slow laptop can never drop a frame,
and 60 fps just takes longer. It's also why the sound lines up perfectly: the page hands over a list of every pop and
swoosh with its exact time.
What you need
TOOL COST
Claude Code in the kit Your Claude plan. The only paid part.
Node.js, Python, ffmpeg, Chrome Free. The kit has them; in a bare folder Claude installs anything missing in
prompt 1.
One stock photo (if a person appears) Free from a stock site whose licence covers ads.
Your app's icon and App Store
screenshots
Already yours.
Time: about an hour end to end, most of it Claude working while you wait. A 39-second render takes about 3 minutes.
03 The story
One conversation. Every screen change has a reason.
The first version of this format jumped across eight screens and two chats. Nobody could follow it. These are the rules
that fixed it.
1. One thread from start to finish. One person, one problem, one chat. No second storyline.
2. Every app switch is caused by the beat before it. Stuck on a reply, so screenshot. Screenshot, so open the app.
Copied, so paste. The viewer never has to work out where they are.
3. Show the pain with the sound off. Three replies typed and deleted says "I'm stuck" faster than any caption.
4. The app is the answer inside the story, not a detour to a product page.
5. Use real language. Search how real people talk in that situation first. "Two truths and a lie" tested best as a dating
opener, so it became the hook.
6. End on a payoff notification. A calendar invite or a "good morning" text. It's the reward, and it's on screen in half a
second.
The worked example, beat by beat (39 s)
TIME SCREEN WHAT HAPPENS
0–2 s Lock screen Notification: "Sofia: two truths and a lie. go" with a smirk emoji
2–7 s Dating app Chat, then her profile: the taco prompt gets highlighted
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 4 -->
TIME SCREEN WHAT HAPPENS
7–12 s Dating app "Your turn" pulses. Three replies typed and deleted
12–14 s Screenshot, home White flash, thumbnail shrinks, swipe home, tap the app
14–22 s Your app Upload, "Reading the conversation...", three reply cards, copy one
22–30 s Dating app Paste, send, she replies, "deal. thursday?"
30–35 s Notifications Calendar invite, then next morning: "good morning taco guy" with a sun emoji
35–39 s End card Icon, promise, rating, Download button, fine print at the bottom
The names and the chat are invented. The other app is drawn in a generic style with no brand: a real competitor's look is
never copied.
04 The four prompts
Paste them into Claude Code in order. Fill in the blue parts.
In the kit, the render step already exists, so you can start at prompt 2. Prompt 1 is for a bare folder.
PROMPT 1 · SETUP · ONCE PER FOLDER
Set up this folder so we can make phone-screen video ads entirely in code.
Check that Node.js 20+, Python 3.10+, ffmpeg and Google Chrome are installed. Install anything 
missing (Windows: winget, Mac: Homebrew) and tell me what you installed.
Create a Node project and install puppeteer-core, using my installed Chrome with no browser 
download.
Install the Python packages numpy and scipy.
Write render.mjs. It opens an HTML page in headless Chrome, calls window.seek(t) for every frame 
at 30 fps, screenshots each frame at 1080x1920 and joins them into an mp4 with ffmpeg.
Prove it works: render a 3-second test page with a bouncing circle and the words "It works!" to 
out/test.mp4.
PROMPT 2 · RESEARCH AND SCRIPT · THEN STOP AND WAIT FOR ME
You're my creative director. We're making a 35–40 second 9:16 ad for my app where the whole video 
is a phone screen, built 100% in code. No image or video AI.
APP: [App Store link]
WHO IT'S FOR: [one line]
WHERE THE PAIN HAPPENS: [e.g. a dating chat, a group chat, a budget spreadsheet]
Read the App Store page. List the rating, number of ratings, how the app works and every claim, 
word for word. Only use these.
Search the web for how real people talk in that situation and pull 10 real lines worth using.
Give me 3 story options. Each one: one conversation or task from start to finish, the pain visible 
with the sound off, my app appearing as the answer inside that story, every screen change caused 
by the beat before it, and a payoff notification at the end.
For each option, a table: time, screen, what's on screen, motion and sound.
5 hooks for the first 2 seconds: a notification, a typed-then-deleted message, a badge, a search, 
a lock screen.
Save it to script.md.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 5 -->
PROMPT 3 · BUILD THE SCENE
Approved: option [letter], hook [number]. Build it as one HTML page, scene.html.
Draw a phone on a soft gradient background: bezel, rounded corners, the notch, status bar. Every 
screen (lock screen, home screen, [the other app], my app, end card) is HTML and CSS inside the 
phone. Copy my app's real look from its App Store screenshots. Draw the other app in a generic 
style with no brand.
The page must be deterministic: window.seek(t) sets every element for time t. No CSS animations, 
no timers.
Chat bubbles pop in with a spring. Incoming messages show typing dots first. Outgoing ones get 
typed into the input bar while the keyboard keys light up.
Screen changes are real motion: tabs slide, swipe home, apps zoom open from their icon, a white 
flash and shrinking thumbnail for screenshots, banners that drop from the top. Show a tap circle 
wherever a finger taps.
Keep all text inside the safe area (top 17%, bottom 19%, sides 9%) and make chat text big, around 
50 px.
Use [stock photo link] for the person and my real app icon from the App Store page.
End card: icon, a one-line promise, rating, Download button, and small fine print at the bottom 
saying the conversation is illustrative.
Then render 15 stills across the ad into one contact sheet, look at it yourself, and fix anything 
cut off, overlapping or hard to read before you show me.
PROMPT 4 · SOUND AND FINAL RENDER
Make every sound in code with Python, on the same times as the visuals: message pop, send swoosh, 
keyboard taps, screenshot shutter, notification buzz and ding, a whoosh on every screen change.
Add a light lo-fi beat that sounds muffled while the user is stuck and opens up clean the moment 
my app opens.
Have the page export its list of sound cues so the audio always matches the picture.
Render at 30 fps, 1080x1920, mix to about -14 LUFS, save out/final.mp4.
Make a one-frame-per-second contact sheet of the final video and check it before you tell me it's 
done.
Extra versions, one line each: "Add ?bare=1 for a screen-only version that looks like a screen recording" and "Add ?phone=1
for the phone body with no background." Same page, same audio. If you'd rather have a Lyria track than a coded beat, that's
eight cents; everything else stays free.
05 Fixes
Five things that broke, so you can skip them
WENT WRONG
Too many screens. Eight screens and two chats in 40
seconds read as chaos.
FIX
One conversation, and a reason for every switch.
WENT WRONG
Emoji rendered as blank boxes. Web emoji fonts load one
character at a time, so anything that appears later in the
video can render invisible.
FIX
Put every emoji and late-appearing word in a hidden
block on the page so it loads up front.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 6 -->
WENT WRONG
Chat bubbles showed through other apps. A bubble set to
"visible" shows even when its whole screen is hidden.
FIX
Tell Claude: bubbles use visibility "inherit", never "visible".
WENT WRONG
A long pasted message covered the keyboard.
FIX
Anchor the message box to the bottom so it grows
upward, like a real phone.
WENT WRONG
Trusting it without looking. Every bug above was caught
on a contact sheet, not in the code.
FIX
Make Claude look at a contact sheet after every render,
and look at it yourself in the browser preview.
06 Hooks and tweaks
Test hooks, not whole ads
Only the first two seconds change, so every new hook is a free re-render. Five that work for app ads:
HOOK EXAMPLE
The notification Lock screen at 11:47 PM: "Sofia: two truths and a lie. go"
The deleted draft Open on "hey haha" being backspaced letter by letter
The badge "Your turn" pulsing over a message from two hours ago
The search A search bar typing "what do i reply to two truths and a lie"
The late-night lock screen "Sofia: you're quiet..." at 1:14 AM
Change anything in plain words
THINGS YOU CAN TYPE
Use hook 3 and re-render.
Make the chat text bigger and slow the replies down.
Swap the dating app for a generic one with no brand.
Cut a 20-second version: hook, the app, the payoff.
Same structure, new app: [link]. Start from prompt 2.
Before you run it as a paid ad: show other companies' apps only in a generic style, use photos with a licence that
covers ads, and keep the fine print at the bottom. Organic posts are far more forgiving than ad review.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 7 -->
07 Cost
One 39-second ad · Nov 2026
JOB MODEL HOW MANY PRICE
Phone, screens, chat, animations code (HTML and CSS) 1 page free
Render at 30 fps, 1080×1920 the kit (Chrome and
ffmpeg)
1,170
frames
free
Sound effects and beat code (Python) all cues free
Optional music track instead of the coded
beat
Lyria 1 track $0.08
Optional check of the final cut Gemini 1 ≈ $0.02
Total $0 (≈ $0.10 with the options)
Every re-render, hook variant and 20-second cut is free. The only cost is your time and your Claude plan.
08 Ad File starter
What goes in the file, and what you type
PART WHAT YOU SET
Cast No characters are generated. One licensed stock photo for the person in the chat (or none), your real app icon
and screenshots, an invented name for the other person.
Look lock Your app's real colours and type, copied from its App Store screenshots. The other app in a generic style, no
brand. Chat text around 50 px, safe area top 17%, bottom 19%, sides 9%.
Scenes One code scene per screen (lock, chat, profile, screenshot, home, your app, chat, notifications, end card) with start
and end times, every message and tap at its second.
Model per
step
Everything is engine "code": no image model, no video model, no voice. Sound from Python on the page's cue
list; a Lyria track only if you want one. Captions not needed: the screen is the text. Fine print at the bottom of the
end card.
Claims Only the rating, counts and lines pulled from your App Store page, word for word.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute

<!-- page 8 -->
WHAT YOU'LL TYPE, START TO FINISH
new code-only app ad for [App Store link]: who it's for is [one line], the pain happens in [a 
dating chat / a group chat / a spreadsheet]
read the store page, pull the claims word for word, give me 3 story options and 5 hooks → stop
option B, hook 1 → build scene.html, contact sheet of 15 stills, fix what's cut off → show me
sounds in code on the cue list, muffled beat until my app opens → render final → contact sheet
make the chat text bigger, slow the replies down → re-render
hooks 2 and 3 as separate files, and a 20-second cut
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
One conversation, and a reason for every screen
change. If the viewer has to work out where they
are, you've lost them.
© 2026 @ladprofit · part of the Ad Studio course · for personal and client use, do not redistribute
