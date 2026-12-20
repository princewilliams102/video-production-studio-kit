# 01 — Story Bible Builder

Builds the project's single-source-of-truth Story Bible. Inherits all rules from `00-shared-director-core.md`.

---

## 1. File Layout & Overflow Rule

- **Primary File**: Save in the project workspace (e.g., `bible/story-bible.md`). Never use container paths (`/mnt/user-data/outputs/`), broken `references/` shortcuts, or arbitrary slot caps (`30 memory slots`).
- **500-Line Overflow Rule**: Keep the core Story Bible under **500 lines**. If the cast exceeds **4–5 main characters** or world lore expands heavily, split minor characters and extended lore into companion files (`bible/minor-cast.md`, `bible/world-lore.md`) and link them from the main bible.

---

## 2. Render Fork & Style Lock

Declare the project's visual pipeline at the top of the bible:

- **Render Fork**: `Photoreal` **or** `Animated` (pick one; never mix without an explicit scene-level override).
- **Style Lock**: Lock palette, lighting philosophy, lens/rendering finish, and atmosphere.
  - **Clean Video-Ready Default**: No `film grain`, `halation`, `bloom`, `chromatic aberration`, or stock/codec codes (e.g., **never** write `grainy Kodachrome`, `Portra 400`, `35mm`, `ProRes`) unless explicitly opted-in.

---

## 3. Asset & Element Handles Registry

Every visual and audio asset used downstream must be logged here verbatim. Downstream skills (`02`–`06`) copy handles from this table—never invent or alter handles.

| Character / Location | Face Lock | 3-Panel Sheet | Voicesheet | Scenecraft Plate |
| :--- | :--- | :--- | :--- | :--- |
| `[Visual Handle]` | `path/or/id` | `path/or/id` | `@element_handle` / `path` | `—` |
| `[Location Handle]` | `—` | `—` | `—` | `path/or/id` |

---

## 4. Character Template

Repeat for each main character:

### `[Visual Handle]` *(never use proper name in generation prompts)*
- **Backstory**: Role, arc, relationships, and **numeric age** (numeric ages live *here only*).
- **Age-Blind Prompt Lock**: Visual handle + build, skin, hair, and facial markers with **zero numeric ages** and **zero banned stock codes** (e.g., `the weathered courier, lean build, silver-streaked temples, sharp jawline, deep-set hazel eyes`).
- **Wardrobe**: Primary outfit silhouette, fabric textures, color anchors, and **drifting markers** to pin across cuts (e.g., `charcoal wool coat, brass collar clasp, frayed olive scarf`).
- **Signature Props**: Item, **body-relative scale** (e.g., `leather satchel width ~torso width`), material, wear, and default carry/hold state.
- **Voice (Acoustic / ElevenLabs)**: Accent, age register, timbre, pacing, and acoustic baseline (`recorded close in a quiet room`).
- **Dialogue Style (Writing)**: Vocabulary level, sentence length, cadence, verbal tics, and hard exclusions (what this character never says).

---

## 5. Location Template

### `[Location Visual Handle]`
- **Function & Mood**: Narrative purpose and time-of-day baseline.
- **Prompt Lock**: Architectural materials, key set dressing, light sources, color temperature, and clean-frame rules (no unreferenced text/signage; diegetic print defined explicitly in Assets).

---

## 6. Downstream Suite Routing

Route each Story Bible section directly to its downstream skill:

| Story Bible Section | Consuming Skill | Purpose |
| :--- | :--- | :--- |
| **Render Fork + Style Lock + Prompt Locks + Wardrobe + Props** | `02-stillcraft` | Generate Face Locks, Castkit 3-panel sheets, and Scenecraft location plates. |
| **Voice (Acoustic) + 3-Panel Sheet + Prop Scale** | `03-voicesheet` (`03-voicesheet-builder.md`) | Synthesize ElevenLabs v4 phonetic calibration clips and register Seedance Voicesheet Elements. |
| **Voicesheet Elements + Prompt Locks + Wardrobe + Props + Dialogue Style** | `04-cinema-and-motion-director` | Direct multi-shot Seedance dialogue and motion scenes using registered Voicesheet Elements. |
| **3-Panel Still Sheets + Prompt Locks + Wardrobe + Props + Dialogue Style** | `05-magi2-director` | Direct MAGI-2 narrative and dialogue scenes driven by 3-panel still sheets. |
| **Scenecraft Plates + Face Locks + Prompt Locks + Style Lock** | `06-happywan-director` | Direct HappyWan / Wan I2V and T2V motion shots. |
