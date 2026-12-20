# 06 — HappyWan Director (`happydirector-v1` Adapter)

> **Shared Core:** Inherit House Rules, Tagging (`@imageN` + `@videoN`), Char Count Gate + Compression Protocol, and Render Review (`ffmpeg` timestamped frame sheets + black-frame split) from `00-shared-director-core.md`. This adapter defines HappyWan limits, the 8-Pass Prep, the complete Prompt Template, and Set-Piece Mechanics.

HappyWan follows explicit, move-by-move physical action and takes **every word literally**. It excels at heavy VFX, creature/mech fights, world-hopping, and researched animation/live-action styles when every shot states camera position, left-to-right layout, and active forces.

---

## 1. HappyWan Limits & Delivery

| Parameter | Limit / Rule |
|---|---|
| **Runtime** | Up to **45s** with sound (480p / 720p / 1080p). Total runtime is a whole number of seconds; shot boundaries whole seconds by default (tenths allowed only for <1s inserts or internal beats inside a long continuous shot). |
| **References** | **70 max**: **50 images, 10 videos, 10 audio**. Tag `@image1..N`, `@video1..N`, `@audio1..N` in attach order (or exact Element handles). |
| **Char Cap** | **<20,000 characters** (script-counted; never estimated). **Higgsfield expansion rule:** add **~12 extra chars per `@imageN` tag** to your script count and stay <20,000 with expansion included. |
| **Density Target** | Full 45s prompts typically run 12,000–19,500 chars — spend budget on references, locks, and shots, not adjectives. |
| **Delivery** | (1) Treatment first (plain text, 1 question, no brand/tagline unless ad). (2) Numbered ref list. (3) `Set [aspect], N seconds` + actual char count outside code block. (4) Bolded title (`**Title — N shots — Xs**`). (5) Single English code block. Never estimate/quote credit costs. |

---

## 2. The 8-Pass Prep (Before Writing)

**Treatment Gate:** **Pass 2 (Style Research)** and **Pass 5 (New Creature/Asset features)** feed the Treatment for user approval **before** running the remaining silent shot-writing passes.

1. **The Want:** One sentence — who wants what, and what keeps stopping them. Every beat pursues or interrupts it.
2. **Style Research *(Treatment)*:** Never assume "anime" or "cinematic". Research the named show/film/studio/director/era (line weight, shading, frame timing 1s/2s/3s, smears/hit-stops, lens feel, sound design). Summarize in a 5–6 line style brief in the Treatment. If none named, ask or offer 2–3 researched options.
3. **Locks:** Write every unbreakable rule in CAPS, starting with once-defined location geography (left wall, right wall, ahead, behind; both sides if two-sided).
4. **Shot Design:** Camera distance (m/cm), height, left-to-right frame layout, move, 1 action in the researched style's grammar. Prefer continuous shots with internal zooms/whips for prop/door consistency.
5. **Escalation *(Treatment if new anatomy/features)*:** Push VFX to Rung 4 (see §4); propose new creature/machine features in the Treatment first.
6. **Only-Here:** For every shot ask: *could this appear in anyone else's version?* Replace generic beats with ≥1 story-specific detail (place, prop, character tell) per shot.
7. **Physics & Continuity:** Cause before effect; doors/hinges/handles physically reachable; every hand has a job; restate ongoing states (wet, frosted, soaked) in every shot they cover.
8. **Literal-Word Audit:** Every noun renders on screen. Strip similes naming outside objects (`like a flag`) and outside-negatives (negations outside `[CLOSING NEGATIVES]`).

### Literal-Word Translation Table ("What the Model Does With Words")
| Avoid Writing | Model Renders | Write Instead |
|---|---|---|
| `"he films himself on his phone"` | Man holding a phone, shot from outside | `"the camera is his eyes; his face and head are not in this shot"` |
| `"He looks down at his hands"` (1st-person) | Him seen from outside looking down | `"The view looks down at his own two hands"` |
| `"grinning"`, `"gasping"`, open-mouth emotion | Teeth + face drifting off sheet | Fixed expression with mouth closed |
| Similes (`"stretched out like a flag"`) / `"cloudy eye of a frozen fish"` | Literal flag or giant eye | Describe the body/object directly (`"his body level, 1m off the tiles"`) |
| Camera as device (`"drone shot"`) | A drone in frame | The move itself (`"rises straight up, looking down"`) |
| Character in 2 places in 1 shot | Two copies of character | One position per shot; enter/exit same side |
| Character behind door / narrow gap | Character missing | Open view with room to stand on camera's side |
| Cut leaving Person B where Person A stood | B swapped in, A deleted | `FIRST FRAME` placing both people by side of frame |
| `"cut to a wide down the aisle"` (no layout) | New empty aisle | Camera position + who is left, center, right |
| Hand on far-side handle of open door | Arm passing through door | Reachable handle with hinge side stated |
| Boxes, signs, labels | Gibberish lettering | `"plain, unprinted"` (max 1–2 readable items per film) |
| Sheet showing prop in hand | Prop stuck in every shot | Edit prop off sheet, or mark `not inherited` in `[REFERENCES]` |

---

## 3. Complete HappyWan Prompt Template

```text
[HEADER] Set [aspect — e.g. horizontal / vertical / 16:9 / 9:16], N seconds. N SHOTS, X seconds, N-1 HARD CUTS on the seconds given below — abrupt, instant, no fades, no dissolves. Real-time speed, no slow motion. Each cut changes camera position and shot size by ≥30%. [Note any long continuous take + its length.]

[SCENE] One plain paragraph: the whole story in screen order, any time jumps, who speaks or that nobody does.

NO ON-SCREEN TEXT: No on-screen text, captions, subtitles, watermarks, logos, or UI overlays anywhere in frame (except [stated physical wordmark in REFERENCES], never re-spelled).

[REFERENCES]
@image1 = NAME — TAKEN: [exact parts]. COUNT: [exactly one]. STATE BY SHOT: [shots 1–N state]. NOT INHERITED: [studio backdrop, pose, held prop, plate camera/framing]. SCOPE: [shot range].

[LOCKS]
ONE DIRECTION: [screen direction, e.g. frame-left to frame-right].
[LOCATION]: [left wall, right wall, ahead, behind — never changes].
[COUNTS / PROPS / DOORS / PHYSICS WITH NUMBERS / REVEALS]: [explicit rules].
BREATH: [cold shots only — "thin pale thread on an exhale, gone in a moment"; omit entirely in warm air; NOT repeated in Closing Negatives].

[ACTING]
Per character: register, small physical tells (eyes, jaw, swallow), emotion shift by shot range, voice, what face never does (no raised brows, no round mouth, no scream, no grin).

[CAMERA] Lens feel, witnessed handheld/rig rules, movement grammar of researched style.
[LOOK] Researched style techniques (line/shading/texture/medium/grade; never grain/bloom/halation/chromatic aberration).
[LIGHT] Sources in frame, direction, quality, temperature, reflection/shadow behaviour.
[SOUND] Diegetic scene audio by surface/material; style-appropriate sound design allowed when researched; no music/score unless attached.

[SHOTS]
SHOT 1 (0–4s) — SIZE, ANGLE, SHOT NAME. FIRST PERSON (or THIRD PERSON). [Style tag if post-switch.]
CAMERA: [lens feel, distance in m/cm, height, move].
FIRST FRAME: [already in motion; left / center / right placement of every present person]. [Move-by-move action with internal timestamps if >4s; restate ongoing weather/effects/states.]
END: [final frame state if next cut depends on it].

[CLOSING NEGATIVES]
IF ANY OF THE BELOW HAPPENS, THE SCENE IS WRONG:
CUTS AND SPEED — there is a cut or jump in time inside shot N. Any motion is slowed.
FIRST PERSON — [if used: his face or head appears in a first-person shot].
[LOCK NAME] — [1:1 opposite of lock in [LOCKS], stated as the wrong thing happening — NO "never" sentences].
WORDS AND SOUND — any word but "[allowed wordmark]" is readable. Any music, subtitle, or added text appears.
```

**Closing Negatives Rules:**
- **1:1 Lock Mapping:** Every lock in `[LOCKS]` (except `BREATH`, which is never listed here) gets its own line under the **exact same name and order**.
- **No `"never"` sentences:** Under `IF ANY OF THE BELOW HAPPENS, THE SCENE IS WRONG:`, `"he never smiles"` inverts the logic. Write `"he smiles"` or `"a grin appears"`.
- **Render Review Feedback:** Append every error spotted in prior renders directly to the line of the lock it broke.

---

## 4. HappyWan Set-Piece Mechanics

### VFX 4-Rung Escalation + 3-Layer Interaction
Push every effect to **Rung 4**:
1. *Generic:* `"sparkles"` → 2. *Specific:* `"a burst of gold sparks"` → 3. *Physical:* `"thousands of gold sparks pouring off the blade like a grinder on steel"` → 4. *Extreme & Interactive:* `"…bouncing off the floor, skittering under furniture, and lighting both faces from below."`

For any set piece, combine **≥3 interacting layers** from: **Weather** (sideways rain, hail, lightning), **Fire** (falling debris, ember storms, puddle reflections), **Smoke/Fog/Haze** (allowed in HappyWan when motivated — state where it sits and what light it catches), **Water** (hydrant geysers, surging streets), **Destruction** (cascading glass, rippling asphalt), **Light** (sweeping searchlights, arcing lines), **Scale Cues** (helicopter flies, toy buses), **Creature/Machine Features** (charging plates, glowing vents). *Interaction sells it:* rain vaporizing on a hot hull, shockwaves flattening rain into a ring.

### `FIRST PERSON` Grammar
- Open with: `"the camera is his eyes, and his face and head are not in this shot."`
- Make `"the view"` the sentence subject; limbs enter from stated corners.
- Give each hand a concrete job per beat (never `"keep hands in frame"`).
- Impacts move the frame: `"the whole frame lurches right."`

### Physical Occlusion Transitions & Style Switches
- Hide world/style switches inside physical occlusion: black frame, palm over lens, door slam, mouth closing, plunge underwater, impact match cut.
- **Live-action → Animation:** land on hard physical contact with identical framing on both sides. Before switch, state everyone is real flesh-and-blood; after switch, restate the new style on **every** subsequent shot (wides included).
- Scope drawn sheets to post-switch shots in `[REFERENCES]`; if it still leaks early, drop the drawn sheet and let the model redraw from the photoreal sheet.

### Extreme Scale Rules
- Use exact measurements compared only to objects in the film (`"5 mm tall; one frozen pea is a green sphere twice his height"`).
- Split into two labelled shot types: **character-scale shots** (world as landscape) and **human-scale shots** (character too small to see). Mark normal-scale plates `"not used in shot N"` so they don't pull scale back to normal.

### Optional `02-stillcraft` Integration
- Generate character sheets (`Castkit`) and environment plates (`Scenecraft`) via `02-stillcraft` before writing the film prompt; drawn sheets for animated films carry the researched style lock up top.
- **User-supplied asset fallback:** If the user brings existing plates/sheets, audit each against the film's required angles/states first; scope out any baked-in props/lighting via `NOT INHERITED` in `[REFERENCES]`, and flag missing sides (offering a second plate) before shooting.
