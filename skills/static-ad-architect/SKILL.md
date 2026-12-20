---
name: static-ad-architect
description: Reverse-engineered static ad architecture, size/type swipe selector, and Qwen-Image-2512 clean-plate + deterministic Pillow compositor pipeline for Meta & TikTok ads in cloud-video-studio.
---

# Static Ad Architect (Qwen-Image-2512 + Deterministic Compositor)

Use this skill whenever generating, planning, or reviewing **static ads** (`product_only`, `model_plus_product`, `static_ads`, `image_variations`) or **editorial carousels** in `/Users/macbookpro/.gemini/antigravity/scratch/cloud-video-studio`.

## 1. Core Architectural Rule (Never Let Diffusion Spell)
1. **Clean Plate First (`Qwen-Image-2512`, `allow_fallback=False`):**
   - Diffusion models generate the photography/scene/lighting/negative-space canvas ONLY (`clean_plate.png`), with explicit empty negative-space zones for typography and `TEXT_FREE_PLATE_NEGATIVE` active.
   - Never ask Qwen/FLUX to render headlines, `₦` prices, NAFDAC seals, bullet lists, or CTA buttons.
2. **Deterministic Typography Pass (`pod_server/image_compositor.py`):**
   - All text, contrast scrims, check/cross comparison columns, callout tags, trust stacks, `₦` price pills, and CTA buttons are rendered deterministically in Python (`Poppins-Bold`, `Poppins-SemiBold`, `Poppins-Regular` + `CormorantGaramond-Italic` / `PlayfairDisplay-Italic` from `pod_server/fonts/`).
   - Always save **both** `clean_plate.png` (reusable as Video B-roll without text collisions) and `final_<ratio_slug>.png`.

## 2. Reverse-Engineered Design Principles (Swipe & Carousel Pack Standard)
1. **Mixed Sans + Italic Serif Accent:**
   - Headlines use a **heavy, tight sans-serif** (`Poppins-Bold` / geometric sans) paired with an **elegant italic serif** (`CormorantGaramond-Italic` / `PlayfairDisplay-Italic`) on **1–3 emotional or contrast words only** (e.g., *"If Medicube **hired me,** here's the ad I'd create."*, *"Let your skin feel the **Difference.**"*, *"Give your underarms a **break** from the razor."*).
2. **Strict 3-Color Brand Sheet:**
   - `main_bg` (deep ink `#14161D` or category-matched clean backdrop) + `light_surface` (warm ivory `#F5F2EC` / `#FFFFFF`) + **one** `accent_color` (e.g., tangerine `#F0622A`, brand teal, or amber).
   - **Ban list:** no emojis, no muddy gradient washes, no stock-photo look, no clutter.
3. **Generous Margins & 3-Tier Hierarchy (`4:5` `1080×1350` Standard):**
   - Minimum `70px` horizontal margins on `1080×1350` canvases; consistent placement of handle, slide counter (`1/9`), footer/wordmark, and swipe arrow.
   - **Tier 1:** Bold hook headline (`<= 8 words`, 1–2 lines).
   - **Tier 2:** Short supporting line (`<= 20 words`, `<= 3 short lines`).
   - **Tier 3:** Micro-details (callout pills, 5-star ratings, `ORDER NOW` / `Shop now →` pill CTA, disclaimers).
   - **Zero-Overlap Rule:** Text never touches other text, product labels, or canvas edges.
4. **Question-Chain Copywriting (For Carousels & Multi-Angle Tests):**
   - Slide 1 opens a strong question in the reader's head. Every subsequent slide answers the previous question and opens the next. One idea per slide; never answer an unasked question; never invent unverified numbers.
5. **Real Product & Consistent Model Rule:**
   - Always use real product packaging/photos (`label facing camera`) and a consistent brand model across ad variations (`same face in every ad`).

## 3. Exact Size Matrix (`EXACT_IMAGE_DIMENSIONS`)
| Canvas | Final Pixels | Qwen Latent (32-aligned) | Placement / Best Use |
| :--- | :--- | :--- | :--- |
| **`9:16`** | `1080×1920` | `768×1344` | Stories, Reels Statics, TikTok Photo Ads, WhatsApp Status |
| **`4:5`** | `1080×1350` | `896×1120` | Meta Primary Feed & Editorial Carousels (maximum mobile feed height) |
| **`1:1`** | `1080×1080` | `1024×1024` | Carousel Cards, 2×2 Test Grids, Brand Showcase Grid |
| **`16:9`** | `1920×1080` | `1344×768` | Landing Page Hero Plates, Desktop Banners |

## 4. Reverse-Engineered Ad & Carousel Archetypes (`presets/static_ad_blueprints.json`)
Select an archetype based on funnel stage and proof style:
1. **`comparison_us_vs_them`** — Top headline + left winner column (green checks) vs. right muted competitor column (crosses) + bottom CTA. Best for objection crushing.
2. **`before_after_split`** — 50/50 split transformation + floating benefit bullets + bottom-left product anchor + CTA.
3. **`benefit_anatomy_callouts`** — Centered hero product (pedestal / powder burst / smear) + 3–5 callout tags + daily cost pill.
4. **`trust_proof_stack`** — Left-third product anchor + right two-thirds stacked 4–5 trust badges / 5-star review card.
5. **`visual_metaphor_awkward_moment`** — *"Cover the headline"* test: visual scene dramatizes the awkward moment right before purchase + short 6-word top hook.
6. **`hero_editorial_type`** — Deep luxury backdrop + macro texture swirl + oversized serif/sans typography.
7. **`scrapbook_native_ugc`** — Authentic overhead hands-in-frame flatlay + native callout tags / iPhone-note aesthetic.
8. **`offer_bundle_collage`** — Value-stack headline + crisp `₦` price / discount pill + bundle hero + high-contrast CTA.
9. **`humor_surreal_pain_point`** — Surreal/absurd visual metaphor dramatizing the exact daily annoyance (e.g., screaming face on stubble + `"HELP!"` bubble) + blunt ALL-CAPS hook + product anchor + usage disclaimer.
10. **`editorial_in_skin_typography`** — Cream/serum physically spelling the hook on skin/surface + clean bottom spec overlay (dosage/active ingredient) + bottle/capsule anchor.
11. **`skincare_editorial_hero`** — Top-center brand wordmark + mixed sans/italic-serif headline + model or hands holding product + macro gel/serum swirl on hand + curved tagline badge + pill CTA (`ORDER NOW`).
12. **`supplement_trust_grid`** — Clean lifestyle/activewear/capsule hero + 5-star rating + high-contrast pill CTA, built for both standalone `4:5` and 2×2 multi-angle test grids.
13. **`editorial_carousel_pack`** — `1080×1350` multi-slide narrative (`comparison`, `framework`, `list`, `story_lesson`, `launch_offer`, `cover_variants`) using the Question-Chain method, `70px` margins, UI micro-pills (`AI ON`, `STEP 1`, `SKILL 01`, `"Your ad is ready"` toast), and a final CTA slide.

## 5. Swipe Library Reference Location
All categorized swipe examples and reverse-engineered X/IG references are indexed at:
- Blueprints map: `/Users/macbookpro/.gemini/antigravity/scratch/cloud-video-studio/presets/static_ad_blueprints.json`
- Swipe catalog & history: `/Users/macbookpro/.gemini/antigravity/scratch/cloud-video-studio/presets/static_ad_swipe_catalog.json`

## 6. Cloud Studio Execution & Pre-Ship QA Checklist
1. Pick `aspect_ratio` (`9:16`, `4:5`, `1:1`, `16:9`) + `ad_archetype` from `static_ad_blueprints.json`.
2. Build Qwen workflow via `pod_server/image_workflows.py` with `product_image_path` conditioning when physical packaging is provided.
3. Render `clean_plate.png` on RunPod L40S Pod (`Qwen-Image-2512`).
4. Composite final ad via `pod_server/image_compositor.py`, verifying:
   - Exact pixel dimensions (`1080×1350` for `4:5`, etc.) and `>= 70px` horizontal margins
   - Mixed sans + italic serif accent on 1–3 words only
   - Zero overlapping text, zero typos, zero unverified claims, and sharp real product labels
   - Clear CTA and sound-off comprehension.
