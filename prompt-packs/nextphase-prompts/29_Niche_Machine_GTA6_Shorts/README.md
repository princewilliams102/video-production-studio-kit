# Niche Machine: one free skill for all seven GTA 6 Shorts niches

You drop in your gameplay, you pick the niche, and Claude edits the Short. One skill makes all seven formats from the
video: commentary, game comparisons, stunts, myths, moments, rankings and skits. It runs in Claude Code, on your Mac.

## What's inside

- `niche-machine/` is the skill: `SKILL.md` (what Claude follows), `reference/` (how each niche works, the comparisons to
  film first, the GTA 5 myths and what-if tests to try in GTA 6, and every channel from the video grouped by niche with
  the links), `scripts/` (the skill itself: `nm`).
- `niche-machine-skill.zip` is the same folder zipped.

## Set it up (about 10 minutes, once)

1. You need a Mac and Claude Code (with a Claude subscription).
2. Unzip `niche-machine-skill.zip` into your skills folder, so you end up with `~/.claude/skills/niche-machine/SKILL.md`.
   In Finder: Go → Go to Folder → `~/.claude/skills` (make the `skills` folder if it isn't there), then drag the
   `niche-machine` folder in. Or drag the folder straight into Claude Code and say **set this up for me**.
3. Open Terminal, type `claude` and press Enter. Then say: **set up Niche Machine**.
   It checks your Mac, installs what's missing (ffmpeg, whisper and Python 3.12, through Homebrew), downloads the speech
   model (about 480 MB) and the free voice (about 120 MB) once, and tells you when it's ready. If you don't have Homebrew,
   it gives you the one line to paste in Terminal (it asks for your Mac password, that's normal).
4. Put your gameplay recordings in `~/NicheMachine/gameplay` (from your PS5 or Xbox: save the clip, move it to your Mac
   with a USB drive or the PlayStation / Xbox app).
5. Tell it which niche and point it at your clips:
   - **make a commentary Short about GTA 6's map** (it writes the script, voices it for free, picks a stretch where
     you're moving, captions in the middle, pictures that pop up)
   - **make a comparison Short from these two clips** (one on top of the other, lined up, labelled)
   - **make a stunt Short from my recording** (every attempt found, the fails first, the landing last, a slow-mo replay)
   - **make a Busting 5 Myths Short** (the question, the try, BUSTED or CONFIRMED)
   - **find the funniest moments in last night's session** (a whole session in, one Short per moment)
   - **rank these five clips** (the list 5 to 1 on screen)
   - **write me a skit** (a story with no dialogue, shot by shot, then it puts your shots together)
6. Finished Shorts land in `~/NicheMachine/shorts/<date>/`, each with a cover and a post text. `review` opens them all on
   one page. Watch every one before you post it.

## What it's not good at (yet)

- It doesn't find matching moments across two games by itself: Claude looks at both clips and lines them up, and you
  can nudge the times in the plan.
- Stunt attempts are found where the game restarts (a respawn, a reload, a black screen). One continuous recording with
  no restarts between tries needs you to say where each try starts.
- The captions come from Whisper, so a word can be off: read them before you post.
- The free voice is clear but you can tell it's a computer voice. Your own recording always sounds better.
- It doesn't stage skits for you: it writes the shot list, you film the shots (director mode, a replay editor, or while
  playing), then it puts them together.
- Mac only, tested on Apple silicon. An Intel Mac works, more slowly.

## Good to know

- Everything except Claude's part runs on your own computer, for free: the voice is Kokoro (free, on your Mac), the
  listening is Whisper, the edit is ffmpeg.
- Post your own gameplay. Other people's footage needs their permission or your own take on top, and YouTube can turn
  down "reused content" for the Partner Program.
- Game radio and songs can get a Short claimed or muted: turn the radio off while you record.
- Mac only for now.
