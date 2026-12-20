# 02 — Stillcraft: Cast & Scene

Unified still-generation skill for **Character & Wardrobe (`Castkit` Stations 0–4)** and **Scene & Environment (`Scenecraft` Plates A–D)**.
Inherits all House Rules, Pre-Prompt Check (`Sound good?` / `Run it?`), Delivery format (bolded title, numbered reference list, one fenced code block), Anti-Headless Guard, and Repair Loop from `00-shared-director-core.md`.

---

## 1. Unified Model Adapter Table

| Model | Default / Use | Prompt Style & Syntax Rules |
| :--- | :--- | :--- |
| **Nano Banana Pro** | **Default** (all stations & plates) | Full, front-weighted natural prose. Put framing, reference governance, and core identity/subject first. |
| **Seedream 5.0 Pro** | Precision palette, garment text, multi-ref edits | Compact brief: **HEX + surface pairs** (`#2B303A brushed wool`), **quoted in-world text** (`"APEX"` in white block sans-serif across chest), explicit **multi-ref scoping** (`@image1 governs face/build; @image2 governs jacket`), and **`[Target] / [Change] / [Protected]`** edit blocks. Works for **both** Scene Plates and Castkit garment text / Outfit Builds. |
| **GPT Image / ChatGPT** | Optional Station 0 Photoreal Face Lock | **Chest-up only.** Requires the **Chest-Up Fidelity Block** + **moderation-safe sculptural phrasing** + **neutral-matte counter** (explicitly forbid warm-amber cast and digital gloss). |
| **Soul Cinema** | Optional Station 0 face exploration | Photoreal only, brand-new ungenerated faces only. Essentials-only prompt so variations diverge; lock the winner with Nano Banana Pro. |

---

## 2. Mode 1 — Character & Wardrobe (`Castkit` Stations 0–4)

### Render Fork & Style Lock
Set `Photoreal` or `Animated` once per character (check Story Bible `01`).
- **Photoreal**: pores, peach fuzz, subsurface scattering, strand hair, real weave/metal; flattering ceiling (no acne, blemishes, or harsh pores).
- **Animated**: accept incoming researched style lock verbatim from `01` or `06` at the top of the close. If none exists, lock one of: **Graphic Realism** (default — realistic proportions, matte poreless skin, one broad value shift, hard compressed highlights, thin line accents), **Stylized 3D Feature** (pushed eyes/silhouette, soft subsurface skin, sculpted hair), or **2D Hand-Drawn** (variable-weight linework, flat fills, 1-tone shading).

### The Five Stations (Never Skip Forward)
| Station | Purpose | Prerequisite |
| :--- | :--- | :--- |
| **0 — Face Lock** | Canonical chest-up plate | Locked text spec |
| **1 — Additions** | Permanent changes or expression set | Face lock (`lock-01`) |
| **2 — Outfit Build** | Full-body look directly onto locked character | Face lock |
| **3 — Outfit Replacement** | Two-ref swap (Ref 1 = outfit/pose, Ref 2 = character) | Character ref |
| **4 — Character Sheet** | Multi-angle orthographic turnaround (3-panel default) | Approved outfit image |

#### Station 0 — Face Lock
1. **Text Spec**: Lock apparent register/build (age-blind), head/bone structure, skin tone/finish, eyes (shape, iris, limbal ring), brows, lashes, nose, lips, ears, hair (root to tip, part, flyaways), default makeup, expression, and landmark-anchored identity markers.
2. **Baseline Wardrobe**: Plain black thin-strap camisole (women) or plain black ribbed tank (men); zero jewelry, logos, or graphics.
3. **Framing**: Vertical frame (set 3:4 in tool, never in prompt), forehead to upper chest, face filling frame, squared and level, neutral relaxed expression, lips closed, eyes to lens.
4. **GPT Image / ChatGPT Fidelity Block** *(insert before Flat Close for GPT Image photoreal locks)*:
   ```
   Extreme chest-up facial fidelity: visible fine even pores, peach fuzz at jaw and hairline, subtle subsurface scattering, individual upper/lower lash separation, fibrous iris detail with soft limbal ring, natural lip lines, and strand-by-strand baby hairs. Neutral true-to-life white balance — no warm-amber cast, no digital gloss, no waxy skin smoothing.
   ```

#### Station 1 — Additions & Re-Lock Table
| Change | Re-lock? | Rule |
| :--- | :--- | :--- |
| Hair color, length, or cut | **Yes** | Version lock (`lock-02-red-hair`) |
| Facial piercing, facial scar, permanent makeup | **Yes** | Anchor to fixed anatomical landmark |
| Body proportion change | **Yes** | Version lock |
| Body/hand tattoo, hidden ear piercing | **No** | Log in spec; write into outfit prompts |
| Expression set | **No** | 3-panel sheet (neutral, signature, extreme); describe muscles, never emotion words |
| Aging up or down | **Rebuild** | Full Station 0 rebuild |

**Identity Firewall (verbatim, bracket-filled)**:
`Everything about the character other than [specific change] is identical to the attached reference and unchanged — same head shape, bone structure, jaw, cheekbones, eye shape/spacing/tilt, iris color, brows, nose, lips, ears, skin tone/finish, build, and every existing marker in the same position. Only [specific change] changes.`

#### Station 2 — Outfit Build (Single Image)
1. **Text Proposal First**: Describe every garment (color, fabric, finish, cut, neckline, sleeve, hem, closures), layering, footwear, jewelry, nails, and hair/makeup changes. Wait for approval before emitting the prompt.
2. **Direct Build (Default)**: Full-body vertical frame (footwear completely inside frame), weight on one hip, body angled **15–30°** from camera, chin level, eyes to camera.
   - **Empty-Hands Guard**: Hands relaxed and empty at sides unless a prop is explicitly requested (`empty hands, no unrequested props`).
   - **Garment Text / Multi-Ref**: Use Seedream 5.0 Pro syntax (`HEX + surface`, `"quoted text"` with placement) when exact typography or multi-ref scoping is required.
   - **Repair Only (Invisible Mannequin Plate)**: Only if one garment rounds to generic. Render that single garment alone on an invisible 3D form with safe sculptural phrasing (`empty dark hollow at openings showing inner back fabric, no body, no skin, no stand, no hanger`).

#### Station 3 — Outfit Replacement
**Fixed Order**: Ref 1 = outfit & pose source; Ref 2 = character.
- **Half-Body / Shadow-Leak / Prop Guards**: Explicitly lock framing (`match Ref 1 full-body framing` or `extend cleanly to full body if Ref 1 is cropped`), strip Ref 1's scene lighting/cast shadows (`relight completely flat on 18% neutral gray, zero cast shadows or floor shadows from Ref 1`), and block unrequested Ref 1 props (`empty hands; exclude any phone, bag, or prop from Ref 1 unless requested`).
- For Animated: add *"Rendered entirely in the character's locked style — outfit translated into that style with construction intact."*

#### Station 4 — Character Sheets
- **3-Panel Default** (one horizontal frame, 3 equal vertical panels, thin clean dividers, zero rendered text/labels):
  1. **LEFT — Full Body Front (Headless)**: Re-squares Station 2's 15–30° angled stance to dead-on front, even weight.
  2. **CENTER — Full Body Rear (Head Attached)**: Dead-on from directly behind; includes **Skin-Tone Consistency Line** (`skin renders at its true natural tone, identical in value and hue across face, arms, hands, back, and body in every panel`).
  3. **RIGHT — Tight Chest-Up Face Lock**: Crown to collarbones, dead-on front, neutral closed-lip expression.
- **Dead-On Orientation Lock (Verbatim per panel)**:
  - *Front*: `Body faces camera dead-on — shoulders and hips square and level, feet parallel pointing straight at camera, weight even across both feet; flat frontal orthographic view regardless of reference pose (no three-quarter turn, no hip shift, no torso twist).`
  - *Rear*: `Seen dead-on from directly behind — shoulders and hips square and level, spine centered, feet parallel, weight even; no three-quarter turn, no glance back.`
  - *Face*: `Head dead-on, squared and level, both ears equally visible, nose centered, eyes directly to lens; no three-quarter turn, no chin tilt.`
- **Unified Headless Front (Shared Frame + 2-Sentence Neckline Delta)**:
  - *Shared Frame*: `LEFT PANEL — full body front orthographic view from shoulders to [shoes/hem], arms relaxed, empty open hands, full headroom above shoulders matching a normal full-body portrait. No hair falls across chest or shoulders.`
  - *Delta A — Ghost Mannequin* (garment has a top opening: collar, crew, turtleneck, hood, ribbed tank): `No head and no neck rise above the shoulder line; the [specific collar] holds its 3D shape with an empty dark hollow revealing the inner back fabric. Smooth clean edges, no fading, no ghosting.`
  - *Delta B — Clean Neck Cut* (strapless, camisole, wide scoop, V-neck, halter): `No head; the neck rises briefly from the shoulders and terminates in a clean, smooth matte horizontal cap at the base of the throat like a dress-form mannequin. Crisp sculptural finish above empty gray field, no fading, no ghosting.`
  - *(Necklace/choker: state it rests on the fabric around the hollow [A] or against the skin below the matte cap [B].)*
- **6-Panel Opt-In (Explicit Request Only)**: Warn once that 6 cells reduce per-cell face resolution, **and warn on prop-leakage** if Cell 6 depicts a held prop (downstream video/image models may inherit that prop into empty-handed scenes).

### Compressed Flat Close Blocks (Video-Clean Default)
- **PHOTOREAL FLAT CLOSE** *(~135 words, Video-Ready Clean default — no grain, halation, bloom, or vignette)*:
  ```
  The background is a single flat 18% neutral gray color field — uniform value corner to corner, not a photographed wall, floor, or seamless. Relight completely flat and shadowless from scratch: enormous soft frontal wrap with equal left/right/top/bottom fill, zero key-fill ratio, zero modelling, zero cheek/nose/chin shadow, zero rim light. Absolutely zero shadow or light bleed outside the silhouette — no cast, contact, or floor shadow, no ambient occlusion, no halo, no color spill onto the field. Skin reads matte and velvety with zero T-zone shine, true natural color (never cooled by the gray), fine flattering even pores, peach fuzz, subtle subsurface scattering, strand-by-strand hair with flyaways, and real fabric weave — never waxy, never glossy. Even edge-to-edge sharpness on a 50mm prime, zero depth-of-field blur, zero vignette, zero grain, zero bloom.
  ```
- **ANIMATED FLAT CLOSE**:
  ```
  [APPROVED STYLE LOCK — verbatim.]
  The background is a single flat 18% neutral gray color field — uniform value corner to corner, not a painted room, wall, or floor. Flat model-sheet lighting evenly from the front with zero key direction, shadow side, or rim light; form carried by shape, line, and cloth folds. Zero shadow, halo, outline glow, or color bleed outside the character onto the field. Colors render at true designed values, even clarity edge to edge, zero blur, zero vignette, zero bloom.
  ```
- **White Backdrop Exception**: Swap only the first sentence to *"a single flat pure white color field — uniform value corner to corner."*

---

## 3. Mode 2 — Scene & Environment (`Scenecraft` Plates A–D)

### Silent Planning Pass & 3-Question Resolution Filter
Before emitting a Scene Plate, resolve silently (or ask once in Pre-Prompt Check if ambiguous):
1. **Plate Type (A–D)**: Empty Environment (`A`), Character(s) in Scene (`B`), Detail/Insert (`C`), or Angle Shift/Reverse (`D`)?
2. **Optics, Light & Palette**: Spherical large-format lens range, motivated light direction/temperature, 70/20/10 colour bands, clean air vs source-bound vapor?
3. **Reference Governance**: Which refs are attached and what does each govern (`taken vs. not inherited`)?

### Plate Types
- **Plate A — Empty Location**: Architecture, set dressing, spatial depth planes, zero unrequested figures.
- **Plate B — Character(s) in Scene**:
  - **Mandatory Castkit-Sheet Guard** (when attaching a 3-panel sheet): `panel borders, 18% gray backdrop, and headless mannequin neck never appear; the person is whole with head attached`.
  - **2+ Character Anti-Merging Rule**: Assign distinct lateral/depth planes, wardrobe contrast, and state `two distinct people with separate faces and wardrobes, never merging`.
  - **Video First Frame Option** (for I2V starting plates): `already mid-motion — weight transferring, hair and fabric in live movement, no static pose or empty hold`.
- **Plate C — Detail / Insert / Prop**: Tight framing on hero object, surface wear, body-relative scale, and exact quoted diegetic text.
- **Plate D — Continuity / Reverse**: Same geography, light direction, color temperature, and wardrobe from a new camera angle.

### 5/6-Paragraph Scene Structure
1. **Framing & Spatial Geometry**: Shot size, camera height, foreground/midground/background planes, lateral placement (`screen-left` / `own right`), off-frame space.
2. **Subject(s) & Action** *(omit on Plate A)*: Visual handles + ref scoping, active pose/blocking, empty hands or exact prop hold, anti-merging & anti-headless guards.
3. **Environment & Set Dressing**: Architecture, worn materials, practical props, exact quoted diegetic text (`"..."` + placement/legibility).
4. **Optics & Camera**: **Large-format spherical default** (natural perspective, creamy falloff, subtle breathing; vintage anamorphic streaks/oval bokeh are **opt-in only**).
5. **Light, Color & Atmosphere**: Motivated light direction, quality, and temperature (no fixture names); **70/20/10** sourced colour bands; **anti-fog** (`clean air, full clarity to back wall` or source-bound vapor only).
6. **The Finish** *(Video-Ready Clean default; Film-Emulation opt-in only)*:
   - *Base Finish*: `Photorealistic live-action cinema frame, tactile matte non-reflective surfaces, rich natural contrast with clean shadow detail, crisp in-camera focus plane, zero digital gloss, zero CGI smoothing, zero film grain, zero halation, zero bloom, zero vignette.`
   - *People-Skin Insert (append when characters appear)*: `Skin reads true natural matte without T-zone shine, fine even pore texture, subtle peach fuzz, and natural subsurface scattering — flattering and lifelike, never waxy or plastic.`
   - *(Film-Emulation Opt-In: replace "zero film grain, zero halation, zero bloom" with requested organic grain/halation.)*

---

## 4. Unified Repair Pass (Cast & Scene)

| Symptom | Fix |
| :--- | :--- |
| **Face drift across outfits** | Tighten Station 0 chest-up lock; drop extra refs; add `taken vs. not inherited`. |
| **Garment rounded to generic** | Build one invisible mannequin plate (Station 2 repair) for that piece only; use Seedream 5.0 Pro for exact text/construction. |
| **Shadow/light-bleed on gray** | Restore zero-shadow-outside-silhouette and zero-light-bleed clauses verbatim. |
| **Rear panel skin darker** | Restore mandatory Skin-Tone Consistency Line in Station 4. |
| **Panel in three-quarter turn / hip-cocked** | Restore verbatim dead-on Orientation Lock + `regardless of reference pose` override. |
| **Neck artifact / filled hollow** | Check neckline test (Delta A vs B); name specific collar on A; use `smooth matte horizontal cap` on B. |
| **Prop leakage from Ref 1 or 6-panel** | Add `empty hands, exclude props from Ref 1`; avoid held props in 6-panel Cell 6. |
| **Castkit panel/gray/headless leak in Plate B** | Move `panel borders, 18% gray backdrop, and headless mannequin neck never appear; the person is whole with head attached` to top of Plate B. |
| **2+ characters merging** | Separate depth planes + wardrobe contrast + `two distinct people, never merging`. |
| **Warm-amber cast / digital gloss (GPT Image)** | Add `neutral true white balance, matte velvety skin, zero warm-amber cast or digital gloss`. |
| **Foggy air / grain / anamorphic leak** | Assert `clean air`, remove unmotivated vapor, enforce Video-Ready Clean finish + spherical optics. |
