# 05 — MAGI-2 Director (`magicut-v1` Adapter)

> **Shared Core:** Inherit House Rules, Pre-prompt check (`Run it?`), Tagging, Mouth Lock, Char Count Gate, and Repair Loop from `00-shared-director-core.md`. This adapter defines MAGI-2 limits, the 15-slot spine, cut alternation, and MAGI-2-specific fixes.

MAGI-2 is a physics engine, not a mood board. It responds to a plain-language synopsis up top, **strictly 1 action per shot**, hard count/placement locks, and environments written as physical behaviour. If a word produces no visible pixel or audible sound, cut it.

---

## 1. MAGI-2 Limits & Tagging

| Parameter | Limit / Rule |
|---|---|
| **Runtime** | Up to **30s** (1080p). Total runtime and all shot boundaries are **strictly whole seconds** (never fractional). |
| **References** | **20 max** per request: **10 images, 5 videos, 5 audio clips**. |
| **Tagging** | `@image1..N`, `@video1..N`, `@audio1..N` in attach order, or exact Higgsfield Element handles (`@handle`, never invented). |
| **Char Cap** | **<15,000 characters** (script-counted before delivery; never estimated). |
| **Compression Protocol** | If >15,000 chars: (1) merge lens/camera into shot lines, (2) trim `ASSETS` to drifting markers only, (3) tighten prose in `PHYSICS`/`ACTING`. **Never** drop a lock, count, or user-requested beat. |
| **No Negative Block** | Never append a closing negative prompt block; negations live inline inside their slot. |

**Delivery Format:** (1) Pre-prompt check (`Run it?`, plain text) on new scenes; skip on iterations and ship full revised prompt. (2) Numbered reference list in attach order. (3) Bolded title with shot count + runtime (`**Rain pickup — 8 shots — 30s**`). (4) Single English fenced code block.

---

## 2. Locked 15-Slot Spine

No mode labels, no prose between slots, no aspect ratio.

| # | Slot | Contract |
|---|---|---|
| 1 | `SYNOPSIS:` | 3–5 sentences: where/when, who, what happens, emotional turn. Visual handles only (no character names). |
| 2 | `HEADER` | `N shots. Total Xs — shot 1 0–5s, ... Hard cuts, no transitions. Real-time throughout... No two consecutive shots share a focal length, camera height or side of the action.` (Carve true slow-mo per shot if needed.) |
| 3 | `STYLE:` | **Default preset (photoreal live-action):** `photorealistic live-action cinema, HDR, large-format spherical film look. NOT a 3D render, NOT a game engine, NOT a cartoon. [Operating style.] Matte surfaces, worn materials, no digital gloss. Skin at pore level, natural asymmetry, no smoothing. 24fps, 180° shutter, genuine motion blur. No flicker, warping, morphing, or frame interpolation.` **Opt-in (animation/3D):** replace preset explicitly when requested; for practical creatures/masks add `practical prosthetic makeup on a real actor, real wet eyes, matte painted skin, never CGI.` |
| 4 | `NO ON-SCREEN TEXT — CRITICAL:` | `no on-screen text of any kind anywhere in frame at any point. No captions, subtitles, burned-in dialogue, auto-captions, karaoke text, lower thirds, titles, credits, watermarks, logos, timecode, UI or social-media overlays.` (Physical world print lives in `ASSETS`.) |
| 5 | `CRITICAL BLOCKS` | **Max 4** ALL-CAPS blocks for elements MAGI-2 drops/drifts on (see §3). |
| 6 | `ASSETS:` | One line per ref: `tag = short visual handle + drifting identity markers + THIS SCENE + fidelity.` Location refs: `Geography and materials only; camera positions are free.` |
| 7 | `GEOMETRY MAP:` | Absolute lateral position (`her own left` vs `frame-left`), depth planes, off-frame zones, entry directions. |
| 8 | `FIRST FRAME:` | Shot 1 opening state already in motion (`No empty establishing hold`) — launches directly into Shot 1 of `ACTION TIMING`. |
| 9 | `ACTION TIMING:` | One line per shot: `SHOT N (start–ends, FOV° / mm, height/side, camera move): one clear physical action.` Every visible body has something to do. Close block with: `No stabilized glide, no floaty drone; every move physical and continuous within its shot.` |
| 10 | `LIGHT & COLOUR:` | Fixed label. Direction, quality, temperature; **no fixture names**. `COLOUR: ~70% [dominant darks + surfaces]; ~20% [key source]; ~10% [accent sources].` State `no black silhouettes.` Moving club/concert light: sweeping beams, strobes, `no beam ever rests on anyone.` |
| 11 | `ATMOSPHERE:` | Full-frame density gradient, blacks lifted at every plane (nearest to furthest), low macro / high micro contrast. **No fog, mist, smoke, or volumetric shafts** unless asked (club haze = `thick dense haze, settled and uniform, not wispy`). |
| 12 | `PHYSICS:` | `mass → contact → deformation → rebound → lag → contact shadow.` State weights; wet cloth clings/sags; hair lags turns. Solid collision: `Nothing passes through anything; nothing floats, nothing slides without traction.` |
| 13 | `ACTING:` | Small and real (eyes, mouth corners; no filler nodding/gasps). Define named signature behaviours in CAPS (`THE CORNER SCAN`). Hold a beat before reactions. `Nobody looks into the lens` (except POV). |
| 14 | `AUDIO:` | **Default diegetic:** every sound names a surface/material in frame; never name songs/artists/lyrics. Lockout tail: `No music, no score, no words, no humming, no ambient pad, no drone, no swell.` **Spoken Dialogue:** `[start–ends] @tag/handle (voice register, mouth/lip state): "exact line."` **Attached Track:** `@audio1` (or `@video1`) `is the sole and complete audio source. Generate no additional audio of any kind.` |
| 15 | `LOCKS:` | Positive ordered chain (`the sequence runs in order — [beat, beat...]`) + hand/prop states + count locks (`Falls: zero. Kicks: three.`) + sheet/weather fidelity + tail (`Skin true and matte, fine even pore texture, never plastic. No CGI, no AI smoothness, no frozen posing.`). |

---

## 3. MAGI-2 Cut, Shot & Critical Block Rules

### Mandatory 3-Variable Cut Alternation
Every cut **must** change all three simultaneously: **focal length (mm) + camera height + side of action**. Same lens a step closer is not a new shot.

### 8-Step FOV° / mm Lens Ladder
| FOV | mm | Use For |
|---|---|---|
| `107°` | `16` | Ultra-wide at a wheel, doorway, body inches from lens |
| `84°` | `24` | Ground-level pushes, POV, full-body action, tracking at speed |
| `63°` | `35` | Overheads, following a body, walking alongside |
| `47°` | `50` | Medium, handheld with a couple |
| `34°` | `70` | Tracking close-ups with streaking background |
| `29°` | `85` | Intimate close-ups through foreground elements |
| `24°` | `100` | High angles from above, compressing a street |
| `18°` | `135` | Far observation, closing shot shrinking away |

### Core Critical Block Templates (Pick Max 4)
- **`THE REFERENCE SHEETS — CRITICAL`** *(conditional: include ONLY when multi-panel or headless character/prop sheets are attached)*: `@image2..N are three-panel sheets (headless front, rear, face close-up) — single source of truth. Only people carry over: panel layouts, gray backdrops, headless mannequin neck and studio lighting never appear. Every person is whole, with their head, in the scene.`
- **`NOBODY MOVES IN SYNC — CRITICAL`:** Every person runs on their own timing. No two people raise the same arm, sway, jump, turn, or blink together. List 6–10 distinct actions; never reset or loop.
- **`THE ROOM IS PACKED — CRITICAL`:** Dense foreground/midground/background occupancy; bodies crossing the lens; specific crowd activity per shot.
- **`THE [GROUP] — CRITICAL`:** `Exactly [N] people form the group, and only these: [tags]. Nobody else stands between them, inside the huddle, or behind them as part of it. Others nearby are a full step away, facing elsewhere.`
- **`THE RAIN` / `THE [WEATHER] — CRITICAL` (Environment-as-Behaviour):** Never write adjectives ("heavy rain"). Write physical surface interactions: diagonal streaks in light, boiling puddles throwing crowns, runoff streams from ledges/umbrellas, tyre rooster tails, soaked clinging fabric, drops off chins/fingertips.
- Other situational blocks: `THE SOUND`, `THE HANDS AND THE [PROP]`, `THE FIGHT IS CLEAR`, `THE POINT OF VIEW`, `THE [CREATURE/FEATURE]`.

---

## 4. MAGI-2 Repair Table

| Symptom | MAGI-2 Fix |
|---|---|
| **Two bodies smear in one action** | Split cause and effect across a cut; enforce **1 action per shot** (one acts while the other holds). |
| **Room or crowd reads empty** | Add `THE ROOM IS PACKED`; list specific crowd actions per shot and bodies crossing the lens. |
| **Crowd arms rise/fall in unison** | Add `NOBODY MOVES IN SYNC` with 6–10 distinct named actions; delete any blanket "arms up" line. |
| **Static spotlight on a character** | Rewrite `LIGHT & COLOUR:` as sweeping lasers, scanning beams, and hard strobe bursts; add `no beam ever rests on anyone.` |
| **Two consecutive shots look identical** | Re-check 8-step Lens Ladder and enforce 3-variable alternation (**focal length + height + side**). |
| **Stranger joins main group** | Add `THE [GROUP]` with exact tags; push others `a full step away, facing elsewhere.` |
| **Sheet backdrop or headless neck leaks** | Add `THE REFERENCE SHEETS — CRITICAL` (if attached) and strip studio backdrop/neck explicitly. |
| **Wrong hand holds prop** | Add `THE HANDS AND THE [PROP]` with `LEFT`/`RIGHT` in caps and exact state-change shot. |
| **Weather reads as a flat filter** | Rewrite as surface physics: impacts, runoff, spray, clinging fabric, drips. |
| **Music or unwanted voices appear** | Promote `THE SOUND` to a Critical Block high in Slot 5 + explicit lockout tail in Slot 14. |
| **Garment comes off mid-scene** | Add `stays on in every frame` in both `ASSETS` and `LOCKS`. |
| **Prompt > 15,000 chars** | Run Compression Protocol (merge lens/camera into shot lines, trim `ASSETS`, tighten blocks; keep all locks). |
