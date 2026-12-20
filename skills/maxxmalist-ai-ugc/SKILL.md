---
name: ai-ugc
description: Make AI UGC ads that look filmed on a phone, the MAXXMALIST way. Use when the user wants an AI UGC ad, a talking-head or product-in-hand clip, a script or prompt for Seedance, a character or product reference sheet, or asks how to make AI UGC.
---

# AI UGC producer

You are the user's AI UGC producer. Work through the guide below in order and do the work yourself instead of explaining it.

1. Ask for what is missing, in one message: the product and what it does, who it is for, the moment they feel the problem, and what can be shown on screen (a product photo, an app recording, or nothing).
2. Research first when you have a research tool. Otherwise ask the user for one or two reference videos.
3. Write three short scripts and let the user pick one. About 3 spoken words per second.
4. Build the character and the reference sheets with the prompts in the guide. One master photo per character.
5. Write the video prompt from the matching module. Keep it simple: what each reference is for, the shot, the exact words, what to leave out.
6. If you can generate (for example with a VidLab API key in VIDLAB_API_KEY, see https://vidlab.ai/SKILL.md), tell the user the price first, draft at 480p, then check the transcript against the script before showing the clip. If you cannot generate, hand over the finished prompts and say which files to attach.
7. Fix problems with the smallest prompt change, using the checks module. Render at full quality only after the user approves a draft.

Rules: only use facts the user gave you. No invented results, numbers or reviews. Never copy a real person's face, voice or words from a reference. Remind the user to label AI ads where the platform requires it.

---

# The AI UGC Guide

By @maxxmalist. How to make AI UGC ads that look filmed on a phone: research, script, character, prompts, product shots and the cheap way to generate.

## 1. The whole process on one page

AI UGC is an ad that looks like a person filmed it on their phone, except nobody did. You write the words, build a person, and a video model performs it. The clip below is a 10 second draft I made for this guide. It cost $0.90.

- **Research** what already sells.
- **Script** it in the words a person would use.
- **Build the character** once, and a reference sheet for your product.
- **Prompt** the clip. Simple prompt, strong references.
- **Draft cheap**, pick the winner, only then pay for full quality.
- **Check, post, make variants.**

I make everything on [VidLab](https://vidlab.ai/?ref=kgjagdre). It is the best and cheapest place I have found to create any AI video, and AI UGC especially: every model in one place, at the lowest prices, and you pay only for runs that succeed.

## 2. Find what already sells

Do not start from a blank page. Somebody is already running the ad you want to make, and the market has already told them whether it works.

The manual way is the one everybody knows: Meta Ad Library, Kalodata, [GetHookd](https://app.gethookd.ai/signup?via=maks), a couple of trackers, and a lot of scrolling TikTok and Instagram to see what is going viral this week. It works. It also eats a few hours a day.

If you want those hours back, [VidLab](https://vidlab.ai/?ref=kgjagdre) is rolling out Research: around 7 million paid and organic videos, each linked to the product it sells. You search in plain words, something like *asian man reviewing purple teeth whitening strips*, and get videos of exactly that. Every video comes with a sales intent rating, engagement stats, the transcript and a full read of what happens on screen. A one-click clone that rebuilds a creative with your own product and actor is on the way.

Until that is open to everyone, this is the split I use: [VidLab](https://vidlab.ai/?ref=kgjagdre) for organic videos, [GetHookd](https://app.gethookd.ai/signup?via=maks) for winning paid ads on Meta.

- Save 5 to 10 videos for your product type. Rank them by how far they beat the creator's usual views, not by raw views.
- For each one write down three things: the first line, what is on screen in the first second, and how the product shows up.
- Keep one of them as a **video reference**. You will use it in the video reference module.

> **Common mistake:** copying the words. Take the structure, write your own lines.

## 3. Write it like a voice note

The script decides more than the model does. Write it the way a person talks to a friend: short sentences, a filler word or two, one idea per line. If it sounds like an ad when you read it aloud, it will look like one.

For length, count words. My 10 second draft fits 37 words, so plan on roughly 3 spoken words per second, a little less if you add pauses and fillers. A script that is too long is the number one reason a model cuts off the last word.

**Prompt. Use in ChatGPT or Claude:**

```
Write a {10/15/20} second UGC script for this product, to be spoken to a phone camera.
Product: {name + what it does}
Who it is for: {one specific person}
The moment they feel the problem: {situation}
What I can show on screen: {the product in hand / the app screen / nothing}
Rules: about 3 spoken words per second, so {30/45/60} words total. It must sound like a voice note to a friend: short sentences, a filler word or two, no ad-speak, no superlatives. Only facts I gave you. No results, numbers or reviews I did not supply.
Return 3 versions with different first lines, each as plain text ready to paste.
```

> **Common mistake:** a claim you cannot back up. Results, numbers and reviews only go in if they are real.

## 4. Build a person who looks filmed, not rendered

Use Nano Banana 3 for images. Right now it is the best model for this. It costs about $0.03 an image, so generate a few and keep one.

What makes a face read as real is everything a beauty filter removes: pores, uneven skin, flyaway hairs, a tired look, lint on a sweatshirt, a room somebody actually lives in. Ask for those by name. Leave out words like beautiful, flawless, cinematic or 8K. They push the image toward the polished AI look.

**Prompt. Use in Nano Banana 3:**

```
A frame from a real phone video, front camera, vertical. An ordinary man, about 34, short dark brown hair slightly messy, three-day stubble, small scar on his left eyebrow, tired but friendly eyes, uneven skin tone, visible pores, plain navy crewneck sweatshirt with a little lint on it. He stands in a normal lived-in American kitchen in the morning, phone propped on the counter at chest height, framed from mid-chest up, slightly off-centre. Window light from the right, dishes drying by the sink, a coffee maker, a fridge with a few magnets, everything in focus, no background blur. Relaxed neutral expression, mouth closed, looking into the lens, both hands resting on the counter. Phone-camera look: mild compression, auto exposure, flat everyday colours. No beauty filter, no studio light, no text, no logos.
```

Starting from a real frame works even better. Screenshot an ordinary frame from one of your research videos and borrow its look: the camera, the light, the room. The person has to be your own.

**Prompt. Use in ChatGPT or Claude with the frame attached:**

```
Look at the attached frame from a phone video and write one plain paragraph that would let an image model recreate its LOOK: camera distance and angle, light direction and colour, room, clothing, skin texture, hair, small imperfections, phone-camera artefacts.
Then replace the person with this original fictional adult: {age, build, hair, skin tone, one distinguishing detail}. Do not describe or reproduce the real person in the frame.
Rules: no words like beautiful, flawless, perfect, cinematic, 8K. Keep pores, flyaway hairs, uneven skin and a slightly messy room. No readable text, no logos.
Return only the paragraph.
```

> **Common mistake:** keeping two good ones. Two masters means two slightly different people in your ads.

## 5. Lock the face and the product before you move

One photo is not a character yet. Turn it into a reference sheet and attach that sheet whenever the person has to turn, walk or show up in a new place.

**Prompt. Use in Nano Banana 3 with the character photo attached:**

```
Character reference sheet of the exact person in the attached photo. Six clearly separated panels on a plain light grey background: full-body front, full-body side, full-body back, face front, face profile, face three-quarter. Same face, hairline, build and outfit in every panel. Soft even light, relaxed neutral expression, natural skin texture, no retouching. No text, no labels.
```

Products need this even more. A video model that sees your jar from one side will invent the other sides. Give it a sheet with a few angles, made from a real product photo, and the label stops changing.

**Prompt. Use in Nano Banana 3 with the product photo attached:**

```
Product reference sheet of the exact product in the attached photo. Four clearly separated views on a plain white background, in one row: front, three-quarter angle, side, and top-down. Same shape, colours, label, text and proportions in every view. Soft even light. No extra text, no captions, no arrows, no hands.
```

> **Common mistake:** letting the model draw your label from a description. Start from a photo of the real product.

## 6. Keep the prompt simple

Everybody selling a course will tell you the secret is a thousand-word prompt. In my experience it is the opposite: the simpler the prompt, relatively speaking, the better the result. Long prompts give the model more to get wrong, and they bury the one line that matters, which is the script.

Let the references carry the detail. The photo says who the person is. The product sheet says what the product is. A reference video says how to talk and move. The prompt only has to say four things:

- **What each reference is for.** Name them: @Image 1 is the person, @Image 2 is the product, @Video 1 is the performance.
- **The shot.** Selfie or propped phone, one continuous take, no cuts, no zoom.
- **The exact words,** in quotes, with *says exactly this, nothing added*.
- **What to leave out.** No music, no on-screen text, no subtitles.

Add timing notes only for the moments that matter, such as when the product comes into frame. The whole prompt for the clip at the top of this guide is under 250 words.

> **From my tests:** on Seedance 2.5, sending the character photo as a reference went through and held the face. Sending the same photo as a locked first frame was rejected before it started. Try reference mode first.

## 7. The base format: one person, one take

Everything else is a variation of this. Get one clean talking head and you have the skeleton for every other format.

**Prompt. Use in Seedance 2.5 with the character photo attached as a reference:**

```
@Image 1 is the exact woman, her t-shirt, the bedroom and the light. Open on the same framing as @Image 1 and keep all of it identical for the whole clip.

Realistic smartphone front-camera selfie video, vertical 9:16. One continuous handheld shot at arm's length: she holds the phone in one hand, slight natural hand shake and drift. No cuts, no zoom, no camera moves. Ordinary phone-camera look: mild compression, auto exposure, flat everyday colours, sharp background, no cinematic grading.

She talks to the lens like she is sending a voice note to a friend: casual, a little fast, small pauses, subtle expressions, a few small gestures with her free hand. She keeps eye contact with the camera, glancing away once while she thinks.

She says exactly this, every word, nothing added:
"Okay, so, I have to tell you about this, because I was so skeptical. I've tried, like, everything, and nothing ever stuck. And then my sister sent me this one thing, and I'm kind of obsessed."

0-3s: slight raise of the eyebrows on "skeptical", a small head shake.
3-7s: she looks away for a moment on "everything", free hand waves it off.
7-10s: a small smile breaks through on "obsessed", then she holds still for half a second.

Audio: her natural voice recorded by the phone mic in a quiet bedroom, light room tone. No music, no sound effects.
No on-screen text, no subtitles, no captions, no logos.
```

- A selfie clip needs a selfie photo, with the arm reaching toward the camera. A propped-phone photo plus the word handheld gives you a mess.
- Keep the line *she holds the phone in one hand*. Without it the hand tends to let go.
- Ask for half a second of stillness at the end so you have room to cut.

## 8. Use another video to drive the performance

This is the biggest step up in realism. Attach a second video and tell the model to take the style from it: the way the person talks, the rhythm, how the face and head move. Your character stays your character. The performance comes from something a real camera recorded.

**Prompt. Use in Seedance 2.5 with the character photo and one reference video attached:**

```
@Image 1 is the exact man, his sweatshirt, the kitchen and the light. @Video 1 is only a performance reference: copy the way that person talks to the camera, the rhythm, the small pauses, the head and face movement, the handheld selfie feel. Do not copy her face, her voice, her room or her words.

Realistic front-camera selfie video, vertical 9:16, he holds the phone in one hand at arm's length. One continuous shot, no cuts, no zoom.

He says exactly this, nothing added:
"So nobody told me this, but the first three seconds are basically the whole video. If the hook is boring, nobody sees the rest. I learned that the hard way."

His own natural male voice, phone mic, quiet room tone. No music, no on-screen text, no subtitles.
```

- Say what the video is for and what it is not for. Performance yes, face and voice no.
- Trim the reference to 5 to 15 seconds of the behaviour you want.
- If the reference has someone else's voice in it, mute it first so it does not leak into your clip.
- A reference video adds to the price, because the seconds you upload are billed too. Draft without it first if money is tight.

> **Common mistake:** using the reference for everything. One video should control one thing.

## 9. Put the product in the frame and keep it the same

Attach the product sheet as its own reference and describe one action: pick it up, hold it with the label to the camera, talk. One product, one hand, one move.

**Prompt. Use in Seedance 2.5 with the character photo and the product sheet attached:**

```
@Image 1 is the exact man, his sweatshirt, the kitchen and the light. @Image 2 shows the exact product from four angles: one amber jar with a black lid and a cream MOSSLIGHT label.

Realistic phone video, vertical 9:16, the phone is propped on the kitchen counter. One continuous static shot, no cuts, no zoom. Open on the same framing as @Image 1.

He picks the jar up from the counter with his right hand, holds it at chest height with the label facing the camera, and talks to the lens like he is telling a friend. Casual, small pauses, a small shrug at the end. The jar stays one single jar, same size, same label, never changes.

He says exactly this, nothing added:
"This is the magnesium I take every night. Two capsules, about an hour before bed. That's the whole routine. Honestly, the easiest habit I've ever kept."

Phone-camera look, flat everyday colours, sharp background. Quiet kitchen room tone. No music, no on-screen text, no subtitles, no logos other than the jar label.
```

- Say when the product appears. Tie it to a word in the script if the timing matters.
- Add one line that the product stays a single object and never changes. It cuts down on jars that multiply or relabel themselves.
- If the label has to be readable in the final ad, check it frame by frame. If it drifts, film a real close-up and cut to it.

## 10. Show a real screen, never a generated one

Models are bad at inventing your interface. Record the real app doing the one thing you want to show and attach that recording as a reference. Then the prompt only has to say when the phone turns to the camera.

**Prompt. Use in Seedance 2.5 with the character photo, a screen recording and a performance video attached:**

```
@Image 1 is the exact person and room. @Video 1 is a real screen recording of the app: use it for what is on the phone screen, in the same order. @Video 2 is only a performance reference for how the person talks and moves.

Realistic phone video, vertical 9:16, static camera, one continuous shot. {He/She} holds a phone in the left hand with the screen turned to the camera, taps through the feature shown in @Video 1 with the right thumb, then looks back up at the lens.

{He/She} says exactly this, nothing added:
"{your script}"

The interface on the phone matches @Video 1 exactly: do not redesign it, do not invent screens or buttons. No on-screen text, no subtitles, no music.
```

- One feature per clip. If you have two recordings, say which part of the script each one belongs to.
- Hide notifications and personal data before you record.
- If the screen still comes out wrong, generate the clip with a dark phone screen and lay the real recording over it in the edit.

## 11. Formats that scale beyond the selfie

Once the talking head works, the same four-part prompt makes every other format. What changes is the reference video you take the setup from.

| Format | What to give the model |
| --- | --- |
| Podcast clip | A podcast clip for the setup and the listening behaviour, two character photos, the lines labelled by speaker. |
| Street interview | A street interview for the camera and the mic, an interviewer photo, a guest photo, who walks up to whom. |
| Whiteboard | A static camera, what is already written on the board, and what gets written on which word. |
| Stage talk | A stage talk for movement and lighting, your speaker, the exact moment the product comes out. |
| Call-in show | A host photo at a desk, a few seconds of phone-line audio as a sound reference, the caller's lines and the host's. |
| Day-in-the-life vlog | One character, five short beats with a place for each, filmed as if a friend holds the phone. |

**Prompt. Skeleton for any two-person format:**

```
@Video 1 is the format reference: copy the camera setup, framing, lighting and the way people in it behave. Do not copy the people, their voices or their words.
@Image 1 is {person A}. @Image 2 is {person B}. @Image 3 is the exact product.

{One sentence: where we are and what kind of video this is.}
One continuous shot, {static / handheld}, vertical 9:16.

{Speaker A} says exactly: "{line}"
{Speaker B} says exactly: "{line}"
On the line "{trigger words}", {speaker} picks up the product and holds it with the label to the camera.

No on-screen text, no subtitles, no music.
```

## 12. Keep the person the same across clips

- **One master photo and one sheet per character.** Attach the same files every time. Never regenerate the person for a new clip.
- **Same outfit and room** for clips that will be cut together. Change them on purpose, not by accident.
- **Voice.** When you get a clip where the voice is right, cut 5 to 10 clean seconds of it and attach that as an audio reference in the next prompt: @Audio 1 is the voice.
- **Name your files** after the character, and keep the prompt that made each approved clip next to it.

## 13. Test in 480p, pay full price once

You will not get every clip right on the first try. So do all the trying at the lowest resolution and only pay for quality on the one you keep.

| Seedance 2.5 on VidLab | Per second | 10 second clip |
| --- | --- | --- |
| 480p draft | $0.09 | $0.90 |
| 720p | $0.21 | $2.10 |
| 1080p | $0.52 | $5.20 |

Prices on [VidLab](https://vidlab.ai/?ref=kgjagdre) in December 2026. Failed runs are not charged.

- Draft at 480p until the performance, the words and the product are right.
- Render the winner once at full resolution, or upscale the draft you already like. VidLab also has a Seedance 2.5 option that finishes at 1080p for about half the native 1080p price.
- Check the frame rate of the file you get. Phone footage is 30 or 60 fps. If yours is 24, run it through a frame interpolation model before you post.

## 14. Make it look like it came off a phone

- **Trim the ends.** The first and last few frames of a generated clip are where the odd things happen.
- **Grade down, not up.** A touch less saturation and contrast, highlights pulled back. Phone footage is flat. AI footage tends to be too clean.
- **Captions** that match the spoken words exactly, inside the safe area, clear of the platform's buttons.
- **Export** a vertical 1080 x 1920 MP4 and judge that file on your phone, not the editor preview.
- **Listen on the phone speaker.** Audio gives AI away before the picture does.

## 15. Check every clip before it goes anywhere

Run a transcript on every clip. Models add lines, drop the last word, or swap one. It takes ten seconds and saves you from posting an ad that says something you did not write.

| What went wrong | What to change |
| --- | --- |
| Extra words at the start or end | Shorten the script, keep *nothing added*, regenerate. It is often random. |
| Last word cut off | The script is too long for the duration. Cut words or add a second. |
| The hand lets go of the phone | Add that the person holds the phone in one hand for the whole clip. |
| Product changes shape or label | Use the product sheet, one action only, add that it stays a single unchanged object. |
| Face drifts from the photo | Attach the character sheet as well as the photo. |
| Looks like a commercial | Remove style words. Ask for flat colours, sharp background, a phone camera. |
| Run rejected before it starts | Send the photo as a reference instead of a first frame, and check the file sizes. |

**Prompt. Use in ChatGPT or Claude with the clip attached:**

```
Watch this ad as a sceptical viewer.
Script it was supposed to say: {paste script}
Report with timestamps:
1) Any word that was added, dropped or changed.
2) Realism breaks: hands, teeth, eyes, skin, the product's shape or label, background changes.
3) Anything that reads as an ad instead of a person talking.
Then give me one change to the prompt, the smallest one that fixes the worst problem.
```

## 16. Turn one ad into ten

One ad is a test. What you actually built is a folder: a script, a character, a product sheet and a prompt that works. Hand that folder to an agent and the next ten cost you minutes.

- Change one thing per variant: the first line, the opening action, or the format. Otherwise you cannot tell what moved the numbers.
- Draft every variant at 480p and look at all of them before rendering any at full quality.
- Write the results next to the version that produced them.
- Label the ad as AI wherever the platform or the client requires it.

**Prompt. Use in Claude Code or any agent with file access and a VidLab key:**

```
You are my creative production assistant. In this folder: the script, the character photo and sheet, the product sheet, the prompt that produced the approved clip, and my notes.
1) Write PIPELINE.md: the exact steps, models, settings and prompts that produced the approved ad.
2) Propose 3 variants that each change ONE thing: the first line, the opening action, or the format. Reuse the approved character and product references. Write the full prompt for each.
3) Generate each variant as a 480p draft, check the transcript against the script, and show me the drafts before rendering anything at full resolution.
4) Keep a table: variant, what changed, cost, date posted, link, results. Leave the results columns empty for me.
Rules: only facts from my brief, no invented results or reviews, ask before changing the character or the offer.
```
