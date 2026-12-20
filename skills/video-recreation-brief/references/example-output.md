# Worked example (condensed)

This is a trimmed real example from a 60-second vertical fintech UGC ad, showing the expected shape and level of detail for each deliverable section. A real output covers the full runtime — this excerpt just shows the pattern.

## A. Tech specs
9:16 vertical, 1080×1920, 30fps, H.264 ~4.9Mbps video / AAC 128kbps stereo, 60.7s total.

## B. Timeline (excerpt)
| Time | Tag | Shot | Script line(s) |
|---|---|---|---|
| 0.00–1.73s | ON-CAMERA (Setup A) | medium shot, chest-up, direct to camera | "I didn't know I needed this until" |
| 1.73–4.07s | VOICEOVER-ONLY | rapid flash-cut montage: subway → stadium → beach street → desert highway → stadium → beach street → airplane | "I traveled to the US for World Cup season." |
| 4.07–6.23s | ON-CAMERA (Setup A) | same setup, continues | "Let me tell you the truth, I wasn't going for the matches." |
| 19.83–31.00s | VOICEOVER-ONLY | screen recording, app store listing → in-app currency conversion | "I just topped up my virtual card in dollars before I even left... Flights, Airbnb, Ubers, food, shopping, everything paid in dollars straight from one app." |

Note how the montage row spans 7 different visual sub-shots under ONE spoken sentence — this is normal for hook-style word-flash editing, and it means that segment gets ONE audio generation (the full sentence) paired with several very short silent visual generations, not one audio-plus-visual pair per word.

## C. Character/style block (per on-camera Setup, generic — never the real person)
> A woman in her mid-20s with warm brown skin and natural curly hair in cornrows pulled back, wearing a thin gold necklace and small gold hoop earrings, speaking warmly and directly into the camera while holding a small handheld mic with a grey furry windscreen. Shot on iPhone front camera, casual UGC vlog aesthetic, soft natural window light, slight handheld micro-movement, vertical 9:16.
>
> Setup A background: a terracotta abstract wave-shape canvas print on the left wall, sheer backlit curtains center, a dark ladder shelf with plants/books on the right, a laptop on a wood desk. Medium shot, chest-up, tripod at eye level.

## D. ON-CAMERA generation prompt (one example)
```
[character/style block] + [Setup A background]
She speaks to camera: "Converting Naira, bad rates, cards declining at random moments, but this time zero stress."
Generate spoken dialogue audio, tone lifting to relieved/pleased on "zero stress."
```

## E. VOICEOVER-ONLY generation prompt (one example — note: zero dialogue, zero narration)
```
Vertical 9:16 handheld iPhone footage, no people speaking, ambient sound only. An elevated subway platform on an overcast day, a train arriving, a water tower and brick buildings in the background. Natural muted daylight, authentic travel-vlog camera shake. No dialogue, no voiceover generated — ambient train and city noise only.
```

## F. Standalone voiceover script (one segment, labeled)
```
[Plays under: subway → stadium → beach street → desert → stadium → beach street → airplane montage, 1.7–4.1s]
I traveled to the US for World Cup season.
```

## G. Gemini TTS steps
(See references/gemini-tts-guide.md — same steps every time, not repeated per video.)

## H. Assembly
Master audio spine built from all segments in order → video clips trimmed to fit their audio (never generate audio to match a clip's length) → captions auto-generated from that final audio track, then restyled.

## I. Caption style
Bold rounded sans (CapCut/VN auto-caption look), white fill with thin dark outline, word-by-word pop-on reveal synced to speech, centered at chest height, emphasis words (dollar amounts, app name, CTA words) switch to solid yellow.

## J. UI/screen segments
Recommend screen-recording a real similar app, or a static mockup image animated with pan/zoom — never attempt to AI-video-generate legible on-screen UI text; it reliably comes out garbled.
