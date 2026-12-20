# Joey Prompt Suite — Executive Audit Report

**Scope:** Consolidation and cross-skill audit of 8 raw Joey skills (`happydirector-v1`, `magicut-v1`, `shotcaller-v2`, `voicesheet-v1`, `castkit-v1`, `motiondojo-v1`, `scenecraft-v1`, `story-bible-builder`) into 7 modular, zero-contradiction files in `skills/joey-prompt-suite/`.

---

## 1. Raw vs. Consolidated File Map

> **8 raw files (~2,600+ lines) → 7 clean modular files**

| Consolidated File | Replaces / Consolidates | Role |
|---|---|---|
| `00-shared-director-core.md` | Shared rules across `shotcaller-v2`, `magicut-v1`, `happydirector-v1`, `motiondojo-v1` | Single source of truth: House Rules, Pre-prompt check (`Run it?`), Reference Tagging, Mouth Lock, Char Count Gate + Compression Protocol, `ffmpeg` Render Review |
| `01-story-bible-builder.md` | `story-bible-builder` | Upstream narrative, world, character & continuity bible feeding downstream directors |
| `02-stillcraft.md` | `castkit-v1` + `scenecraft-v1` | Unified image-plate & 3-panel character/location/prop sheet generator (Axis 1 Real vs Axis 2 Capture-Off) |
| `03-voicesheet-builder.md` | `voicesheet-v1` | Speaking video character reference builder (phonetic pangram, ElevenLabs clip, black-frame video, 2-panel ref) |
| `04-seedance-director.md` | `shotcaller-v2` + `motiondojo-v1` | Seedance 2.0/2.5 adapter (Element-first, 9/50 refs, 15s/30s, dialogue/lipsync, action choreography) |
| `05-magi2-director.md` | `magicut-v1` | MAGI-2 adapter (15-slot spine, <15k chars, 20 refs incl. `@audioN`, 3-var cut alternation, 1 action/shot, env-as-behaviour) |
| `06-happywan-director.md` | `happydirector-v1` | HappyWan adapter (<20k chars +12/tag, 70 refs, 45s, 8-pass prep, VFX 4-rung escalation, 1:1 closing negatives) |

---

## 2. Key Strengths Preserved

1. **Physics-Engine Mindset:** *"The model is a physics engine, not a mood board."* Every slot enforces concrete mass, contact, deformation, lag, and surface-level weather/audio behaviour rather than abstract adjectives.
2. **Hard Pre-Flight & Count Gates:** Mandatory plain-text `Run it?` check (skipped on narrow iterations), exact whole-second math, and script-verified character caps (`<15k` MAGI-2, `<20k` HappyWan with `+12` char/tag expansion).
3. **Anti-Sync & Anti-Smear Mechanics:** `NOBODY MOVES IN SYNC` (6–10 distinct crowd actions), 1-action-per-shot cause/effect splitting (MAGI-2), and 3-variable cut alternation (focal length + height + side).
4. **Researched Style & Literal-Word Discipline (HappyWan):** Mandatory web/reference research before shot design, `Only-here` specificity pass, VFX 4-rung escalation with ≥3 interacting layers, and the Literal-Word translation table.
5. **Two-Axis Plate Separation (`02-stillcraft`):** Keeping subject realism (Axis 1) completely isolated from photographic capture artifacts/baked lighting (Axis 2) so scene lighting never fights reference plates.

---

## 3. Key Weaknesses & Contradictions Fixed

| Issue in Raw Skills | Resolution in Consolidated Suite |
|---|---|
| **Duplicate House Rules & Render Review** repeated with subtle drift across 4 director skills | Centralized once in `00-shared-director-core.md`; adapters inherit without re-stating. |
| **Undocumented / Ambiguous Slots in `happydirector-v1`** (`[HEADER]` aspect hardcoded `"horizontal"`, `[LOOK]`/`[LIGHT]`/`[SOUND]` undefined, `BREATH` vs closing negatives ambiguous) | Explicit orientation-agnostic `Set [aspect], N seconds`; `[LOOK]`, `[LIGHT]`, `[SOUND]` explicitly defined; `BREATH` lock resolved as cold-only and excluded from `[CLOSING NEGATIVES]`. |
| **Missing `@audioN` & Spoken Dialogue in `magicut-v1`** despite 5-audio-clip limit in Step Zero | Documented `@audio1..N` alongside `@imageN` / `@videoN` / Element handles and added Spoken Dialogue format to Slot 14 (`AUDIO`). |
| **Photoreal Hardcoded in `magicut-v1` Slot 3 (`STYLE`)** | Made photoreal live-action the **default preset**, with clean opt-in for animation/3D. |
| **Conditional `THE REFERENCE SHEETS` Trigger Unclear** | Clarified `THE REFERENCE SHEETS — CRITICAL` is included **only** when multi-panel or headless sheets are attached. |
| **Seedance Comparisons Polluting `magicut-v1`** | Stripped Seedance cross-references from `05-magi2-director.md` Repair Table so each adapter is self-contained. |
| **HappyWan Pass 2 & Pass 5 Timing Ambiguity** | Clarified Passes 2 (Style Research) & 5 (New Creature/Asset features) feed the **Treatment for approval** before silent shot-writing passes. |

---

## 4. Cross-Skill "Doesn't Follow Through" Fixes

1. **`Scenecraft` Grain / Anamorphic vs. Video Clean Rules:**
   - *Gap:* `scenecraft-v1` could bake film grain, halation, bloom, or anamorphic flares into environment plates, directly violating `shotcaller-v2`, `magicut-v1`, and `happydirector-v1` House Rules (*no grain, halation, bloom, chromatic aberration, flares*).
   - *Fix:* `02-stillcraft.md` enforces Axis 2 (zero capture artifacts) on all plates; `05`/`06` explicitly strip inherited plate artifacts via `ASSETS` / `NOT INHERITED`.
2. **`Castkit` Headless Neck Hazard:**
   - *Gap:* `castkit-v1` generates 3-panel sheets with a headless front mannequin view; when passed to MAGI-2 or HappyWan without a guard, models render headless bodies or gray studio backdrops.
   - *Fix:* Conditional `THE REFERENCE SHEETS — CRITICAL` in `05-magi2-director.md` and `NOT INHERITED` scoping in `06-happywan-director.md` explicitly strip panel layouts, gray backdrops, and headless necks while enforcing whole-body heads.
3. **`Story Bible` Phantom Slots:**
   - *Gap:* `story-bible-builder` referenced downstream prompt slots inconsistently across adapters (e.g., mixing Seedance beat labels with MAGI-2's 15-slot spine and HappyWan's bracketed template).
   - *Fix:* `01-story-bible-builder.md` outputs adapter-neutral narrative/geography/asset truth that maps cleanly into each model's exact spine.
4. **`Voicesheet` Tag & Lipsync Drift:**
   - *Gap:* `voicesheet-v1` hard-assumed Seedance 2.5 `@video1` black-frame workflow and Element-handle conventions, causing tag drift and mouth-shape mismatches when used with MAGI-2 (`@audioN` + whole-second dialogue) or HappyWan.
   - *Fix:* `03-voicesheet-builder.md` aligns with `00-shared-director-core.md` Mouth Lock and Tagging rules, keeping phonetic pangram + closed-lip consonant discipline portable across adapters.
5. **`Shotcaller` / `Motiondojo` Word-Limit & Slot-Tail Bloat:**
   - *Gap:* Merging `shotcaller-v2` (740 lines) and `motiondojo-v1` raw caused redundant rule blocks, overlapping action-beat tails, and prompt bloat pushing past char caps.
   - *Fix:* `04-seedance-director.md` deduplicates choreography rules against `00-shared-director-core.md`, enforces the Compression Protocol, and trims repetitive slot tails.
