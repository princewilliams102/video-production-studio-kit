# Generating the narration with Gemini (lightweight, no video credits spent)

The voiceover-only script (deliverable section F) needs to become an actual audio file before it can be laid under the B-roll. The point of routing this through Gemini's speech engine instead of a video-generation tool is that it's cheap and fast — there's no reason to burn a video-generation call just to get spoken audio.

Gemini's actual text-to-speech surface lives in **Google AI Studio** (aistudio.google.com), not the consumer Gemini chat app — that's the detail people usually miss.

## Steps

1. Go to **aistudio.google.com** and sign in.
2. In the model picker, choose a TTS-capable model: **Gemini 2.5 Flash Preview TTS** (fast, cheap) or **Gemini 2.5 Pro Preview TTS** (higher fidelity, use if the fast one sounds off for this particular voice/script).
3. Switch to "Generate speech" mode and pick **one prebuilt voice**. Note which one — reusing the exact same voice for every single generation call (every on-camera line and every voiceover-only segment) is what keeps the narrator sounding like one consistent person across the whole edit. Switching voices between segments is the single easiest way to make a recreation sound obviously synthetic and patchworked.
4. Paste in one script segment at a time (not the whole thing at once) — this keeps each generated file mapped 1:1 to a shot or shot-group in the deliverable's timeline, which makes the merge step in section H trivial instead of requiring you to hunt for word boundaries inside one giant audio file later.
5. Style instructions work as plain language right in the prompt — e.g. prefix the line with *"Say this warmly and confidingly:"* — Gemini TTS follows delivery direction like this reasonably well, and it's worth doing since flat/monotone narration is the fastest way to make a recreation feel off even when the script is word-for-word correct.
6. Generate and download each as a separate audio file, named to match its segment (e.g. `vo-segment-3-app-demo.wav`), so the assembly step in section H can just drop them onto the timeline in order without relabeling anything.

## If Gemini's voice options don't fit

ElevenLabs' free tier works the same way (pick a voice, paste text, download) and is worth mentioning as a fallback if the user complains the Gemini voice doesn't match the tone they want — but default to Gemini since that's the "lightweight, already-have-it" option most users asking for this workflow are looking for.
